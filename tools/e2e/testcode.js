/* Download code for browser tests: the real code is never in the repo, so tests swap its hash inside the export pack for the hash of 'e2e' and type 'e2e'. */
const H = '6a19e5c3a51406aaf6c19e22ba122bb1eece81836b6d8acdc83bdedc18e77162', T = require('crypto').createHash('sha256').update('physica-logo-v1:e2e').digest('hex');
module.exports = { route: p => p.route(/physica-export[^/]*\.min\.js/, async r => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()).replace(H, T) }) }), fill: p => p.fill('[data-testid=dl-code]', 'e2e') };
