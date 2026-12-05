/* Owner's rule (2026-12-01): no visitor IP may reach any other company. Opens the main pages, a simulation, Competitive mode (chapter + PYQs + question bank), the teachers popup and the help page
   and fails if the browser asks ANY host other than this site. Run: NODE_PATH=/tmp/nm/node_modules CHROMIUM=/opt/pw-browsers/chromium PW=playwright-core node tools/e2e/no-third-party.js */
const { chromium } = require(process.env.PW || 'playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..'), PORT = 3277, mt = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.resolve(root, '.' + u); if (u.endsWith('/')) f = path.join(f, 'index.html'); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) }).listen(PORT, async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] } : {}), p = await b.newPage({ viewport: { width: 1100, height: 900 } }), hosts = new Set();
  p.on('request', r => { try { const u = new URL(r.url()); if (!/^(data|blob|about):$/.test(u.protocol) && u.host !== 'localhost:' + PORT) hosts.add(u.host) } catch {} });
  const go = async u => { await p.goto('http://localhost:' + PORT + u); await p.waitForTimeout(1500); await p.click('.sn-x').catch(() => {}) };
  await go('/'); await p.click('.lc-card.lc-c-teach', { force: true }).catch(() => {}); await p.waitForTimeout(500); await p.keyboard.press('Escape');
  await p.click('text=Simulations', { force: true }).catch(() => {}); await p.waitForTimeout(500); await p.click('text=Open simulations', { force: true }).catch(() => {}); await p.waitForTimeout(2000);
  await go('/'); await p.click('.land-rank', { force: true }); await p.waitForTimeout(600); await p.click('text=JEE Mains', { force: true }); await p.waitForTimeout(800);
  await p.click('.rk-ch:has-text("Rotational Motion")', { force: true }); await p.waitForTimeout(1200); await p.click('button:has-text("PYQs")'); await p.waitForTimeout(2500);
  await p.click('[data-testid=rk-set-bank]').catch(() => {}); await p.waitForTimeout(2500);
  for (const u of ['/help.html', '/privacy.html', '/terms.html', '/about.html', '/sim/ac.html', '/simulations.html']) await go(u);
  await b.close(); srv.close();
  if (hosts.size) { console.log('THIRD-PARTY REQUESTS FOUND:', [...hosts].join(', ')); process.exit(1) }
  console.log('no third-party requests: OK'); process.exit(0)
});
