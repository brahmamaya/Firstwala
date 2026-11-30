/* Physica Notes video: a small "Watch video" button that opens a floating player (like the YouTube mini player) over any page of the app.
   Privacy: nothing from YouTube is loaded until the person taps the button (no thumbnail, no script, no cookie before that); the player is youtube-nocookie.com
   and is removed again when it is closed. A plain "Open on YouTube" link is always there. Window.PhysicaVideo.open() lets other buttons start it. */
(() => {
'use strict';
const ID = '0oTEMTMoXkg', WATCH = 'https://youtu.be/' + ID, TITLE = 'Physica Notes: how it works';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
let box = null;
/* drag the window by its top bar (mouse, pen or finger) and keep it on screen */
function drag(bar, win) {
  let sx = 0, sy = 0, ox = 0, oy = 0, on = false;
  bar.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; on = true; const r = win.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top; bar.setPointerCapture(e.pointerId); win.classList.add('moving') });
  bar.addEventListener('pointermove', e => { if (!on) return; const r = win.getBoundingClientRect(), x = Math.min(Math.max(0, ox + e.clientX - sx), innerWidth - r.width), y = Math.min(Math.max(0, oy + e.clientY - sy), innerHeight - 48); win.style.left = x + 'px'; win.style.top = y + 'px'; win.style.right = 'auto'; win.style.bottom = 'auto' });
  const end = () => { on = false; win.classList.remove('moving') };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
}
function close() { if (!box) return; box.remove(); box = null; document.removeEventListener('keydown', onKey); launcher.hidden = false; launcher.focus?.() }
const onKey = e => { if (e.key === 'Escape') close() };
function open() {
  if (box) return;
  box = el('div', 'pv-win'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', TITLE);
  const bar = el('div', 'pv-bar'), t = el('span', 'pv-title', '▶ ' + TITLE), a = el('a', 'pv-yt', 'Open on YouTube'), x = el('button', 'pv-x', '✕');
  a.href = WATCH; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.dataset.testid = 'pv-youtube';
  x.type = 'button'; x.setAttribute('aria-label', 'Close the video'); x.dataset.testid = 'pv-close'; x.addEventListener('click', close);
  bar.append(t, a, x);
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + ID + '?autoplay=1&rel=0&playsinline=1&modestbranding=1';
  f.title = TITLE; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox');
  const w = el('div', 'pv-frame'); w.append(f); box.append(bar, w); document.body.append(box); drag(bar, box);
  document.addEventListener('keydown', onKey); launcher.hidden = true; x.focus();
}
const launcher = el('button', 'pv-btn', '▶ Watch video'); launcher.type = 'button'; launcher.dataset.testid = 'pv-open'; launcher.setAttribute('aria-label', 'Watch the Physica Notes video'); launcher.addEventListener('click', open);
document.body.append(launcher);
window.PhysicaVideo = { open, close };
})();
