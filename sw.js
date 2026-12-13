/* Physica offline cache: versioned files (?v=hash) are served from the cache instantly; the page itself is
   fetched fresh when online (so updates appear at once) and falls back to the cache when offline. */
const CACHE='physica-v2'; /* bumped: purges copies cached before the no-cache fix */
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname.startsWith('/tests/')||u.pathname.startsWith('/sim/')||u.pathname.startsWith('/qbank/')||u.pathname.startsWith('/downloads/'))return; /* static SEO pages: always from the network, never cached as the app shell */
  /* page: fresh from the network, but on a slow or stuck network the saved copy is shown after 1.5 s (no 30 s wait) */
  if(r.mode==='navigate'){const net=fetch(r,{cache:'no-cache'}).then(async res=>{if(res.ok)(await caches.open(CACHE)).put('./',res.clone());return res});e.waitUntil(net.catch(()=>{}));e.respondWith((async()=>{const old=caches.match('./'),slow=new Promise(ok=>setTimeout(ok,1500)).then(()=>old);try{const res=await Promise.race([net,slow]);if(res)return res;return await net}catch{return(await old)||Response.error()}})());return}
  e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r);const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);
    if(hit&&u.searchParams.has('v'))return hit;return hit||net})());});
