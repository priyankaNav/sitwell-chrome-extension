import { getSettings, saveSettings, getState, getStats, dayStats, streak, status } from './lib/store.js';
import { mountBreak, activeBreak } from './lib/breakflow.js';
import { bumpStat } from './lib/store.js';

const $ = (id) => document.getElementById(id);

async function render() {
  const [s, st, stats] = await Promise.all([getSettings(), getState(), getStats()]);
  const { autoMute } = await chrome.storage.session.get('autoMute');
  const stat = status(s, Date.now(), autoMute || null);
  $('enabled').checked = s.enabled;
  $('dot').className = `dot ${{ on: 'on', paused: 'paused', muted: 'muted' }[stat.kind] || ''}`;

  // One short status line
  let text = stat.text;
  if (stat.kind === 'off') text = 'Reminders off';
  if (stat.kind === 'on') text = `Next stretch in ${Math.max(0, s.stretchEvery - st.stretchMin)} min`;
  if (stat.kind === 'outside') text = `Off until work hours (${s.workStart})`;
  if (stat.kind === 'muted' && stat.manual) text = stat.text.replace('Muted', 'Quiet');
  if (stat.kind === 'muted' && !stat.manual) text = `Quiet · ${autoMute}`;
  if (!s.safety.done) text = 'Finish setup in Settings';
  $('statusText').textContent = text;

  const quiet = s.mutedUntil > Date.now() || s.pausedUntil > Date.now();
  $('quiet').style.display = s.enabled ? 'block' : 'none';
  $('quiet').textContent = quiet ? '🔔 Turn reminders back on' : '🔕 Quiet for 1 hour';
  $('quiet').dataset.quiet = quiet ? '1' : '';

  const today = dayStats(stats);
  const sk = streak(stats);
  $('today').textContent = `Today: ${today.breaksDone} break${today.breaksDone === 1 ? '' : 's'}${sk > 1 ? ` · 🔥 ${sk} days` : ''}`;
}

$('enabled').addEventListener('change', async (e) => {
  await saveSettings({ enabled: e.target.checked, pausedUntil: 0 });
  render();
});
// The stretch break runs right here in the popup, so you stay on your page.
async function startBreak({ manual }) {
  await chrome.storage.session.remove('alertPending');
  if (manual) await bumpStat('breaksShown');
  document.body.classList.add('breaking');
  await mountBreak($('breakApp'), {
    onClose: () => {
      document.body.classList.remove('breaking');
      $('breakApp').innerHTML = '';
      render();
    },
  });
}
$('stretchNow').addEventListener('click', () => startBreak({ manual: true }));
$('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('quiet').addEventListener('click', async () => {
  if ($('quiet').dataset.quiet) {
    await saveSettings({ pausedUntil: 0 });
    await chrome.runtime.sendMessage({ type: 'mute', minutes: 0 });
  } else {
    await chrome.runtime.sendMessage({ type: 'mute', minutes: 60 });
  }
  render();
});

(async () => {
  // Opened by a reminder's "Start stretch", or reopened during a break: go straight to the break.
  const { startBreakInPopup } = await chrome.storage.session.get('startBreakInPopup');
  if (startBreakInPopup) {
    await chrome.storage.session.remove('startBreakInPopup');
    return startBreak({ manual: !!startBreakInPopup.manual });
  }
  if (await activeBreak()) return startBreak({ manual: false });
})();
render();
setInterval(render, 15000);
