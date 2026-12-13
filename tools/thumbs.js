/* Card thumbnails for every simulation: node tools/thumbs.js [--all] [--wait=ms] [id,id...]
   Serves the repo, opens each sim in 2D at default values, screenshots #simulation, converts to thumbs/<id>.webp (480x252) with tools/thumbs.py.
   Existing files are skipped unless --all (or ids are named). Needs NODE_PATH=/tmp/nm CHROMIUM=/opt/pw-browsers/chromium, python3 with Pillow. */
const { chromium } = require('playwright-core'); const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), out = path.join(root, 'thumbs'), Q = process.env.THUMB_Q || '72', PAR = 4;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.webmanifest': 'application/json' };
const args = process.argv.slice(2), LG = args.includes('--large'), all = args.includes('--all'), wait = +(args.find(a => a.startsWith('--wait=')) || '--wait=1500').slice(7), named = (args.find(a => !a.startsWith('--')) || '').split(',').filter(Boolean);
const srv = http.createServer((q, r) => { let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
/* opens the app in a fresh page and waits until every lazy pack has filled in its sims; returns the page */
async function openApp(b, port) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: LG ? 2 : 1 });
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await p.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.PhysicaLoadSubject);await p.evaluate(() => Promise.all(['bio', 'chem', 'junior'].map(k => window.PhysicaLoadSubject(k)))); // packs load on demand now
  await p.waitForFunction(() => window.PhysicaSims && window.PhysicaSims.length > 300 && window.PhysicaSims.every(s => s.controls && s.controls.length), null, { timeout: 120000 });
  await p.waitForTimeout(2500);
  await p.evaluate(() => { const l = document.getElementById('landing'); if (l) l.hidden = true; const e = document.getElementById('mode-2d'); if (e) e.click(); });
  return p;
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const port = srv.address().port; fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const first = await openApp(b, port); const ids = (await first.evaluate(() => window.PhysicaSims.map(s => s.id))).sort();
  const todo = (named.length ? named : ids).filter(i => all || named.length || !fs.existsSync(path.join(out, i + (LG ? '-lg' : '') + '.webp')));
  console.log(`${ids.length} sims, ${todo.length} to do`); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'thumbs-')); let done = 0, bad = [];
  const pages = [first]; for (let i = 1; i < Math.min(PAR, todo.length); i++) pages.push(await openApp(b, port));
  await Promise.all(pages.map(async p => {
    for (let id; (id = todo.shift());) {
      try {
        await p.evaluate(i => { const l = document.getElementById('landing'); if (l) l.hidden = true; const e = document.getElementById('mode-2d'); if (e && e.getAttribute('aria-pressed') !== 'true') e.click(); location.hash = '#' + i; }, id);
        await p.waitForTimeout(wait);
        const png = path.join(tmp, id + '.png'); await (await p.$('#simulation')).screenshot({ path: png });
        execFileSync('python3', ['-I', path.join(__dirname, 'thumbs.py'), png, path.join(out, id + (LG ? '-lg' : '') + '.webp'), Q].concat(LG ? ['1600'] : [])); fs.unlinkSync(png);
      } catch (e) { bad.push(id); console.error('failed', id, e.message.split('\n')[0]); }
      if (++done % 50 === 0) console.log(done + ' done');
    }
  }));
  await b.close(); srv.close(); fs.rmSync(tmp, { recursive: true, force: true }); console.log('finished' + (bad.length ? ', failed: ' + bad.join(',') : ''));
})().catch(e => { console.error(e); process.exit(1); });
