import { getSettings, saveSettings, getState, saveState, bumpStat, inWorkHours, status } from './lib/store.js';
import { POSTURE_MESSAGES } from './lib/stretches.js';
import { openBreak } from './lib/actions.js';

const TICK = 'tick';
const SNOOZE = 'stretch-snooze';
const IDLE_SECONDS = 120; // no input for 2 min = away
const IDLE_RESET_MIN = 5; // away 5+ min counts as a break: timers restart
const MEETING_URLS = [
  'https://meet.google.com/*',
  'https://*.zoom.us/*',
  'https://teams.microsoft.com/*',
  'https://teams.live.com/*',
];

async function ensureAlarm() {
  const a = await chrome.alarms.get(TICK);
  if (!a) chrome.alarms.create(TICK, { periodInMinutes: 1 });
}

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  await ensureAlarm();
  await updateBadge();
  if (reason === 'install') chrome.runtime.openOptionsPage();
});
chrome.runtime.onStartup.addListener(async () => {
  await ensureAlarm();
  await saveState({ postureMin: 0, stretchMin: 0, idleMin: 0 });
  await updateBadge();
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.settings) updateBadge();
});

async function updateBadge() {
  const s = await getSettings();
  const st = status(s);
  const text = st.kind === 'off' ? 'off' : st.kind === 'paused' ? '||' : '';
  await chrome.action.setBadgeBackgroundColor({ color: '#6b7280' });
  await chrome.action.setBadgeText({ text });
}

// Full-screen window, or a meeting tab that's active or making sound.
async function isBusy() {
  try {
    const win = await chrome.windows.getLastFocused();
    if (win?.state === 'fullscreen') return true;
  } catch {}
  try {
    const tabs = await chrome.tabs.query({ url: MEETING_URLS });
    if (tabs.some((t) => t.audible || t.active)) return true;
  } catch {}
  return false;
}

async function tick() {
  await updateBadge();
  const s = await getSettings();
  if (s.pausedUntil && s.pausedUntil <= Date.now()) await saveSettings({ pausedUntil: 0 });
  if (!s.enabled || s.pausedUntil > Date.now() || !inWorkHours(s)) return;

  const st = await getState();
  const idle = await chrome.idle.queryState(IDLE_SECONDS);
  if (idle !== 'active') {
    const idleMin = st.idleMin + 1;
    // A real break away from the desk resets both timers.
    await saveState(idleMin >= IDLE_RESET_MIN ? { idleMin, postureMin: 0, stretchMin: 0 } : { idleMin });
    return;
  }

  let { postureMin, stretchMin } = st;
  postureMin++;
  stretchMin++;
  const held = s.holdInMeetings && (await isBusy());

  if (stretchMin >= s.stretchEvery) {
    if (!held) {
      await showStretchNotification();
      postureMin = 0;
      stretchMin = 0;
    }
  } else if (postureMin >= s.postureEvery) {
    if (!held) {
      await showPostureNotification(st.messageIndex);
      postureMin = 0;
      st.messageIndex = (st.messageIndex + 1) % POSTURE_MESSAGES.length;
    }
  }
  await saveState({ postureMin, stretchMin, idleMin: 0, messageIndex: st.messageIndex });
}

async function showPostureNotification(i) {
  const s = await getSettings();
  await chrome.notifications.create(`posture-${Date.now()}`, {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: 'Posture check',
    message: POSTURE_MESSAGES[i % POSTURE_MESSAGES.length],
    buttons: [{ title: 'Sitting up ✓' }, { title: 'Stretch now' }],
    silent: !s.sound,
    priority: 0,
  });
  await bumpStat('postureShown');
}

async function showStretchNotification() {
  const s = await getSettings();
  const areas = Object.entries(s.pain).filter(([, v]) => v > 0).map(([k]) => k);
  const names = { neck: 'neck', shoulders: 'shoulders', upperBack: 'upper back', lowerBack: 'lower back', wrists: 'wrists', hips: 'hips' };
  await chrome.notifications.create(`stretch-${Date.now()}`, {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: 'Time for a 2-minute stretch',
    message: areas.length
      ? `${s.stretchesPerBreak} gentle seated stretches for your ${areas.map((a) => names[a]).join(', ')}.`
      : `${s.stretchesPerBreak} gentle seated stretches.`,
    buttons: [{ title: 'Start' }, { title: 'Snooze 10 min' }],
    requireInteraction: true,
    silent: !s.sound,
    priority: 1,
  });
  await bumpStat('breaksShown');
}

chrome.notifications.onButtonClicked.addListener(async (id, btn) => {
  chrome.notifications.clear(id);
  if (id.startsWith('posture-')) {
    if (btn === 0) await bumpStat('postureAck');
    else {
      await bumpStat('postureAck');
      await openBreak({ manual: true });
    }
  } else if (id.startsWith('stretch-')) {
    if (btn === 0) await openBreak();
    else chrome.alarms.create(SNOOZE, { delayInMinutes: 10 });
  }
});

chrome.notifications.onClicked.addListener(async (id) => {
  chrome.notifications.clear(id);
  if (id.startsWith('posture-')) await bumpStat('postureAck');
  else if (id.startsWith('stretch-')) await openBreak();
});

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === TICK) await tick();
  if (a.name === SNOOZE) {
    const s = await getSettings();
    if (s.enabled && !(s.pausedUntil > Date.now())) await showStretchNotification();
  }
});

chrome.windows.onRemoved.addListener(async (id) => {
  const { breakWindowId } = await chrome.storage.session.get('breakWindowId');
  if (id === breakWindowId) await chrome.storage.session.remove('breakWindowId');
});

ensureAlarm();
