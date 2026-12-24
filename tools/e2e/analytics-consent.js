/* Analytics consent banner (ga.js): nothing goes to Google before "Allow analytics". Google is stubbed here (no real network).
   NODE_PATH=/tmp/nm PW=playwright-core CHROMIUM=/opt/pw-browsers/chromium node tools/e2e/analytics-consent.js */
const { chromium } = require(process.env.PW || 'playwright-core'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..', '..'), mt = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.resolve(root, '.' + u); if (u.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(root + path.sep)) { r.writeHead(403); return r.end() }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('nf') } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
const sleep = ms => new Promise(r => setTimeout(r, ms)); let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log('PASS ' + m) };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] }), base = 'http://localhost:' + srv.address().port, host = new URL(base).host;
  // a page whose Google requests are recorded and answered with an empty script
  const open = async (init = '') => { const ctx = await b.newContext({ viewport: { width: 1180, height: 820 } }), p = await ctx.newPage(), ext = [];
    await ctx.addInitScript('window.__GA_TEST=1;Object.defineProperty(navigator,"webdriver",{get:()=>false});' + init);
    p.on('request', r => { const u = new URL(r.url()); if (!/^(data|blob|about):$/.test(u.protocol) && u.host !== host) ext.push(u.host + u.pathname + u.search) });
    await ctx.route(/googletagmanager\.com|google-analytics\.com/, r => r.fulfill({ status: 200, contentType: 'text/javascript', body: '' })); return { ctx, p, ext } };
  const ls = p => p.evaluate(() => localStorage.getItem('physica-analytics'));
  try {
    // 1. first visit: banner, no request to Google
    let { ctx, p, ext } = await open(); await p.goto(base + '/#c8-forces'); await p.waitForSelector('[data-testid=ga-banner]'); await sleep(1500);
    ok((await p.textContent('[data-testid=ga-banner]')).includes('Analytics cookies'), 'first visit shows the "Analytics cookies" banner');
    ok(ext.length === 0 && await ls(p) === null && !(await ctx.cookies()).some(c => /^_ga/.test(c.name)), 'before any choice: no request to Google, nothing stored, no _ga cookie');
    const sizes = await p.$$eval('[data-testid=ga-banner] button', e => e.map(x => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] })); ok(sizes.length === 2 && sizes.every(([w, h]) => w >= 44 && h >= 44), 'Reject and Allow buttons are at least 44x44 px');
    // 2. reject
    await p.click('[data-testid=ga-reject]'); await sleep(500); ok(!(await p.$('[data-testid=ga-banner]')) && await ls(p) === '0' && ext.length === 0, 'Reject: banner closes, choice saved, still nothing sent to Google');
    await p.reload(); await sleep(1500); ok(!(await p.$('[data-testid=ga-banner]')) && ext.length === 0, 'after a reload the rejected choice is remembered (no banner, no request)'); await ctx.close();
    // 3. allow
    ({ ctx, p, ext } = await open()); await p.goto(base + '/'); await p.waitForSelector('[data-testid=ga-allow]'); await p.click('[data-testid=ga-allow]'); await sleep(800);
    ok(ext.some(u => u.startsWith('www.googletagmanager.com/gtag/js?id=G-Z1BGVQBEJ6')), 'Allow: Google Analytics tag is requested');
    const pv = () => p.evaluate(() => [...window.dataLayer].filter(a => a[0] === 'event' && a[1] === 'page_view').map(a => a[2].page_path));
    ok(JSON.stringify(await pv()) === '["/"]' && await ls(p) === '1' && !(await p.$('[data-testid=ga-banner]')), 'Allow: choice saved, banner closed, landing page view counted');
    await p.evaluate(() => { location.hash = '#c8-forces' }); await sleep(500); ok((await pv()).includes('/sim/c8-forces'), 'opening a simulation counts a page view for it');
    const cfg = await p.evaluate(() => [...window.dataLayer].filter(a => a[0] === 'config').map(a => a[2])[0]); ok(cfg.anonymize_ip === true && cfg.allow_google_signals === false && cfg.allow_ad_personalization_signals === false, 'IP anonymisation on; Google signals and ad personalisation off');
    await p.reload(); await sleep(1000); ok(!(await p.$('[data-testid=ga-banner]')) && ext.filter(u => u.includes('gtag/js')).length === 2, 'next visit: no banner, analytics resumes from the saved choice'); await ctx.close();
    // 4. Do Not Track / Global Privacy Control: no banner, nothing sent
    ({ ctx, p, ext } = await open('Object.defineProperty(navigator,"globalPrivacyControl",{get:()=>true});')); await p.goto(base + '/'); await sleep(1800); ok(!(await p.$('[data-testid=ga-banner]')) && ext.length === 0, 'Global Privacy Control: no banner and no request'); await ctx.close();
    // 5. privacy page: shows the state, never calls Google itself, Reject removes Google cookies
    ({ ctx, p, ext } = await open()); await ctx.addCookies([{ name: '_ga', value: 'x', url: base }]); await p.goto(base + '/privacy.html'); await sleep(800);
    ok((await p.textContent('#analytics-choice')).includes('NOT CHOSEN YET') && ext.length === 0, 'privacy page: "not chosen yet", and loads nothing from Google');
    await p.click('#analytics-choice button:has-text("Allow analytics")'); ok((await p.textContent('#analytics-choice')).includes('ALLOWED') && await ls(p) === '1' && ext.length === 0, 'privacy page: Allow is saved without starting analytics on that page');
    await p.click('#analytics-choice button:has-text("Reject analytics")'); ok((await p.textContent('#analytics-choice')).includes('REJECTED') && await ls(p) === '0' && !(await ctx.cookies()).some(c => c.name === '_ga'), 'privacy page: Reject is saved and Google cookies are removed'); await ctx.close();
    console.log('\nanalytics-consent: ' + n + ' checks passed');
  } catch (e) { console.log('FAIL ' + (e.message || e).split('\n')[0]); process.exitCode = 1 } finally { await b.close(); srv.close() }
})();
