/* Question paper from ticked questions (PYQs + Question bank of Rotational Motion): ticks both sets, makes a 2-column A4 PDF and checks the download.  Run: NODE_PATH=/tmp/nm/node_modules node tools/e2e/paper.js (needs Chromium; PW=playwright-core) */
const { chromium } = require(process.env.PW||'playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = '/home/user/firstwala', mt = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.resolve(root, '.' + u); if (u.endsWith('/')) f = path.join(f, 'index.html'); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) }).listen(3274, async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] } : {}), p = await b.newPage({ viewport: { width: 1100, height: 900 }, acceptDownloads: true }); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.route(/googletagmanager|google-analytics|docs\.google/, r => r.abort());
  await require('./testcode.js').route(p); await p.goto('http://localhost:3274/'); await p.waitForTimeout(2500); await p.click('.sn-x').catch(() => {});
  await p.click('.land-rank', { force: true }); await p.waitForTimeout(800); await p.click('text=JEE Mains', { force: true }); await p.waitForTimeout(1000);
  await p.click('.rk-ch:has-text("Rotational Motion")', { force: true }); await p.waitForTimeout(1500);
  await p.click('button:has-text("PYQs")'); await p.waitForTimeout(2500);
  console.log('buttons', await p.$$eval('.rk-seltop .rk-seltoggle', e => e.map(x => x.textContent)));
  await p.click('[data-testid=rk-select-paper]'); await p.waitForTimeout(2500);
  await p.click('text=Open all'); await p.waitForTimeout(2500);
  const pick = async n => { const cbs = await p.$$('.rk-pick input'); for (let i = 0; i < n; i++) await cbs[i].check() };
  await pick(6);
  await p.click('[data-testid=rk-set-bank]'); await p.waitForTimeout(3000); await p.click('text=Open all'); await p.waitForTimeout(3500); await pick(8);
  console.log('paper btn', await p.$eval('[data-testid=rk-select-paper]', e => e.textContent));
  await p.click('[data-testid=rk-select-paper]'); await p.waitForTimeout(1200);
  await p.screenshot({ path: '/tmp/pp-dlg.png' });
  await p.fill('[data-testid=paper-title]', 'Rotation test paper');
  const dl = p.waitForEvent('download', { timeout: 60000 });
  await require('./testcode.js').fill(p).then(()=>p.click('[data-testid=dl-go]'));
  const d = await dl; await d.saveAs('/tmp/paper.pdf'); console.log('saved', d.suggestedFilename());
  const ok = fs.statSync('/tmp/paper.pdf').size > 10000 && !errs.length; console.log(ok ? 'paper e2e OK' : 'paper e2e FAILED ' + errs.join('|')); await b.close(); srv.close(); process.exit(ok ? 0 : 1)
});
