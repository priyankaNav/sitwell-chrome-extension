import { AREAS, getSettings, saveSettings } from './lib/store.js';
import { bodySVG, painColor } from './lib/body.js';
import { byId } from './lib/stretches.js';
import { toastMain } from './lib/toast.js';

const $ = (id) => document.getElementById(id);
let settings;
let selected = null;

function toast() {
  $('toast').classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $('toast').classList.remove('show'), 1200);
}
async function save(patch) {
  settings = await saveSettings(patch);
  toast();
}

// ---------- safety ----------
const RF = ['rf1', 'rf2', 'rf3'];
function renderSafety() {
  const sf = settings.safety;
  RF.forEach((id) => ($(id).checked = !!sf[id]));
  $('rfAck').checked = !!sf.acknowledged;
  $('safetyDone').textContent = sf.done
    ? sf.redFlags ? 'Saved – please see the note above.' : 'Saved – you\'re all set.'
    : 'Please complete this before your first break.';
  updateWarn();
}
function updateWarn() {
  $('rfWarn').style.display = RF.some((id) => $(id).checked) ? 'block' : 'none';
}
RF.forEach((id) => $(id).addEventListener('change', updateWarn));
$('saveSafety').addEventListener('click', async () => {
  const answers = Object.fromEntries(RF.map((id) => [id, $(id).checked]));
  const redFlags = RF.some((id) => answers[id]);
  await save({ safety: { done: true, ...answers, redFlags, acknowledged: redFlags && $('rfAck').checked } });
  renderSafety();
});

// ---------- pain ----------
function renderFigure() {
  const fills = {};
  for (const a of AREAS) fills[a.id] = painColor(settings.pain[a.id]);
  $('figure').innerHTML = bodySVG(fills, { clickable: true });
  $('figure').querySelectorAll('.clickable').forEach((el) => {
    if (el.dataset.area === selected) el.classList.add('selected');
    el.addEventListener('click', () => {
      selected = el.dataset.area;
      renderFigure();
      renderRows();
      document.querySelector(`#painRows input[data-area="${selected}"]`)?.focus();
    });
  });
}
function renderRows() {
  $('painRows').innerHTML = AREAS.map(
    (a) => `<div class="pain-row ${a.id === selected ? 'selected' : ''}">
      <label for="p-${a.id}">${a.label}</label>
      <input type="range" min="0" max="10" step="1" id="p-${a.id}" data-area="${a.id}" value="${settings.pain[a.id]}" />
      <output>${settings.pain[a.id]}</output>
    </div>`
  ).join('');
  $('painRows').querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('input', () => {
      inp.nextElementSibling.textContent = inp.value;
      settings.pain[inp.dataset.area] = Number(inp.value);
      selected = inp.dataset.area;
      renderFigure();
    });
    inp.addEventListener('change', () => save({ pain: { ...settings.pain } }));
  });
}

// ---------- schedule ----------
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function renderSchedule() {
  $('days').innerHTML = [1, 2, 3, 4, 5, 6, 0]
    .map((d) => `<label><input type="checkbox" data-day="${d}" ${settings.workDays.includes(d) ? 'checked' : ''}/>${DAY_NAMES[d]}</label>`)
    .join('');
  $('days').querySelectorAll('input').forEach((c) =>
    c.addEventListener('change', () => {
      const days = [...$('days').querySelectorAll('input:checked')].map((x) => Number(x.dataset.day));
      save({ workDays: days });
    })
  );
  for (const id of ['workStart', 'workEnd']) {
    $(id).value = settings[id];
    $(id).onchange = () => {
      if ($('workStart').value >= $('workEnd').value) { alertInline(); return; }
      save({ [id]: $(id).value });
    };
  }
  for (const [id, min, max] of [['postureEvery', 5, 90], ['stretchEvery', 5, 180]]) {
    $(id).value = settings[id];
    $(id).onchange = () => {
      const v = Math.min(max, Math.max(min, Number($(id).value) || min));
      $(id).value = v;
      save({ [id]: v });
    };
  }
  $('stretchesPerBreak').value = String(settings.stretchesPerBreak);
  $('stretchesPerBreak').onchange = () => save({ stretchesPerBreak: Number($('stretchesPerBreak').value) });
  const HELP = {
    strong: 'A small card slides into the corner of the page you\'re on, with a soft chime. It never takes focus, so keep working and click Start when you\'re ready. On pages where a card can\'t show (new tab, chrome:// pages, full-screen video) you get a notification instead.',
    noticeable: 'A system notification with a chime, and an orange "!" on the toolbar icon until you respond.',
    gentle: 'Just a system notification. Easy to miss when you are focused.',
  };
  $('alertStyle').value = settings.alertStyle;
  $('alertStyleHelp').textContent = HELP[settings.alertStyle];
  $('alertStyle').onchange = () => {
    $('alertStyleHelp').textContent = HELP[$('alertStyle').value];
    save({ alertStyle: $('alertStyle').value });
  };
  const test = async (kind) => {
    const r = await chrome.runtime.sendMessage({ type: 'test', kind, local: true });
    if (r?.local) toastMain(r.payload);
    else chrome.runtime.sendMessage({ type: 'test', kind });
  };
  $('testPosture').onclick = () => test('posture');
  $('testStretch').onclick = () => test('stretch');
  for (const id of ['chime', 'holdInMeetings']) {
    $(id).checked = settings[id];
    $(id).onchange = () => save({ [id]: $(id).checked });
  }
}
function alertInline() {
  $('workEnd').style.borderColor = '#d9534f';
  setTimeout(() => ($('workEnd').style.borderColor = ''), 1500);
  $('workStart').value = settings.workStart;
  $('workEnd').value = settings.workEnd;
}

// ---------- hurt list ----------
function renderHurt() {
  const entries = Object.entries(settings.hurt).filter(([, n]) => n > 0);
  if (!entries.length) {
    $('hurtList').innerHTML = '<p class="muted small">None so far.</p>';
    return;
  }
  $('hurtList').innerHTML = entries
    .map(([id, n]) => `<div class="hurt-item"><span>${byId(id)?.name || id} <span class="muted small">· ${n >= 2 ? 'hidden' : 'flagged once'}</span></span><button data-id="${id}">Allow again</button></div>`)
    .join('');
  $('hurtList').querySelectorAll('button').forEach((b) =>
    b.addEventListener('click', async () => {
      const hurt = { ...settings.hurt };
      delete hurt[b.dataset.id];
      await save({ hurt });
      renderHurt();
    })
  );
}

$('resetStats').addEventListener('click', async () => {
  if (!$('resetStats').dataset.armed) {
    $('resetStats').dataset.armed = '1';
    $('resetStats').textContent = 'Click again to confirm';
    return;
  }
  await chrome.storage.local.remove('stats');
  $('resetStats').textContent = 'Stats reset';
  delete $('resetStats').dataset.armed;
});

(async function init() {
  settings = await getSettings();
  renderSafety();
  renderFigure();
  renderRows();
  renderSchedule();
  renderHurt();
})();
