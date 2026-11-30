#!/usr/bin/env node
/* Question-bank PDFs of the "Total Questions: N / JEE/NEET PHYSICS / : ANSWER KEY : / : HINTS AND SOLUTIONS :" family, text layer only, no model.
   Reads the answer-key tables and the short hint text of every question straight from the PDF so that the agents get the printed key and the book's hint
   next to each crop (the generic `ingest.js prep` cannot read this key layout).
   usage: node tools/pyq-ingest/bank-prep.js <pdf> <outdir> <section>... where a section is name:qFirst-qLast:keyPage-keyPage:hintFirst-hintLast  (PDF page numbers)
   e.g.   node tools/pyq-ingest/bank-prep.js Rot.pdf content/pyq-work/RotQ1 single:1-52:53-54:55-112 ar:113-117:118-118:119-121 matrix:122-122:123-123:124-124
   writes <outdir>/keys.json {section: {n: letter}} and <outdir>/hints.json {section: {n: "hint text"}} */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
/* the words of one page with their boxes: [{t,x,y}] (pdftotext -bbox gives x/y of every word) */
function pageWords(pdf, p) {
  const html = cp.execFileSync('pdftotext', ['-bbox', '-f', String(p), '-l', String(p), pdf, '-'], { maxBuffer: 1 << 28 }).toString('utf8');
  const w = []; for (const m of html.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="[\d.]+" yMax="[\d.]+">([^<]*)<\/word>/g)) w.push({ x: +m[1], y: +m[2], t: m[3].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') });
  const W = +/<page width="([\d.]+)"/.exec(html)[1]; return { w, W };
}
/* printed key: tokens "12)" followed by a letter a-d (the table is read row by row, so the pairs come in order) */
function keysOf(pdf, a, b) {
  const out = {};
  for (let p = a; p <= b; p++) { const { w } = pageWords(pdf, p).w ? pageWords(pdf, p) : { w: [] }; const ws = w.slice().sort((u, v) => Math.abs(u.y - v.y) < 3 ? u.x - v.x : u.y - v.y);
    for (let i = 0; i + 1 < ws.length; i++) { const m = /^(\d+)\)$/.exec(ws[i].t); if (m && /^[a-dA-D]$/.test(ws[i + 1].t)) out[+m[1]] = ws[i + 1].t.toLowerCase(); } }
  return out;
}
/* the hint of each question: two columns; a hint starts at a line "N (x)" at the left edge of its column and runs to the next such line */
function hintsOf(pdf, a, b) {
  const out = {};
  for (let p = a; p <= b; p++) {
    const { w, W } = pageWords(pdf, p), mid = W / 2;
    for (const col of [w.filter(t => t.x < mid), w.filter(t => t.x >= mid)]) {
      if (!col.length) continue; const left = Math.min(...col.map(t => t.x));
      const lines = []; for (const t of col.slice().sort((u, v) => u.y - v.y || u.x - v.x)) { const L = lines.find(l => Math.abs(l.y - t.y) < 3); L ? L.ws.push(t) : lines.push({ y: t.y, ws: [t] }); }
      let cur = null;
      for (const L of lines) { L.ws.sort((u, v) => u.x - v.x); const f = L.ws[0], s = L.ws[1];
        if (/^\d+$/.test(f.t) && s && /^\([a-d]\)$/.test(s.t) && f.x - left < 12) { cur = +f.t; out[cur] = (out[cur] ? out[cur] + '\n' : '') + L.ws.slice(2).map(t => t.t).join(' '); out['ans' + cur] = s.t[1]; }
        else if (cur !== null && !/^P\s*a\s*g\s*e/.test(L.ws.map(t => t.t).join(' ')) && !/Session:|Total Questions|JEE\/NEET|HINTS AND|SYSTEM OF PARTICLES|7\.SYSTEM|MOTION$/.test(L.ws.map(t => t.t).join(' '))) out[cur] += '\n' + L.ws.map(t => t.t).join(' '); }
    }
  }
  const h = {}, k = {}; for (const [n, v] of Object.entries(out)) { if (n.startsWith('ans')) k[n.slice(3)] = v; else h[n] = v.trim(); } return { h, k };
}
if (require.main === module) {
  const [pdf, dir, ...secs] = process.argv.slice(2); if (!pdf || !dir || !secs.length) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true }); const keys = {}, hints = {}, hintKeys = {};
  for (const s of secs) { const [name, , kp, hp] = s.split(':'), [k1, k2] = kp.split('-').map(Number), [h1, h2] = hp.split('-').map(Number);
    keys[name] = keysOf(pdf, k1, k2); const r = hintsOf(pdf, h1, h2); hints[name] = r.h; hintKeys[name] = r.k;
    const nk = Object.keys(keys[name]).length, nh = Object.keys(r.h).length, diff = Object.keys(keys[name]).filter(n => r.k[n] && r.k[n] !== keys[name][n]);
    console.log(`${name}: ${nk} keys, ${nh} hints, hint-key differs from key table: ${diff.length ? diff.join(',') : 'none'}`); }
  fs.writeFileSync(path.join(dir, 'keys.json'), JSON.stringify(keys)); fs.writeFileSync(path.join(dir, 'hints.json'), JSON.stringify(hints));
}
module.exports = { keysOf, hintsOf };
