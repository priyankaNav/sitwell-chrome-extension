// Small reminder card shown inside the page you're on, in the bottom-right corner.
// It never takes keyboard focus or blocks the page: keep working and click when you're ready.
// This function is injected with chrome.scripting.executeScript, so it must be self-contained.
export function toastMain(p) {
  const ID = 'sitwell-toast-host';
  const old = document.getElementById(ID);
  if (old) old.remove();
  if (p.remove) return 'removed';
  if (document.fullscreenElement) return 'fullscreen'; // a full-screen video would hide it

  const host = document.createElement('div');
  host.id = ID;
  host.style.cssText = 'all:initial;position:fixed;right:20px;bottom:20px;z-index:2147483647;';
  (document.body || document.documentElement).appendChild(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
      .card { width: 340px; background: #fff; color: #1f2421; border: 2px solid #1f7a6b; border-radius: 14px; padding: 14px 16px 12px;
        box-shadow: 0 14px 36px rgba(0,0,0,.18); animation: in .35s ease-out; position: relative; }
      @media (prefers-color-scheme: dark) { .card { background: #1e2321; color: #e8ebe9; border-color: #4cc2a9; } .muted, .link, .x { color: #9aa29e !important; } }
      @keyframes in { from { transform: translateY(16px); opacity: 0; } to { transform: none; opacity: 1; } }
      .head { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; padding-right: 18px; }
      .head img { width: 30px; height: 30px; border-radius: 7px; }
      .title { font-size: 15px; font-weight: 700; }
      .msg { font-size: 14px; line-height: 1.4; margin: 4px 0 12px; }
      .row { display: flex; gap: 8px; align-items: center; }
      button { font: inherit; font-size: 13px; border-radius: 8px; padding: 8px 10px; cursor: pointer; border: 1px solid #e6e3dc; background: #fff; color: #1f2421; }
      button.primary { flex: 1; background: #1f7a6b; border-color: #1f7a6b; color: #fff; font-weight: 600; }
      button.ghost { flex: 1; }
      .link { border: none; background: none; color: #6b716d; padding: 8px 6px; }
      .x { position: absolute; top: 8px; right: 8px; border: none; background: none; color: #6b716d; font-size: 16px; padding: 2px 6px; line-height: 1; }
      .muted { font-size: 11px; color: #6b716d; text-align: right; margin-top: 6px; min-height: 13px; }
    </style>
    <div class="card" role="status" aria-live="polite">
      <button class="x" title="Dismiss">×</button>
      <div class="head"><img alt="" /><div class="title"></div></div>
      <div class="msg"></div>
      <div class="row"></div>
      <div class="muted"></div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  $('img').src = p.icon;
  $('.title').textContent = p.title;
  $('.msg').textContent = p.msg;
  const send = (action) => chrome.runtime.sendMessage({ type: 'respond', kind: p.kind, action, fromToast: true }).catch(() => {});
  const close = () => host.remove();
  const btn = (label, cls, onClick) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.className = cls;
    b.tabIndex = -1; // never pull focus from what you're typing
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', onClick);
    $('.row').appendChild(b);
    return b;
  };
  $('.x').tabIndex = -1;
  $('.x').addEventListener('mousedown', (e) => e.preventDefault());
  $('.x').addEventListener('click', () => { chrome.runtime.sendMessage({ type: 'dismiss' }).catch(() => {}); close(); });

  let timer;
  const countdown = (secs) => {
    clearInterval(timer);
    let left = secs;
    const tick = () => { $('.muted').textContent = left <= 20 ? `Closing in ${left}s` : ''; if (left-- <= 0) { clearInterval(timer); close(); } };
    tick();
    timer = setInterval(tick, 1000);
  };

  if (p.kind === 'posture') {
    btn('Sitting up ✓', 'primary', () => { send('ack'); close(); });
    btn('Stretch now', 'ghost', () => { send('stretch'); close(); });
    countdown(90);
  } else {
    btn('Start 2-min stretch', 'primary', () => { send('start'); close(); });
    btn('Snooze', 'link', () => {
      send('snooze');
      $('.title').textContent = 'Snoozed for 10 min 😴';
      $('.msg').textContent = p.jokes[Math.floor(Math.random() * p.jokes.length)];
      $('.row').innerHTML = '';
      btn('Fine, I’ll stretch →', 'primary', () => { send('start'); close(); });
      countdown(7);
    });
  }
  return 'ok';
}
