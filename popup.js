import { getSettings, saveSettings, getState, getStats, dayStats, streak, status } from './lib/store.js';
import { openBreak } from './lib/actions.js';

const $ = (id) => document.getElementById(id);

async function render() {
  const [s, st, stats] = await Promise.all([getSettings(), getState(), getStats()]);
  const stat = status(s);
  $('enabled').checked = s.enabled;
  $('dot').className = `dot ${stat.kind === 'on' ? 'on' : stat.kind === 'paused' ? 'paused' : ''}`;
  $('statusText').textContent = stat.text;
  if (stat.kind === 'on') {
    const posture = Math.max(0, s.postureEvery - st.postureMin);
    const stretch = Math.max(0, s.stretchEvery - st.stretchMin);
    $('nextText').textContent = `Posture check in ~${posture} min · stretch in ~${stretch} min`;
  } else if (stat.kind === 'outside') {
    $('nextText').textContent = `Work hours: ${s.workStart}–${s.workEnd}`;
  } else {
    $('nextText').textContent = '';
  }
  const paused = stat.kind === 'paused';
  $('pauseRow').style.display = paused || !s.enabled ? 'none' : 'flex';
  $('resume').style.display = paused ? 'block' : 'none';

  const today = dayStats(stats);
  $('breaks').textContent = `${today.breaksDone}/${today.breaksShown}`;
  $('posture').textContent = `${today.postureAck}/${today.postureShown}`;
  $('streak').textContent = streak(stats);

  if (!s.safety.done) {
    $('nextText').textContent = 'Finish the quick setup in Settings first.';
  }
}

$('enabled').addEventListener('change', async (e) => {
  await saveSettings({ enabled: e.target.checked, pausedUntil: 0 });
  render();
});
$('pause1h').addEventListener('click', async () => {
  await saveSettings({ pausedUntil: Date.now() + 60 * 60 * 1000 });
  render();
});
$('pauseDay').addEventListener('click', async () => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  await saveSettings({ pausedUntil: end.getTime() });
  render();
});
$('resume').addEventListener('click', async () => {
  await saveSettings({ pausedUntil: 0 });
  render();
});
$('stretchNow').addEventListener('click', async () => {
  await openBreak({ manual: true });
  window.close();
});
$('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());

render();
setInterval(render, 15000);
