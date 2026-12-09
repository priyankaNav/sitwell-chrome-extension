import { getSettings, saveSettings, getState, saveState, bumpStat } from './lib/store.js';
import { pickStretches } from './lib/stretches.js';
import { bodySVG } from './lib/body.js';

const app = document.getElementById('app');
const AREA_NAMES = { neck: 'Neck', shoulders: 'Shoulders', upperBack: 'Upper back', lowerBack: 'Lower back', wrists: 'Wrists', hips: 'Hips & legs' };
const SWITCH_SECONDS = 3;

let settings, list = [], idx = 0, finished = 0;
let timer = null, remaining = 0, total = 0, segment = 0, paused = false, switching = false;

const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function init() {
  settings = await getSettings();
  const sf = settings.safety;
  if (sf.redFlags && !sf.acknowledged) return safetyScreen();
  intro();
}

function safetyScreen() {
  app.innerHTML = `
    <div class="center">
      <h1>Before you stretch</h1>
      <div class="warn" style="text-align:left;margin:12px 0">
        <p>In setup you mentioned symptoms like numbness, tingling, pain spreading down a limb, or pain from an injury.</p>
        <p><b>Please get that checked by a doctor or physiotherapist before doing these stretches.</b></p>
      </div>
      <div class="actions" style="flex-direction:column">
        <button class="primary" id="ok">I've been checked – continue gently</button>
        <button id="settings">Open settings</button>
        <button id="close">Not now</button>
      </div>
    </div>`;
  document.getElementById('ok').onclick = async () => {
    settings = await saveSettings({ safety: { ...settings.safety, acknowledged: true } });
    intro();
  };
  document.getElementById('settings').onclick = () => { chrome.runtime.openOptionsPage(); window.close(); };
  document.getElementById('close').onclick = () => window.close();
}

async function intro() {
  const st = await getState();
  list = pickStretches(settings.pain, settings.hurt, st.recent, settings.stretchesPerBreak);
  const recent = [...list.map((s) => s.id), ...st.recent].slice(0, 8);
  await saveState({ recent });
  const secs = list.reduce((t, s) => t + s.seconds * s.sides + (s.sides === 2 ? SWITCH_SECONDS : 0), 0);
  const setupNote = settings.safety.done ? '' : `<p class="muted small">Tip: rate your pain areas in <a href="#" id="setup">settings</a> so breaks focus on what hurts.</p>`;
  app.innerHTML = `
    <div class="center">
      <h1>Stretch break</h1>
      <p class="muted">${list.length} gentle seated stretches · about ${Math.max(1, Math.round(secs / 60))} min</p>
      <div class="card" style="text-align:left;margin:14px 0">
        <ol>${list.map((s) => `<li>${h(s.name)}</li>`).join('')}</ol>
        <p class="muted small" style="margin:0">Move slowly. Aim for a mild pull, never pain. Breathe throughout.</p>
      </div>
      ${setupNote}
      <div class="actions"><button id="close">Not now</button><button class="primary" id="start">Start</button></div>
    </div>`;
  document.getElementById('start').onclick = () => { idx = 0; showStretch(); };
  document.getElementById('close').onclick = () => window.close();
  document.getElementById('setup')?.addEventListener('click', (e) => { e.preventDefault(); chrome.runtime.openOptionsPage(); });
}

function showStretch() {
  clearInterval(timer);
  const s = list[idx];
  if (!s) return done();
  segment = 0;
  paused = false;
  const fills = Object.fromEntries(s.areas.map((a) => [a, 'var(--highlight)']));
  app.innerHTML = `
    <div class="top">
      <span>Stretch ${idx + 1} of ${list.length}</span>
      <div class="progress">${list.map((_, i) => `<i class="${i < idx ? 'done' : ''}"></i>`).join('')}</div>
    </div>
    <div class="figure">${bodySVG(fills, { labels: false })}</div>
    <h2>${h(s.name)}</h2>
    <div class="tags">${s.areas.map((a) => `<span class="tag">${AREA_NAMES[a]}</span>`).join('')}</div>
    <ol>${s.steps.map((t) => `<li>${h(t)}</li>`).join('')}</ol>
    ${s.caution ? `<p class="caution warn">${h(s.caution)}</p>` : ''}
    <div class="timer">
      <svg class="ring" viewBox="0 0 72 72"><circle class="bg" cx="36" cy="36" r="30"/><circle class="fg" id="fg" cx="36" cy="36" r="30"/>
        <text x="36" y="43" text-anchor="middle" id="secs"></text></svg>
      <div><div class="side" id="side"></div><div class="muted small" id="hint"></div></div>
    </div>
    <div class="actions">
      <button id="hurts">This hurts</button>
      <button id="pause">Pause</button>
      <button id="skip">Skip</button>
    </div>`;
  document.getElementById('hurts').onclick = () => hurts(s);
  document.getElementById('pause').onclick = togglePause;
  document.getElementById('skip').onclick = () => { idx++; showStretch(); };
  startSegment(s);
}

function startSegment(s) {
  switching = false;
  total = remaining = s.seconds;
  document.getElementById('side').textContent = s.sides === 2 ? (segment === 0 ? 'Left side' : 'Right side') : s.reps ? 'Follow along' : 'Hold';
  document.getElementById('hint').textContent = s.reps ? 'Slow and controlled' : 'Breathe slowly';
  tickUI();
  clearInterval(timer);
  timer = setInterval(() => step(s), 1000);
}

function step(s) {
  if (paused) return;
  remaining--;
  tickUI();
  if (remaining > 0) return;
  if (switching) return startSegment(s); // switch pause over: start right side
  if (s.sides === 2 && segment === 0) {
    segment = 1;
    switching = true;
    total = remaining = SWITCH_SECONDS;
    document.getElementById('side').textContent = 'Switch sides';
    document.getElementById('hint').textContent = 'Release slowly, then get ready';
    tickUI();
    return; // same interval keeps running
  }
  clearInterval(timer);
  finished++;
  idx++;
  setTimeout(showStretch, 600);
}

function tickUI() {
  const C = 2 * Math.PI * 30;
  const fg = document.getElementById('fg');
  if (!fg) return;
  fg.style.strokeDasharray = C;
  fg.style.strokeDashoffset = C * (1 - remaining / total);
  document.getElementById('secs').textContent = remaining;
}

function togglePause() {
  paused = !paused;
  document.getElementById('pause').textContent = paused ? 'Resume' : 'Pause';
}

async function hurts(s) {
  clearInterval(timer);
  const hurt = { ...settings.hurt, [s.id]: (settings.hurt[s.id] || 0) + 1 };
  settings = await saveSettings({ hurt });
  const hidden = hurt[s.id] >= 2;
  app.innerHTML = `
    <div class="center">
      <h1>Stopped – good call</h1>
      <p>Stretches should feel like a mild pull, never pain.</p>
      <div class="warn" style="text-align:left;margin:12px 0">
        ${hidden
          ? `<p><b>We won't suggest "${h(s.name)}" again.</b></p><p style="margin:0">If movements like this keep hurting, it's worth getting checked by a doctor or physiotherapist.</p>`
          : `<p style="margin:0">Noted. If "${h(s.name)}" hurts again, we'll stop suggesting it. Try a smaller range of motion next time.</p>`}
      </div>
      <div class="actions"><button id="close">End break</button><button class="primary" id="next">${idx + 1 < list.length ? 'Next stretch' : 'Finish'}</button></div>
    </div>`;
  document.getElementById('next').onclick = () => { idx++; showStretch(); };
  document.getElementById('close').onclick = async () => { if (finished) await recordDone(); window.close(); };
}

async function recordDone() {
  await bumpStat('breaksDone');
  await saveState({ postureMin: 0, stretchMin: 0 });
}

async function done() {
  clearInterval(timer);
  if (finished) await recordDone();
  app.innerHTML = `
    <div class="center">
      <h1>${finished ? 'Nice work' : 'Break skipped'}</h1>
      <p class="muted">${finished ? 'Sit back, shoulders down, feet flat. See you next break.' : 'No problem – try again later.'}</p>
      <div class="actions" style="margin-top:16px"><button class="primary" id="close">Close</button></div>
    </div>`;
  document.getElementById('close').onclick = () => window.close();
  if (finished) setTimeout(() => window.close(), 15000);
}

init();
