// The stretch-break routine. Mounted into any element: the toolbar popup or the fallback break window.
import { getSettings, saveSettings, getState, saveState, bumpStat } from './store.js';
import { pickStretches, byId, SNOOZE_JOKES } from './stretches.js';
import { stretchSVG } from './poses.js';

const AREA_NAMES = { neck: 'Neck', shoulders: 'Shoulders', upperBack: 'Upper back', lowerBack: 'Lower back', wrists: 'Wrists', hips: 'Hips & legs' };
const SWITCH_SECONDS = 3;
const RESUME_WINDOW_MS = 10 * 60 * 1000; // a break left open less than 10 min ago can be resumed
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** Returns the in-progress break saved in this browser session, if it is recent. */
export async function activeBreak() {
  const { activeBreak: b } = await chrome.storage.session.get('activeBreak');
  return b && Date.now() - b.ts < RESUME_WINDOW_MS ? b : null;
}

/**
 * Mount the break into `app`.
 * onClose: called when the person ends or finishes the break.
 */
export async function mountBreak(app, { onClose = () => window.close() } = {}) {
  let settings = await getSettings();
  let list = [], idx = 0, finished = 0;
  let timer = null, remaining = 0, total = 0, segment = 0, paused = false, switching = false;
  const $ = (id) => app.querySelector(`#${id}`);

  const save = () => chrome.storage.session.set({ activeBreak: { ids: list.map((s) => s.id), idx, finished, ts: Date.now() } });
  const clear = () => chrome.storage.session.remove('activeBreak');
  const close = async () => { clearInterval(timer); await clear(); onClose(); };

  function safetyScreen() {
    app.innerHTML = `
      <div class="center">
        <h1>Before you stretch</h1>
        <div class="warn" style="text-align:left;margin:12px 0">
          <p>In setup you mentioned symptoms like numbness, tingling, pain spreading down a limb, or pain from an injury.</p>
          <p style="margin:0"><b>Please get that checked by a doctor or physiotherapist before doing these stretches.</b></p>
        </div>
        <div class="actions" style="flex-direction:column">
          <button class="primary" id="ok">I've been checked – continue gently</button>
          <button id="settings">Open settings</button>
          <button id="close">Not now</button>
        </div>
      </div>`;
    $('ok').onclick = async () => {
      settings = await saveSettings({ safety: { ...settings.safety, acknowledged: true } });
      intro();
    };
    $('settings').onclick = () => { chrome.runtime.openOptionsPage(); close(); };
    $('close').onclick = close;
  }

  async function intro() {
    const st = await getState();
    list = pickStretches(settings.pain, settings.hurt, st.recent, settings.stretchesPerBreak);
    await saveState({ recent: [...list.map((s) => s.id), ...st.recent].slice(0, 8) });
    const secs = list.reduce((t, s) => t + s.seconds * s.sides + (s.sides === 2 ? SWITCH_SECONDS : 0), 0);
    const setupNote = settings.safety.done ? '' : `<p class="muted small">Tip: rate your pain areas in <a href="#" id="setup">settings</a> so breaks focus on what hurts.</p>`;
    app.innerHTML = `
      <div class="center">
        <h1>Stretch break</h1>
        <p class="muted">${list.length} gentle seated stretches · about ${Math.max(1, Math.round(secs / 60))} min</p>
        <div class="card" style="text-align:left;margin:12px 0">
          <ul class="plan">${list.map((s) => `<li><span class="thumb">${stretchSVG(s, { animate: false })}</span>${h(s.name)}</li>`).join('')}</ul>
          <p class="muted small" style="margin:0">Move slowly. Aim for a mild pull, never pain. Breathe throughout.</p>
        </div>
        ${setupNote}
        <div class="actions"><button class="primary" id="start">Start</button><button class="link" id="snooze">Snooze</button></div>
      </div>`;
    $('start').onclick = () => { idx = 0; showStretch(); };
    $('snooze').onclick = snoozed;
    $('setup')?.addEventListener('click', (e) => { e.preventDefault(); chrome.runtime.openOptionsPage(); });
  }

  // Snooze: a joke, one easy way back in, then the popup closes by itself.
  async function snoozed() {
    await chrome.runtime.sendMessage({ type: 'snooze' });
    const joke = SNOOZE_JOKES[Math.floor(Math.random() * SNOOZE_JOKES.length)];
    app.innerHTML = `
      <div class="center">
        <h1>Snoozed for 10 min 😴</h1>
        <p style="font-size:15px;margin:10px 0 16px">${h(joke)}</p>
        <div class="actions"><button class="primary" id="fine">Fine, I’ll stretch →</button></div>
        <p class="muted small" id="left" style="margin-top:8px"></p>
      </div>`;
    let left = 7;
    const t = setInterval(() => {
      if (!$('left')) return clearInterval(t);
      $('left').textContent = `Closing in ${left}s`;
      if (left-- <= 0) { clearInterval(t); close(); }
    }, 1000);
    $('left').textContent = `Closing in ${left--}s`;
    $('fine').onclick = async () => {
      clearInterval(t);
      await chrome.runtime.sendMessage({ type: 'snooze', cancel: true });
      idx = 0;
      showStretch();
    };
  }

  function showStretch() {
    clearInterval(timer);
    const s = list[idx];
    if (!s) return done();
    save();
    segment = 0;
    paused = false;
    app.innerHTML = `
      <div class="top">
        <span>Stretch ${idx + 1} of ${list.length}</span>
        <div class="progress">${list.map((_, i) => `<i class="${i < idx ? 'done' : ''}"></i>`).join('')}</div>
        <button class="link small" id="end">End</button>
      </div>
      <div class="figure">${stretchSVG(s)}</div>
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
    $('hurts').onclick = () => hurts(s);
    $('pause').onclick = togglePause;
    $('skip').onclick = () => { idx++; showStretch(); };
    $('end').onclick = async () => { if (finished) await recordDone(); close(); };
    startSegment(s);
  }

  function startSegment(s) {
    switching = false;
    total = remaining = s.seconds;
    $('side').textContent = s.sides === 2 ? (segment === 0 ? 'Left side' : 'Right side') : s.reps ? 'Follow along' : 'Hold';
    $('hint').textContent = s.reps ? 'Slow and controlled' : 'Breathe slowly';
    tickUI();
    clearInterval(timer);
    timer = setInterval(() => step(s), 1000);
  }

  function step(s) {
    if (paused) return;
    remaining--;
    tickUI();
    if (remaining > 0) return;
    if (switching) return startSegment(s); // switch pause over: start the right side
    if (s.sides === 2 && segment === 0) {
      segment = 1;
      switching = true;
      total = remaining = SWITCH_SECONDS;
      $('side').textContent = 'Switch sides';
      $('hint').textContent = 'Release slowly, then get ready';
      tickUI();
      return;
    }
    clearInterval(timer);
    finished++;
    idx++;
    setTimeout(showStretch, 600);
  }

  function tickUI() {
    const fg = $('fg');
    if (!fg) return;
    const C = 2 * Math.PI * 30;
    fg.style.strokeDasharray = C;
    fg.style.strokeDashoffset = C * (1 - remaining / total);
    $('secs').textContent = remaining;
  }

  function togglePause() {
    paused = !paused;
    $('pause').textContent = paused ? 'Resume' : 'Pause';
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
    $('next').onclick = () => { idx++; showStretch(); };
    $('close').onclick = async () => { if (finished) await recordDone(); close(); };
  }

  async function recordDone() {
    await bumpStat('breaksDone');
    await saveState({ postureMin: 0, stretchMin: 0 });
  }

  async function done() {
    clearInterval(timer);
    await clear();
    if (finished) await recordDone();
    app.innerHTML = `
      <div class="center">
        <h1>${finished ? 'Nice work' : 'Break skipped'}</h1>
        <p class="muted">${finished ? 'Sit back, shoulders down, feet flat. See you next break.' : 'No problem – try again later.'}</p>
        <div class="actions" style="margin-top:16px"><button class="primary" id="close">Close</button></div>
      </div>`;
    $('close').onclick = onClose;
  }

  // Resume a break that was interrupted (e.g. the popup closed), otherwise start fresh.
  const resume = await activeBreak();
  if (resume) {
    list = resume.ids.map(byId).filter(Boolean);
    idx = resume.idx;
    finished = resume.finished;
    if (idx < list.length) return showStretch();
  }
  if (settings.safety.redFlags && !settings.safety.acknowledged) return safetyScreen();
  intro();
}
