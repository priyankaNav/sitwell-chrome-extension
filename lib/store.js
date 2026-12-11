// Everything is stored locally in chrome.storage.local. Nothing is sent anywhere.

export const AREAS = [
  { id: 'neck', label: 'Neck' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'upperBack', label: 'Upper back' },
  { id: 'lowerBack', label: 'Lower back' },
  { id: 'wrists', label: 'Wrists & forearms' },
  { id: 'hips', label: 'Hips & legs' },
];

export const DEFAULT_SETTINGS = {
  enabled: true,
  pausedUntil: 0,
  mutedUntil: 0, // reminders wait (not skipped) until this time
  postureEvery: 25, // active minutes
  stretchEvery: 50, // active minutes
  stretchesPerBreak: 3,
  alertStyle: 'strong', // 'gentle' | 'noticeable' | 'strong'
  chime: true,
  holdInMeetings: true,
  workDays: [1, 2, 3, 4, 5], // 0 = Sunday
  workStart: '09:00',
  workEnd: '18:00',
  pain: { neck: 0, shoulders: 0, upperBack: 0, lowerBack: 0, wrists: 0, hips: 0 },
  safety: { done: false, redFlags: false, acknowledged: false },
  hurt: {}, // stretchId -> times "this hurts" was pressed
};

export const DEFAULT_STATE = {
  postureMin: 0, // active minutes since last posture nudge
  stretchMin: 0, // active minutes since last stretch break
  idleMin: 0,
  messageIndex: 0,
  recent: [], // recently used stretch ids
};

function merge(defaults, saved) {
  const out = { ...defaults, ...saved };
  for (const k of Object.keys(defaults)) {
    const d = defaults[k];
    if (d && typeof d === 'object' && !Array.isArray(d)) out[k] = { ...d, ...(saved?.[k] || {}) };
  }
  return out;
}

export async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return merge(DEFAULT_SETTINGS, settings || {});
}
export async function saveSettings(patch) {
  const next = { ...(await getSettings()), ...patch };
  await chrome.storage.local.set({ settings: next });
  return next;
}
export async function getState() {
  const { state } = await chrome.storage.local.get('state');
  return { ...DEFAULT_STATE, ...(state || {}) };
}
export async function saveState(patch) {
  const next = { ...(await getState()), ...patch };
  await chrome.storage.local.set({ state: next });
  return next;
}

export function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const EMPTY_DAY = { postureShown: 0, postureAck: 0, breaksShown: 0, breaksDone: 0 };

export async function getStats() {
  const { stats } = await chrome.storage.local.get('stats');
  return stats || {};
}
export async function bumpStat(field, n = 1) {
  const stats = await getStats();
  const k = todayKey();
  stats[k] = { ...EMPTY_DAY, ...(stats[k] || {}) };
  stats[k][field] += n;
  // keep ~90 days
  const keys = Object.keys(stats).sort();
  while (keys.length > 90) delete stats[keys.shift()];
  await chrome.storage.local.set({ stats });
}
export function dayStats(stats, d = new Date()) {
  return { ...EMPTY_DAY, ...(stats[todayKey(d)] || {}) };
}
// Streak = consecutive days with at least one finished stretch break.
// Today counts if done; if not done yet today, the streak from yesterday still stands.
export function streak(stats) {
  const d = new Date();
  if (!(stats[todayKey(d)]?.breaksDone > 0)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (stats[todayKey(d)]?.breaksDone > 0) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// ---- schedule ----
function toMin(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}
export function inWorkHours(s, now = new Date()) {
  if (!s.workDays.includes(now.getDay())) return false;
  const m = now.getHours() * 60 + now.getMinutes();
  return m >= toMin(s.workStart) && m < toMin(s.workEnd);
}
// autoMute: reason string when a call or screen share was detected, else null.
export function status(s, now = Date.now(), autoMute = null) {
  if (!s.enabled) return { kind: 'off', text: 'Off' };
  if (s.pausedUntil > now) {
    const t = new Date(s.pausedUntil);
    const sameDay = t.toDateString() === new Date(now).toDateString();
    return {
      kind: 'paused',
      text: sameDay ? `Paused until ${t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'Paused for today',
    };
  }
  if (!inWorkHours(s, new Date(now))) return { kind: 'outside', text: 'Outside your work hours' };
  if (s.mutedUntil > now) {
    const t = new Date(s.mutedUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return { kind: 'muted', text: `Muted until ${t}`, manual: true };
  }
  if (autoMute) return { kind: 'muted', text: `Muted automatically · ${autoMute}` };
  return { kind: 'on', text: 'On' };
}
