import { bumpStat } from './store.js';

// Opens (or focuses) the stretch-break window.
export async function openBreak({ manual = false } = {}) {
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
    width: 440,
    height: 700,
    focused: true,
  });
  await chrome.storage.session.set({ breakWindowId: w.id });
}
