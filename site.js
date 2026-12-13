/* Static pages: theme (shared with the app through localStorage physica-theme), mobile-safe theme button, scroll reveal and the live filter on catalogue pages. */
(() => {
'use strict';
const root = document.documentElement; root.classList.add('js');
try { const t = localStorage.getItem('physica-theme'); if (t === 'light' || t === 'dark') root.dataset.theme = t } catch {}
const btn = document.getElementById('themebtn');
const paint = () => { if (btn) { const light = root.dataset.theme === 'light' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: light)').matches); btn.textContent = light ? '☾' : '☀'; btn.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme') } };
if (btn) { paint(); btn.onclick = () => { const light = root.dataset.theme === 'light' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: light)').matches); root.dataset.theme = light ? 'dark' : 'light'; try { localStorage.setItem('physica-theme', root.dataset.theme) } catch {} paint() } }
const els = [...document.querySelectorAll('.reveal')];
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }, { rootMargin: '0px 0px -8% 0px' }); els.forEach(e => io.observe(e)) } else els.forEach(e => e.classList.add('in'));
// catalogue filter: any element with data-filter="level|subject|q" buttons/inputs and cards with data-class / data-subject / data-level / data-text
const cards = [...document.querySelectorAll('.card[data-text]')], out = document.getElementById('count');
if (cards.length) {
  const st = { cls: '', sub: '', lvl: '', q: '' };
  const run = () => { let n = 0; for (const c of cards) { const ok = (!st.cls || c.dataset.class === st.cls) && (!st.sub || c.dataset.subject === st.sub) && (!st.lvl || c.dataset.level === st.lvl) && (!st.q || c.dataset.text.includes(st.q)); c.hidden = !ok; if (ok) n++ } for (const h of document.querySelectorAll('.chsec')) h.hidden = !h.querySelector('.card:not([hidden])'); if (out) out.textContent = n + ' simulation' + (n === 1 ? '' : 's') };
  for (const b of document.querySelectorAll('[data-f]')) b.addEventListener('click', () => { const k = b.dataset.f, v = b.dataset.v; for (const o of document.querySelectorAll(`[data-f="${k}"]`)) o.setAttribute('aria-pressed', String(o === b && st[k] !== v)); st[k] = st[k] === v ? '' : v; if (!st[k]) b.setAttribute('aria-pressed', 'false'); run() });
  const q = document.getElementById('q'); if (q) q.addEventListener('input', () => { st.q = q.value.trim().toLowerCase(); run() });
  run();
}
})();
