/* Simulation page extras: tags on the simulation tabs, "What you'll learn", a Theory button for the formula, at most 4
   controls on screen (the rest under "More controls") and related simulations. Pure DOM (no innerHTML); every piece is
   re-applied when the page redraws that part, so nothing here needs a hook in app.js. */
(() => {
  /* Runs fn once the lab (not the landing page) is on screen, so the home page never downloads sim packs it does not use. */
  window.PhysicaWhenLab = fn => { const l = document.getElementById('landing'), open = () => !l || l.hidden || getComputedStyle(l).display === 'none' || document.documentElement.classList.contains('deep'); if (open()) return fn(); const mo = new MutationObserver(() => { if (open()) { mo.disconnect(); fn() } }); mo.observe(l, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }) };
'use strict';
const $ = id => document.getElementById(id), mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e };
// rebuilt in the realistic kid style: shown with a "New" tag
const NEW = new Set(('c8-circuit c8-magnet c8-solenoid c8-force-on-wire c8-heating-effect c8-hooke c8-pendulum c8-forces c8-pressure-depth c8-hydraulic-lift c8-error-propagation c8-spherical-mirrors c9-forces c9-kinematics c9-circular-motion c9-wave c9-work-angle c9-average-instant c9-connected-blocks '
  + 'c9-dimensional-analysis c9-doppler c9-elevator-weight c9-energy c9-gun-recoil c9-standing-wave c9-vt-area c9-resonance-tube inclined-plane atwood pendulum '
  + 'spring-shm collision circular-motion rolling forces buoyancy banked-turn conical-pendulum vertical-circle torricelli '
  + 'projectile kinematics energy rotation gravity first-law calorimetry newton-cooling carnot venturimeter').split(' '));
const sims = () => window.PhysicaSims || [], byId = id => sims().find(s => s.id === id);
// Challenge = the sim sets the child a goal, or it has many controls, or it is Class 12; everything else is Basic
const level = s => (s.kidGoal || (s.controls || []).length >= 5 || s.grade >= 12) ? 'Challenge' : 'Basic';

// ---- tags on the simulation tabs
function tagTabs() {
  for (const b of document.querySelectorAll('#simulation-tabs button:not([data-tagged])')) {
    const s = byId((b.dataset.testid || '').slice(8)); if (!s) continue; b.dataset.tagged = '1';
    const g = mk('span', 'sim-tags'); g.append(mk('i', '', 'Class ' + s.grade), mk('i', level(s).toLowerCase(), level(s)));
    if (NEW.has(s.id)) g.append(mk('i', 'new', 'New')); b.append(g);
  }
}

// ---- What you'll learn (the text is a separate lazy file)
let learnState = 0;
function loadLearn() {
  if (learnState) return; learnState = 1; // after the page has loaded and the browser is idle, so the first paint never waits for it
  const go = () => window.PhysicaWhenLab(() => (window.requestIdleCallback || setTimeout)(() => { const s = mk('script'); s.src = '__LEARN_URL__'; s.async = true; s.onload = () => { learnState = 2; learn() }; document.head.append(s) }, { timeout: 3000 }));
  document.readyState === 'complete' ? go() : window.addEventListener('load', go, { once: true });
}
function learn() {
  const host = $('learn-goals') || (() => { const h = mk('div', 'learn-goals'); h.id = 'learn-goals'; $('description')?.after(h); return h })();
  const cur = window.PhysicaState?.sim, items = window.PhysicaLearn?.[cur?.id];
  if (!window.PhysicaLearn) loadLearn();
  host.replaceChildren(); host.hidden = !items; if (!items) return;
  host.append(mk('span', 'small-index', "WHAT YOU'LL LEARN")); const ul = mk('ul'); for (const t of items) ul.append(mk('li', '', t)); host.append(ul);
}

// ---- Theory button: the formula stays out of the way until asked for
function theory() {
  const bar = document.querySelector('.lab-tool-buttons'); if (!bar || $('theory-toggle')) return;
  const b = mk('button', '', '∑ Theory'); b.id = 'theory-toggle'; b.type = 'button'; b.setAttribute('aria-pressed', 'false'); b.title = 'Show the formula behind this simulation'; b.dataset.testid = 'theory-toggle-btn';
  b.onclick = () => { const on = !document.querySelector('.intro').classList.toggle('theory-off'); b.setAttribute('aria-pressed', String(on)) };
  bar.prepend(b); document.querySelector('.intro').classList.add('theory-off');
}

// ---- at most 4 controls on screen
let moreOpen = false;
function limitControls() {
  const host = $('controls'); if (!host || host.querySelector('.more-controls')) return;
  const rows = [...host.children].filter(e => e.classList.contains('control-row')); if (rows.length <= 4) return;
  const d = mk('details', 'more-controls'), sm = mk('summary', '', 'More controls (' + (rows.length - 4) + ')'); d.open = moreOpen; d.addEventListener('toggle', () => { moreOpen = d.open });
  d.append(sm, ...rows.slice(4)); host.append(d);
}

// ---- related simulations: same chapter first, then same topic words, other classes of the same subject
function related() {
  const cur = window.PhysicaState?.sim; if (!cur) return;
  let host = $('related-sims'); if (!host) { host = mk('section', 'related-sims'); host.id = 'related-sims'; host.setAttribute('aria-label', 'Related simulations'); $('lesson-section')?.after(host) }
  const words = t => new Set(String(t).toLowerCase().match(/[a-z]{4,}/g) || []), cw = words(cur.title);
  const score = s => (s.chapter === cur.chapter ? 4 : 0) + (s.group && s.group === cur.group ? 2 : 0) + (s.subject === cur.subject ? 1 : 0) + (s.grade === cur.grade ? 1 : 0) + [...words(s.title)].filter(w => cw.has(w)).length * 2;
  const pick = sims().filter(s => s !== cur && s.subject === cur.subject).map((s, i) => [score(s), -i, s]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, 5).map(x => x[2]);
  host.replaceChildren(mk('h2', '', 'Try these next')); const row = mk('div', 'related-row');
  for (const s of pick) { const a = mk('button', '', s.title); a.type = 'button'; a.append(mk('i', '', 'Class ' + s.grade)); a.onclick = () => { location.hash = '#' + s.id }; row.append(a) }
  host.append(row);
}

// ---- the home sections under the Welcome hero (class cards, featured wall, bands, footer): a separate file fetched when the browser is idle
function loadHome() {
  if (!$('landing') || $('landing').hidden) return;
  const s = mk('script'); s.src = '__HOME_URL__'; s.async = true; document.head.append(s);
}

// ---- the two hero buttons stand in for the mode buttons further down (Simulations / Rank mode)
function heroButtons() {
  for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => {
    if (b.dataset.go === 'sim') document.querySelector('[data-testid=sim-open]')?.click();
    else { document.querySelector('[data-testid=mode-rank]')?.click(); document.querySelector('.landing-step3')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
  };
}
// ---- ?perf: a small local read-out of this device's load timings (nothing is sent anywhere); lets the owner see WHERE a slow first visit spends its time
function perf() {
  if (!/[?&]perf\b/.test(location.search)) return;
  const lt = []; try { new PerformanceObserver(l => lt.push(...l.getEntries())).observe({ type: 'longtask', buffered: true }) } catch {}
  let lcp = 0; try { new PerformanceObserver(l => { lcp = l.getEntries().at(-1).startTime }).observe({ type: 'largest-contentful-paint', buffered: true }) } catch {}
  const show = () => {
    const n = performance.getEntriesByType('navigation')[0], r = performance.getEntriesByType('resource'), f = Object.fromEntries(performance.getEntriesByType('paint').map(e => [e.name, e.startTime])), ms = v => Math.round(v) + ' ms';
    const big = r.slice().sort((a, b) => b.transferSize - a.transferSize).slice(0, 3).map(e => e.name.split('/').pop().split('?')[0] + ' ' + Math.round(e.transferSize / 1024) + ' KB (' + ms(e.duration) + ')');
    const rows = ['PHYSICA LOAD TIMINGS (stays on this device)', 'DNS ' + ms(n.domainLookupEnd - n.domainLookupStart), 'Connect+TLS ' + ms(n.connectEnd - n.connectStart), 'Wait for first byte ' + ms(n.responseStart - n.requestStart),
      'HTML download ' + ms(n.responseEnd - n.responseStart), 'First paint ' + ms(f['first-contentful-paint'] || 0), 'Biggest paint ' + ms(lcp), 'DOM ready ' + ms(n.domContentLoadedEventEnd), 'Loaded ' + ms(n.loadEventEnd),
      'Files ' + r.length + ', ' + Math.round(r.reduce((a, e) => a + e.transferSize, 0) / 1024) + ' KB', 'Busy main thread ' + ms(lt.reduce((a, e) => a + e.duration, 0)) + ' in ' + lt.length + ' long tasks', 'Service worker ' + (navigator.serviceWorker?.controller ? 'active (repeat visit)' : 'not yet (first visit)'),
      'Connection ' + (navigator.connection ? navigator.connection.effectiveType + ', ' + navigator.connection.rtt + ' ms rtt' : 'n/a'), 'Biggest files: ' + big.join('; ')];
    const box = mk('pre', 'perf-readout', rows.join('\n')); box.style.cssText = 'position:fixed;z-index:99999;left:8px;right:8px;bottom:8px;margin:0;padding:10px;font:12px/1.4 monospace;white-space:pre-wrap;background:#000c;color:#9ff;border-radius:8px'; document.body.append(box);
  };
  document.readyState === 'complete' ? setTimeout(show, 2500) : addEventListener('load', () => setTimeout(show, 2500), { once: true });
}

// ---- the 2D / Ultra-Realistic switch is shown only for simulations that really have an Ultra-Realistic scene (a plain kid-style sim would show the same picture twice)
function viewSwitch() {
  const cur = window.PhysicaState?.sim, sw = document.querySelector('.mode-switch'); if (!cur || !sw) return;
  const rid = window.PhysicaAliasOf?.[cur.id] || cur.id;
  sw.style.display = (cur.view3d || cur.r3 || window.PhysicaUltraScenes?.[rid] || window.PhysicaInteractive?.[rid]) ? '' : 'none';
}

// ---- a simulation can ship its own panel under the stage (window.PhysicaSimPanels[id](host) fills it and returns a cleanup function), e.g. the Forces and friction classroom demo
let panelOff = null;
function simPanel() {
  const cur = window.PhysicaState?.sim, make = window.PhysicaSimPanels?.[cur?.id]; let host = $('sim-panel');
  if (host && host.dataset.sim === cur?.id) return;
  panelOff?.(); panelOff = null; host?.remove(); if (!make) return;
  host = mk('section'); host.id = 'sim-panel'; host.dataset.sim = cur.id; document.querySelector('.stage')?.after(host); panelOff = make(host) || null;
}
function onSim() { learn(); related(); viewSwitch(); simPanel() }
function init() {
  perf(); loadHome(); heroButtons(); theory(); tagTabs(); limitControls(); onSim();
  new MutationObserver(tagTabs).observe($('simulation-tabs'), { childList: true });
  new MutationObserver(limitControls).observe($('controls'), { childList: true });
  new MutationObserver(onSim).observe($('title'), { childList: true });
  window.addEventListener('physica-pack', () => { tagTabs(); related(); viewSwitch(); simPanel() });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
