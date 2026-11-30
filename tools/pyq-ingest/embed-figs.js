#!/usr/bin/env node
/* Puts the drawings of figs-*.json ({"<pn>":{fig,sfig}}) into the matching lines of entries-*.jsonl of a work dir, drops draft-only keys (dia, sdia) and
   lists gap lines. Run it after the figure agents, before `ingest.js assemble`.   usage: node tools/pyq-ingest/embed-figs.js <workdir> */
'use strict';
const fs = require('fs'), path = require('path'), dir = process.argv[2];
const figs = {};
for (const f of fs.readdirSync(dir).filter(f => /^figs-.*\.json$/.test(f))) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))) figs[k] = { ...(figs[k] || {}), ...v };
let n = 0; const gaps = [];
for (const f of fs.readdirSync(dir).filter(f => /^entries-.*\.jsonl$/.test(f))) {
  const out = [];
  for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean)) {
    const e = JSON.parse(line); if (e.gap) gaps.push(e.pn);
    const g = figs[e.pn]; if (g) { if (g.fig) e.fig = g.fig; if (g.sfig) e.sfig = g.sfig; n++ }
    for (const k of ['fig', 'sfig']) if (e[k]?.d) e[k].d = e[k].d.filter(i => i && i.length);
    delete e.dia; delete e.sdia; out.push(JSON.stringify(e));
  }
  fs.writeFileSync(path.join(dir, f), out.join('\n') + '\n');
}
console.log('drawings embedded into', n, 'entries; gap lines:', gaps.join(',') || 'none');
