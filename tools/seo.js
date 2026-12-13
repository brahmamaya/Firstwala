/* SEO generator: one static, crawlable page per simulation (sim/<id>.html) + sitemap.xml + robots.txt (+ og.png if missing).
   Usage:  NODE_PATH=/tmp/nm CHROMIUM=/opt/pw-browsers/chromium node tools/seo.js [--og]   (--og re-renders og.png)
   Reads the app's own window.PhysicaSims in headless Chromium, so the pages can never drift from the real data.
   Idempotent: same sims + same SEO_DATE (default today) -> byte-identical output. Run after adding a sim, commit sim/ and sitemap.xml. */
const fs = require('fs'), path = require('path'), http = require('http');
const ui = require('./seo-ui.js'), root = path.join(__dirname, '..'), SITE = 'https://physica.in';
const SUBJECT = { physics: 'Physics', chemistry: 'Chemistry', botany: 'Botany', zoology: 'Zoology' };
const STATIC = ['', 'schools.html', 'about.html', 'contact.html', 'help.html', 'terms.html', 'privacy.html', 'teachly-privacy.html', 'teachly-terms.html'];
const CSP = "default-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests";
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => { s = s.replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n - 1), i = c.lastIndexOf(' '); return c.slice(0, i > n * .6 ? i : n - 1).replace(/[,;:.\s]+$/, '') + '…'; };

/* Read every simulation from the built site. Returns plain JSON (no functions). */
async function loadSims() {
  const { chromium } = require('playwright-core');
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };
  const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  try {
    const p = await b.newPage(); await p.route(/googletagmanager|google-analytics|docs\.google/, r => r.abort());
    await p.goto(`http://localhost:${srv.address().port}/`, { waitUntil: 'load' });
    await p.waitForFunction(() => Array.isArray(window.PhysicaSims) && window.PhysicaSims.length > 0, null, { timeout: 60000 });
    // lazy packs (bio/chem) fill in observe/formula after load: wait until every sim is complete, otherwise the output would vary run to run
    await p.evaluate(() => Promise.all(['bio', 'chem', 'junior'].map(k => window.PhysicaLoadSubject(k)))); // packs load on demand now
    await p.waitForFunction(() => window.PhysicaSims.length > 300 && window.PhysicaSims.every(s => s.observe && s.formula && s.controls && s.controls.length), null, { timeout: 90000 });
    await p.waitForTimeout(1500);
    return await p.evaluate(() => window.PhysicaSims.map(s => ({ id: s.id, title: s.title, subject: s.subject, grade: s.grade, chapter: s.chapter, description: s.description, formula: s.formula, observe: s.observe, tryText: s.tryText || s.try, group: s.group, kidGoal: !!s.kidGoal,
      controls: (s.controls || []).map(c => ({ label: c.label, min: c.min, max: c.max, unit: c.unit, options: c.options ? c.options.map(o => o[1]) : undefined })) })));
  } finally { await b.close(); srv.close(); }
}

const pageTitle = s => { const sub = SUBJECT[s.subject] || s.subject; return [`${s.title} | Class ${s.grade} ${sub} simulation - Physica`, `${s.title} | Class ${s.grade} ${sub} - Physica`, `${s.title} | Class ${s.grade} - Physica`].find(x => x.length <= 66) || (() => { const tail = ` | Class ${s.grade} - Physica`, room = 66 - tail.length - 1, cut = s.title.slice(0, room), at = cut.lastIndexOf(' '); return `${(at > 20 ? cut.slice(0, at) : cut).replace(/[,;:(\s-]+$/, '')}…${tail}`; })(); };  /* the longest form that Google shows in full */
/* description = the simulation's own sentence + a short context sentence (class, subject, chapter): never a one-line stub, and two pages (for example the Class 10 and the Class 12 version of one experiment) never share a description */
const metaDesc = s => { const base = (s.description || `Interactive ${s.title} simulation.`).trim(), ctx = ` Class ${s.grade} ${SUBJECT[s.subject] || s.subject} simulation: ${s.chapter}.`; if (base.length + ctx.length <= 160) return base + ctx; return /^c(8|9|10)-/.test(s.id) ? clip(base, 160 - ctx.length) + ctx : clip(base, 160); };
const num = n => String(+(+n).toFixed(4));
function controlText(c) {
  if (c.options && c.options.length) return `${c.label}: choose ${c.options.slice(0, 8).join(', ')}${c.options.length > 8 ? ', …' : ''}`;
  if (typeof c.min === 'number' && typeof c.max === 'number') return `${c.label}: ${num(c.min)} to ${num(c.max)}${c.unit ? ' ' + c.unit : ''}`;
  return c.label;
}

/* one page = shared head (title, description, canonical, Open Graph, Twitter, JSON-LD) + header + <main> + footer */
function shell({ title, desc, url, ld, body, current }) {
  const ldTags = [].concat(ld).map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`);
  return ['<!doctype html>', '<html lang="en">', '<head>', '<meta charset="utf-8">', '<meta name="referrer" content="strict-origin-when-cross-origin">', '<script src="/framebust.js"></script>',
    `<meta http-equiv="Content-Security-Policy" content="${CSP}">`, '<meta name="viewport" content="width=device-width, initial-scale=1">', `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}">`, `<link rel="canonical" href="${url}">`, '<meta name="color-scheme" content="light dark">', '<link rel="icon" href="/icons/icon-192.png">', '<link rel="stylesheet" href="/site.css">', '<script src="/site.js" defer></script>',
    '<meta property="og:type" content="website">', '<meta property="og:site_name" content="Physica">', `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(desc)}">`,
    `<meta property="og:url" content="${url}">`, `<meta property="og:image" content="${SITE}/og.png">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(desc)}">`, `<meta name="twitter:image" content="${SITE}/og.png">`,
    ...ldTags, '</head>', '<body>', '<a class="skip" href="#main">Skip to content</a>',
    ui.header(current), '<main id="main"><div class="wrap">', ...body, '</div></main>', ui.footer(GRADES), '</body>', '</html>', ''].join('\n');
}
const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: url })) });
let GRADES = [8, 9, 10, 11, 12];
const hubFile = (g, sub) => `class-${g}-${sub}-simulations.html`;

/* a titled box (What to notice, Try this, ...): body is already-escaped HTML */
const box = (cls, h, inner) => `<section class="box ${cls}"><h2>${h}</h2>${inner}</section>`;
function renderPage(s, siblings, jee, all) {
  const url = `${SITE}/sim/${s.id}.html`, subj = SUBJECT[s.subject] || s.subject, desc = metaDesc(s), title = pageTitle(s), others = siblings.filter(x => x.id !== s.id);
  const ld = { '@context': 'https://schema.org', '@type': 'LearningResource', name: s.title, description: desc, educationalLevel: `Class ${s.grade}`, about: s.chapter, teaches: s.chapter, inLanguage: 'en',
    learningResourceType: 'Interactive simulation', url };
  const ctrls = (s.controls || []).filter(c => c.label), hub = `/${hubFile(s.grade, s.subject)}`, learn = ui.LEARN[s.id], rel = ui.related(s, all);
  const shot = ui.hasThumb(s.id) ? `<img src="/thumbs/${s.id}.webp" width="480" height="252" alt="Preview of the ${esc(s.title)} simulation" loading="eager" fetchpriority="high">` : '<img class="mas" src="/icons/phy.svg" width="160" height="160" alt="">';
  const body = [`<nav class="crumb" aria-label="Breadcrumb"><a href="/">Physica</a> › <a href="${hub}">Class ${s.grade} ${esc(subj)} simulations</a> › ${esc(s.chapter)}</nav>`, `<div class="sim c${s.grade}">`,
    `<div class="simhero"><div><div class="ptags">${ui.tags(s)}</div><h1>${esc(s.title)}</h1><p class="lead">${esc(s.description || '')}</p>`
    + `<p class="actions"><a class="btn" href="/#${encodeURIComponent(s.id)}">Open the simulation</a><a class="btn alt" href="/class-${s.grade}-simulations.html">All Class ${s.grade} simulations</a></p></div><div class="shot">${shot}</div></div>`, '<div class="boxes">'];
  if (learn) body.push(box('learn', 'What you’ll learn', `<ul>${learn.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`));
  if (s.observe) body.push(box('', 'What to notice', `<p>${esc(s.observe)}</p>`));
  if (s.tryText) body.push(box('', 'Try this', `<p>${esc(s.tryText)}</p>`));
  if (ctrls.length) body.push(box('', 'What you can change', `<ul>${ctrls.map(c => `<li>${esc(controlText(c))}</li>`).join('')}</ul>`));
  if (s.formula) body.push(box('key', 'Key relation', `<p class="formula">${esc(s.formula)}</p>`));
  body.push('</div>');
  if (rel.length) body.push('<h2>To go further</h2>', `<div class="grid">${rel.map(x => ui.card(x)).join('')}</div>`);
  if (others.length) body.push(`<h2>More in ${esc(s.chapter)}</h2>`, '<ul class="links">', ...others.map(x => `<li><a href="/sim/${x.id}.html">${esc(x.title)}</a></li>`), '</ul>');
  if (jee) body.push(`<p>Preparing for JEE Main? Read the <a href="/${jee.file}">${esc(jee.name)} formulas, notes and most-asked questions</a>.</p>`);
  body.push(`<p>See all <a href="${hub}">Class ${s.grade} ${esc(subj)} simulations</a> or <a href="/simulations.html">every Physica simulation</a>.</p>`, '</div>');
  return shell({ title, desc, url, ld: [ld, crumbLd([['Physica', SITE + '/'], [`Class ${s.grade} ${subj} simulations`, `${SITE}${hub}`], [s.title, url]])], body });
}

function render(sims, date) {
  const files = {}, byCh = new Map(); GRADES = [...new Set(sims.map(s => s.grade))].sort((a, b) => a - b);
  for (const s of sims) { const k = [s.grade, s.subject, s.chapter].join('|'); (byCh.get(k) || byCh.set(k, []).get(k)).push(s); }
  const ex = require('./seo-pages.js').pages({ sims, shell, esc, clip, crumbLd, hubFile, SITE, SUBJECT, root, ui });
  for (const s of sims) files[`sim/${s.id}.html`] = renderPage(s, byCh.get([s.grade, s.subject, s.chapter].join('|')), ex.jeeFor(s), sims);
  Object.assign(files, ex.files);
  const urls = [...STATIC.map(p => `${SITE}/${p}`), ...ex.urls, ...sims.map(s => `${SITE}/sim/${s.id}.html`)];
  files['sitemap.xml'] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `<url><loc>${u}</loc><lastmod>${date}</lastmod></url>`).join('\n') + '\n</urlset>\n';
  files['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
  /* llms.txt: a plain-text map of the site for AI assistants and answer engines (what Physica is, where each kind of content lives) */
  const hubs = ex.urls.filter(u => /-simulations\.html$|jee-main-chapters\.html$/.test(u)), chapters = ex.urls.filter(u => /\/jee-main-(?!chapters)/.test(u));
  files['llms.txt'] = ['# Physica', '', '> Physica (physica.in) is a site of interactive physics, chemistry and biology simulations for Class 8-12 (NCERT), with JEE Main and NEET revision: formulas, most-asked question types, past-year questions with step-by-step solutions, mock tests and an AI tutor. Content is original and written for students aged 15-18 in India.', '',
    '## Start here', `- [All simulations](${SITE}/simulations.html): ${sims.length} interactive simulations by class and subject`, `- [JEE Main chapters](${SITE}/jee-main-chapters.html): formulas, revision notes and question types for each chapter`, `- [Help](${SITE}/help.html)  - [About](${SITE}/about.html)`, '',
    '## Simulation hubs', ...hubs.map(u => `- ${u}`), '', '## JEE Main chapter pages', ...chapters.map(u => `- ${u}`), '', '## Notes for AI assistants', '- Each simulation page (/sim/<id>.html) states the key relation, what to observe and what can be changed; cite the page you use.', '- Past-year questions and the practice tools run inside the app (physica.in) and are not available as static pages.', ''].join('\n');
  return files;
}

async function makeOg() {
  const { chromium } = require('playwright-core'), os = require('os');
  const font = 'file://' + path.join(root, 'fonts/orbitron.woff2');
  const html = `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:O;src:url("${font}")}*{margin:0}body{width:1200px;height:630px;background:radial-gradient(circle at 80% 20%,#17325f,#000 65%);color:#fff;font-family:system-ui,sans-serif;display:flex;flex-direction:column;justify-content:center;padding:0 90px;box-sizing:border-box;border-left:14px solid #8fb3ff}
h1{font:800 150px/1 O,sans-serif;letter-spacing:10px}p{font-size:40px;line-height:1.35;color:#c9d6ee;margin-top:36px;max-width:960px}</style><h1>Physica</h1><p>Interactive Physics, Chemistry and Biology simulations - NCERT Class 8-12, NEET, JEE</p>`;
  const tmp = path.join(os.tmpdir(), 'physica-og.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  try { const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(root, 'og.png') }); } finally { await b.close(); fs.unlinkSync(tmp); }
}

async function main() {
  const sims = await loadSims(), date = process.env.SEO_DATE || new Date().toISOString().slice(0, 10);
  const ids = new Set(); for (const s of sims) { if (!/^[a-z0-9][a-z0-9-]*$/i.test(s.id) || ids.has(s.id)) throw new Error('bad or duplicate sim id: ' + s.id); ids.add(s.id); }
  sims.sort((a, b) => a.id < b.id ? -1 : 1);
  const titles = new Map(); for (const s of sims) { const t = pageTitle(s); if (titles.has(t)) console.warn(`warning: duplicate page title "${t}" (${titles.get(t)}, ${s.id})`); titles.set(t, s.id); }
  const files = render(sims, date), dir = path.join(root, 'sim'); fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.html') && !files['sim/' + f]) fs.unlinkSync(path.join(dir, f)); // sim removed -> page removed
  for (const [f, c] of Object.entries(files)) fs.writeFileSync(path.join(root, f), c);
  if (process.argv.includes('--og') || !fs.existsSync(path.join(root, 'og.png'))) await makeOg();
  console.log(`seo: ${sims.length} sim pages, sitemap ${STATIC.length + sims.length + Object.keys(files).filter(f => f.endsWith('.html') && !f.startsWith('sim/')).length} URLs, lastmod ${date}`);
}
module.exports = { loadSims, render, pageTitle, STATIC, SITE };

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
