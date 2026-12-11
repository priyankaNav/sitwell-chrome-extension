import { bumpStat } from './store.js';

// Opens (or focuses) the stretch-break window.
export async function openBreak({ manual = false } = {}) {
  await chrome.storage.session.remove('alertPending');
  const { breakWindowId } = await chrome.storage.session.get('breakWindowId');
  if (breakWindowId) {
    try {
      await chrome.windows.update(breakWindowId, { focused: true });
      return;
    } catch {
      /* window was closed */
    }
  }
  if (manual) await bumpStat('breaksShown');
  const w = await chrome.windows.create({
    url: chrome.runtime.getURL('break.html'),
    type: 'popup',
    state: 'normal',
    width: 440,
    height: 700,
    focused: true,
  });
  // Don't inherit full screen / maximized from the current window.
  try {
    if (w.state !== 'normal') await chrome.windows.update(w.id, { state: 'normal' });
    const now = await chrome.windows.get(w.id);
    if (now.width > 600 || now.height > 900) await chrome.windows.update(w.id, { width: 440, height: 700 });
  } catch {}
  await chrome.storage.session.set({ breakWindowId: w.id });
}
