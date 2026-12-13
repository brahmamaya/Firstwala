/* Physica offline cache: versioned files (?v=hash) are served from the cache instantly; the page itself is
   fetched fresh when online (so updates appear at once) and falls back to the cache when offline. */
const CACHE='physica-v3'; /* bumped: every older cache is deleted on activation */
self.addEventListener('install',e=>{self.skipWaiting()}); /* a new worker takes over at once */
/* On activation: delete every cache (an older worker may have kept an old index.html), take over all open tabs, and (only when an older worker had caches) reload them once so they show the newest deploy. */
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const had=(await caches.keys()).length>0;for(const k of await caches.keys())await caches.delete(k);await self.clients.claim();if(had)for(const c of await self.clients.matchAll({type:'window'}))try{c.navigate(c.url)}catch{}})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.startsWith('/tests/')||u.pathname.startsWith('/sim/')||u.pathname.startsWith('/qbank/')||u.pathname.startsWith('/downloads/'))return; /* static SEO pages: always from the network, never cached as the app shell */
  /* page: fresh from the network, but on a slow or stuck network the saved copy is shown after 1.5 s (no 30 s wait) */
  if(r.mode==='navigate'){const net=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.ok)(await caches.open(CACHE)).put('./',res.clone());return res});e.waitUntil(net.catch(()=>{}));e.respondWith((async()=>{const old=caches.match('./'),slow=new Promise(ok=>setTimeout(ok,1500)).then(()=>old);try{const res=await Promise.race([net,slow]);if(res)return res;return await net}catch{return(await old)||Response.error()}})());return}
  e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r);const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
    if(hit&&u.searchParams.has('v'))return hit;return hit||net})());});
