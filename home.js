/* Home screen: the fan of real simulation cards in the hero, then (below it) a drifting card wall, a catalogue with a class toggle and chapter tree,
   coloured bands, a manifesto and the footer. Built from window.PhysicaSims so the counts are always true. Plain DOM (no innerHTML);
   motion is driven by one passive scroll listener and is switched off for reduced-motion users. */
(() => {
'use strict';
const L = document.getElementById('landing'), sims = window.PhysicaSims || [];
if (!L || !sims.length || L.querySelector('.home-sections')) return;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '__HOME_CSS__'; document.head.append(css);
const jump = id => document.getElementById('landing-go')?.dispatchEvent(new CustomEvent('physica-jump-go', { detail: id }));
const SUB = { physics: 'Physics', chemistry: 'Chemistry', botany: 'Botany', zoology: 'Zoology' };
const COL = { 8: 'teal', 9: 'orange', 10: 'indigo', 11: 'magenta', 12: 'navy' };
const NEW = new Set(('c8-circuit c8-magnet c8-solenoid c8-force-on-wire c8-heating-effect c8-hooke c8-pendulum c8-forces c8-pressure-depth c8-hydraulic-lift c9-forces c9-kinematics c9-circular-motion c9-wave c9-work-angle c9-lever').split(' '));
const spread = (list, n) => list.length <= n ? list.slice() : Array.from({ length: n }, (_, i) => list[Math.floor(i * list.length / n)]);
// a portrait card: flat colour top with the simulation picture, white strip with a small label and a bold title
function card(s, cls) {
  const b = el('button', 'pc ' + (cls || '') + ' k-' + COL[s.grade]); b.type = 'button'; b.onclick = () => jump(s.id);
  const t = el('span', 'ft'), img = new Image(); img.alt = ''; img.width = 480; img.height = 252; img.loading = 'lazy'; img.decoding = 'async'; img.src = '/thumbs/' + s.id + '.webp'; img.onerror = () => img.remove(); t.append(img);
  const f = el('span', 'fb'), lab = el('small', '', 'Interactive · Class ' + s.grade); if (NEW.has(s.id)) lab.append(el('em', '', 'NEW!'));
  f.append(lab, el('b', '', s.title)); b.append(t, f); return b;
}
// ---- playful title: each letter is its own span (bounces on hover or tap); the h1 keeps its plain text name for screen readers
{ const h = document.getElementById('landing-title'); if (h && !h.querySelector('.tl')) { const t = h.textContent.trim(); h.setAttribute('aria-label', t); h.textContent = ''; [...t].forEach((ch, i) => { const s = el('span', 'tl', ch); s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); h.append(s) });
  const hop = e => { const s = e.target.closest && e.target.closest('.tl'); if (!s || calm || s.classList.contains('hop')) return; s.classList.add('hop'); s.addEventListener('animationend', () => s.classList.remove('hop'), { once: true }) }; h.addEventListener('pointerover', hop); h.addEventListener('pointerdown', hop) } }
// ---- hero fan
const fan = document.getElementById('home-fan'), hero = document.getElementById('home-hero'), tog = [...document.querySelectorAll('.home-toggle button')];
let grade = 11; try { const g = JSON.parse(localStorage.getItem('physica-start') || '{}').grade; if (g >= 8 && g <= 12) grade = g } catch {}
function paintFan() {
  if (!fan) return; fan.replaceChildren(); for (const b of tog) b.setAttribute('aria-pressed', String(Number(b.dataset.g) === grade));
  const narrow = innerWidth < 700, n = narrow ? 7 : 11, list = spread(sims.filter(s => s.grade === grade && s.subject === 'physics').concat(sims.filter(s => s.grade === grade && s.subject !== 'physics')).slice(0, 60), n), span = narrow ? 64 : 72;
  list.forEach((s, i) => { const c = card(s, 'fc'); c.style.setProperty('--a', (list.length < 2 ? 0 : -span / 2 + i * span / (list.length - 1)).toFixed(1) + 'deg'); c.style.setProperty('--s', list.length < 2 ? '0' : ((i - (list.length - 1) / 2) / ((list.length - 1) / 2)).toFixed(2)); c.style.setProperty('--cw', narrow ? '112px' : 'clamp(130px,13.5vw,176px)'); c.style.zIndex = String(10 - Math.abs(i - (list.length - 1) / 2) | 0); c.style.animationDelay = (i * 45) + 'ms'; fan.append(c) });
}
for (const b of tog) b.onclick = () => { grade = Number(b.dataset.g); try { localStorage.setItem('physica-start', JSON.stringify({ subject: 'physics', grade })) } catch {} paintFan() };
paintFan(); addEventListener('resize', (() => { let w = innerWidth; return () => { if ((w < 700) !== (innerWidth < 700)) { w = innerWidth; paintFan() } } })());
// ---- sections
const root = el('div', 'home-sections');
const sec = (cls, pill) => { const s = el('section', 'hs ' + cls), w = el('div', 'hw'); s.append(w); if (pill) w.append(typed(pill)); root.append(s); return w };
function typed(text) { const p = el('p', 'hpill'); p.dataset.t = text; p.textContent = calm ? text : ''; return p }
const head = (w, text, lead) => { w.append(el('h2', 'hh rv', text)); if (lead) w.append(el('p', 'hl rv', lead)) };
// 1. statement + a real simulation in a wide rounded frame that straightens on scroll
{ const w = sec('hs-plain'); head(w, 'Don’t just read it. Push it, pour it, break it.', 'Every Physica simulation lets you change the numbers and watch the result at once, with goals to reach and a Theory button for the formula.');
  const fr = el('div', 'hframe rv'), inner = el('div', 'hframe-in'), pr = sims.find(s => s.id === 'projectile') || sims[0], img = new Image(); img.alt = 'A Physica simulation'; img.width = 480; img.height = 252; img.sizes = '(max-width:700px) 92vw, 1100px'; img.srcset = '/thumbs/' + pr.id + '.webp 480w, /thumbs/' + pr.id + '-lg.webp 1600w'; img.src = '/thumbs/' + pr.id + '.webp'; img.loading = 'lazy'; img.decoding = 'async'; img.onerror = () => img.remove(); inner.append(img); fr.append(inner); w.append(fr) }
// 2. orange band
{ const w = sec('hs-band k-orange'); head(w, 'Made for classrooms.', 'On the board, a laptop, a tablet or a phone. No ads, no tracking.'); const r = el('div', 'hbtns'); const a = el('a', 'hbtn', 'Physica for schools'); a.href = 'schools.html'; const b = el('button', 'hbtn alt', 'Try a simulation'); b.type = 'button'; b.onclick = () => jump('projectile'); r.append(a, b); w.append(r) }
// 3. drifting wall
{ const w = sec('hs-wall', 'Over ' + (Math.floor(sims.length / 10) * 10) + ' simulations'); head(w, 'A whole lab in your pocket.'); const wall = el('div', 'hwall'), pick = spread(sims, 30);
  for (let c = 0; c < 5; c++) { const col = el('div', 'hcol'); col.dataset.sp = String([.1, .28, .05, .22, .14][c]); for (let i = c; i < pick.length; i += 5) col.append(card(pick[i], 'dim')); wall.append(col) } w.append(wall) }
// 4. catalogue
{ const w = sec('hs-cat', 'Browse by class and chapter'); head(w, 'Find the simulation for tomorrow’s lesson.'); const box = el('div', 'hcat'), side = el('div', 'hside'), main = el('div', 'hmain'), cnt = el('p', 'hcount'), grid = el('div', 'hgrid'), more = el('button', 'hbtn alt', 'Show more'); more.type = 'button';
  let g = grade, sub = 'physics', chap = '', shown = 15;
  const chaptersOf = () => { const m = new Map(); for (const s of sims) if (s.grade === g && s.subject === sub && !m.has(s.chapter)) m.set(s.chapter, s.chapterNo || 99); return [...m].sort((a, b) => a[1] - b[1]).map(x => x[0]) };
  const list = () => sims.filter(s => s.grade === g && s.subject === sub && (!chap || s.chapter === chap));
  function paint() { const l = list(); side.replaceChildren();
    const gr = el('div', 'hlevel'); for (const x of [8, 9, 10, 11, 12]) { const b = el('button', '', String(x)); b.type = 'button'; b.setAttribute('aria-pressed', String(x === g)); b.onclick = () => { g = x; chap = ''; shown = 15; paint() }; gr.append(b) } side.append(el('p', 'hlab', 'Class'), gr);
    const su = el('div', 'hsubs'); for (const k of Object.keys(SUB)) { if (!sims.some(s => s.grade === g && s.subject === k)) continue; const b = el('button', '', SUB[k]); b.type = 'button'; b.setAttribute('aria-pressed', String(k === sub)); b.onclick = () => { sub = k; chap = ''; shown = 15; paint() }; su.append(b) } side.append(el('p', 'hlab', 'Subject'), su);
    const ul = el('div', 'hchaps'); for (const c of [''].concat(chaptersOf())) { const b = el('button', '', c || 'All chapters'); b.type = 'button'; b.setAttribute('aria-pressed', String(c === chap)); b.onclick = () => { chap = c; shown = 15; paint() }; ul.append(b) } side.append(el('p', 'hlab', 'Chapter'), ul);
    cnt.textContent = SUB[sub] + ' · Class ' + g + ' · ' + l.length + ' simulations'; grid.replaceChildren(...l.slice(0, shown).map(s => card(s))); more.hidden = l.length <= shown }
  more.onclick = () => { shown += 15; paint() }; main.append(cnt, grid, more); box.append(side, main); w.append(box); paint(); w.parentElement.__paint = paint }
// 5. teal band with a flat icon
{ const w = sec('hs-band k-teal'), row = el('div', 'hsplit'); const ic = el('div', 'hgoal'), gs = sims.find(x => x.id === 'c8-heating-effect') || sims[0], gi = new Image(); gi.alt = ''; gi.width = 480; gi.height = 252; gi.loading = 'lazy'; gi.decoding = 'async'; gi.src = '/thumbs/' + gs.id + '.webp'; gi.onerror = () => gi.remove();
  const gl = el('ul', 'hlearn'); for (const t of ['See a coil warm up a beaker of water', 'Find why double the current gives four times the heat', 'Test it with current, resistance and time']) gl.append(el('li', '', t));
  ic.append(gi, el('p', 'hgoal-line', 'Goal: make the water boil (100 °C)'), el('div', 'hgoal-chips', ''), el('p', 'hlearn-h', 'What you will learn'), gl); ic.querySelector('.hgoal-chips').append(el('span', '', '∑ Theory'), el('span', '', 'Hint'), el('span', 'on', 'Goal 1 of 3')); const tx = el('div'); tx.append(el('h2', 'hh rv', 'Goals, hints and a Theory button.'), el('p', 'hl rv', 'Each simulation starts with three lines on what you will learn, sets a small challenge, and keeps the formula one tap away, so kids play first and learn the maths second.')); row.append(ic, tx); w.append(row) }
// 6. navy band with media rows
{ const w = sec('hs-band k-navy'); head(w, 'Simulate. Teach. Compete.'); const rows = [['Simulate', 'Move the sliders, drag the handles, and see forces, fields and reactions respond live, in 2D or an Ultra-Realistic view.', 'k-pink', 'projectile'], ['Teach', 'Full screen for the classroom board, plain-language labels, goals and a Theory button for the board work.', 'k-orange', 'c9-doppler'], ['Compete', 'Rank mode: JEE Main and NEET chapters, formulas, previous-year questions and mock tests.', 'k-green', 'doubleslit']];
  rows.forEach(([t, d, k, id], i) => { const r = el('div', 'hrow' + (i % 2 ? ' flip' : '')), x = el('div'); x.append(el('h3', '', t), el('p', '', d)); const m = el('div', 'hmedia ' + k), im = new Image(); im.alt = ''; im.width = 480; im.height = 252; im.loading = 'lazy'; im.src = '/thumbs/' + id + '.webp'; im.onerror = () => im.remove(); m.append(im); r.append(x, m); w.append(r) }) }
// 7. manifesto
{ const w = sec('hs-man'), c = el('div', 'hman rv'); const p = el('p'); for (const [t, u] of [['Science is not a list of facts. ', 0], ['It is a thing you do with your hands.', 1], [' Physica gives every child a lab bench: ', 0], ['in the browser, on any phone', 1], [', with nothing to install.', 0]]) { const s = el(u ? 'mark' : 'span', '', t); p.append(s) } c.append(p); w.append(c) }
// 8. footer
{ const f = el('footer', 'hfoot'), w = el('div', 'hw hcols'); const col = (h, links) => { const c = el('div'); c.append(el('h3', '', h)); for (const [t, u] of links) { const a = el('a', '', t); a.href = u; c.append(a) } return c };
  const brand = el('div'); const bm = el('b', 'hfb', 'PHYSICA'); const wa = el('a', 'hbtn', 'Follow on WhatsApp'); wa.href = 'https://whatsapp.com/channel/0029Vb9WsMvHFxOv9V2Lv02y'; wa.target = '_blank'; wa.rel = 'noopener noreferrer'; brand.append(bm, el('p', '', 'Interactive science for Class 8 to 12, the classroom board and JEE · NEET practice.'), wa);
  w.append(brand, col('Learn', [8, 9, 10, 11, 12].map(g => ['Class ' + g, 'class-' + g + '-simulations.html'])), col('Explore', [['All simulations', 'simulations.html'], ['JEE Main chapters', 'jee-main-chapters.html'], ['For schools', 'schools.html']]), col('About', [['About', 'about.html'], ['Help & queries', 'help.html'], ['Terms', 'terms.html'], ['Privacy', 'privacy.html']])); f.append(w); root.append(f) }

L.append(root);
// ---- header that appears once the hero has scrolled away, scroll-driven hero and wall, reveal, typing
const bar = el('header', 'hbar'), bb = el('a', 'hbrand'); bb.href = '#'; bb.append(Object.assign(new Image(), { src: 'icons/phy.svg', width: 30, height: 30, alt: '' }), document.createTextNode('PHYSICA')); bb.onclick = e => { e.preventDefault(); L.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }) };
const bn = el('nav', 'hbnav'); for (const [t, u] of [['Classroom Demo', '/?demo=forces#c8-forces'], ['Simulations', 'simulations.html'], ['For schools', 'schools.html'], ['JEE Main', 'jee-main-chapters.html'], ['About', 'about.html'], ['Contact', 'contact.html']]) { const a = el('a', '', t); a.href = u; bn.append(a) } const go = el('button', 'hbtn', 'Open the lab'); go.type = 'button'; go.onclick = () => jump('projectile'); bar.append(bb, bn, go); L.prepend(bar);
const cols = [...root.querySelectorAll('.hcol')], frame = root.querySelector('.hframe');
let tick = 0;
/* Scroll work runs only for the parts that are on screen (hero, wall, frame), reads before writes: no layout thrash on slow tablets. */
const vis = new Map(); const wall = cols[0] && cols[0].closest('.hs-wall');
if ('IntersectionObserver' in window) { const vio = new IntersectionObserver(es => { for (const e of es) vis.set(e.target, e.isIntersecting) }, { rootMargin: '150px 0px' }); for (const t of [hero, wall, frame]) if (t) { vis.set(t, true); vio.observe(t) } }
const seen = t => !t || vis.get(t) !== false;
function frameUpdate() { tick = 0; const y = L.scrollTop, h = hero ? hero.offsetHeight : 600, p = Math.max(0, Math.min(1, y / (h * .75)));
  if (hero && seen(hero)) hero.style.setProperty('--p', p.toFixed(3));
  if (!calm) { const vh = innerHeight, tf = [];
    if (seen(wall)) for (const c of cols) { const r = c.parentElement.getBoundingClientRect(); tf.push((-(r.top + r.height / 2 - vh / 2) * Number(c.dataset.sp)).toFixed(1)) }
    const k = frame && seen(frame) ? Math.max(0, Math.min(1, (frame.getBoundingClientRect().top - vh * .15) / (vh * .7))).toFixed(3) : null;
    tf.forEach((v, i) => { cols[i].style.transform = 'translateY(' + v + 'px)' }); if (k !== null) frame.style.setProperty('--k', k) } }
if (!calm) L.addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(frameUpdate) }, { passive: true }); frameUpdate();
const io = 'IntersectionObserver' in window && new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const t = e.target; t.classList.add('in'); if (t.dataset.t && !t.textContent) type(t); io.unobserve(t) } }, { root: L, rootMargin: '0px 0px -8% 0px' });
function type(p) { const s = p.dataset.t; let i = 0; (function step() { p.textContent = s.slice(0, ++i); if (i < s.length) setTimeout(step, 28) })() }
let ri = 0; for (const e of [...L.querySelectorAll('.land-mode')].concat([...root.querySelectorAll('.rv,.hpill,.hs-wall .pc,.hrow')])) { if (io && !calm) { e.classList.add('rvh'); e.style.transitionDelay = (ri++ % 4) * 70 + 'ms'; io.observe(e) } else { e.classList.add('in'); if (e.dataset.t) e.textContent = e.dataset.t } }
})();
