// Passes call / screen-share status from the meeting page to SitWell's background.
let last = '';
window.addEventListener('message', (e) => {
  if (e.source !== window || !e.data?.__sitwell) return;
  const key = `${e.data.call}|${e.data.share}`;
  if (key === last) return;
  last = key;
  chrome.runtime.sendMessage({ type: 'media', call: !!e.data.call, share: !!e.data.share }).catch(() => {});
});
