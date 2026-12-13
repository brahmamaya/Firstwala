/* After the page is up: fetch the detailed 3D scene pack in the background, and register the offline cache
   so the next visit opens instantly. Nothing here blocks the first paint. */
(() => {
'use strict';
const LAZY='__LAZY_URL__';
function loadPack(){if(document.querySelector('script[data-pack]'))return;const s=document.createElement('script');s.src=LAZY;s.async=true;s.dataset.pack='3d';s.onload=()=>{try{window.PhysicaApplyReal3D?.()}catch{}window.PhysicaWake?.()};document.head.append(s)}
const idle=window.requestIdleCallback||(f=>setTimeout(f,200));
const go=()=>idle(()=>{loadPack();idle(()=>{window.PhysicaLoadSubject?.('junior') /* Botany, Zoology and Chemistry packs load when one of their experiments is opened */},{timeout:4000})},{timeout:1500});
const start=()=>window.PhysicaWhenLab?window.PhysicaWhenLab(go):go();if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})},{once:true});
})();
