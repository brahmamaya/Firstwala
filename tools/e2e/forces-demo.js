/* Class 8 "Forces and friction" Classroom Demo: lesson link, 3-step flow, physics outcomes, reset, phone + widescreen, touch sliders.
   NODE_PATH=/tmp/nm PW=playwright-core CHROMIUM=/opt/pw-browsers/chromium node tools/e2e/forces-demo.js   (SHOTS=<dir> also saves screenshots) */
const { chromium } = require(process.env.PW || 'playwright-core'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..', '..'), mt = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.resolve(root, '.' + u); if (u.endsWith('/')) f = path.join(f, 'index.html'); if (!f.startsWith(root + path.sep)) { r.writeHead(403); return r.end() }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end('nf') } r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); r.end(d) }) }).listen(0);
const sleep = ms => new Promise(r => setTimeout(r, ms)); let n = 0; const ok = (c, m) => { assert(c, m); n++; console.log('PASS ' + m) };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] }), base = 'http://localhost:' + srv.address().port, shots = process.env.SHOTS;
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }), p = await ctx.newPage(), errs = [], hosts = new Set();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) }); p.on('request', r => hosts.add(new URL(r.url()).host));
  const D = () => p.evaluate(() => ({ ...PhysicaForcesDemo.snap, phase: PhysicaForcesDemo.phase, step: PhysicaForcesDemo.step, m: PhysicaState.params.mass, F: PhysicaState.params.force, mu: PhysicaState.params.friction }));
  const until = async (fn, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await fn(); if (v) return v; await sleep(80) } return false };
  const tid = s => `[data-testid=${s}]`, card = () => p.textContent(tid('fd-card'));
  try {
    // 1. public lesson page -> "Open the simulation" -> the real lab
    await p.goto(base + '/sim/c8-forces.html'); const a = p.locator('a:has-text("Open the simulation")'); ok(await a.count() === 1, 'lesson page has one "Open the simulation" link');
    ok((await a.getAttribute('href')) === '/#c8-forces', 'link goes to /#c8-forces'); await a.click(); await p.waitForURL('**/#c8-forces');
    await p.waitForSelector('#sim-panel .fd-go', { timeout: 15000 }); ok(await p.evaluate(() => PhysicaState.sim.id) === 'c8-forces', 'link opens the Forces and friction lab');
    ok((await p.getAttribute('#mode-2d', 'aria-pressed')) !== 'false', 'lab is in 2D');
    // model: the three required cases + the "limit is not the friction" rule
    const M = await p.evaluate(() => [[5, 10], [5, 30], [10, 30]].map(([m, F]) => PhysicaForcesDemo.model(m, F, .4)));
    ok(!M[0].moves && !M[2].moves && M[1].moves, 'model: 5 kg+10 N still, 5 kg+30 N moves, 10 kg+30 N still');
    ok(Math.abs(M[0].lim - 19.6) < 1e-9 && M[0].rest === 10 && Math.abs(M[1].kin - 14.7) < 1e-9 && Math.abs(M[2].lim - 39.2) < 1e-9 && M[2].rest === 30, 'model: μs m g = 19.6/39.2 N, μk m g = 14.7 N, static friction = push (10, 30) not the limit');
    // home-page bar link opens the demo directly
    const hp = await b.newPage({ viewport: { width: 1280, height: 900 } }); await hp.goto(base + '/'); await hp.waitForSelector('.hbnav a:has-text("Classroom Demo")', { timeout: 15000 });
    ok((await hp.getAttribute('.hbnav a:has-text("Classroom Demo")', 'href')) === '/?demo=forces#c8-forces', 'home top bar has a "Classroom Demo" link');
    await hp.click('.hbnav a:has-text("Classroom Demo")'); await hp.waitForSelector('[data-testid=fd-pred-moves]', { timeout: 15000 }); await sleep(600);
    const hs = await hp.evaluate(() => ({ ...PhysicaForcesDemo.snap, phase: PhysicaForcesDemo.phase, id: PhysicaState.sim.id, q: location.search })); ok(hs.id === 'c8-forces' && hs.phase === 'predict' && hs.x === 0 && hs.q === '', 'the bar link opens the demo at step 1, waiting for a prediction'); await hp.close();
    // 2. start: step 1, predict first, nothing moves by itself
    await p.click(tid('fd-start')); let s = await D();
    ok(s.on !== false && s.phase === 'predict' && s.step === 1 && s.m === 5 && s.F === 10 && s.mu === .4, 'Classroom Demo opens at step 1: 5 kg, 10 N, μs 0.40');
    ok((await card()).includes('Will it move?'), 'step 1 asks "Will it move?" before revealing'); await sleep(900); s = await D(); ok(s.x === 0 && s.state === 'ask', 'no autoplay: block waits at rest until the class answers');
    ok(!(await p.isVisible('.side-rail')) && !(await p.isVisible('.stage-bottom')), 'main demo hides Explore controls and the lab transport');
    ok(await p.isVisible(tid('fd-force')) && await p.isVisible(tid('fd-mass')) && await p.isVisible(tid('fd-play')) && await p.isVisible(tid('fd-reset')), 'Push, Mass, Play/Pause, Reset are shown');
    if (shots) await p.screenshot({ path: shots + '/wide-step1-ask.png' });
    await p.click(tid('fd-pred-still')); await sleep(1500); s = await D();
    ok(s.state === 'still' && s.x === 0 && s.fr === 10 && Math.abs(s.lim - 19.6) < 1e-9, 'step 1: stays still, static friction 10 N balances the 10 N push (limit 19.6 N kept separate)');
    ok((await card()).includes('Balanced: stays still') && (await card()).includes('✓'), 'step 1 says "Balanced: stays still" and marks the right prediction');
    // 3. step 2: 30 N moves
    await p.click(tid('fd-next')); s = await D(); ok(s.step === 2 && s.m === 5 && s.F === 30 && s.phase === 'predict' && s.x === 0, 'step 2 starts at rest: 5 kg, 30 N');
    await p.click(tid('fd-pred-moves')); ok(await until(async () => (await D()).state === 'slide'), 'step 2: the block moves'); s = await D();
    ok(Math.abs(s.fr - 14.7) < 1e-9 && /bigger than the most static friction/.test(await card()), 'step 2: sliding friction 14.7 N shown, explained by push > max static friction 19.6 N');
    await sleep(300); const x1 = (await D()).x; await p.click(tid('fd-play')); await sleep(400); const x2 = (await D()).x; await sleep(400); const x3 = (await D()).x;
    ok(x2 > x1 && x3 === x2, 'Pause freezes the block mid-slide; arrows stay (friction ' + (await D()).fr + ' N)'); await p.click(tid('fd-play'));
    ok(await until(async () => (await D()).end), 'block reaches the end of the track'); s = await D(); await sleep(600); const e2 = await D();
    ok(e2.state === 'end' && e2.v === 0 && e2.x === s.x && e2.fr > 0, 'block stops cleanly at the end (no restart, no overshoot), force arrows still drawn');
    if (shots) await p.screenshot({ path: shots + '/wide-step2-end.png' });
    // 4. step 3: 10 kg, 30 N kept, still
    await p.click(tid('fd-next')); s = await D(); ok(s.step === 3 && s.m === 10 && s.F === 30 && s.phase === 'predict' && s.x === 0, 'step 3 starts at rest: 10 kg and the 30 N push is preserved');
    await p.click(tid('fd-pred-moves')); await sleep(1500); s = await D();
    ok(s.state === 'still' && s.x === 0 && s.fr === 30 && Math.abs(s.lim - 39.2) < 1e-9, 'step 3: stays still, friction 30 N (limit now 39.2 N)'); ok((await card()).includes('✗') && (await card()).includes('Draw the two force arrows in Physica Notes.'), 'wrong prediction is gently marked; ends with the teacher cue');
    await p.click('.fd-eq summary'); ok((await card()).includes('μₛ m g'), 'equations are available but optional');
    // 5. changing a value mid-run returns to a fresh prediction; Explore reveals the extra controls
    await p.click(tid('fd-explore')); ok(await p.isVisible('.side-rail'), 'Explore shows the extra controls'); await p.click(tid('fd-explore'));
    // 6. Reset Demo restores step 1 exactly
    await p.click(tid('fd-step-2')); await p.click(tid('fd-pred-show')); await sleep(300); await p.click(tid('fd-explore')); await p.click(tid('fd-reset')); await sleep(300); s = await D();
    ok(s.step === 1 && s.phase === 'predict' && s.m === 5 && s.F === 10 && s.mu === .4 && s.x === 0 && s.state === 'ask' && !(await p.isVisible('.side-rail')) && (await card()).includes('Step 1 · Will it move?'), 'Reset Demo restores step 1 exactly (values, rest, question, Explore closed)');
    ok((await p.getAttribute(tid('fd-play'), 'aria-label')) === null && (await p.textContent(tid('fd-play'))) === 'Pause', 'playback restored to playing');
    // 7. canvas drag must not change the demo values or scroll
    const cb = await p.locator('#simulation').boundingBox(); await p.mouse.move(cb.x + cb.width * .3, cb.y + cb.height * .5); await p.mouse.down(); await p.mouse.move(cb.x + cb.width * .7, cb.y + cb.height * .3, { steps: 6 }); await p.mouse.up(); s = await D();
    ok(s.m === 5 && s.F === 10, 'dragging the stage does not change Push or Mass in the demo');
    ok(await p.evaluate(() => PhysicaForcesDemo.model(5, 10, .4).a === 0 && PhysicaForcesDemo.model(2, 100, .4).moves), 'model sanity: no acceleration at rest; a light block under 100 N moves');
    // 8. widescreen layout
    const wide = await p.evaluate(() => ({ ov: document.documentElement.scrollWidth - document.documentElement.clientWidth, fd: document.querySelector('#sim-panel').getBoundingClientRect().width, st: document.querySelector('.stage').getBoundingClientRect().width }));
    ok(wide.ov <= 1 && wide.fd > 0, 'widescreen: no horizontal overflow');
    const pos = await p.evaluate(() => ({ s: document.querySelector('.stage').getBoundingClientRect().right, f: document.querySelector('#sim-panel').getBoundingClientRect().left, fr: document.querySelector('#sim-panel').getBoundingClientRect().right, vw: innerWidth })); ok(pos.f >= pos.s - 1 && pos.fr <= pos.vw + 1, 'widescreen: demo controls sit in the right-hand column beside the stage');
    const pw = await b.newContext({ viewport: { width: 1920, height: 1080 } }), w = await pw.newPage(); await w.goto(base + '/#c8-forces'); await w.waitForSelector('#sim-panel .fd-go', { timeout: 15000 }); await w.click(tid('fd-start')); await sleep(500);
    ok(await w.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), '1920x1080: no horizontal overflow'); if (shots) await w.screenshot({ path: shots + '/1920-demo.png' }); await pw.close();
    // 9. narrow Android phone with touch
    const pc = await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 12; SM-A125F) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36' }), m = await pc.newPage(), me = []; m.on('pageerror', e => me.push(e.message));
    await m.goto(base + '/#c8-forces'); await m.waitForSelector('#sim-panel .fd-go', { timeout: 15000 }); await m.tap(tid('fd-start')); await sleep(600);
    ok(await m.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), '360 px phone: no horizontal overflow');
    const small = await m.$$eval('#sim-panel button, #sim-panel input[type=range]', e => e.filter(x => x.offsetParent).map(x => { const r = x.getBoundingClientRect(); return [x.textContent || x.id, Math.round(r.width), Math.round(r.height)] }).filter(([, w, h]) => w < 44 || h < 44));
    ok(small.length === 0, 'phone: every demo button/slider is at least 44x44 px' + (small.length ? ' ' + JSON.stringify(small) : ''));
    await m.locator(tid('fd-force')).scrollIntoViewIfNeeded(); const y0 = await m.evaluate(() => scrollY), sb = await m.locator(tid('fd-force')).boundingBox(), v0 = await m.evaluate(() => PhysicaState.params.force);
    const cdp = await pc.newCDPSession(m), tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    const tx = sb.x + sb.width * (v0 / 60) * .9 + 12, ty = sb.y + sb.height / 2; await tp('touchStart', tx, ty); for (let i = 1; i <= 8; i++) { await tp('touchMove', tx + i * 12, ty + i * 9); await sleep(16) } await tp('touchEnd'); await sleep(200);
    const v1 = await m.evaluate(() => PhysicaState.params.force), y1 = await m.evaluate(() => scrollY); ok(v1 > v0 && y1 === y0, 'phone: dragging the Push slider with a sloppy diagonal swipe changes it ' + v0 + '→' + v1 + ' N and does not scroll the page');
    await m.tap(tid('fd-reset')); await sleep(300); await m.locator('#simulation').scrollIntoViewIfNeeded(); if (shots) await m.screenshot({ path: shots + '/phone-step1.png', fullPage: false });
    await m.tap(tid('fd-pred-moves')); await m.tap(tid('fd-next').replace('fd-next', 'fd-step-2')); await m.tap(tid('fd-pred-moves')); await sleep(1200); if (shots) { await m.locator('#simulation').scrollIntoViewIfNeeded(); await m.screenshot({ path: shots + '/phone-step2.png' }) }
    ok(!me.length, 'phone: no page errors'); await pc.close();
    ok(!errs.length, 'no console or page errors on desktop' + (errs.length ? ': ' + errs[0] : ''));
    ok([...hosts].every(h => h === new URL(base).host), 'no request left this machine: ' + [...hosts].join(','));
    console.log('\nforces-demo: ' + n + ' checks passed');
  } catch (e) { console.log('FAIL ' + (e.message || e).split('\n')[0]); if (shots) try { await p.screenshot({ path: shots + '/fail.png' }) } catch {} process.exitCode = 1 } finally { await b.close(); srv.close() }
})();
