/* Home screen sections under the Welcome hero: class cards, a wall of featured simulations, two coloured bands and the footer.
   Loaded after the page is up (see sim-ux.js); built from window.PhysicaSims so the counts are always true. Plain DOM, no innerHTML. */
(() => {
'use strict';
const L = document.getElementById('landing'), sims = window.PhysicaSims || [];
if (!L || !sims.length || L.querySelector('.home-sections')) return;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e };
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '__HOME_CSS__'; document.head.append(css);
const jump = id => document.getElementById('landing-go')?.dispatchEvent(new CustomEvent('physica-jump-go', { detail: id }));
const byId = id => sims.find(s => s.id === id);
const level = s => (s.kidGoal || (s.controls || []).length >= 5 || s.grade >= 12) ? 'Challenge' : 'Basic';
const SUB = { physics: 'Physics', chemistry: 'Chemistry', botany: 'Botany', zoology: 'Zoology' };
const root = el('div', 'home-sections');
const section = (cls, title, lead) => { const s = el('section', 'home-sec ' + cls), w = el('div', 'home-wrap'); s.append(w); if (title) w.append(el('h2', '', title)); if (lead) w.append(el('p', 'home-lead', lead)); root.append(s); return w };
function card(s) {
  const a = el('button', 'home-card c' + s.grade); a.type = 'button'; a.onclick = () => jump(s.id);
  const t = el('span', 'home-thumb'), img = new Image(); img.alt = ''; img.width = 480; img.height = 252; img.loading = 'lazy'; img.src = '/thumbs/' + s.id + '.webp'; img.onerror = () => img.remove(); t.append(img);
  const body = el('span', 'home-body'), tags = el('span', 'home-tags'); tags.append(el('i', '', 'Class ' + s.grade), el('i', '', level(s)));
  body.append(tags, el('b', '', s.title), el('small', '', SUB[s.subject] + ' · ' + s.chapter)); a.append(t, body); return a;
}
// 1. classes
{ const w = section('home-classes', 'Pick your class', 'Every simulation is free and opens in one tap. No sign-up.'), row = el('div', 'home-classrow');
  for (const g of [8, 9, 10, 11, 12]) { const n = sims.filter(s => s.grade === g).length, first = sims.find(s => s.grade === g && s.subject === 'physics') || sims.find(s => s.grade === g);
    const b = el('button', 'home-class c' + g); b.type = 'button'; b.append(el('b', '', 'Class ' + g), el('span', '', n + ' simulations')); b.onclick = () => first && jump(first.id); row.append(b) }
  w.append(row) }
// 2. featured wall
{ const ids = ['projectile', 'c8-heating-effect', 'c9-lever', 'c10-glass-slab', 'doubleslit', 'pendulum', 'c9-doppler', 'c10-electric-power', 'bio-cell-explorer', 'chem-mole-concept', 'buoyancy', 'c8-sea-breeze'], list = ids.map(byId).filter(Boolean),
    w = section('home-wall', 'Try one right now', 'Drag, push, pour and watch what happens. Each simulation has goals, hints and a Theory button.'), g = el('div', 'home-grid');
  for (const s of list) g.append(card(s)); w.append(g); const more = el('a', 'home-btn alt', 'Browse all ' + sims.length + ' simulations'); more.href = 'simulations.html'; w.append(el('p', 'home-more')); w.lastChild.append(more) }
// 3. bands
{ const w = section('home-band pink', 'Made for classrooms'), ul = el('ul', 'home-points');
  for (const t of ['Works on the board, a laptop, a tablet and a phone', 'Plain-language goals and "What you’ll learn" lines in every simulation', 'No ads, no tracking, no third-party requests']) ul.append(el('li', '', t));
  w.append(ul); const b = el('a', 'home-btn', 'Physica for schools'); b.href = 'schools.html'; w.append(b) }
{ const w = section('home-band teal', 'Practising for JEE Main or NEET?', 'Chapter notes, formulas, previous-year questions and mock tests, in Rank mode.'), b = el('button', 'home-btn', 'Open Rank mode'); b.type = 'button'; b.onclick = () => document.querySelector('[data-testid=mode-rank]')?.click(); w.append(b) }
// 4. footer
{ const f = el('footer', 'home-foot'), w = el('div', 'home-wrap home-cols');
  const col = (h, links) => { const c = el('div'); c.append(el('h3', '', h)); for (const [t, u] of links) { const a = el('a', '', t); a.href = u; c.append(a) } return c };
  const brand = el('div'); brand.append(el('b', 'home-fbrand', 'PHYSICA'), el('p', '', 'Free interactive science for Class 8 to 12, the classroom board and JEE · NEET practice.'));
  w.append(brand, col('Learn', [8, 9, 10, 11, 12].map(g => ['Class ' + g, 'class-' + g + '-simulations.html'])), col('Explore', [['All simulations', 'simulations.html'], ['JEE Main chapters', 'jee-main-chapters.html'], ['For schools', 'schools.html']]), col('About', [['About', 'about.html'], ['Help & queries', 'help.html'], ['Terms', 'terms.html'], ['Privacy', 'privacy.html']]));
  f.append(w); root.append(f) }
L.append(root);
})();
