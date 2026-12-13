/* Shared page parts for the generated static pages (tools/seo.js, tools/seo-pages.js): header, footer, simulation cards, level/New tags,
   "What you'll learn" lines and related simulations. One place, so every generated page looks and behaves the same (design system: site.css + site.js). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SUBJECT = { physics: 'Physics', chemistry: 'Chemistry', botany: 'Botany', zoology: 'Zoology' };

/* Level and New tags are defined in sim-ux.js (the app); read them from there so the pages can never disagree with the app. */
const uxSrc = fs.readFileSync(path.join(root, 'sim-ux.js'), 'utf8');
const NEW = new Set(new Function('return (' + uxSrc.match(/const NEW = new Set\(([\s\S]*?)\.split\(' '\)\);/)[1] + ')')().split(' '));
const level = s => (s.kidGoal || (s.controls || []).length >= 5 || s.grade >= 12) ? 'Challenge' : 'Basic';
/* "What you'll learn": window.PhysicaLearn from learn-goals.js, evaluated in a sandbox */
const LEARN = (() => { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, 'learn-goals.js'), 'utf8'), { window: w }); return w.PhysicaLearn || {}; })();
const hasThumb = id => fs.existsSync(path.join(root, 'thumbs', id + '.webp'));

/* the same scoring as related() in sim-ux.js: same chapter, same group, same subject and class, shared title words; ties keep list order */
function related(cur, sims, n = 5) {
  const words = t => new Set(String(t).toLowerCase().match(/[a-z]{4,}/g) || []), cw = words(cur.title);
  const score = s => (s.chapter === cur.chapter ? 4 : 0) + (s.group && s.group === cur.group ? 2 : 0) + (s.subject === cur.subject ? 1 : 0) + (s.grade === cur.grade ? 1 : 0) + [...words(s.title)].filter(w => cw.has(w)).length * 2;
  return sims.filter(s => s !== cur && s.subject === cur.subject).map((s, i) => [score(s), -i, s]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, n).map(x => x[2]);
}
/* the Class / level / New tags of one simulation */
const tags = s => `<span class="tag">Class ${s.grade}</span><span class="tag${level(s) === 'Challenge' ? ' ch' : ''}">${level(s)}</span>${NEW.has(s.id) ? '<span class="tag new">New</span>' : ''}`;
/* thumbnail of a simulation card: the picture when thumbs/<id>.webp exists, else the mascot on the class colour */
const thumbImg = (s, eager) => hasThumb(s.id) ? `<img src="/thumbs/${s.id}.webp" width="480" height="252" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>` : '<img class="mas" src="/icons/phy.svg" width="64" height="64" alt="" loading="lazy">';
/* one simulation card (a link); filter=true adds the data-* attributes that site.js filters on */
const card = (s, filter) => `<a class="card c${s.grade}" href="/sim/${s.id}.html"${filter ? ` data-class="${s.grade}" data-subject="${s.subject}" data-level="${level(s).toLowerCase()}" data-text="${esc((s.title + ' ' + s.chapter + ' ' + (SUBJECT[s.subject] || '')).toLowerCase())}"` : ''}><span class="thumb">${thumbImg(s)}<span class="tags">${tags(s)}</span></span><span class="body"><h3>${esc(s.title)}</h3><span class="meta">${esc(s.chapter)}</span></span></a>`;

const NAV = [['/simulations.html', 'Simulations'], ['/simulations.html#classes', 'Classes', 'x'], ['/jee-main-chapters.html', 'JEE Main'], ['/schools.html', 'Schools'], ['/about.html', 'About', 'x']];
/* sticky header: brand, nav, "Open the lab" and the theme button (site.js wires #themebtn) */
const header = current => `<header class="sh"><a class="brand" href="/"><img src="/icons/phy.svg" alt="" width="36" height="36">PHYSICA</a><nav class="nav" aria-label="Main">${NAV.map(([h, t, x]) => `<a${x ? ' class="x"' : ''} href="${h}"${h === current ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<a class="open" href="/">Open the lab</a><button class="themebtn" id="themebtn" type="button" aria-label="Switch theme">☀</button></nav></header>`;
/* footer with four columns: promise, classes, explore, about */
const footer = grades => `<footer class="sf"><div class="cols"><div><a class="brand" href="/"><img src="/icons/phy.svg" alt="" width="36" height="36">PHYSICA</a><p>See physics, chemistry and biology move. Free simulations for Class 8 to 12.</p></div>`
  + `<div><h3>Learn</h3>${grades.map(g => `<a href="/class-${g}-simulations.html">Class ${g}</a>`).join('')}</div>`
  + '<div><h3>Explore</h3><a href="/simulations.html">All simulations</a><a href="/jee-main-chapters.html">JEE Main chapters</a><a href="/schools.html">For schools</a><a href="/#">Rank mode</a></div>'
  + '<div><h3>About</h3><a href="/about.html">About</a><a href="/help.html">Help</a><a href="/terms.html">Terms</a><a href="/privacy.html">Privacy</a></div></div>'
  + '<p class="fine">Free for every student. No ads, no analytics, no third-party requests.</p></footer>';
module.exports = { esc, SUBJECT, NEW, level, LEARN, hasThumb, related, tags, thumbImg, card, header, footer };
