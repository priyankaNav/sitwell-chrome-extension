// Hidden page that plays the reminder chime (service workers can't play audio).
chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.target !== 'offscreen' || msg.type !== 'chime') return;
  const audio = new Audio(chrome.runtime.getURL('sounds/chime.wav'));
  audio.volume = 0.7;
  audio.play().catch((e) => console.warn('SitWell chime blocked', e));
});
