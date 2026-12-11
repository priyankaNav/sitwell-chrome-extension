import { getSettings, saveSettings, getState, saveState, bumpStat, inWorkHours, status } from './lib/store.js';
import { POSTURE_MESSAGES, SNOOZE_JOKES } from './lib/stretches.js';
import { openBreak } from './lib/actions.js';
import { toastMain } from './lib/toast.js';

const TICK = 'tick';
const SNOOZE = 'stretch-snooze';
const IDLE_SECONDS = 120; // no input for 2 min = away
const IDLE_RESET_MIN = 5; // away 5+ min counts as a break: timers restart
const MEETING_URLS = [
  'https://meet.google.com/*',
  'https://*.zoom.us/*',
  'https://teams.microsoft.com/*',
  'https://teams.live.com/*',
  'https://*.webex.com/*',
  'https://app.slack.com/*',
  'https://whereby.com/*',
];
const MEETING_HOSTS = MEETING_URLS.map((u) => new RegExp('^' + u.replace(/[.]/g, '\\.').replace(/\*/g, '.*')));
const AREA_NAMES = { neck: 'neck', shoulders: 'shoulders', upperBack: 'upper back', lowerBack: 'lower back', wrists: 'wrists', hips: 'hips' };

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
  await chrome.storage.session.remove('alertPending');
  await updateBadge();
});

chrome.storage.onChanged.addListener(async (changes) => {
  if (changes.settings?.newValue?.mutedUntil > Date.now() && !(changes.settings?.oldValue?.mutedUntil > Date.now())) {
    await quietNow(); // muting hides any reminder already on screen
  }
  const n = changes.settings?.newValue, o = changes.settings?.oldValue;
  if (n && o && (n.holdInMeetings !== o.holdInMeetings)) await refreshAutoMute();
  if (changes.settings || changes.alertPending || changes.autoMute) updateBadge();
});

// ---------- badge ----------
const ICON = { 16: 'icons/icon16.png', 32: 'icons/icon32.png', 48: 'icons/icon48.png' };
const ICON_QUIET = { 16: 'icons/quiet16.png', 32: 'icons/quiet32.png', 48: 'icons/quiet48.png' };
// Toolbar icon: orange "!" when a reminder is waiting; faded gray when quiet or off (hover says why).
async function updateBadge() {
  const s = await getSettings();
  const { alertPending, autoMute } = await chrome.storage.session.get(['alertPending', 'autoMute']);
  const st = status(s, Date.now(), autoMute || null);
  const dim = ['off', 'paused', 'muted'].includes(st.kind) && !alertPending;
  let title = 'SitWell';
  if (st.kind === 'off') title = 'SitWell – reminders off';
  else if (st.kind === 'paused' || (st.kind === 'muted' && st.manual)) title = `SitWell – ${st.text.replace('Muted', 'quiet').replace('Paused', 'quiet')}`;
  else if (st.kind === 'muted') title = `SitWell – quiet while you're ${autoMute === 'in a meeting' ? 'in a meeting' : 'sharing your screen'}`;
  await chrome.action.setIcon({ path: dim ? ICON_QUIET : ICON });
  await chrome.action.setTitle({ title });
  await chrome.action.setBadgeBackgroundColor({ color: '#e8743b' });
  await chrome.action.setBadgeText({ text: alertPending ? '!' : '' });
}
const setAlert = (on) => (on ? chrome.storage.session.set({ alertPending: true }) : chrome.storage.session.remove('alertPending'));

// ---------- chime (played from an offscreen document) ----------
async function playChime() {
  try {
    const existing = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
    if (!existing.length) {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['AUDIO_PLAYBACK'],
        justification: 'Play a soft chime with posture and stretch reminders',
      });
    }
    await chrome.runtime.sendMessage({ target: 'offscreen', type: 'chime' });
  } catch (e) {
    console.warn('SitWell chime failed', e);
  }
}

// ---------- mute & busy detection ----------
// Returns why reminders should stay quiet right now, or null.
// Screen sharing and calls are reported by the content script on meeting sites.
async function busyReason() {
  const { media = {} } = await chrome.storage.session.get('media');
  const live = [];
  for (const [tabId, m] of Object.entries(media)) {
    try {
      const tab = await chrome.tabs.get(Number(tabId));
      if (MEETING_HOSTS.some((h) => (tab.url || '').match(h))) live.push(m); // still on the meeting site
    } catch {}
  }
  if (live.some((m) => m.share)) return 'screen sharing';
  if (live.some((m) => m.call)) return 'in a meeting';
  try {
    const tabs = await chrome.tabs.query({ url: MEETING_URLS });
    if (tabs.some((t) => t.audible)) return 'in a meeting';
  } catch {}
  return null;
}
async function refreshAutoMute() {
  const s = await getSettings();
  const reason = s.holdInMeetings ? await busyReason() : null;
  const { autoMute } = await chrome.storage.session.get('autoMute');
  if (reason === (autoMute || null)) return reason;
  if (reason) {
    await chrome.storage.session.set({ autoMute: reason });
    await quietNow();
  } else {
    await chrome.storage.session.remove('autoMute');
  }
  return reason;
}
const isMuted = (s) => s.mutedUntil > Date.now();
// Take anything SitWell is showing off the screen (e.g. the moment screen sharing starts).
// Due reminders aren't lost: they show once the meeting or mute ends.
async function quietNow() {
  const { showing } = await chrome.storage.session.get('showing');
  if (showing === 'stretch') {
    const s = await getSettings();
    await saveState({ stretchMin: s.stretchEvery }); // comes back right after
  }
  await chrome.storage.session.remove('showing');
  await hideToast();
  const all = await chrome.notifications.getAll();
  for (const id of Object.keys(all)) chrome.notifications.clear(id);
  await setAlert(false);
}

// ---------- timer ----------
async function tick() {
  await updateBadge();
  const s = await getSettings();
  if (s.pausedUntil && s.pausedUntil <= Date.now()) await saveSettings({ pausedUntil: 0 });
  if (s.mutedUntil && s.mutedUntil <= Date.now()) await saveSettings({ mutedUntil: 0 });
  const auto = await refreshAutoMute();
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
  // Muted (by hand or automatically): keep counting, show the reminder once it's over.
  const held = isMuted(s) || !!auto;

  if (stretchMin >= s.stretchEvery) {
    if (!held) {
      await remind('stretch');
      postureMin = 0;
      stretchMin = 0;
    }
  } else if (postureMin >= s.postureEvery) {
    if (!held) {
      await remind('posture', st.messageIndex);
      postureMin = 0;
      st.messageIndex = (st.messageIndex + 1) % POSTURE_MESSAGES.length;
    }
  }
  await saveState({ postureMin, stretchMin, idleMin: 0, messageIndex: st.messageIndex });
}

// ---------- reminders ----------
function content(kind, s, messageIndex = 0) {
  if (kind === 'posture') return { title: 'Posture check', message: POSTURE_MESSAGES[messageIndex % POSTURE_MESSAGES.length] };
  const areas = Object.entries(s.pain).filter(([, v]) => v > 0).map(([k]) => AREA_NAMES[k]);
  return {
    title: 'Time for a 2-minute stretch',
    message: areas.length
      ? `${s.stretchesPerBreak} gentle seated stretches for your ${areas.join(', ')}.`
      : `${s.stretchesPerBreak} gentle seated stretches.`,
  };
}

/**
 * Show a reminder at the user's chosen strength:
 *  gentle     – system notification only
 *  noticeable – notification + chime + orange "!" on the toolbar icon
 *  strong     – small card in the corner of the page you're on (never takes focus) + chime + "!" badge
 */
async function remind(kind, messageIndex = 0, { test = false } = {}) {
  const s = await getSettings();
  const c = content(kind, s, messageIndex);
  if (!test) await bumpStat(kind === 'posture' ? 'postureShown' : 'breaksShown');
  if (!test) await chrome.storage.session.set({ showing: kind });
  if (s.chime && s.alertStyle !== 'gentle') playChime();
  if (s.alertStyle !== 'gentle') await setAlert(true);
  if (s.alertStyle === 'strong' && (await showToast(kind, c))) return;
  await notify(kind, c, s.alertStyle === 'gentle' ? s.chime : false);
}

async function notify(kind, c, withSystemSound) {
  await chrome.notifications.create(`${kind}-${Date.now()}`, {
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: c.title,
    message: c.message,
    buttons: kind === 'posture' ? [{ title: 'Sitting up ✓' }, { title: 'Stretch now' }] : [{ title: 'Start' }, { title: 'Snooze 10 min' }],
    requireInteraction: true,
    silent: !withSystemSound,
    priority: 2,
  });
}

// ---------- in-page card ----------
// The card lives in the active tab. If you switch tabs, it moves with you.
async function injectToast(tabId, payload) {
  try {
    const [r] = await chrome.scripting.executeScript({ target: { tabId }, func: toastMain, args: [payload] });
    return r?.result === 'ok';
  } catch {
    return false; // chrome:// pages, the new-tab page, the Web Store, PDFs…
  }
}
// The icon is embedded as a data URL: web pages can't load files from inside the extension.
let iconData;
async function toastIcon() {
  if (!iconData) {
    const buf = new Uint8Array(await (await fetch(chrome.runtime.getURL('icons/icon48.png'))).arrayBuffer());
    let bin = '';
    for (const b of buf) bin += String.fromCharCode(b);
    iconData = `data:image/png;base64,${btoa(bin)}`;
  }
  return iconData;
}
async function showToast(kind, c) {
  await hideToast();
  let tab;
  try { [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true }); } catch {}
  if (!tab?.id) return false;
  const payload = { kind, title: c.title, msg: c.message, jokes: SNOOZE_JOKES, icon: await toastIcon() };
  if (!(await injectToast(tab.id, payload))) return false;
  await chrome.storage.session.set({ toastTab: tab.id, toastPayload: payload });
  return true;
}
async function hideToast() {
  const { toastTab } = await chrome.storage.session.get('toastTab');
  await chrome.storage.session.remove(['toastTab', 'toastPayload']);
  if (toastTab != null) await injectToast(toastTab, { remove: true });
}
async function moveToast(tabId) {
  const { toastTab, toastPayload } = await chrome.storage.session.get(['toastTab', 'toastPayload']);
  if (toastTab == null || tabId == null || toastTab === tabId) return;
  if (await injectToast(tabId, toastPayload)) {
    await injectToast(toastTab, { remove: true });
    await chrome.storage.session.set({ toastTab: tabId });
  }
}
// Switch tabs or windows: the card comes with you.
chrome.tabs.onActivated.addListener(({ tabId }) => moveToast(tabId));
chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, windowId });
    if (tab) await moveToast(tab.id);
  } catch {}
});
// A page that reloads or navigates loses the card: put it back.
// A newly opened tab you're looking at gets it once its page has loaded.
chrome.tabs.onUpdated.addListener(async (tabId, info, tab) => {
  if (info.status !== 'complete') return;
  const { toastTab, toastPayload } = await chrome.storage.session.get(['toastTab', 'toastPayload']);
  if (!toastPayload) return;
  if (toastTab === tabId) await injectToast(tabId, toastPayload);
  else if (tab.active) await moveToast(tabId);
});

// Open the stretch break inside the toolbar popup, so the person stays on their page.
// Falls back to a separate window if the popup can't be opened.
async function startBreak({ manual }) {
  await chrome.storage.session.remove('activeBreak'); // a new break starts fresh
  await chrome.storage.session.set({ startBreakInPopup: { manual } });
  try {
    const win = await chrome.windows.getLastFocused({ windowTypes: ['normal'] });
    await chrome.windows.update(win.id, { focused: true });
    await chrome.action.openPopup({ windowId: win.id });
  } catch (e) {
    console.warn('SitWell: popup unavailable, opening a window instead', e);
    await chrome.storage.session.remove('startBreakInPopup');
    await openBreak({ manual });
  }
}

// One place that handles every response, whether it came from a card or a notification.
async function respond(kind, action) {
  await setAlert(false);
  await chrome.storage.session.remove('showing');
  if (kind === 'posture') {
    if (action === 'ack' || action === 'stretch') await bumpStat('postureAck');
    if (action === 'stretch') await startBreak({ manual: true });
  } else {
    if (action === 'start') {
      await chrome.alarms.clear(SNOOZE); // changed their mind after snoozing
      await startBreak({ manual: false });
    }
    if (action === 'snooze') chrome.alarms.create(SNOOZE, { delayInMinutes: 10 });
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.target === 'offscreen') return;
  if (msg?.type === 'respond') {
    (async () => {
      // After Snooze the card stays a few seconds for the joke and closes itself.
      if (msg.action === 'snooze') await chrome.storage.session.remove(['toastTab', 'toastPayload']);
      else await hideToast();
      await respond(msg.kind, msg.action);
      sendResponse({ ok: true });
    })();
    return true;
  }
  if (msg?.type === 'snooze') {
    // From the stretch-break screen in the popup.
    (async () => {
      if (msg.cancel) await chrome.alarms.clear(SNOOZE);
      else {
        chrome.alarms.create(SNOOZE, { delayInMinutes: 10 });
        await chrome.storage.session.remove('activeBreak');
        await setAlert(false);
      }
      sendResponse({ ok: true });
    })();
    return true;
  }
  if (msg?.type === 'dismiss') {
    (async () => {
      await chrome.storage.session.remove(['toastTab', 'toastPayload', 'showing']);
      await setAlert(false);
    })();
    return;
  }
  if (msg?.type === 'media' && sender.tab?.id != null) {
    (async () => {
      const { media = {} } = await chrome.storage.session.get('media');
      if (msg.call || msg.share) media[sender.tab.id] = { call: msg.call, share: msg.share };
      else delete media[sender.tab.id];
      await chrome.storage.session.set({ media });
      await refreshAutoMute();
    })();
    return;
  }
  if (msg?.type === 'mute') {
    const mutedUntil = msg.minutes ? Date.now() + msg.minutes * 60000 : 0;
    saveSettings({ mutedUntil }).then(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg?.type === 'test' && msg.local) {
    // Test from the Settings page: it draws the card itself (Chrome won't inject into extension pages).
    (async () => {
      const s = await getSettings();
      if (s.alertStyle !== 'strong') return sendResponse({ local: false });
      if (s.chime) playChime();
      const c = content(msg.kind, s, Math.floor(Math.random() * POSTURE_MESSAGES.length));
      sendResponse({ local: true, payload: { kind: msg.kind, title: c.title, msg: c.message, jokes: SNOOZE_JOKES, icon: await toastIcon() } });
    })();
    return true;
  }
  if (msg?.type === 'test') {
    remind(msg.kind, Math.floor(Math.random() * POSTURE_MESSAGES.length), { test: true }).then(() => sendResponse({ ok: true }));
    return true;
  }
});

chrome.notifications.onButtonClicked.addListener(async (id, btn) => {
  chrome.notifications.clear(id);
  if (id.startsWith('posture-')) await respond('posture', btn === 0 ? 'ack' : 'stretch');
  else if (id.startsWith('snoozed-')) await respond('stretch', 'start');
  else if (id.startsWith('stretch-')) {
    await respond('stretch', btn === 0 ? 'start' : 'snooze');
    if (btn === 1) {
      chrome.notifications.create(`snoozed-${Date.now()}`, {
        type: 'basic', iconUrl: 'icons/icon128.png', title: 'Snoozed for 10 min 😴',
        message: SNOOZE_JOKES[Math.floor(Math.random() * SNOOZE_JOKES.length)], silent: true, priority: 0,
        buttons: [{ title: 'Fine, I’ll stretch →' }],
      });
    }
  }
});
chrome.notifications.onClicked.addListener(async (id) => {
  chrome.notifications.clear(id);
  if (id.startsWith('posture-')) await respond('posture', 'ack');
  else if (id.startsWith('stretch-')) await respond('stretch', 'start');
});
chrome.notifications.onClosed.addListener(async (id, byUser) => {
  if (byUser) {
    await setAlert(false);
    await chrome.storage.session.remove('showing');
  }
});

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === TICK) await tick();
  if (a.name === SNOOZE) {
    const s = await getSettings();
    if (!s.enabled || s.pausedUntil > Date.now()) return;
    // Snooze ran out during a meeting or mute: try again in 2 minutes.
    if (isMuted(s) || (await refreshAutoMute())) chrome.alarms.create(SNOOZE, { delayInMinutes: 2 });
    else await remind('stretch');
  }
});

// Keyboard shortcut (default Alt+Shift+M / Option+Shift+M): mute for 1 hour, or unmute.
chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'toggle-mute') return;
  const s = await getSettings();
  await saveSettings({ mutedUntil: isMuted(s) ? 0 : Date.now() + 60 * 60000 });
});

// Leaving or reloading a meeting page ends that call; if a call is still going, the page reports it again.
chrome.tabs.onUpdated.addListener(async (tabId, info) => {
  if (info.status !== 'loading' && !info.url) return;
  const { media = {} } = await chrome.storage.session.get('media');
  if (!media[tabId]) return;
  delete media[tabId];
  await chrome.storage.session.set({ media });
  await refreshAutoMute();
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const { media = {} } = await chrome.storage.session.get('media');
  if (media[tabId]) {
    delete media[tabId];
    await chrome.storage.session.set({ media });
    await refreshAutoMute();
  }
});

chrome.windows.onRemoved.addListener(async (id) => {
  const { breakWindowId } = await chrome.storage.session.get('breakWindowId');
  if (id === breakWindowId) await chrome.storage.session.remove('breakWindowId');
});

ensureAlarm();
