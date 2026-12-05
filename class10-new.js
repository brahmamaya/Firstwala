/* Class 10 (NCERT Science) experiments that the Class 11/12 library does not already cover.
   Flat 2D diagrams, the way they appear in the textbook; every number shown is computed from the model. */
(() => {
'use strict';
const {R,S,N,f,clamp,rad,deg,cycle,tag,chart,pack,PI,TAU,C}=window.PhysicaLab;
const {add,done}=pack();
const ch=(no,chapter,subject,group)=>({grade:10,chapterNo:no,chapter,subject,group,flat:true});
const L9=ch(9,'Light – Reflection and Refraction','physics','NATURAL PHENOMENA'),L10=ch(10,'The Human Eye and the Colourful World','physics','NATURAL PHENOMENA'),
  E11=ch(11,'Electricity','physics','EFFECTS OF CURRENT'),M12=ch(12,'Magnetic Effects of Electric Current','physics','EFFECTS OF CURRENT'),
  C1=ch(1,'Chemical Reactions and Equations','chemistry','CHEMICAL SUBSTANCES'),C2=ch(2,'Acids, Bases and Salts','chemistry','CHEMICAL SUBSTANCES'),
  C3=ch(3,'Metals and Non-metals','chemistry','CHEMICAL SUBSTANCES'),C4=ch(4,'Carbon and its Compounds','chemistry','CHEMICAL SUBSTANCES'),
  B13=ch(13,'Our Environment','botany','NATURAL RESOURCES');

// ---- small 2D drawing helpers (logical 960 × 505 stage; the measurement panel sits at x ≥ 689)
function ln(c,x1,y1,x2,y2,col,w=2,dash){c.save();c.strokeStyle=col;c.lineWidth=w;if(dash)c.setLineDash(dash);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore()}
function arrow(c,x1,y1,x2,y2,col,w=2.5,h=10){ln(c,x1,y1,x2,y2,col,w);const a=Math.atan2(y2-y1,x2-x1);c.save();c.fillStyle=col;c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-h*Math.cos(a-.4),y2-h*Math.sin(a-.4));c.lineTo(x2-h*Math.cos(a+.4),y2-h*Math.sin(a+.4));c.closePath();c.fill();c.restore()}
function dot(c,x,y,r,fill,stroke,w=1.5){c.save();c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}c.restore()}
function box(c,x,y,w,h,fill,stroke,r=8){c.save();c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}c.restore()}
const T=(c,s,x,y,col=C.white,size=14,align='left',weight='600')=>tag(c,s,x,y,col,size,align,weight);
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*clamp(k,0,1)).toString(16).padStart(2,'0')).join('')};
const SUB=n=>String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
// plain dark-ink text for light backgrounds (no outline)
const PT=(c,s,x,y,col,size=13,al='left',w='600')=>{c.save();c.font=w+' '+size+'px system-ui,sans-serif';c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y);c.restore()};
// a small white caption card with dark ink, readable on wood, water and sky; y is the middle of the text
function plaque(c,s,x,y,al='left',size=13,ink='#1f3b57'){c.save();c.font='700 '+size+'px system-ui,sans-serif';const tw=c.measureText(s).width,bx=al==='center'?x-tw/2:al==='right'?x-tw:x;c.fillStyle='#fffffff0';c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;c.beginPath();c.roundRect(bx-7,y-size/2-5,tw+14,size+10,6);c.fill();c.shadowColor='transparent';c.fillStyle=ink;c.textBaseline='middle';c.fillText(s,bx,y+1);c.restore()}
// wooden lab table top (gradient + grain) over the stage area; shared by the circuit and chemistry sims
function bench(c,y0=12,y1=492,a='#7a5434',b='#5b3c22'){c.save();const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(20,y0,650,y1-y0);c.globalAlpha=.08;c.strokeStyle='#000';for(let y=y0+8;y<y1;y+=7){c.beginPath();c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1);c.stroke()}c.restore()}
// a metal bar: light-to-dark gradient across its thickness (vert = across x)
function bar(c,x,y,w,h,col,vert=true){const g=vert?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,mix(col,'#ffffff',.45));g.addColorStop(.45,col);g.addColorStop(1,mix(col,'#000000',.45));c.save();c.fillStyle=g;c.fillRect(x,y,w,h);c.restore()}
// an insulated cable along a path of points: dark outline, coloured insulation, one highlight
function cable(c,pts,col,w=6){c.save();c.lineCap='round';c.lineJoin='round';for(const [lw,s] of [[w+2,'#000a'],[w,col],[w*.3,'#ffffff55']]){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=lw;c.strokeStyle=s;c.stroke()}c.restore()}
// a glass beaker: faint tinted glass, liquid with a meniscus, rim and highlights; returns the liquid surface y
function beaker(c,x,y,w,h,liquid,level=.7){const ly=y+h*(1-level),L=liquid.slice(0,7),cr=8;c.save();
  const body=()=>{c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h-cr);c.quadraticCurveTo(x,y+h,x+cr,y+h);c.lineTo(x+w-cr,y+h);c.quadraticCurveTo(x+w,y+h,x+w,y+h-cr);c.lineTo(x+w,y)};
  c.shadowColor='#0005';c.shadowBlur=12;c.shadowOffsetX=4;c.shadowOffsetY=6;body();c.fillStyle='#e8f6f822';c.fill();c.shadowColor='transparent';
  c.save();body();c.clip();const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,mix(L,'#000000',.3)+'dd');g.addColorStop(.35,L+'cc');g.addColorStop(1,mix(L,'#000000',.2)+'dd');c.fillStyle=g;c.fillRect(x,ly,w,y+h-ly);
  c.fillStyle=mix(L,'#ffffff',.35)+'cc';c.beginPath();c.ellipse(x+w/2,ly,w/2,4,0,0,TAU);c.fill();c.restore();
  c.strokeStyle='#d6eef0cc';c.lineWidth=2.5;body();c.stroke();c.beginPath();c.ellipse(x+w/2,y,w/2,4.5,0,0,TAU);c.strokeStyle='#e9f8fbaa';c.lineWidth=2;c.stroke();
  c.globalAlpha=.4;c.fillStyle='#fff';c.fillRect(x+8,y+14,4,h-34);c.globalAlpha=.7;c.fillRect(x+w-12,y+20,2,h*.35);c.restore();return ly}
// a glass dropper (rubber bulb, tube, tapered tip holding some liquid); (x, y) is the tip
function dropper(c,x,y,liquid){c.save();c.fillStyle='#e6f4f7bb';c.strokeStyle='#8fb4be';c.lineWidth=1.5;c.beginPath();c.moveTo(x-5,y-78);c.lineTo(x-5,y-8);c.lineTo(x-1.5,y);c.lineTo(x+1.5,y);c.lineTo(x+5,y-8);c.lineTo(x+5,y-78);c.closePath();c.fill();c.stroke();
  c.fillStyle=liquid;c.beginPath();c.moveTo(x-3.5,y-26);c.lineTo(x-3.5,y-8);c.lineTo(x-1,y-2);c.lineTo(x+1,y-2);c.lineTo(x+3.5,y-8);c.lineTo(x+3.5,y-26);c.fill();
  const g=c.createLinearGradient(x-9,0,x+9,0);g.addColorStop(0,'#e86b5a');g.addColorStop(.4,'#b5271b');g.addColorStop(1,'#6d120c');c.fillStyle=g;c.beginPath();c.roundRect(x-9,y-116,18,40,9);c.fill();c.fillStyle='#2a2a2a';c.fillRect(x-7,y-80,14,5);c.restore()}
// a flickering flame (blue base, pale core, orange tip); the base is at (x, y), h is its height
function flame(c,x,y,h,t,col='#ff9a1f'){c.save();const hh=h*(1+.07*Math.sin(t*17+x)+.04*Math.sin(t*29)),g=c.createLinearGradient(0,y,0,y-hh);g.addColorStop(0,'#4aa3ffee');g.addColorStop(.25,'#fff6c8f0');g.addColorStop(.6,col+'dd');g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.moveTo(x-h*.2,y);c.quadraticCurveTo(x-h*.28,y-hh*.55,x+Math.sin(t*9)*h*.04,y-hh);c.quadraticCurveTo(x+h*.28,y-hh*.55,x+h*.2,y);c.closePath();c.fill();c.restore()}
// rising bubbles (rate = how fast) between top and bot, spread over width w from x
function bubbles(c,x,top,bot,w,t,n,rate){c.save();c.strokeStyle='#ffffffcc';c.fillStyle='#ffffff40';c.lineWidth=1;for(let i=0;i<n;i++){const u=cycle(t*rate+i*.37,1),bx=x+((i*53)%100)/100*w+Math.sin(t*3+i)*2,by=bot-u*(bot-top);c.beginPath();c.arc(bx,by,1.8+i%3,0,TAU);c.fill();c.stroke()}c.restore()}
// a ball-and-stick model sphere: radial gradient and a highlight
function ball(c,x,y,r,col){c.save();const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,mix(col,'#ffffff',.7));g.addColorStop(.5,col);g.addColorStop(1,mix(col,'#000000',.45));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore()}
// the point a fraction u (0-1) along a polyline, so light pulses can travel along a ray
function along(pts,u){const ls=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]));let d=u*ls.reduce((a,b)=>a+b,0);for(let i=0;i<ls.length;i++){if(d<=ls[i]||i===ls.length-1){const q=ls[i]?Math.min(1,d/ls[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*q,pts[i][1]+(pts[i+1][1]-pts[i][1])*q]}d-=ls[i]}}

/* ======================= PHYSICS ======================= */

// Chapter 9: refraction through a rectangular glass slab
add({...L9,id:'c10-glass-slab',title:'Refraction through a glass slab',
 description:'A ray passes through a rectangular glass slab. It bends towards the normal on entering and away on leaving.',
 formula:'n = sin i / sin r,  emergent ray ∥ incident ray,  d = t sin(i − r) / cos r',
 observe:'The emergent ray is parallel to the incident ray but shifted sideways (lateral displacement).',
 tryText:'Increase the angle of incidence. Does the lateral shift grow? What happens at i = 0?',
 controls:[R('i','Angle of incidence i',0,80,1,40,'°',0),R('n','Refractive index of glass',1.3,1.9,.01,1.5,'',2),R('t','Slab thickness t',2,8,.5,5,'cm',1)],
 metrics:p=>{const r=Math.asin(Math.sin(rad(p.i))/p.n),d=p.t*Math.sin(rad(p.i)-r)/Math.cos(r);return[N('Angle of refraction r',deg(r),'°',1),N('Angle of emergence e',p.i,'°',1),N('Lateral displacement d',d,'cm',2),N('Speed of light in glass',3e8/p.n,'m/s',3)]},
<<<<<<< HEAD
 draw:(c,p,t)=>{const K=28,top=245-p.t*K/2,bot=245+p.t*K/2,x0=150,x1=600,ix=330,i=rad(p.i),r=Math.asin(Math.sin(i)/p.n),L=125,E=115,ink='#1f3b57',paper='#fbfaf5';
=======
 draw:(c,p,t)=>{const K=28,top=245-p.t*K/2,bot=245+p.t*K/2,x0=150,x1=600,ix=330,i=rad(p.i),r=Math.asin(Math.sin(i)/p.n),L=125,E=115,ink='#1f3b57',paper='#fbfaf5',PT=(c,s,x,y,col,size=13,al='left',w='600')=>{c.save();c.font=w+' '+size+'px system-ui,sans-serif';c.textAlign=al;c.fillStyle=col;c.fillText(s,x,y);c.restore()};
>>>>>>> origin/main
  // drawing board and a sheet of white paper pinned on it (the NCERT practical set-up)
  c.save();const wd=c.createLinearGradient(0,0,0,505);wd.addColorStop(0,'#7a5434');wd.addColorStop(1,'#5b3c22');c.fillStyle=wd;c.fillRect(20,12,650,480);
  c.globalAlpha=.08;c.strokeStyle='#000';for(let y=20;y<490;y+=7){c.beginPath();c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1);c.stroke()}c.globalAlpha=1;
  c.shadowColor='#0006';c.shadowBlur=14;c.shadowOffsetY=4;c.fillStyle=paper;c.fillRect(50,30,590,445);c.shadowColor='transparent';
  for(const [x,y] of [[62,42],[628,42],[62,463],[628,463]])dot(c,x,y,5,'#c0392b','#7b241c',1);
  // the glass slab: thick edge, faint green tint of real glass, highlights
  const g=c.createLinearGradient(0,top,0,bot);g.addColorStop(0,'#d9f1eccc');g.addColorStop(.5,'#bfe3dcaa');g.addColorStop(1,'#a9d6ceaa');
  c.shadowColor='#0003';c.shadowBlur=10;c.shadowOffsetX=4;c.shadowOffsetY=6;c.fillStyle=g;c.beginPath();c.roundRect(x0,top,x1-x0,bot-top,3);c.fill();c.shadowColor='transparent';
  c.strokeStyle='#5f9f95';c.lineWidth=3;c.stroke();c.strokeStyle='#ffffffcc';c.lineWidth=2;c.beginPath();c.moveTo(x0+6,top+4);c.lineTo(x1-6,top+4);c.stroke();
  c.globalAlpha=.35;c.fillStyle='#fff';c.beginPath();c.moveTo(x0+40,top+3);c.lineTo(x0+90,top+3);c.lineTo(x0+60,bot-3);c.lineTo(x0+10,bot-3);c.fill();c.globalAlpha=1;
  // pencil outline of the slab, as students trace it
  c.setLineDash([2,3]);c.strokeStyle='#55555588';c.lineWidth=1;c.strokeRect(x0-2,top-2,x1-x0+4,bot-top+4);c.setLineDash([]);c.restore();
  PT(c,'glass slab  n = '+f(p.n,2),x1-8,bot-10,'#2d6b62',12,'right');
  const sx=ix-L*Math.sin(i),sy=top-L*Math.cos(i),ox=ix+(bot-top)*Math.tan(r),ex=ox+E*Math.sin(i),ey=bot+E*Math.cos(i);
  ln(c,ix,top-80,ix,top+50,'#6b7c8c',1.2,[5,5]);ln(c,ox,bot-50,ox,bot+80,'#6b7c8c',1.2,[5,5]);PT(c,'normal',ix+5,top-70,'#6b7c8c',11);
  // undeviated path (pencil) and the light ray: a red laser beam with a soft glow
  const ux=ix+(bot-top+E*Math.cos(i))*Math.tan(i),uy=bot+E*Math.cos(i);ln(c,ix,top,ux,uy,'#55555588',1.3,[6,6]);
  const seg=[[sx,sy,ix,top],[ix,top,ox,bot],[ox,bot,ex,ey]];
  c.save();c.lineCap='round';for(const [w,col] of [[10,'#ff2a2a22'],[5,'#ff2a2a55'],[2.2,'#e01010']])for(const s of seg)ln(c,...s,col,w);
  // a weak reflected ray at the top face (real glass reflects about 4 %)
  ln(c,ix,top,ix+L*.6*Math.sin(i),top-L*.6*Math.cos(i),'#e0101040',1.5);
  // light pulses travelling along the ray (slower inside the glass, speed c/n)
  const len=s=>Math.hypot(s[2]-s[0],s[3]-s[1]),Ls=seg.map(len),sp=[1,1/p.n,1],tt=Ls.map((l,k)=>l/sp[k]),tot=tt.reduce((a,b)=>a+b);
  for(let k2=0;k2<3;k2++){let u=((t*160+k2*tot/3)%tot);for(let k=0;k<3;k++){if(u<=tt[k]){const q=u/tt[k],s=seg[k];dot(c,s[0]+(s[2]-s[0])*q,s[1]+(s[3]-s[1])*q,4,'#fff6','#ff4040',2);break}u-=tt[k]}}
  c.restore();arrow(c,sx,sy,(sx+ix)/2,(sy+top)/2,'#e01010');arrow(c,ox,bot,(ox+ex)/2,(bot+ey)/2,'#e01010');
  // pins P, Q on the incident ray and R, S on the emergent ray
  const pin=(x,y,l)=>{c.save();c.shadowColor='#0005';c.shadowBlur=3;c.shadowOffsetX=2;c.shadowOffsetY=2;dot(c,x,y,5.5,'#2c3e50','#111',1);c.restore();dot(c,x-1.5,y-1.5,1.8,'#fff');PT(c,l,x+9,y-6,ink,13,'left','700')};
  pin(sx+(ix-sx)*.25,sy+(top-sy)*.25,'P');pin(sx+(ix-sx)*.65,sy+(top-sy)*.65,'Q');pin(ox+(ex-ox)*.4,bot+(ey-bot)*.4,'R');pin(ox+(ex-ox)*.85,bot+(ey-bot)*.85,'S');
  // angle arcs drawn with a protractor
  const arc=(x,y,a0,a1,rr,col)=>{c.save();c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();c.arc(x,y,rr,Math.min(a0,a1),Math.max(a0,a1));c.stroke();c.restore()};
  if(p.i>1){arc(ix,top,-PI/2,-PI/2-i,38,ink);arc(ix,top,PI/2,PI/2-r,46,'#2d6b62');arc(ox,bot,PI/2,PI/2-i,38,ink)}
  PT(c,'i = '+f(p.i,0)+'°',ix-78,top-34,ink,13,'left','700');PT(c,'r = '+f(deg(r),1)+'°',ix+Math.max(14,46*Math.sin(r)+14),top+56,'#2d6b62',13,'left','700');PT(c,'e = '+f(p.i,0)+'°',ox-62,bot+52,ink,13,'left','700');
  const d=p.t*Math.sin(i-r)/Math.cos(r);if(p.i>3){const nx=Math.cos(i),ny=-Math.sin(i),mx=ox+60*Math.sin(i),my=bot+60*Math.cos(i);ln(c,mx,my,mx+nx*d*K,my+ny*d*K,'#0b8a6a',2.2);PT(c,'d = '+f(d,2)+' cm',mx+nx*d*K+8,my+ny*d*K+4,'#0b8a6a',13,'left','700')}},
 assumption:'Slab in air; monochromatic light; thickness drawn to scale.'});

// Chapter 10: defects of vision and their correction
const EYE={x:430,r:62,ret:524};
add({...L10,id:'c10-eye-defects',title:'Defects of vision and their correction',
 description:'See where a short-sighted or long-sighted eye focuses light, and the lens that corrects it.',
 formula:'Myopia: P = −1 / far point (m);  Hypermetropia: P = 1/0.25 − 1/near point (m)',
 observe:'A myopic eye focuses distant objects in front of the retina; a concave lens fixes it. A hypermetropic eye focuses near objects behind the retina; a convex lens fixes it.',
 tryText:'Choose myopia with a far point of 2 m. What power of spectacles is needed?',
 controls:[S('defect','Eye',['myopia'][0],[['normal','Normal eye'],['myopia','Myopia (short-sight)'],['hyper','Hypermetropia (long-sight)']]),R('fp','Far point (myopia)',.5,5,.1,2,'m',1),R('np','Near point (hypermetropia)',.3,2,.05,1,'m',2),S('fix','Spectacles',0,[[0,'Not worn'],[1,'Corrective lens worn']])],
 metrics:p=>{if(p.defect==='normal')return[N('Far point','∞ (very far)'),N('Near point','25 cm'),N('Image','On the retina ✓'),N('Spectacles','Not needed')];
  if(p.defect==='myopia'){const P=-1/p.fp;return[N('Far point',p.fp,'m',1),N('Corrective lens','Concave (diverging)'),N('Power needed',P,'D',2),N('Focal length',-p.fp*100,'cm',0),N('Image of a distant object',+p.fix?'On the retina ✓':'In front of the retina')]}
  const P=4-1/p.np;return[N('Near point',p.np*100,'cm',0),N('Corrective lens','Convex (converging)'),N('Power needed',P,'D',2),N('Focal length',100/P,'cm',1),N('Image of an object at 25 cm',+p.fix?'On the retina ✓':'Behind the retina')]},
 draw:(c,p,t)=>{const {x,r,ret}=EYE,cy=255,lensX=x-r+18,fix=+p.fix,ink='#1f3b57',cor=fix&&p.defect!=='normal',R0=100;let fx=ret;
  if(p.defect==='myopia'&&!fix)fx=ret-clamp(30/p.fp+12,14,74);if(p.defect==='hyper'&&!fix)fx=ret+clamp(14*(4-1/p.np),10,60);
  // textbook-plate backdrop, then the eyeball in section: optic nerve, sclera, vitreous, retina, cornea, iris, lens
  const bg=c.createLinearGradient(0,12,0,492);bg.addColorStop(0,'#eef5f9');bg.addColorStop(1,'#d9e6ee');c.save();c.fillStyle=bg;c.beginPath();c.roundRect(20,12,650,480,10);c.fill();
  c.lineCap='round';c.beginPath();c.moveTo(512,292);c.lineTo(578,326);c.strokeStyle='#b99a5e';c.lineWidth=18;c.stroke();c.strokeStyle='#f1dba9';c.lineWidth=14;c.stroke();
  const sc=c.createRadialGradient(x-30,cy-34,10,x,cy,R0);sc.addColorStop(0,'#ffffff');sc.addColorStop(1,'#e6d8cb');c.shadowColor='#0004';c.shadowBlur=14;c.shadowOffsetX=3;c.shadowOffsetY=5;c.fillStyle=sc;c.beginPath();c.arc(x,cy,R0,0,TAU);c.fill();c.shadowColor='transparent';c.strokeStyle='#bfa998';c.lineWidth=2;c.stroke();
  c.save();c.beginPath();c.arc(x,cy,R0-3,0,TAU);c.clip();const vg=c.createRadialGradient(x+20,cy-10,10,x,cy,R0);vg.addColorStop(0,'#eef8fc');vg.addColorStop(1,'#cfe6f1');c.fillStyle=vg;c.fillRect(x-R0,cy-R0,2*R0,2*R0);c.restore();
  for(const [w,col,rr] of [[3,'#5b2a2a',R0-3],[7,'#e0705f',R0-7]]){c.beginPath();c.arc(x,cy,rr,-.85,.85);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
  c.beginPath();c.ellipse(x-96,cy,21,43,0,0,TAU);c.fillStyle='#e4f4fbcc';c.fill();c.strokeStyle='#8fbfd2';c.lineWidth=2;c.stroke();
  for(const s of [-1,1]){const ig=c.createLinearGradient(0,cy+s*40,0,cy+s*64);ig.addColorStop(0,'#8fb067');ig.addColorStop(1,'#4d6b34');c.fillStyle=ig;c.beginPath();c.roundRect(lensX-18,s>0?cy+40:cy-64,9,24,3);c.fill()}
  c.save();c.translate(lensX,cy);c.scale(.42,1);const lg=c.createLinearGradient(-46,-46,46,46);lg.addColorStop(0,'#fffbe6ee');lg.addColorStop(1,'#f0dc98cc');c.fillStyle=lg;c.beginPath();c.arc(0,0,46,0,TAU);c.fill();c.strokeStyle='#cdb35a';c.lineWidth=3;c.stroke();c.restore();
  c.restore();
  PT(c,'retina',506,170,'#b23a35',13,'left','700');ln(c,500,176,498,190,'#b23a35',1.2);PT(c,'eye lens',lensX,cy+74,'#7a6417',12,'center','700');
  // rays: parallel from a distant object (myopia/normal) or diverging from a near object (hypermetropia)
  const near=p.defect==='hyper',ox=near?120:40,sx=lensX-95;PT(c,near?'object at 25 cm':'distant object',near?80:40,cy-90,ink,12,'left','700');if(near)arrow(c,ox,cy+30,ox,cy-40,'#9a4a12',3,9);
  if(cor){const concave=p.defect==='myopia';c.save();c.translate(sx,cy);const gg=c.createLinearGradient(-20,0,20,0);gg.addColorStop(0,'#e3f4f1cc');gg.addColorStop(1,'#a9d6ceaa');c.shadowColor='#0003';c.shadowBlur=8;c.shadowOffsetX=3;c.shadowOffsetY=4;c.fillStyle=gg;c.beginPath();
    if(concave){c.moveTo(-14,-60);c.lineTo(14,-60);c.quadraticCurveTo(2,0,14,60);c.lineTo(-14,60);c.quadraticCurveTo(-2,0,-14,-60)}else{c.moveTo(0,-60);c.quadraticCurveTo(22,0,0,60);c.quadraticCurveTo(-22,0,0,-60)}c.fill();c.shadowColor='transparent';c.strokeStyle='#5f9f95';c.lineWidth=2.5;c.stroke();c.strokeStyle='#fffd';c.lineWidth=1.5;c.beginPath();c.moveTo(concave?-9:-3,-48);c.lineTo(concave?-5:-8,-10);c.stroke();c.restore();PT(c,concave?'concave lens':'convex lens',sx,cy+84,'#2d6b62',12,'center','700')}
  for(const h of [-34,0,34]){const pts=[[ox,near?cy-5:cy+h]];if(cor)pts.push([sx,cy+h]);pts.push([lensX,cy+h]);let dash=null;
    if(fx<=ret)pts.push([fx,cy],[ret,cy-h*(ret-fx)/(fx-lensX)]);else{const k=(ret-lensX)/(fx-lensX);pts.push([ret,cy+h*(1-k)]);dash=[ret,cy+h*(1-k)]}
    c.save();c.lineCap='round';c.lineJoin='round';for(const [w,col] of [[6,'#ff9a1f33'],[2,'#e8780c']]){c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.lineWidth=w;c.strokeStyle=col;c.stroke()}c.restore();
    if(dash)ln(c,dash[0],dash[1],fx,cy,'#e8780c88',1.5,[4,4]);const [qx,qy]=along(pts,cycle(t*.35+(h+34)/220,1));dot(c,qx,qy,3.5,'#fff','#e8780c',1.5)}
  dot(c,fx,cy,5,fx===ret?'#1c9d57':'#d12c2c','#fff',1.5);PT(c,fx===ret?'sharp image on the retina':fx<ret?'focus in front of the retina':'focus behind the retina',fx,cy+112,fx===ret?'#13794a':'#c0261f',13,'center','700')},
 assumption:'Schematic eye (lens–retina distance about 2.3 cm, drawn enlarged); spectacles close to the eye; least distance of distinct vision 25 cm.'});

// Chapter 10: scattering of light — blue sky, red sunset
const LAM=[650,550,450];
const skyModel=p=>{const am=1/Math.max(.035,Math.sin(rad(p.sun))),small=p.size==='molecules',k=small?.13:.02;
  const tr=LAM.map(l=>Math.exp(-k*(small?(550/l)**4:1)*am-(small?0:(p.size==='cloud'?.9:.25))*am*.4)),sc=LAM.map(l=>small?(550/l)**4:1);return{am,tr,sc,small}};
const rgb=a=>'#'+a.map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join('');
add({...L10,id:'c10-scattering',title:'Scattering of light: blue sky, red sunset',
 description:'Sunlight is scattered by the air. Change the height of the Sun and the size of the particles in the air.',
 formula:'Scattering by very small particles ∝ 1/λ⁴ (blue scattered most)',
 observe:'Air molecules scatter blue light far more than red, so the sky is blue. At sunrise and sunset light crosses much more air, so mostly red reaches us.',
 tryText:'Lower the Sun to 5°. Then make the particles large (cloud droplets): why do clouds look white?',
 controls:[R('sun','Height of the Sun above horizon',2,90,1,60,'°',0),S('size','Particles in the air',['molecules'][0],[['molecules','Air molecules (very small)'],['dust','Fine dust / smoke'],['cloud','Water droplets (large)']])],
 metrics:p=>{const m=skyModel(p),ratio=m.small?(650/450)**4:1,sun=m.tr[2]/m.tr[0];return[N('Path through air',m.am,'× overhead',1),N('Blue scattered vs red',ratio,'×',2),N('Sun looks',sun>.8?'White-yellow':sun>.45?'Yellow-orange':sun>.15?'Orange':'Red'),N('Sky looks',m.small?(p.sun<6?'Red-orange near the horizon':'Blue'):p.size==='cloud'?'White (all colours scattered)':'Hazy, whitish')]},
 draw:(c,p,t)=>{const m=skyModel(p),X0=20,X1=670,Y0=12,GY=368,sunc=m.tr.map(v=>v/Math.max(...m.tr)),low=p.sun<12&&m.small;
  const skyTop=m.small?rgb(m.sc.map((s,i)=>.1+.62*s/m.sc[2]*Math.min(1,m.tr[i]+.35)).map((v,i)=>v*(.35+.65*Math.min(1,p.sun/25)))):p.size==='cloud'?'#c9d2db':'#b8bcc0';
  c.save();c.beginPath();c.rect(X0,Y0,X1-X0,480);c.clip();
  const g=c.createLinearGradient(0,Y0,0,GY);g.addColorStop(0,skyTop);g.addColorStop(1,low?rgb([1,.55*sunc[1]+.25,.3*sunc[2]+.15]):mix(skyTop,'#ffffff',.35));c.fillStyle=g;c.fillRect(X0,Y0,X1-X0,GY-Y0+20);
  // the Sun with a glow whose colour is the light that survives the long path; it sets behind the hills
  const ang=rad(p.sun),sx=200+380*Math.cos(ang),sy=GY-265*Math.sin(ang),sc=rgb(sunc),gl=c.createRadialGradient(sx,sy,20,sx,sy,170);gl.addColorStop(0,sc+'99');gl.addColorStop(1,sc+'00');c.fillStyle=gl;c.fillRect(sx-170,sy-170,340,340);
  const sd=c.createRadialGradient(sx,sy,2,sx,sy,30);sd.addColorStop(0,'#ffffff');sd.addColorStop(1,rgb(sunc.map(v=>.25+.75*v)));c.fillStyle=sd;c.beginPath();c.arc(sx,sy,30,0,TAU);c.fill();
  // observer's eye and the path of sunlight through the air
  const ox=200,ey=GY-24;c.save();c.lineCap='round';for(const [w,col] of [[16,'#ffffff18'],[6,'#ffffff40'],[1.5,'#fffc']])ln(c,sx,sy,ox,ey,col,w);c.restore();
  // air: faint molecules, dust specks or cloud puffs, all drifting slowly
  c.fillStyle=m.small?'#ffffff55':p.size==='dust'?'#8a6f4a77':'#ffffff';
  if(p.size==='cloud'){for(let k=0;k<4;k++){const cx=cycle(t*5+k*190,800)-80,cy=90+k*58+(k%2)*30;c.save();c.shadowColor='#0003';c.shadowBlur=10;c.shadowOffsetY=6;const cg=c.createLinearGradient(0,cy-26,0,cy+22);cg.addColorStop(0,'#ffffff');cg.addColorStop(1,'#cfd6de');c.fillStyle=cg;c.beginPath();for(const [a,b,r] of [[0,0,24],[26,-10,30],[56,0,26],[82,6,20],[30,12,24],[-18,10,16]]){c.moveTo(cx+a+r,cy+b);c.arc(cx+a,cy+b,r,0,TAU)}c.fill();c.restore()}}
  else for(let i=0;i<(m.small?46:70);i++){const x=X0+cycle(i*97+t*(4+i%5),X1-X0),y=Y0+30+cycle(i*61+t*(2+i%3)*.6,GY-Y0-50);c.beginPath();c.arc(x,y,m.small?1.6:1.2+i%3*.5,0,TAU);c.fill()}
  if(m.small){c.save();c.lineCap='round';for(let k=0;k<8;k++){const q=(k+.5)/8,px=sx+(ox-sx)*q,py=sy+(ey-sy)*q,a=TAU*cycle(t*.3+k*.37,1);dot(c,px,py,2.6,'#fff');arrow(c,px,py,px+24*Math.cos(a),py+24*Math.sin(a),'#a8ccff',2,6)}c.restore()}
  else for(let k=0;k<8;k++){const q=(k+.5)/8,px=sx+(ox-sx)*q,py=sy+(ey-sy)*q,a=TAU*cycle(t*.3+k*.37,1);dot(c,px,py,2.6,'#fff');arrow(c,px,py,px+18*Math.cos(a),py+18*Math.sin(a),'#ffffffcc',1.6,5)}
  // far hills, the grass, trees and the observer
  c.beginPath();c.moveTo(X0,GY+30);for(let x=X0;x<=X1;x+=10)c.lineTo(x,GY-8-12*Math.sin(x/61)-7*Math.sin(x/23+1));c.lineTo(X1,GY+30);c.fillStyle='#3f6a5a';c.fill();
  const gg=c.createLinearGradient(0,GY,0,490);gg.addColorStop(0,'#4f7f3a');gg.addColorStop(1,'#243d1d');c.fillStyle=gg;c.beginPath();c.moveTo(X0,GY+14);c.quadraticCurveTo(300,GY-6,X1,GY+16);c.lineTo(X1,490);c.lineTo(X0,490);c.fill();
  for(const [x,y,s] of [[470,GY+16,1],[545,GY+26,1.25],[620,GY+14,.9]]){ln(c,x,y,x,y-26*s,'#5b3c22',5*s);for(const [a,b,r] of [[0,-40,16],[-10,-30,13],[10,-30,13]])dot(c,x+a*s,y+b*s,r*s,'#2f6b2f')}
  ln(c,ox-3,GY+16,ox-3,GY+4,'#2b3a55',4);ln(c,ox+3,GY+16,ox+3,GY+4,'#2b3a55',4);box(c,ox-6,GY-16,12,22,'#d1495b',null,4);dot(c,ox,ey,6.5,'#e0ac7e');ln(c,ox+4,GY-12,ox+10,GY-20,'#e0ac7e',3);
  c.restore();
  plaque(c,m.small?'blue light scattered sideways':'all colours scattered equally',34,92);plaque(c,'observer',ox+18,GY+10,'left',12)},
 assumption:'Qualitative atmosphere model: Rayleigh scattering ∝ λ⁻⁴ for molecules; large particles scatter all colours about equally; path length ∝ 1 / sin(height).'});

// Chapter 11: resistance of a wire
const RHO={copper:[1.68e-8,'Copper','#d9844a'],aluminium:[2.65e-8,'Aluminium','#c5ccd3'],iron:[9.7e-8,'Iron','#8d99a6'],nichrome:[1.10e-6,'Nichrome','#b9a37a']};
add({...E11,id:'c10-wire-resistance',title:'Resistance of a wire',
 description:'Change the material, length and thickness of a wire and see how its resistance and the current change.',
 formula:'R = ρ l / A,  A = π d² / 4,  I = V / R',
 observe:'Resistance doubles when length doubles, and becomes one-fourth when the diameter doubles. Nichrome resists far more than copper.',
 tryText:'Double the length, then double the diameter. Which change matters more?',
 controls:[S('mat','Material','nichrome',[['copper','Copper'],['aluminium','Aluminium'],['iron','Iron'],['nichrome','Nichrome']]),R('L','Length l',.1,5,.1,1,'m',1),R('d','Diameter d',.1,2,.05,.5,'mm',2),R('V','Cell voltage',1.5,12,.5,1.5,'V',1)],
 metrics:p=>{const [rho]=RHO[p.mat],A=PI*(p.d/1000)**2/4,Rw=rho*p.L/A;return[N('Resistivity ρ',rho,'Ω m',2),N('Cross-section A',A*1e6,'mm²',3),N('Resistance R',Rw,'Ω',3),N('Current I',p.V/Rw,'A',3)]},
 draw:(c,p,t)=>{const [rho,name,col]=RHO[p.mat],A=PI*(p.d/1000)**2/4,Rw=rho*p.L/A,I=p.V/Rw,len=60+500*p.L/5,th=2+p.d*9,y=215,x0=90,x1=x0+len,bx=x0+len/2,by=y+110,ink='#1f3b57';
  bench(c);
  // insulated leads from the two brass binding posts to a battery pack, then the wire itself with a soft shadow
  cable(c,[[x0,y+16],[x0,by],[bx-26,by]],'#c0392b');cable(c,[[x1,y+16],[x1,by],[bx+26,by]],'#2b2b2b');
  c.save();c.shadowColor='#0007';c.shadowBlur=7;c.shadowOffsetX=3;c.shadowOffsetY=6;bar(c,x0,y-th/2,len,th,col,false);c.restore();ln(c,x0,y-th/2+1,x1,y-th/2+1,'#ffffff77',Math.min(2,th/4));
  for(const x of [x0,x1]){c.save();c.shadowColor='#0006';c.shadowBlur=5;c.shadowOffsetY=4;bar(c,x-7,y-8,14,28,'#c9a227',true);c.restore();ball(c,x,y-12,7,'#d9b73a')}
  const bg=c.createLinearGradient(0,by-15,0,by+15);bg.addColorStop(0,'#4a505a');bg.addColorStop(1,'#1d2026');c.save();c.shadowColor='#0007';c.shadowBlur=8;c.shadowOffsetY=5;c.fillStyle=bg;c.beginPath();c.roundRect(bx-26,by-15,52,30,5);c.fill();c.restore();
  c.fillStyle='#d9a441';c.fillRect(bx-26,by-15,6,30);PT(c,f(p.V,1)+' V',bx+3,by+4,'#fff',12,'center','700');
  // drifting charges: speed grows with the current (capped for display)
  const n=Math.round(clamp(len/22,6,26)),v=clamp(Math.log10(1+I*20)*40,4,160);for(let k=0;k<n;k++)dot(c,x0+cycle(k*len/n+t*v,len),y,Math.max(2,th/3.2),'#8ec5ff','#1d4e89',1);
  // dimension line for the length, and the wire's name and diameter
  const dy=y-th/2-28;ln(c,x0,dy,x1,dy,ink,1.5);ln(c,x0,dy-6,x0,dy+6,ink,1.5);ln(c,x1,dy-6,x1,dy+6,ink,1.5);
  plaque(c,'l = '+f(p.L,1)+' m',bx,dy-18,'center');plaque(c,name+' wire,  d = '+f(p.d,2)+' mm',x0-4,dy-48);
  plaque(c,'R = '+(Rw<1?f(Rw,3):f(Rw,2))+' Ω',40,372,'left',17,'#0b6b5a');plaque(c,'I = '+f(I,3)+' A',250,372,'left',17,'#8a4b00')},
 assumption:'Resistivities at 20 °C; ideal cell and connecting wires; uniform wire.'});

// Chapter 11: electric power, heating and the electricity bill
add({...E11,id:'c10-electric-power',title:'Electric power and the electricity bill',
 description:'Choose an appliance rating and how long it runs. Find the current, the heat produced and the monthly bill.',
 formula:'P = VI = I²R = V²/R,  E (kWh) = P (kW) × t (h)',
 observe:'A geyser or heater uses far more energy than a bulb; 1 unit = 1 kWh = 3.6 × 10⁶ J.',
 tryText:'Compare a 9 W LED bulb with a 2000 W geyser used 1 hour a day.',
 controls:[R('P','Power rating',5,3000,5,100,'W',0),R('h','Use per day',.5,24,.5,6,'h',1),R('rate','Tariff',2,12,.5,7,'₹/unit',1)],
 presets:[['9 W LED bulb, 6 h a day',{P:9,h:6}],['1500 W iron, 1 h a day',{P:1500,h:1}],['2000 W geyser, 1 h a day',{P:2000,h:1}]],
 metrics:p=>{const V=220,I=p.P/V,Rr=V*V/p.P,kwh=p.P/1000*p.h*30,fuse=[1,2,3,5,10,15,20].find(a=>a>=I*1.25)||32;return[N('Current I = P/V',I,'A',2),N('Resistance R = V²/P',Rr,'Ω',1),N('Heat in 1 minute',p.P*60,'J',0),N('Energy per month (30 days)',kwh,'kWh',1),N('Monthly bill',`₹ ${f(kwh*p.rate,0)}`),N('Suitable fuse',fuse,'A',0)]},
 draw:(c,p,t)=>{const glow=clamp(Math.log10(p.P)/3.5,.1,1),bx=200,by=200,kwh=p.P/1000*p.h*30,days=cycle(t*3,30),mx=420,my=120;
  bench(c);
  // light from the lamp spreads over the table (stronger for a higher power rating)
  c.save();const hg=c.createRadialGradient(bx,by,10,bx,by,170);hg.addColorStop(0,`rgba(255,214,120,${.5*glow})`);hg.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=hg;c.fillRect(bx-180,by-180,360,360);
  // the mains cable from the holder to the meter, then the holder, bulb and filament
  c.fillStyle='#0006';c.beginPath();c.ellipse(bx,by+104,56,9,0,0,TAU);c.fill();c.restore();
  cable(c,[[bx+30,by+96],[bx+70,by+96],[bx+70,by+140],[mx+110,by+140],[mx+110,my+176]],'#ece6d4',7);
  bar(c,bx-9,by+52,18,44,'#8d949c',true);c.save();c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetY=4;bar(c,bx-34,by+88,68,16,'#ece7da',false);c.restore();bar(c,bx-20,by+40,40,16,'#c9a227',true);
  const gb=c.createRadialGradient(bx-14,by-16,6,bx,by,56);gb.addColorStop(0,mix('#f4f8f6','#fff6cf',glow)+'dd');gb.addColorStop(1,mix('#cfe3e6','#ffd98a',glow)+'88');c.fillStyle=gb;c.strokeStyle='#ffffffaa';c.lineWidth=2;c.beginPath();c.arc(bx,by-4,48,0,TAU);c.fill();c.stroke();c.fillRect(bx-16,by+32,32,10);
  c.save();c.shadowColor='#ffb347';c.shadowBlur=22*glow;c.strokeStyle=mix('#6b5b45','#ffe9a8',glow);c.lineWidth=2.4;c.beginPath();c.moveTo(bx-13,by+34);c.lineTo(bx-13,by-2);for(let k=0;k<=8;k++)c.lineTo(bx-13+k*26/8,by-2+(k%2?5:-5));c.lineTo(bx+13,by+34);c.stroke();c.restore();
  c.strokeStyle='#ffffffbb';c.lineWidth=3;c.beginPath();c.arc(bx,by-4,38,3.5,4.4);c.stroke();
  plaque(c,f(p.P,0)+' W at 220 V',bx,by-76,'center',15);
  // energy meter: white case, digit window and the spinning aluminium disc (faster for higher power)
  c.save();c.shadowColor='#0007';c.shadowBlur=12;c.shadowOffsetX=3;c.shadowOffsetY=6;const mg=c.createLinearGradient(0,my,0,my+180);mg.addColorStop(0,'#f4f5f6');mg.addColorStop(1,'#c3c9cf');c.fillStyle=mg;c.beginPath();c.roundRect(mx,my,220,180,12);c.fill();c.restore();c.strokeStyle='#8b939c';c.lineWidth=1.5;c.beginPath();c.roundRect(mx,my,220,180,12);c.stroke();
  for(const [x,y] of [[mx+12,my+12],[mx+208,my+12],[mx+12,my+168],[mx+208,my+168]])dot(c,x,y,3.5,'#9aa2aa','#6d757d',1);
  PT(c,'ENERGY METER',mx+110,my+26,'#30404f',12,'center','800');
  box(c,mx+20,my+36,180,44,'#0b0e11','#555d65',6);PT(c,f(kwh*days/30,1)+' kWh',mx+110,my+66,'#f3f3ee',24,'center','700');PT(c,'day '+Math.floor(days+1)+' of 30',mx+110,my+98,'#30404f',12,'center','700');
  box(c,mx+58,my+108,104,56,'#15191d','#6d757d',8);const dg=c.createRadialGradient(mx+104,my+128,2,mx+110,my+136,24);dg.addColorStop(0,'#f2f4f6');dg.addColorStop(1,'#9aa3ab');c.fillStyle=dg;c.beginPath();c.arc(mx+110,my+136,23,0,TAU);c.fill();
  const a=TAU*cycle(t*Math.min(4,p.P/400+.2),1);ln(c,mx+110,my+136,mx+110+22*Math.cos(a),my+136+22*Math.sin(a),'#111',3.5);dot(c,mx+110,my+136,3,'#555');c.globalAlpha=.18;c.fillStyle='#fff';c.fillRect(mx+60,my+110,100,18);c.globalAlpha=1;
  bar(c,mx+90,my+176,40,10,'#555b62',false)},
 assumption:'Mains supply 220 V; the appliance draws its rated power; 30-day month; fuse chosen about 25% above the running current.'});

// Chapter 12: magnetic field around a straight current-carrying wire
add({...M12,id:'c10-wire-field',title:'Magnetic field around a straight wire',
 description:'A vertical wire passes through a card. Pass a current and see the circular field lines and the compass needles.',
 formula:'B = μ₀ I / (2π r)  (right-hand thumb rule gives the direction)',
 observe:'The field lines are concentric circles. Reversing the current reverses the compass needles; the field is weaker farther away.',
 tryText:'Reverse the current. Then double the distance: by how much does B fall?',
 controls:[R('I','Current I (positive = upward)',-10,10,.5,5,'A',1),R('r','Distance of the compass r',1,10,.5,3,'cm',1)],
 metrics:p=>{const B=2e-7*Math.abs(p.I)/(p.r/100);return[N('Field B at r',B*1e6,'μT',1),N('Compared with Earth’s field',B/5e-5,'×',2),N('Direction (seen from above)',p.I===0?'No field':p.I>0?'Anticlockwise':'Clockwise')]},
 draw:(c,p,t)=>{const cx=345,cy=240,K=22,RX=285,RY=142,sgn=Math.sign(p.I),B=2e-7*Math.abs(p.I)/(p.r/100),w=B/(B+5e-5),ring=(rr)=>{c.beginPath();c.ellipse(cx,cy,rr,rr*.5,0,0,TAU)};
  bench(c);
  // a card held above the bench (soft shadow below, thickness at the front edge), pierced by the vertical copper wire
  c.save();c.fillStyle='#0000004d';c.filter='blur(8px)';c.beginPath();c.ellipse(cx+10,cy+44,RX-6,RY,0,0,TAU);c.fill();c.restore();
  c.fillStyle='#a8946a';c.beginPath();c.ellipse(cx,cy+5,RX,RY,0,0,TAU);c.fill();
  const cg=c.createLinearGradient(0,cy-RY,0,cy+RY);cg.addColorStop(0,'#f6edd6');cg.addColorStop(1,'#e2d2aa');c.fillStyle=cg;c.beginPath();c.ellipse(cx,cy,RX,RY,0,0,TAU);c.fill();
  c.fillStyle='#3a2c1a';c.beginPath();c.ellipse(cx,cy,6,3,0,0,TAU);c.fill();
  // field lines (circles seen in perspective) and iron filings that line up along them when a current flows
  for(let k=1;k<=6;k++){const rr=k*30*1.15;ring(rr);c.lineWidth=1.6;c.strokeStyle=sgn?`rgba(10,143,125,${.8-k*.1})`:'#c2b48f';c.stroke();
    if(sgn){const a=(sgn>0?-1:1)*(t*.6+k*.4),ax=cx+rr*Math.cos(a),ay=cy+rr*.5*Math.sin(a),d=sgn>0?-1:1;arrow(c,ax,ay,ax-d*12*Math.sin(a),ay+d*6*Math.cos(a),'#0a8f7d',2,8)}
    c.beginPath();for(let i=0;i<8+k*9;i++){const h=((k*131+i*71)%97)/97,a=TAU*(i/(8+k*9)+h*.02),x=cx+rr*Math.cos(a)+(h-.5)*8,y=cy+rr*.5*Math.sin(a)+(h-.5)*3,ta=sgn?Math.atan2(rr*.5*Math.cos(a),-rr*Math.sin(a)):h*PI;c.moveTo(x-3*Math.cos(ta),y-3*Math.sin(ta));c.lineTo(x+3*Math.cos(ta),y+3*Math.sin(ta))}c.lineWidth=1.3;c.strokeStyle='#3b3b3bb0';c.stroke()}
  // small compasses on a circle of radius r: needles follow the field (or point north with no current)
  const rr=p.r*K*1.15+12,comp=k=>{const a=TAU*k/8,x=cx+rr*Math.cos(a),y=cy+rr*.5*Math.sin(a);
    c.save();c.shadowColor='#0005';c.shadowBlur=5;c.shadowOffsetY=4;const rg=c.createLinearGradient(x-13,y-9,x+13,y+9);rg.addColorStop(0,'#e5e9ee');rg.addColorStop(1,'#7c858f');c.fillStyle=rg;c.beginPath();c.ellipse(x,y,13,9,0,0,TAU);c.fill();c.restore();
    c.fillStyle='#fbfbf8';c.beginPath();c.ellipse(x,y,10.5,7,0,0,TAU);c.fill();
    const tx=-Math.sin(a)*(sgn>0?-1:1),ty=Math.cos(a)*(sgn>0?-1:1)*.5,nx=sgn?tx*w:0,ny=sgn?ty*w-(1-w):-1,L=Math.hypot(nx,ny)||1,ux=nx/L,uy=ny/L,px=-uy*2,py=ux*2;
    c.fillStyle='#d8342b';c.beginPath();c.moveTo(x+8*ux,y+8*uy*.8);c.lineTo(x+px,y+py);c.lineTo(x-px,y-py);c.fill();c.fillStyle='#3d5a80';c.beginPath();c.moveTo(x-8*ux,y-8*uy*.8);c.lineTo(x+px,y+py);c.lineTo(x-px,y-py);c.fill();dot(c,x,y,1.6,'#222')};
  for(let k=0;k<8;k++)if(Math.sin(TAU*k/8)<.01)comp(k);
  c.save();c.shadowColor='#0005';c.shadowBlur=5;c.shadowOffsetX=5;c.shadowOffsetY=2;bar(c,cx-3.5,cy-118,7,118,'#d9844a',true);c.restore();ball(c,cx,cy-118,4.5,'#e9a070');
  for(let k=0;k<8;k++)if(Math.sin(TAU*k/8)>=.01)comp(k);
  arrow(c,cx+20,sgn>=0?cy-50:cy-110,cx+20,sgn>=0?cy-110:cy-50,sgn?'#c27a00':'#9a8f78',3,10);plaque(c,'I = '+f(p.I,1)+' A',cx+32,cy-80,'left',13);plaque(c,'compass at r = '+f(p.r,1)+' cm',34,92)},
 assumption:'Long straight wire; compasses also feel Earth’s horizontal field (taken as 50 μT towards the top of the card).'});

/* ======================= CHEMISTRY ======================= */

// Chapter 2: acid–base indicators
const SOL=[['hcl','Dilute hydrochloric acid',1],['lemon','Lemon juice',2.2],['vinegar','Vinegar',3],['water','Distilled water',7],['soda','Baking soda solution',8.3],['soap','Soap solution',10],['naoh','Dilute sodium hydroxide',13]];
const UNI=['#d7263d','#e8432c','#f26b2b','#f7a134','#f9d342','#c8d64a','#7bc043','#3aa655','#2f9e8f','#2c7fb8','#3b5aa8','#4b3f9e','#5b2c83','#4a1a6b','#3a1257'];
function indic(ind,pH){switch(ind){
  case'blue-litmus':return pH<6.5?['#d0453f','turns red']:['#4a6fd1','stays blue'];
  case'red-litmus':return pH>7.5?['#4a6fd1','turns blue']:['#d0453f','stays red'];
  case'phenol':return pH>=8.2?[mix('#ffffff','#e0217d',clamp((pH-8.2)/1.8,.25,1)),'turns pink']:['#eef3f6','stays colourless'];
  case'methyl':return pH<3.1?['#d0302b','turns red']:pH<=4.4?['#f08a24','orange']:['#f2c916','turns yellow'];
  case'turmeric':return pH>=8.6?['#a4372a','turns reddish-brown']:['#f2b705','stays yellow'];
  default:return[UNI[clamp(Math.round(pH),0,14)],'colour of pH '+Math.round(pH)]}}
add({...C2,id:'c10-indicators',title:'Acid–base indicators',
 description:'Test common solutions with litmus, phenolphthalein, methyl orange, turmeric and universal indicator.',
 formula:'pH < 7 acidic,  pH = 7 neutral,  pH > 7 basic',
 observe:'Acids turn blue litmus red; bases turn red litmus blue and phenolphthalein pink. Universal indicator shows the pH by colour.',
 tryText:'Find a solution that turns phenolphthalein pink but is only weakly basic.',
 controls:[S('sol','Solution','lemon',SOL.map(([k,n])=>[k,n])),S('ind','Indicator','blue-litmus',[['blue-litmus','Blue litmus paper'],['red-litmus','Red litmus paper'],['phenol','Phenolphthalein'],['methyl','Methyl orange'],['turmeric','Turmeric'],['universal','Universal indicator']])],
 metrics:p=>{const s=SOL.find(x=>x[0]===p.sol),pH=s[2],[,txt]=indic(p.ind,pH);return[N('pH',pH,'',1),N('Nature',pH<7?'Acidic':pH>7?'Basic':'Neutral'),N('Indicator',txt),N('[H⁺]',10**-pH,'mol/L',4)]},
 draw:(c,p,t)=>{const s=SOL.find(x=>x[0]===p.sol),pH=s[2],[col,txt]=indic(p.ind,pH),paper=p.ind.endsWith('litmus'),ink='#1f3b57',bx=205;
  bench(c);
  const base=pH<3?'#f3f0d8':pH>9?'#e6eef5':'#dfeef3',ly=beaker(c,135,200,140,150,(paper?base:col)+'cc',.62);
  if(paper){// litmus strip held in forceps and dipped into the solution
    const dip=clamp(cycle(t*.25,1)*2,0,1),py=140+dip*95,orig=p.ind==='blue-litmus'?'#4a6fd1':'#d0453f';
    c.save();c.shadowColor='#0004';c.shadowBlur=4;c.shadowOffsetX=2;c.shadowOffsetY=3;box(c,bx-12,py,24,100,orig,null,2);c.restore();
    if(py+100>ly){c.save();c.fillStyle=col;c.fillRect(bx-12,Math.max(py,ly),24,py+100-Math.max(py,ly));c.fillStyle=base+'55';c.fillRect(bx-12,Math.max(py,ly),24,py+100-Math.max(py,ly));c.restore()}
    for(const d of [-1,1]){c.save();c.lineCap='round';ln(c,bx+d*16,py-70,bx+d*4,py+8,'#7d858d',5);ln(c,bx+d*16,py-70,bx+d*4,py+8,'#d3d9de',2);c.restore()}}
  else{// a few drops of indicator falling from a dropper
    dropper(c,bx,200,col);const q=cycle(t*.7,1);if(q<.6){dot(c,bx,206+(ly-206)*(q/.6)**2,3.5,col,'#00000040',1)}else{c.save();c.globalAlpha=1-(q-.6)/.4;c.strokeStyle='#ffffffcc';c.lineWidth=1.5;c.beginPath();c.ellipse(bx,ly,4+(q-.6)*60,1.5+(q-.6)*8,0,0,TAU);c.stroke();c.restore()}}
  plaque(c,s[1],bx,372,'center');
  // printed pH colour chart: a card with the universal-indicator colours
  const x0=352,y0=226,w=285;c.save();c.shadowColor='#0006';c.shadowBlur=12;c.shadowOffsetX=3;c.shadowOffsetY=5;c.fillStyle='#fbfaf5';c.beginPath();c.roundRect(332,140,325,200,8);c.fill();c.restore();
  PT(c,'pH colour chart',x0,166,ink,14,'left','700');
  for(let k=0;k<15;k++){c.fillStyle=UNI[k];c.fillRect(x0+k*w/15,y0,w/15+.6,28);PT(c,k,x0+(k+.5)*w/15,y0+44,'#44566a',10,'center','600')}
  c.strokeStyle='#c9c4b3';c.lineWidth=1;c.strokeRect(x0,y0,w,28);
  const mx=x0+(pH+.5)*w/15;arrow(c,mx,y0-26,mx,y0-3,'#1f3b57',2.5,9);PT(c,'pH '+f(pH,1),mx,y0-34,ink,13,'center','700');
  PT(c,'acidic',x0,y0+68,'#c0392b',12,'left','700');PT(c,'neutral',x0+w/2,y0+68,'#3d8a2f',12,'center','700');PT(c,'basic',x0+w,y0+68,'#5b4bb7',12,'right','700');
  dot(c,x0+8,y0+93,9,col,'#00000055',1);PT(c,txt,x0+24,y0+98,ink,15,'left','700')},
 assumption:'Typical pH values of the solutions; indicator colour ranges as in the NCERT textbook.'});

// Chapter 2: neutralisation — adding NaOH to HCl
const neut=v=>{const na=.1*25,nb=.1*v,Vt=(25+v)/1000;if(Math.abs(na-nb)<1e-9)return 7;return na>nb?-Math.log10((na-nb)/1000/Vt):14+Math.log10((nb-na)/1000/Vt)};
add({...C2,id:'c10-neutralisation',title:'Neutralisation: acid + base → salt + water',
 description:'Add sodium hydroxide from a burette to 25 mL of hydrochloric acid with phenolphthalein, and follow the pH.',
 formula:'HCl + NaOH → NaCl + H₂O',
 observe:'The pH rises slowly, jumps sharply near 25 mL (neutral point) and the solution turns pink once it is basic.',
 tryText:'Find the exact volume of NaOH at which the pink colour first appears.',
 controls:[R('v','NaOH added',0,50,.1,10,'mL',1)],
 metrics:p=>{const pH=neut(p.v),nb=Math.min(.1*p.v,2.5);return[N('pH of the flask',pH,'',2),N('Solution is',pH<6.9?'Acidic':pH>7.1?'Basic':'Neutral'),N('Salt formed (NaCl)',nb,'mmol',2),N('Phenolphthalein',pH>=8.2?'Pink':'Colourless')]},
 draw:(c,p,t)=>{const pH=neut(p.v),x=150,pink=pH>=8.2,bt=92,bb=240,ly=bt+(bb-bt)*p.v/50,fy=338;
  bench(c);
  // retort stand: base plate, rod and a clamp holding the burette
  c.save();c.shadowColor='#0007';c.shadowBlur=8;c.shadowOffsetX=3;c.shadowOffsetY=5;bar(c,48,372,205,11,'#3e444b',false);bar(c,62,90,8,284,'#aab2b9',true);bar(c,66,126,86,6,'#8b949c',false);bar(c,58,118,18,22,'#5b6168',true);c.restore();
  c.fillStyle='#e9edf0';c.fillRect(92,362,116,10);
  // burette: glass tube, liquid with a meniscus, scale, PTFE stopcock and tip
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetX=3;c.shadowOffsetY=4;c.fillStyle='#e6f3f6aa';c.beginPath();c.roundRect(x-8,bt-6,16,bb-bt+6,3);c.fill();c.restore();
  c.fillStyle='#a9d3ee';c.fillRect(x-6,ly,12,bb-ly);c.fillStyle='#d6ecf8';c.beginPath();c.ellipse(x,ly,6,2.5,0,0,TAU);c.fill();
  c.strokeStyle='#cfe3e8';c.lineWidth=1.5;c.beginPath();c.roundRect(x-8,bt-6,16,bb-bt+6,3);c.stroke();ln(c,x-4,bt,x-4,bb,'#ffffffaa',1.5);
  for(let m=0;m<=50;m+=5){const y=bt+(bb-bt)*m/50;ln(c,x+8,y,x+(m%10?13:19),y,'#2b2b2b',1);if(m%10===0)T(c,m,x+31,y,'#fff',10,'center')}
  bar(c,x-6,bb,12,12,'#f2f2ee',true);ln(c,x-6,bb+6,x-30,bb+6,'#f2f2ee',5);ln(c,x,bb+12,x,bb+30,'#d9eef5',3);
  plaque(c,'NaOH 0.1 M',x+52,108,'left',12);
  // conical flask on a white tile; the drops fall into the liquid, which turns pink once basic
  const fw=y=>13+(y-320)/40*45;
  const fl=()=>{c.beginPath();c.moveTo(x-13,300);c.lineTo(x-13,320);c.lineTo(x-58,358);c.quadraticCurveTo(x-60,362,x-52,362);c.lineTo(x+52,362);c.quadraticCurveTo(x+60,362,x+58,358);c.lineTo(x+13,320);c.lineTo(x+13,300)};
  c.save();c.shadowColor='#0005';c.shadowBlur=10;c.shadowOffsetX=3;c.shadowOffsetY=5;fl();c.fillStyle='#e8f6f822';c.fill();c.restore();
  c.save();fl();c.clip();c.fillStyle=pink?mix('#ffffff','#e0217d',clamp((pH-8.2)/2,.3,.9))+'e0':'#cfe8f5aa';c.fillRect(x-60,fy,120,30);c.fillStyle='#ffffff55';c.beginPath();c.ellipse(x,fy,fw(fy),3,0,0,TAU);c.fill();c.restore();
  c.strokeStyle='#d6eef0dd';c.lineWidth=2.5;fl();c.stroke();c.beginPath();c.ellipse(x,300,13,3,0,0,TAU);c.stroke();ln(c,x-46,350,x-14,322,'#ffffff88',2);
  const q=cycle(t*2,1);if(p.v<50){if(q<.5)dot(c,x,276+(fy-276)*(q*2)**2,3,'#bfe8ff','#ffffffaa',1);else{c.save();c.globalAlpha=1-(q-.5)*2;c.strokeStyle='#fff';c.lineWidth=1.3;c.beginPath();c.ellipse(x,fy,3+(q-.5)*26,1+(q-.5)*3,0,0,TAU);c.stroke();c.restore()}}
  plaque(c,'25 mL HCl 0.1 M',224,352,'left',12);plaque(c,'+ phenolphthalein',224,376,'left',12);
  // the pH reading, shown on a monitor
  box(c,288,98,374,244,'#1b1e22','#0a0b0c',12);chart(c,296,106,358,228,{xmin:0,xmax:50,ymin:0,ymax:14,series:[{fn:neut,col:C.mint}],marker:[p.v,pH],title:'pH while adding NaOH',xl:'NaOH added (mL)',yl:'pH'})},
 assumption:'0.1 M HCl (25 mL) titrated with 0.1 M NaOH at 25 °C; strong acid and strong base; volumes add.'});

// Chapter 1: types of chemical reactions
const RX=[
 ['comb1','Combination','CaO + H₂O → Ca(OH)₂','Quicklime reacts vigorously with water; a lot of heat is released.','Exothermic',[['CaO','#e9e2d0'],['H₂O','#7fc8e8']],[['Ca(OH)₂','#f4f1e6']]],
 ['comb2','Combination','2Mg + O₂ → 2MgO','Magnesium ribbon burns with a dazzling white flame, leaving white powder.','Exothermic',[['Mg','#c5ccd3'],['Mg','#c5ccd3'],['O₂','#ff6b6b']],[['MgO','#f8f9fa'],['MgO','#f8f9fa']]],
 ['dec1','Decomposition (thermal)','2FeSO₄ → Fe₂O₃ + SO₂ + SO₃','Green ferrous sulphate crystals turn brown on heating; smell of burning sulphur.','Endothermic',[['FeSO₄','#9bd18b'],['FeSO₄','#9bd18b']],[['Fe₂O₃','#9c4a2a'],['SO₂','#ffd43b'],['SO₃','#fab005']]],
 ['dec2','Decomposition (electrolytic)','2H₂O → 2H₂ + O₂','Electric current splits water; hydrogen volume is twice the oxygen volume.','Endothermic',[['H₂O','#7fc8e8'],['H₂O','#7fc8e8']],[['H₂','#e9f6ff'],['H₂','#e9f6ff'],['O₂','#ff6b6b']]],
 ['dec3','Decomposition (photolytic)','2AgCl → 2Ag + Cl₂','White silver chloride turns grey in sunlight (used in black-and-white photography).','Endothermic',[['AgCl','#f8f9fa'],['AgCl','#f8f9fa']],[['Ag','#868e96'],['Ag','#868e96'],['Cl₂','#c0eb75']]],
 ['disp','Displacement','Fe + CuSO₄ → FeSO₄ + Cu','The iron nail gets a brown coating and the blue solution turns pale green.','Exothermic',[['Fe','#868e96'],['CuSO₄','#4dabf7']],[['FeSO₄','#9bd18b'],['Cu','#d9844a']]],
 ['ddisp','Double displacement (precipitation)','Na₂SO₄ + BaCl₂ → BaSO₄↓ + 2NaCl','A white precipitate of barium sulphate forms at once.','—',[['Na₂SO₄','#e9f6ff'],['BaCl₂','#e9f6ff']],[['BaSO₄↓','#ffffff'],['NaCl','#dee2e6'],['NaCl','#dee2e6']]],
 ['redox','Redox','CuO + H₂ → Cu + H₂O','Black copper oxide turns reddish-brown: CuO is reduced, H₂ is oxidised.','—',[['CuO','#343a40'],['H₂','#e9f6ff']],[['Cu','#d9844a'],['H₂O','#7fc8e8']]]];
// one bench scene per reaction: s(c, t, e) draws the apparatus, with e = progress of the reaction (0 reactants, 1 products)
const heap=(c,x,y,w,h,col)=>{c.save();const g=c.createLinearGradient(0,y-h,0,y);g.addColorStop(0,mix(col,'#ffffff',.3));g.addColorStop(1,mix(col,'#000000',.3));c.fillStyle=g;c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x,y-h*2,x+w/2,y);c.closePath();c.fill();c.restore()};
const dish=(c,x,y,w)=>{c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=5;c.fillStyle='#e8f6f855';c.strokeStyle='#d6eef0cc';c.lineWidth=2;c.beginPath();c.ellipse(x,y,w/2,w/7,0,0,TAU);c.fill();c.stroke();c.restore()};
const wisps=(c,x,y,t,n,col,a)=>{c.save();for(let i=0;i<n;i++){const u=cycle(t*.3+i/n,1);c.globalAlpha=a*(1-u);c.fillStyle=col;c.beginPath();c.arc(x+Math.sin(i*2+t)*8+u*24,y-u*70,4+u*10,0,TAU);c.fill()}c.restore()};
const burner=(c,x,y)=>{c.save();c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetY=4;bar(c,x-6,y-44,12,46,'#6d757d',true);bar(c,x-26,y,52,8,'#3e444b',false);c.restore()};
const RXS={
 comb1:(c,t,e)=>{const ly=beaker(c,255,200,180,130,mix('#8fd0ee','#f4f1e6',e)+'cc',.6);for(let i=0;i<6;i++){const r=(11-i%3*2)*(1-.8*e);c.fillStyle='#e9e2d0';c.strokeStyle='#b8b09a';c.beginPath();c.ellipse(285+i*26,322-r*.6,r,r*.75,0,0,TAU);c.fill();c.stroke()}
  if(e>.05)bubbles(c,270,ly,318,150,t,Math.round(12*e),.5);wisps(c,345,ly,t,4,'#ffffff',.5*e);
  c.fillStyle='#ffffffaa';c.fillRect(408,176,8,150);c.fillStyle='#d9362b';c.fillRect(410,326-(30+110*e),4,30+110*e);dot(c,412,328,6,'#d9362b');if(e>.3)plaque(c,'heat is released',452,236,'left',12)},
 comb2:(c,t,e)=>{dish(c,345,334,160);heap(c,345,332,30+90*e,16*e,'#f4f4f0');const L=90*(1-.9*e),ex=405-L*.8,ey=248+L*.6;
  for(const d of [0,12])ln(c,405+d*.3,248+d*.3,505,170+d*1.3,'#8d949c',5);ln(c,405,248,ex,ey,'#c8cfd6',4);
  if(e>.02&&e<.98){c.save();const g=c.createRadialGradient(ex,ey,2,ex,ey,34+6*Math.sin(t*20));g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#eaf6ffcc');g.addColorStop(1,'#bcdcff00');c.fillStyle=g;c.fillRect(ex-45,ey-45,90,90);c.restore();
   for(let i=0;i<6;i++){const u=cycle(t*.8+i/6,1);dot(c,ex+(345-ex)*u*.5+(i-3)*3,ey+(330-ey)*u,1.8,'#f4f4f0')}}},
 dec1:(c,t,e)=>{c.save();c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetX=3;bar(c,236,150,8,230,'#aab2b9',true);bar(c,240,198,88,6,'#8b949c',false);c.restore();
  const tb=()=>{c.beginPath();c.moveTo(328,150);c.lineTo(328,304);c.arc(345,304,17,PI,0,true);c.lineTo(362,150)};c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=4;tb();c.fillStyle='#e8f6f822';c.fill();c.restore();
  c.save();tb();c.clip();for(let i=0;i<22;i++)dot(c,333+(i*13)%24,314-(i*7)%14,2.6,mix('#9bd18b','#9c4a2a',e));c.restore();c.strokeStyle='#d6eef0cc';c.lineWidth=2.5;tb();c.stroke();ln(c,332,160,332,290,'#ffffff77',2);
  bar(c,326,194,38,14,'#6d757d',false);burner(c,345,386);flame(c,345,338,46,t);wisps(c,345,150,t,8,'#e6d27a',.7*e)},
 dec2:(c,t,e)=>{const ly=beaker(c,265,230,160,110,'#bfe6f7cc',.8);bar(c,298,318,5,20,'#2b2b2b',true);bar(c,388,318,5,20,'#2b2b2b',true);
  for(const [x,g] of [[300,1],[390,.5]]){c.save();c.beginPath();c.moveTo(x-16,300);c.lineTo(x-16,182);c.arc(x,182,16,PI,0);c.lineTo(x+16,300);c.clip();c.fillStyle='#bfe6f7';c.fillRect(x-16,160,32,150);c.fillStyle='#f6f9ff';c.fillRect(x-16,160,32,22+118*e*g);c.restore();
   c.strokeStyle='#d6eef0cc';c.lineWidth=2.5;c.beginPath();c.moveTo(x-16,300);c.lineTo(x-16,182);c.arc(x,182,16,PI,0);c.lineTo(x+16,300);c.stroke();c.fillStyle='#fff';c.fillRect(x-11,170,2.5,100)}
  bubbles(c,293,300,330,14,t,8,.9);bubbles(c,383,300,330,14,t,4,.45);cable(c,[[300,340],[300,364],[320,364]],'#c0392b');cable(c,[[390,340],[390,364],[370,364]],'#2b2b2b');box(c,320,350,50,28,'#2b2f36','#000',5);PT(c,'DC',345,369,'#fff',12,'center','700');
  plaque(c,'H₂ (2 volumes)',300,148,'center',12);plaque(c,'O₂ (1 volume)',394,148,'center',12)},
 dec3:(c,t,e)=>{const sg=c.createRadialGradient(130,140,4,130,140,60);sg.addColorStop(0,'#fff6b0');sg.addColorStop(.3,'#ffd23f');sg.addColorStop(1,'#ffd23f00');c.fillStyle=sg;c.fillRect(60,70,140,140);
  for(let i=0;i<5;i++){const a=.1+i*.14;for(let j=0;j<4;j++){const u=cycle(t*.5+j/4+i*.1,1),x=150+(330-150)*u,y=150+(300-150)*u+i*14-30*(1-u);dot(c,x,y,2.2,'#fff3b0')}}
  dish(c,345,330,170);heap(c,345,328,110,26,mix('#f8f9fa','#7f868d',e));wisps(c,345,310,t,5,'#c0eb75',.7*e);plaque(c,'sunlight',92,200,'left',12)},
 disp:(c,t,e)=>{const ly=beaker(c,255,200,180,140,mix('#3d8bfd','#a9d39e',e)+'b0',.66);bar(c,240,194,210,6,'#dcecef',false);ln(c,345,196,345,222,'#d9d4c8',1.5);
  c.save();bar(c,340,222,10,98,'#868e96',true);ln(c,345,222,345,320,'#ffffff55',1.5);bar(c,336,218,18,5,'#868e96',false);const y1=Math.max(ly,222);c.globalAlpha=e;bar(c,339,y1,12,320-y1,'#d9844a',true);for(let i=0;i<14;i++)dot(c,337+(i*5)%16,y1+4+(i*17)%(320-y1-6),2,'#b8622c');c.restore();
  c.fillStyle=mix('#3d8bfd','#a9d39e',e)+'44';c.fillRect(338,ly,14,320-ly)},
 ddisp:(c,t,e)=>{const ly=beaker(c,255,200,180,140,mix('#cfe8f5','#ffffff',e*.5)+'aa',.66);dropper(c,345,206,'#e9f6ff');const q=cycle(t*.8,1);if(e<.9&&q<.7)dot(c,345,212+(ly-212)*(q/.7)**2,3,'#fff','#ffffffaa',1);
  c.save();c.fillStyle='#ffffff';for(let i=0;i<Math.round(34*e);i++){c.globalAlpha=.8;const u=cycle(t*.35+i*.13,1);c.beginPath();c.arc(268+(i*37)%150,ly+u*(334-ly),1.8,0,TAU);c.fill()}c.globalAlpha=.9;c.fillRect(259,336-14*e,162,14*e);c.restore()},
 redox:(c,t,e)=>{c.save();c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetX=3;bar(c,236,250,8,130,'#aab2b9',true);c.restore();
  const tb=()=>{c.beginPath();c.roundRect(190,256,310,28,14)};c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=5;tb();c.fillStyle='#e8f6f826';c.fill();c.restore();c.strokeStyle='#d6eef0cc';c.lineWidth=2.5;tb();c.stroke();
  heap(c,345,282,110,13,mix('#2b2e33','#b8643a',e));ln(c,200,262,490,262,'#ffffff55',2);bar(c,226,250,28,12,'#6d757d',false);
  cable(c,[[192,270],[150,270],[150,330]],'#c47a3a',8);plaque(c,'H₂ gas in',34,330,'left',12);
  c.save();c.fillStyle='#ffffff99';for(let i=0;i<7;i++)dot(c,200+cycle(i*44+t*45,290),270,2,'#ffffff99');c.restore();
  burner(c,345,386);flame(c,345,336,46,t);
  c.save();c.globalAlpha=e;for(let i=0;i<2;i++){const u=cycle(t*.6+i*.5,1);dot(c,494,286+u*40,2.6+(1-u),'#8fd0ee')}c.restore()}};
add({...C1,id:'c10-reaction-types',title:'Types of chemical reactions',
 description:'Watch reactants change into products for each type of reaction in the chapter, with the balanced equation and what you would observe.',
 formula:'Mass is conserved: atoms are only rearranged',
 observe:'In every balanced equation the number of atoms of each element is the same on both sides.',
 tryText:'Compare a combination reaction with a decomposition reaction: what is the difference?',
 controls:[S('rx','Reaction','comb1',RX.map(r=>[r[0],r[1]+': '+r[2]]))],
 metrics:p=>{const r=RX.find(x=>x[0]===p.rx);return[N('Type',r[1]),N('Balanced equation',r[2]),N('Observation',r[3]),N('Heat',r[4])]},
 draw:(c,p,t)=>{const r=RX.find(x=>x[0]===p.rx),k=clamp((cycle(t*.25,1)-.15)/.6,0,1),e=k<.5?2*k*k:1-(-2*k+2)**2/2,ink='#1f3b57',cnt=l=>[...l.reduce((m,[n])=>m.set(n,(m.get(n)||0)+1),new Map())].map(([n,q])=>(q>1?q+' ':'')+n).join(' + ');
  bench(c);RXS[r[0]](c,t,e);
  plaque(c,r[2],345,98,'center',18);plaque(c,r[1],345,126,'center',12,'#0b6b5a');
  c.save();c.globalAlpha=e<.5?1:.55;plaque(c,'Reactants: '+cnt(r[5]),34,374);c.globalAlpha=e<.5?.55:1;plaque(c,'Products: '+cnt(r[6]),660,374,'right');c.restore()},
 assumption:'Each circle stands for one formula unit as written in the balanced equation.'});

// Chapter 3: reactivity series and displacement
const MET=[['K','Potassium',1],['Na','Sodium',1],['Ca','Calcium',2],['Mg','Magnesium',2],['Al','Aluminium',3],['Zn','Zinc',2],['Fe','Iron',2],['Pb','Lead',2],['Cu','Copper',2],['Ag','Silver',1],['Au','Gold',3]];
const RANK=Object.fromEntries(MET.map((m,i)=>[m[0],i]));
const SALT=[['CuSO4','Cu','SO₄',2,'#3d8bfd','Copper sulphate'],['FeSO4','Fe','SO₄',2,'#a9d39e','Iron(II) sulphate'],['ZnSO4','Zn','SO₄',2,'#e9f6ff','Zinc sulphate'],['AgNO3','Ag','NO₃',1,'#e9f6ff','Silver nitrate'],['MgSO4','Mg','SO₄',2,'#e9f6ff','Magnesium sulphate']];
const ION_COL={Cu:'#3d8bfd',Fe:'#a9d39e',Zn:'#e9f6ff',Ag:'#e9f6ff',Mg:'#e9f6ff',Al:'#e9f6ff',Pb:'#e9f6ff',Au:'#f7e98d'};
const DEP={Cu:'#c76b3b',Ag:'#adb5bd',Fe:'#5c636a',Zn:'#8d99a6',Mg:'#ced4da'};
const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a*b/gcd(a,b);
function formula(m,v,an,q){const g=gcd(v,q),a=q/g,b=v/g,poly=an.length>2;return m+(a>1?SUB(a):'')+(b>1?(poly?'('+an+')'+SUB(b):an+SUB(b)):an)}
function equation(M,salt){const [mS,,a]=M,[,N1,an,q]=salt,b=MET[RANK[N1]][2],g=gcd(a,b);let x=b/g,y=a/g;const uN=q/gcd(b,q),uM=q/gcd(a,q);let z=1;while(z<12&&!(Number.isInteger(y*z/uN)&&Number.isInteger(x*z/uM)))z++;
  const co=v=>v>1?v:'';return`${co(x*z)}${mS} + ${co(y*z/uN)}${formula(N1,b,an,q)} → ${co(x*z/uM)}${formula(mS,a,an,q)} + ${co(y*z)}${N1}`}
add({...C3,id:'c10-reactivity',title:'Reactivity series: displacement reactions',
 description:'Dip a metal strip into a salt solution. A more reactive metal displaces a less reactive metal from its salt.',
 formula:'K > Na > Ca > Mg > Al > Zn > Fe > Pb > [H] > Cu > Ag > Au',
 observe:'Zinc in copper sulphate gets a brown copper coating and the blue colour fades; copper in silver nitrate turns the solution blue.',
 tryText:'Put copper in iron sulphate. Then iron in copper sulphate. Explain the difference.',
 controls:[S('m','Metal strip','Zn',MET.map(m=>[m[0],m[1]+' ('+m[0]+')'])),S('s','Salt solution','CuSO4',SALT.map(s=>[s[0],s[5]+' ('+s[0].replace(/\d/g,d=>SUB(d))+')']))],
 metrics:p=>{const M=MET[RANK[p.m]],s=SALT.find(x=>x[0]===p.s),water=RANK[p.m]<=2;if(p.m===s[1])return[N('Reaction','None (same metal)')];
  if(water)return[N('Reaction','Reacts with the water itself'),N('Observation',M[1]+' reacts vigorously with water, giving hydrogen gas and a hydroxide; it is too reactive for a simple displacement test.')];
  const yes=RANK[p.m]<RANK[s[1]];return[N('Reaction',yes?'Displacement occurs':'No reaction'),N('Reason',`${M[1]} is ${yes?'more':'less'} reactive than ${MET[RANK[s[1]]][1].toLowerCase()}`),N('Equation',yes?equation(M,s):'—'),N('Observation',yes?`${MET[RANK[s[1]]][1]} is deposited on the strip${s[1]==='Cu'?'; the blue colour fades':''}${p.m==='Cu'?'; the solution turns blue':''}${p.m==='Fe'&&s[1]==='Cu'?' and the solution turns pale green':''}`:'No change')]},
 draw:(c,p,t)=>{const s=SALT.find(x=>x[0]===p.s),water=RANK[p.m]<=2,yes=!water&&p.m!==s[1]&&RANK[p.m]<RANK[s[1]],k=yes?clamp(cycle(t*.12,1)*1.4,0,1):0,mx=235,ink='#1f3b57',liq=mix(s[4],ION_COL[p.m]||'#e9f6ff',k),mcol=m=>DEP[m]||(m==='Au'?'#e0b83a':m==='Pb'?'#6c7a89':'#c3cad1');
  bench(c);
  // retort stand and clamp, a glass beaker of salt solution, and the metal strip hanging in it
  c.save();c.shadowColor='#0007';c.shadowBlur=8;c.shadowOffsetX=3;c.shadowOffsetY=5;bar(c,60,366,100,10,'#3e444b',false);bar(c,92,90,8,278,'#aab2b9',true);bar(c,96,122,mx-96,6,'#8b949c',false);bar(c,86,114,20,22,'#5b6168',true);c.restore();
  const ly=beaker(c,150,190,170,160,liq+'b0',.66);
  const y1=124,y2=316;c.save();c.shadowColor='#0005';c.shadowBlur=6;c.shadowOffsetX=3;c.shadowOffsetY=4;bar(c,mx-13,y1,26,y2-y1,mcol(p.m),true);c.restore();bar(c,mx-16,y1-4,32,14,'#6d757d',false);ln(c,mx-8,y1+10,mx-8,y2-4,'#ffffff55',2);
  if(yes){c.save();c.globalAlpha=k;bar(c,mx-14,ly,28,y2-ly,mcol(s[1]),true);for(let i=0;i<18;i++){const d=i*53%100;dot(c,mx-17+d%34,ly+6+(i*29)%(y2-ly-8),2.2+k*1.5,mix(mcol(s[1]),'#000000',.25))}c.restore()}
  c.fillStyle=liq+'55';c.fillRect(mx-14,ly,28,y2-ly+2);
  if(water)bubbles(c,mx-22,ly,y2,44,t,14,.6);
  plaque(c,p.m,mx,100,'center',15);plaque(c,s[5],235,372,'center',12);
  // the reactivity series as a printed card, with the two metals marked
  const x0=412,y0=108,rw=22;c.save();c.shadowColor='#0006';c.shadowBlur=12;c.shadowOffsetX=3;c.shadowOffsetY=5;c.fillStyle='#fbfaf5';c.beginPath();c.roundRect(x0-14,y0-24,248,MET.length*rw+50,8);c.fill();c.restore();
  PT(c,'REACTIVITY SERIES',x0,y0-4,ink,12,'left','800');
  MET.forEach((m,i)=>{const y=y0+14+i*rw+rw/2,on=m[0]===p.m,on2=m[0]===s[1];box(c,x0,y-10,150,20,on?'#ffe6b3':on2?'#cfe0ff':'#00000008',on?'#d8a21c':on2?'#4a7fd6':'#d9d4c4',5);ball(c,x0+12,y,5.5,mcol(m[0]));PT(c,m[1]+' ('+m[0]+')',x0+26,y+4,on?'#7a4b00':on2?'#1d4e9a':'#44566a',12,'left',on||on2?'800':'600');if(i===7)ln(c,x0,y+12,x0+150,y+12,'#d9362b',1.5,[4,3])});
  PT(c,'more reactive ↑',x0+158,y0+30,'#44566a',11);PT(c,'less reactive ↓',x0+158,y0+14+MET.length*rw-8,'#44566a',11);PT(c,'[H]',x0+158,y0+14+7.5*rw+4,'#d9362b',11,'left','700')},
 assumption:'Dilute aqueous salt solutions at room temperature; the most reactive metals (K, Na, Ca) react with the water itself.'});

// Chapter 4: homologous series
const PRE=['meth','eth','prop','but','pent','hex','hept','oct','non','dec'];
const SER={alkane:['Alkanes','CₙH₂ₙ₊₂',1,[-162,-89,-42,-1,36,69,98,126,151,174]],alkene:['Alkenes','CₙH₂ₙ',2,[null,-104,-48,-6,30,63,94,121,146,171]],alkyne:['Alkynes','CₙH₂ₙ₋₂',2,[null,-84,-23,8,40,71,100,126,151,174]],
  alcohol:['Alcohols','CₙH₂ₙ₊₁OH',1,[65,78,97,117,138,157,176,195,214,231]],aldehyde:['Aldehydes','CₙH₂ₙO',1,[-19,20,49,75,103,131,153,171,195,209]],ketone:['Ketones','CₙH₂ₙO',3,[null,null,56,80,102,127,151,173,195,211]],acid:['Carboxylic acids','CₙH₂ₙO₂',1,[101,118,141,164,186,205,223,239,254,269]]};
function mol(sr,n){const H={alkane:2*n+2,alkene:2*n,alkyne:2*n-2,alcohol:2*n+2,aldehyde:2*n,ketone:2*n,acid:2*n}[sr],O={alcohol:1,aldehyde:1,ketone:1,acid:2}[sr]||0;
  const name=sr==='alkane'?PRE[n-1]+'ane':sr==='alkene'?(n>3?PRE[n-1]+'-1-ene':PRE[n-1]+'ene'):sr==='alkyne'?(n>3?PRE[n-1]+'-1-yne':PRE[n-1]+'yne'):sr==='alcohol'?(n>2?PRE[n-1]+'an-1-ol':PRE[n-1]+'anol'):sr==='aldehyde'?PRE[n-1]+'anal':sr==='ketone'?(n>4?PRE[n-1]+'an-2-one':PRE[n-1]+'anone'):PRE[n-1]+'anoic acid';
  return{H,O,name:name[0].toUpperCase()+name.slice(1),formula:'C'+(n>1?SUB(n):'')+'H'+SUB(H)+(O?'O'+(O>1?SUB(O):''):''),M:12*n+H+16*O}}
add({...C4,id:'c10-homologous',title:'Homologous series of carbon compounds',
 description:'Build members of a homologous series one carbon at a time and see the formula, name, molar mass and boiling point change.',
 formula:'Successive members differ by –CH₂– (14 u)',
 observe:'All members share a general formula and the same functional group, so their chemical properties are alike, while the boiling point rises steadily with size.',
 tryText:'Compare ethanol with propanol, and with ethanoic acid. What stays the same and what changes?',
 controls:[S('sr','Series','alkane',Object.entries(SER).map(([k,v])=>[k,v[0]+' ('+v[1]+')'])),R('n','Number of carbon atoms',1,10,1,2,'',0)],
 metrics:p=>{const [,gen,min,bp]=SER[p.sr],n=Math.max(min,Math.round(p.n)),m=mol(p.sr,n);return[N('Name',m.name),N('Molecular formula',m.formula),N('General formula',gen),N('Molar mass',m.M,'u',0),N('Boiling point',bp[n-1],'°C',0)].concat(Math.round(p.n)<min?[N('Note',`This series starts at ${min} carbon atoms`)]:[])},
 draw:(c,p,t)=>{const [name,,min,bp]=SER[p.sr],n=Math.max(min,Math.round(p.n)),m=mol(p.sr,n),sp=Math.min(56,520/(n+1)),x0=360-sp*(n-1)/2,y=175,sr=p.sr,alk=sr==='alkene'||sr==='alkyne',CX=i=>x0+i*sp;
  // studio backdrop for the model, wooden shelf below for the graph
  bench(c,256,492,'#7a5434','#5b3c22');const bg=c.createLinearGradient(0,12,0,256);bg.addColorStop(0,'#f6f8fa');bg.addColorStop(1,'#dfe6ec');c.fillStyle=bg;c.fillRect(20,12,650,244);c.fillStyle='#aab4bd';c.fillRect(20,252,650,5);
  // ball-and-stick model: grey carbon, white hydrogen, red oxygen
  const stick=(x1,y1,x2,y2,k=1)=>{const vert=x1===x2;for(let j=0;j<k;j++){const o=(j-(k-1)/2)*6;cable(c,vert?[[x1+o,y1],[x2+o,y2]]:[[x1,y1+o],[x2,y2+o]],'#c9d0d7',3.5)}};
  const atom=(x,yy,el)=>{const [r,col,tc]={C:[12,'#4a4f55','#fff'],H:[8,'#f1f3f5','#1f3b57'],O:[11,'#e0463a','#fff']}[el];ball(c,x,yy,r,col);PT(c,el,x,yy+3.5,tc,el==='H'?9:11,'center','800')};
  const Hr=(x,xx)=>{stick(x,y,xx,y);atom(xx,y,'H')},dbO=x=>{stick(x-3,y,x-3,y-44);stick(x+3,y,x+3,y-44);atom(x,y-48,'O')},link=(x,xx,el,end)=>{stick(x,y,xx,y);atom(xx,y,'O');if(end==='H'){stick(xx,y,xx+sp*.55,y);atom(xx+sp*.55,y,'H')}};
  c.save();c.translate(0,1.6*Math.sin(t*1.6));
  for(let i=0;i<n-1;i++)stick(CX(i),y,CX(i+1),y,i===0&&alk?(sr==='alkene'?2:3):1);
  for(let i=0;i<n;i++){const x=CX(i),first=i===0,last=i===n-1,ox=x+sp*.75;let up=true,down=true;
    if(alk&&i<=1){if(sr==='alkyne')up=down=false;else down=false;if(first)Hr(x,x-sp*.7)}
    if(sr==='ketone'&&i===1){up=down=false;dbO(x)}
    if(last&&(sr==='alcohol'||sr==='aldehyde'||sr==='acid')){if(sr==='alcohol')link(x,ox,'O','H');else{dbO(x);up=false;if(sr==='acid')link(x,ox,'O','H');else Hr(x,ox)}}
    else if(last)Hr(x,x+sp*.7);
    if(first&&!alk)Hr(x,x-sp*.7);
    if(up){stick(x,y,x,y-40);atom(x,y-40,'H')}if(down){stick(x,y,x,y+40);atom(x,y+40,'H')}atom(x,y,'C')}
  c.restore();
  PT(c,m.name+'  ·  '+m.formula,360,100,'#1f3b57',20,'center','700');
  const pts=bp.map((v,i)=>[i+1,v]).filter(q=>q[1]!=null);chart(c,120,266,480,126,{xmin:1,xmax:10,ymin:-200,ymax:300,series:[{pts,col:C.mint}],marker:[n,bp[n-1]],title:'Boiling point (°C) of '+name.toLowerCase(),xl:'carbon atoms'})},
 assumption:'Straight-chain members; the functional group is at carbon 1 (carbon 2 for ketones); boiling points at 1 atm (literature values, rounded).'});

/* ======================= BIOLOGY ======================= */

// Chapter 13: food chain, the 10 per cent law and biological magnification
const LEV=[['Producers (plants, phytoplankton)','#69db7c'],['Primary consumers (zooplankton)','#a9e34b'],['Secondary consumers (small fish)','#ffd43b'],['Top consumers (big fish)','#ff922b']];
add({...B13,id:'c10-food-chain',title:'Food chain: energy flow and biological magnification',
 description:'Follow energy and a non-biodegradable pesticide up a food chain.',
 formula:'Energy passed on ≈ 10% per level;  pesticide concentration × (magnification) per level',
 observe:'Energy shrinks at every step, so food chains are short; a pesticide like DDT is not broken down and builds up, so top consumers carry the most.',
 tryText:'Make the pesticide in the water only 0.02 ppm. How much reaches the top consumer?',
 controls:[R('E','Energy fixed by producers',1000,100000,1000,10000,'J',0),R('ppm','Pesticide in the water',.01,1,.01,.05,'ppm',2),R('mag','Build-up factor per level',2,20,1,10,'×',0)],
 metrics:p=>{const top=p.ppm*p.mag**4;return[N('Energy reaching top consumer',p.E*1e-3,'J',1),N('Pesticide in producers',p.ppm*p.mag,'ppm',2),N('Pesticide in top consumer',top,'ppm',1),N('Rise from water to top',p.mag**4,'×',0)]},
 draw:(c,p,t)=>{const cx=330,base=388,H=62,SY=94;
  // the pond in section: sky and Sun above, sunlit water that darkens with depth, swaying light shafts, a sandy bed
  const sk=c.createLinearGradient(0,12,0,SY);sk.addColorStop(0,'#9fd6f5');sk.addColorStop(1,'#d8f0fb');c.fillStyle=sk;c.fillRect(20,12,650,SY-12);dot(c,70,56,16,'#ffe27a');
  const wg=c.createLinearGradient(0,SY,0,base+8);wg.addColorStop(0,'#7fd0ea');wg.addColorStop(1,'#0e4a72');c.fillStyle=wg;c.beginPath();c.moveTo(20,SY);for(let x=20;x<=670;x+=10)c.lineTo(x,SY+2.5*Math.sin(x/28+t*1.5));c.lineTo(670,base+8);c.lineTo(20,base+8);c.fill();
  c.save();c.fillStyle='#ffffff';c.globalAlpha=.07;for(let i=0;i<4;i++){const x=120+i*150+20*Math.sin(t*.4+i);c.beginPath();c.moveTo(x,SY);c.lineTo(x+50,SY);c.lineTo(x+150,base);c.lineTo(x+60,base);c.fill()}c.restore();
  const sg=c.createLinearGradient(0,base+8,0,492);sg.addColorStop(0,'#d9c28f');sg.addColorStop(1,'#a88f5c');c.fillStyle=sg;c.fillRect(20,base+8,650,100);
  bubbles(c,30,SY+20,base,16,t,5,.12);
  // a small animal of each trophic level: green algae, a crustacean, a small fish, a big fish
  const crit=(i,x,y,dir)=>{c.save();c.translate(x,y+3*Math.sin(t*2+i+x));c.scale(dir,1);
    if(i===0){for(const [a,b,r] of [[0,0,6],[9,-4,5],[-8,-3,5],[3,7,5],[-5,7,4]])dot(c,a,b,r,'#4fae4a','#2f7d2f',1)}
    else if(i===1){c.fillStyle='#e8a98a';c.strokeStyle='#8a4b36';c.lineWidth=1;c.beginPath();c.ellipse(0,0,9,5,0,0,TAU);c.fill();c.stroke();for(const d of [-4,0,4])ln(c,d,5,d-2,10,'#8a4b36',1);ln(c,8,-2,16,-8,'#8a4b36',1);dot(c,5,-1,1.4,'#222')}
    else{const s=i===2?1:1.7,w=Math.sin(t*6+i)*3*s,g=c.createLinearGradient(0,-8*s,0,8*s);g.addColorStop(0,i===2?'#ffe9a0':'#ffbf80');g.addColorStop(1,i===2?'#d99a1a':'#c25a12');c.fillStyle=g;c.strokeStyle='#00000055';c.lineWidth=1;c.beginPath();c.ellipse(0,0,14*s,7*s,0,0,TAU);c.fill();c.stroke();c.beginPath();c.moveTo(-12*s,0);c.lineTo(-22*s,-8*s+w);c.lineTo(-22*s,8*s+w);c.closePath();c.fill();c.stroke();dot(c,8*s,-2*s,1.8*s,'#fff','#222',1)}
    c.restore()};
  LEV.forEach(([name,col],i)=>{const w=520-i*85,y=base-(i+1)*H,e=p.E*10**-i,conc=p.ppm*p.mag**(i+1);
    c.save();c.shadowColor='#0005';c.shadowBlur=10;c.shadowOffsetY=4;const bg=c.createLinearGradient(0,y,0,y+H-6);bg.addColorStop(0,mix(col,'#ffffff',.35)+'ee');bg.addColorStop(1,col+'ee');c.fillStyle=bg;c.beginPath();c.roundRect(cx-w/2,y,w,H-6,8);c.fill();c.restore();c.strokeStyle='#0b1c2b88';c.lineWidth=1.5;c.beginPath();c.roundRect(cx-w/2,y,w,H-6,8);c.stroke();
    PT(c,name,cx,y+18,'#0b1c2b',i>2?11:12,'center','800');PT(c,`energy ${e>=1?f(e,0):f(e,2)} J`,cx,y+35,'#0b1c2b',12,'center','700');
    const nd=clamp(Math.round(Math.log10(conc/p.ppm*10)*6),2,30);for(let k=0;k<nd;k++)dot(c,cx-w/2+34+((k*53+i*17)%Math.max(10,w-68)),y+43+((k*7)%8),2.4,'#c92a2a');
    crit(i,cx-w/2+24,y+(H-6)/2,1);crit(i,cx+w/2-24,y+(H-6)/2,-1);
    plaque(c,f(conc,conc<1?2:1)+' ppm',cx+w/2+10,y+28,'left',12,'#a31515')});
  arrow(c,56,base-10,56,base-4*H+10,'#ffe27a',3,10);plaque(c,'energy flow',34,118,'left',12);plaque(c,'water: '+f(p.ppm,2)+' ppm pesticide',cx+40,118,'center',12,'#a31515');
  const k=cycle(t*.35,1);dot(c,56,base-10-k*(4*H-20),5,'#fff','#e0a500',1.5)},
 assumption:'Ten per cent law for energy transfer; a constant build-up factor per level for a non-biodegradable chemical (real values vary by species).'});

done();
})();
