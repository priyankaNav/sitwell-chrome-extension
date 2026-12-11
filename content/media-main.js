// Runs inside meeting sites (Meet, Zoom, Teams, Webex, Slack, Whereby).
// Watches when the page starts or stops using the microphone/camera (a call) or screen sharing,
// and tells SitWell so it can stay quiet. It never touches the audio, video or screen itself.
(() => {
  const md = navigator.mediaDevices;
  if (!md || md.__sitwell) return;
  md.__sitwell = true;
  const call = new Set();
  const share = new Set();

  const report = () => {
    for (const set of [call, share]) for (const t of set) if (t.readyState === 'ended') set.delete(t);
    window.postMessage({ __sitwell: true, call: call.size > 0, share: share.size > 0 }, '*');
  };
  const track = (stream, set) => {
    for (const t of stream.getTracks()) {
      set.add(t);
      t.addEventListener('ended', report);
      const stop = t.stop.bind(t);
      t.stop = () => { stop(); report(); };
    }
    report();
    return stream;
  };
  const wrap = (name, set) => {
    const orig = md[name];
    if (typeof orig !== 'function') return;
    md[name] = function (...args) {
      return orig.apply(this, args).then((s) => track(s, set));
    };
  };
  wrap('getUserMedia', call);
  wrap('getDisplayMedia', share);
  setInterval(() => { if (call.size || share.size) report(); }, 5000);
})();
