/* Class 8 (NCERT Science "Curiosity") experiments that the Class 9-12 library does not already cover, in the realistic
   bench style of docs/REALISTIC-SIMS.md. Every number shown is computed from the model. Also publishes the small drawing
   kit (window.PhysicaGradeKit) that class9-new.js reuses. */
(() => {
'use strict';
const {R,S,N,clamp,rad,cycle,pack,PI,TAU}=window.PhysicaLab;
const {add,done}=pack();
const ch=(no,chapter,subject,group)=>({grade:8,chapterNo:no,chapter,subject,group,flat:true});
const E4=ch(4,'Electricity: Magnetic and Heating Effects','physics','EFFECTS OF CURRENT'),E6=ch(6,'Pressure, Winds, Storms, and Cyclones','physics','MOTION, FORCE AND ENERGY'),
  E8=ch(8,'Nature of Matter: Elements, Compounds, and Mixtures','chemistry','CHEMICAL SUBSTANCES'),E9=ch(9,'The Amazing World of Solutes, Solvents, and Solutions','chemistry','CHEMICAL SUBSTANCES'),
  E11=ch(11,'Keeping Time with the Skies','physics','NATURAL PHENOMENA'),E13=ch(13,'Our Home: Earth, a Unique Life Sustaining Planet','botany','NATURAL RESOURCES');

// ---- drawing kit shared by class8-new.js and class9-new.js (logical stage 960 x 505; draw inside x 20-670, y 12-492)
function ln(c,x1,y1,x2,y2,col,w=2,dash){c.save();c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';if(dash)c.setLineDash(dash);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore()}
function arrow(c,x1,y1,x2,y2,col,w=3,h=10){ln(c,x1,y1,x2,y2,col,w);const a=Math.atan2(y2-y1,x2-x1);c.save();c.fillStyle=col;c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-h*Math.cos(a-.4),y2-h*Math.sin(a-.4));c.lineTo(x2-h*Math.cos(a+.4),y2-h*Math.sin(a+.4));c.closePath();c.fill();c.restore()}
function dot(c,x,y,r,fill,stroke,w=1.5){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function box(c,x,y,w,h,fill,stroke,r=8){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
const mix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*clamp(k,0,1)).toString(16).padStart(2,'0')).join('')};
// plain text on the drawing (no outline); `ink` should contrast with what is behind it
function PT(c,s,x,y,ink='#1f3b57',size=13,align='left',weight='700'){c.save();c.font=weight+' '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=ink;c.fillText(String(s),x,y);c.restore()}
// a small cream label card with dark text, readable on wood, sky or water
function LB(c,s,x,y,align='left',size=12.5){c.save();c.font='700 '+size+'px system-ui,sans-serif';const w=c.measureText(String(s)).width+14,x0=align==='center'?x-w/2:align==='right'?x-w:x;c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,x0,y-11,w,22,'#fbf6e6','#d8cfae',6);c.shadowColor='transparent';c.textAlign='left';c.textBaseline='middle';c.fillStyle='#1f3b57';c.fillText(String(s),x0+7,y+.5);c.restore()}
// a background panel: a wooden lab bench, a sky, or deep space (keeps the measurement panel at x >= 689 free)
function bg(c,kind){c.save();let g;
  if(kind==='bench'){g=c.createLinearGradient(0,0,0,505);g.addColorStop(0,'#7a5434');g.addColorStop(1,'#573a21');c.fillStyle=g;c.fillRect(20,12,650,480);c.globalAlpha=.08;c.strokeStyle='#000';c.beginPath();for(let y=22;y<490;y+=12){c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1)}c.stroke();}
  else if(kind==='sky'){g=c.createLinearGradient(0,12,0,360);g.addColorStop(0,'#5aa0e0');g.addColorStop(1,'#d6ecf8');c.fillStyle=g;c.fillRect(20,12,650,480)}
  else{g=c.createLinearGradient(0,12,0,492);g.addColorStop(0,'#050a1a');g.addColorStop(1,'#101a38');c.fillStyle=g;c.fillRect(20,12,650,480);c.fillStyle='#fff';for(let i=0;i<70;i++){c.globalAlpha=.25+.5*((i*37)%10)/10;c.fillRect(24+(i*173)%640,16+(i*89)%470,i%5?1.2:2,i%5?1.2:2)}}
  c.restore()}
// a glass beaker with liquid (meniscus line, faint green glass tint, one highlight)
function beaker(c,x,y,w,h,liquid,level=.7){c.save();const ly=y+h*(1-level);
  c.shadowColor='#0005';c.shadowBlur=12;c.shadowOffsetY=5;c.fillStyle='#dff3ea22';c.fillRect(x,y,w,h);c.shadowColor='transparent';
  if(liquid){c.fillStyle=liquid;c.beginPath();c.moveTo(x+2,ly);c.lineTo(x+w-2,ly);c.lineTo(x+w-2,y+h-8);c.quadraticCurveTo(x+w-2,y+h-2,x+w-9,y+h-2);c.lineTo(x+9,y+h-2);c.quadraticCurveTo(x+2,y+h-2,x+2,y+h-8);c.closePath();c.fill();ln(c,x+2,ly,x+w-2,ly,'#ffffff88',1.5)}
  c.strokeStyle='#d5efe6';c.lineWidth=2.5;c.beginPath();c.moveTo(x-7,y-1);c.lineTo(x,y+6);c.lineTo(x,y+h-8);c.quadraticCurveTo(x,y+h,x+8,y+h);c.lineTo(x+w-8,y+h);c.quadraticCurveTo(x+w,y+h,x+w,y+h-8);c.lineTo(x+w,y+6);c.lineTo(x+w+7,y-1);c.stroke();
  c.globalAlpha=.3;c.fillStyle='#fff';c.fillRect(x+7,y+14,5,h-34);c.restore()}
// a thermometer: glass tube, red liquid up to value v between lo and hi, tick labels every `step`
function thermometer(c,x,y,h,v,lo,hi,step,unit='°C',fs=11){c.save();const bulb=y+h+14,top=y,k=(v-lo)/(hi-lo);
  box(c,x-7,top-6,14,h+10,'#f4f8fa','#9fb4c2',7);dot(c,x,bulb,13,'#f4f8fa','#9fb4c2');
  c.fillStyle='#d62828';c.fillRect(x-3,y+h*(1-clamp(k,0,1)),6,h*clamp(k,0,1)+8);dot(c,x,bulb,9,'#d62828');
  c.font='600 '+fs+'px system-ui,sans-serif';c.textAlign='right';c.textBaseline='middle';c.fillStyle='#fbf6e6';
  for(let u=lo;u<=hi;u+=step){const yy=y+h*(1-(u-lo)/(hi-lo));ln(c,x-9,yy,x-15,yy,'#fbf6e6',1.5);c.fillText(u,x-19,yy)}
  c.restore()}
// a hot plate / heater block whose glow follows `heat` (0..1)
function plate(c,x,y,w,heat){c.save();c.shadowColor='#0006';c.shadowBlur=10;c.shadowOffsetY=4;const g=c.createLinearGradient(0,y,0,y+34);g.addColorStop(0,'#b8c1c8');g.addColorStop(1,'#59646d');box(c,x,y,w,34,g,'#3c444b',6);c.shadowColor='transparent';
  const gl=c.createLinearGradient(0,y,0,y+8);gl.addColorStop(0,mix('#7a8791','#ff6a2b',heat));gl.addColorStop(1,'#59646d');c.fillStyle=gl;c.fillRect(x+6,y+2,w-12,7);dot(c,x+w-16,y+22,4,mix('#445','#ff3b30',heat));c.restore()}
// a yellow drag dot on an object with a short label card under it (one place for every sim; the sliders live only in the Play panel)
const knob=(c,key,x,y,label,vert=false)=>{grip(c,x,y,vert);window.PhysicaHandle(c,key,x,y,18);if(label)LB(c,label,x,y+31,'center',13)};
// a goal progress bar: pale track, amber fill (green when the goal is met), dark text on top; fr 0..1
const prog=(c,x,y,w,fr,ok,txt)=>{box(c,x,y,w,20,'#d9d2bb','#8a6d3b',10);if(fr>0){c.save();c.beginPath();c.roundRect(x+1.5,y+1.5,Math.max(14,(w-3)*fr),17,8.5);c.fillStyle=ok?'#69db7c':'#ffa94d';c.fill();c.restore()}PT(c,txt,x+w/2,y+10.5,'#1f3b57',12.5,'center','800')};
window.PhysicaGradeKit={ln,arrow,dot,box,mix,PT,LB,bg,beaker,thermometer,plate,ch,trk,grip,knob,prog};

// ---- kid-style helpers (Class 8): handle buttons, a drag grip and the winning stars
// a round yellow tap button (+ or -) that is also a handle: one tap changes control `key` by d x its step
function tapBtn(c,key,x,y,d){spr(c,'tb'+d,x-22,y-22,44,44,g=>{g.save();g.shadowColor='#0004';g.shadowBlur=5;g.shadowOffsetY=2;g.fillStyle='#ffd43b';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,15,0,TAU);g.fill();g.stroke();g.restore();g.fillStyle='#3a2200';g.fillRect(x-7,y-1.5,14,3);if(d>0)g.fillRect(x-1.5,y-7,3,14)});window.PhysicaHandle(c,key,x,y,15,d)}
// a yellow round grip with two small arrows (up-down when vert, else left-right): shows what can be dragged
function grip(c,x,y,vert){spr(c,'gr'+vert,x-18,y-18,36,36,g=>{g.save();g.shadowColor='#0005';g.shadowBlur=5;g.shadowOffsetY=2;dot(g,x,y,10,'#ffd43b','#fff',2.5);g.restore();g.fillStyle='#3a2200';g.beginPath();for(const s of[-1,1]){if(vert){g.moveTo(x,y+s*7);g.lineTo(x-4,y+s*2);g.lineTo(x+4,y+s*2)}else{g.moveTo(x+s*7,y);g.lineTo(x+s*2,y-4);g.lineTo(x+s*2,y+4)}}g.fill()})}
// stars that circle a spot while the challenge is won
function cheer(c,t,x,y,r){for(let i=0;i<6;i++){const a=t*1.4+i*1.05;PT(c,'★',x+Math.cos(a)*(r+i*8),y+Math.sin(a*1.3)*(r*.5+i*4),'#ffc107',22+(i%3)*4,'center')}}
// a slider drawn on the scene: a dark groove from x0 to x1 at height y, coloured up to the knob; the knob is a drag handle for control `key` (value v between lo and hi); returns the knob x. One place for every on-stage slider.
function trk(c,key,x0,x1,v,lo,hi,y,col='#ffb74d'){const kx=x0+(x1-x0)*(v-lo)/(hi-lo);ln(c,x0,y,x1,y,'#2a1a0c',10);ln(c,x0,y,kx,y,col,5);grip(c,kx,y,false);window.PhysicaHandle(c,key,kx,y,16);return kx}
// water temperature after the heater has run (shared by the drawing and the challenge)
const hT=p=>Math.min(100,25+p.i*p.i*p.r*p.t/418.6);
const HAB=p=>Math.pow(1361/(p.d*p.d)*(1-p.a)/(4*5.670374e-8),.25)-273.15+p.g;
// ---- helpers of the kid sims below (one place for the top strip, the moving current arrows and the compass spring)
// the top strip of a kid sim: one friendly plain-words caption, or, when the challenge is done, a green banner with a big tick and the physics fact (text shrinks to fit, never below 13 px)
function capBar(c,t,win,cap,msg){const x=34,y=78,w=626,h=30,txt=win?msg:cap;c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;
  if(win){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#46d676');g.addColorStop(1,'#1f9d4f');box(c,x,y,w,h,g,'#eaffea',9);c.shadowColor='transparent';dot(c,x+21,y+h/2,12,'#fff');c.strokeStyle='#1f9d4f';c.lineWidth=3.5;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x+14,y+15);c.lineTo(x+19,y+20);c.lineTo(x+28,y+9);c.stroke();
    c.strokeStyle='#46d676';c.lineWidth=4;c.globalAlpha=.55+.25*Math.sin(t*5);c.strokeRect(24,16,642,474)}
  else{box(c,x,y,w,h,'#fff8e1','#e0c97a',9);c.shadowColor='transparent'}
  c.globalAlpha=1;let sz=14.5;const tx=x+(win?44:14),room=w-(win?54:28);c.font='700 '+sz+'px system-ui,sans-serif';while(sz>13&&c.measureText(txt).width>room){sz-=.5;c.font='700 '+sz+'px system-ui,sans-serif'}
  c.textAlign='left';c.textBaseline='middle';c.fillStyle=win?'#fff':'#1f3b57';c.fillText(txt,tx,y+h/2+.5);c.restore()}
// a polyline with its cached lengths (for things that travel along wires)
function mkPath(pts){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return{pts,L,tot:L[L.length-1]}}
// distance travelled so far at `speed` px/s; adding up small steps (not t x speed) means a slider change never makes the arrows jump
function advance(st,t,speed){const dt=clamp(t-st.t,0,.1);st.t=t;st.d=(st.d+speed*dt)%1e6;return st.d}
// n small yellow arrows spread along path P, pointing the way the current flows, shifted by distance d0
function flow(c,P,d0,n,sz=6.5){c.save();c.fillStyle='#ffe066';c.strokeStyle='#5a3a00';c.lineWidth=1.3;c.lineJoin='round';
  for(let k=0;k<n;k++){const d=((d0+k*P.tot/n)%P.tot+P.tot)%P.tot;let i=1;while(i<P.L.length-1&&P.L[i]<d)i++;const [x1,y1]=P.pts[i-1],[x2,y2]=P.pts[i],f=(d-P.L[i-1])/((P.L[i]-P.L[i-1])||1),a=Math.atan2(y2-y1,x2-x1);
    c.save();c.translate(x1+(x2-x1)*f,y1+(y2-y1)*f);c.rotate(a);c.beginPath();c.moveTo(sz,0);c.lineTo(-sz*.7,-sz*.8);c.lineTo(-sz*.7,sz*.8);c.closePath();c.fill();c.stroke();c.restore()}c.restore()}
// a round meter (A or V): white face, ticks and a needle at v of max; the number is shown on a card beside it
function meter(c,x,y,letter,v,max,col){const A0=PI*.8,A1=PI*2.2;spr(c,'mf'+letter,x-40,y-40,80,80,g=>{g.save();g.shadowColor='#0006';g.shadowBlur=8;g.shadowOffsetY=3;dot(g,x,y,29,'#f7fafb',col,4);g.restore();
  for(let i=0;i<=8;i++){const a=A0+(A1-A0)*i/8;ln(g,x+Math.cos(a)*21,y+Math.sin(a)*21,x+Math.cos(a)*26,y+Math.sin(a)*26,'#607d8b',i%2?1.3:2)}PT(g,letter,x,y+13,col,17,'center','800')});
  const a=A0+(A1-A0)*clamp(v/max,0,1);ln(c,x,y,x+Math.cos(a)*22,y+Math.sin(a)*22,'#d62828',3);dot(c,x,y,4,'#37474f')}
const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// a small picture drawn once into its own 2x canvas (fn draws at the coordinates it was first called with) and then only blitted; the cache is emptied when it grows past 300 pictures
const SPC=new Map(),LYR={};
function spr(c,key,rx,ry,w,h,fn){let s=SPC.get(key);if(!s){if(SPC.size>300)SPC.clear();s=document.createElement('canvas');s.width=w*2;s.height=h*2;const g=s.getContext('2d');g.scale(2,2);g.translate(-rx,-ry);fn(g);SPC.set(key,s)}c.drawImage(s,rx,ry,w,h)}
// the whole stage (x 20-670, y 12-492) drawn once into a 2x canvas and blitted each frame; redrawn only when `key` changes (everything that follows a slider goes on top, live)
function layer(c,id,key,fn){let l=LYR[id];if(!l||l.key!==key){const cv=l?.cv||document.createElement('canvas');cv.width=1300;cv.height=960;const g=cv.getContext('2d');g.scale(2,2);g.translate(-20,-12);fn(g);l=LYR[id]={key,cv}}c.drawImage(l.cv,20,12,650,480)}
// a cream label card like LB, but cached as a picture per text (live numbers change rarely), so no shadow is blurred each frame
function card(c,s,x,y,align='left',size=13){s=String(s);const m=card.m||(card.m=document.createElement('canvas').getContext('2d'));m.font='700 '+size+'px system-ui,sans-serif';const w=Math.ceil(m.measureText(s).width)+14,x0=align==='center'?x-w/2:align==='right'?x-w:x,W=w+20,k='c'+size+'|'+s;
  spr(c,k,Math.round(x0)-10,y-19,W,38,g=>{g.font='700 '+size+'px system-ui,sans-serif';g.save();g.shadowColor='#0004';g.shadowBlur=5;g.shadowOffsetY=2;box(g,Math.round(x0),y-11,w,22,'#fbf6e6','#d8cfae',6);g.restore();g.textAlign='left';g.textBaseline='middle';g.fillStyle='#1f3b57';g.fillText(s,Math.round(x0)+7,y+.5)})}
// the bobbing rubber duck: smiles in cool water, blushes and sweats when it is hot
function duck(c,x,y,T,t){const hot=clamp((T-30)/60,0,1);c.save();c.translate(x,y+Math.sin(t*2)*2-(T>=100?Math.abs(Math.sin(t*6))*5:0));c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;
  c.fillStyle='#ffd23f';c.beginPath();c.ellipse(0,0,22,13,0,0,TAU);c.fill();c.beginPath();c.moveTo(-18,-4);c.lineTo(-31,-13);c.lineTo(-13,-9);c.closePath();c.fill();c.shadowColor='transparent';
  c.fillStyle='#f2b81c';c.beginPath();c.ellipse(-3,1,10,6,-.2,0,TAU);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.arc(15,-14,10,0,TAU);c.fill();c.fillStyle='#ff8a1f';c.beginPath();c.ellipse(27,-12,7,3.5,0,0,TAU);c.fill();
  dot(c,19,-17,2,'#222');dot(c,13,-10,3.2,'#ff5a5a'+Math.round(hot*160).toString(16).padStart(2,'0'));
  if(T>=100){c.strokeStyle='#7a2a1a';c.lineWidth=1.5;c.beginPath();c.arc(24,-8,2.2,0,TAU);c.stroke()}
  if(T>55){const ph=cycle(t*1.2,1);c.globalAlpha=1-ph;dot(c,4,-26+ph*10,2.6,'#bfe9ff');c.globalAlpha=1}
  c.restore()}
// the world on the model of a lens: `n` sorted slots so different molecule kinds are mixed, not in blocks
const ELO=p=>p.kind==='mixture'&&p.o2>=50;
const SLS={m:null,t0:0,q:0,ang:0,ts:0,gr:[],rp:[]};

/* ======================= Chapter 4: heating effect of current ======================= */
const HF={st:{t:0,d:0},paths:new Map()};
// the way the current goes: + terminal, red wire, coil (right to left), black wire, - terminal; the coil zig-zags through nt turns
function heatPath(nt){let P=HF.paths.get(nt);if(!P){const co=[];for(let k=0;k<nt;k++)co.push([455-k*70/(nt-1),k%2?268:302]);P=mkPath([[62,314],[62,146],[465,146],[465,285],...co,[375,285],[375,170],[140,170],[140,314]]);HF.paths.set(nt,P)}return P}
add({...E4,id:'c8-heating-effect',title:'Heating effect of electric current',
 description:'Pass a current through a resistance coil dipped in 100 g of water and see how the heat produced warms the water.',
 formula:'H = I² R t  (joule heating)',
 observe:'Doubling the current makes four times as much heat; doubling the resistance or the time only doubles it.',
 tryText:'Try this: 1) Set the current to 2 A and the time to 120 s, then read the water temperature. 2) Turn the current up to 4 A: the heat made is 4 times bigger. 3) Now go back to 2 A and make the coil resist twice as much: the heat only doubles.',
 controls:[R('i','Strength of the current (current I)',.5,5,.1,2,'A',1),R('r','How hard the coil resists the current (resistance R)',1,10,.5,5,'Ω',1),R('t','How long the current flows (time t)',10,300,10,120,'s')],
 metrics:p=>{const P=p.i*p.i*p.r,H=P*p.t,dT=H/(.1*4186),T=Math.min(100,25+dT);return[N('Power P = I²R',P,'W',1),N('Heat produced H',H,'J',0),N('Rise in water temperature',Math.min(dT,75),'°C',1),N('Water temperature',T,'°C',1),N('Supply voltage V = IR',p.i*p.r,'V',1),N('Water is',T>=100?'Boiling':T>60?'Hot':'Warm')]},
 handles:[{key:'i',axis:'x',dir:1,per:84/4.5},{key:'t',axis:'x',dir:1,per:1.2},{key:'r',axis:'y',dir:1,per:9}],
 kidGoal:{ask:'Make the water BOIL (100 °C)! Turn the current knob, add coil wire, or let the clock run longer.',win:'Boiling! H = I²Rt: the current counts most, because it is squared.',test:p=>hT(p)>=99.99},
 draw:(c,p,t)=>{const P=p.i*p.i*p.r,T=hT(p),heat=clamp(P/250,0,1),win=T>=99.99,V=p.i*p.r,H=P*p.t,wy=205,nt=Math.round(3+p.r),lw=clamp(6.5-p.r*.5,1.8,6);
  // still parts (bench, battery box, wires) are drawn once; the knob and all numbers are live
  layer(c,'c8h','x',g=>{bg(g,'bench');g.save();g.shadowColor='#0006';g.shadowBlur=12;g.shadowOffsetY=5;const sg=g.createLinearGradient(0,300,0,396);sg.addColorStop(0,'#3d4a56');sg.addColorStop(1,'#222b33');box(g,36,300,130,96,sg,'#171d22',8);g.restore();
    g.save();g.lineJoin='round';for(const [col,pts] of [['#c0392b',[[62,314],[62,146],[465,146],[465,285]]],['#2b2b2b',[[140,314],[140,170],[375,170],[375,285]]]]){g.strokeStyle=col;g.lineWidth=5;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.strokeStyle='#ffffff30';g.lineWidth=1.5;g.stroke()}g.restore();
    dot(g,62,314,9,'#c0392b','#ffb4ac',2);dot(g,140,314,9,'#222','#999',2);PT(g,'+',62,314.5,'#fff',16,'center');PT(g,'−',140,314.5,'#fff',16,'center');PT(g,'Battery',101,314,'#e9f6ff',13,'center');PT(g,'drag: less ↔ more',101,389,'#cfd8dc',11.5,'center')});
  knob(c,'i',101,364,'');
  const tint=mix('#8fd0f0','#ff9a6a',(T-25)/75);const hq=Math.round(heat*20)/20;spr(c,'c8pl'+hq,310,310,220,70,g=>plate(g,325,322,190,hq));spr(c,'c8bk'+tint,326,146,188,196,g=>beaker(g,340,160,160,160,tint+'cc',.72));
  // the coil: more turns and a thinner wire = more resistance
  c.save();c.beginPath();c.rect(342,wy,156,160*.72-4);c.clip();
  c.strokeStyle=mix('#b87333','#ff6a2b',heat);c.lineWidth=lw;c.lineJoin='round';c.beginPath();c.moveTo(465,285);for(let k=0;k<nt;k++)c.lineTo(455-k*70/(nt-1),k%2?268:302);c.lineTo(375,285);c.stroke();
  if(heat>.05){c.shadowColor='#ff6a2b';c.shadowBlur=14*heat;c.stroke()}c.shadowColor='transparent';
  const nb=Math.round(2+heat*8+(T>=100?8:0));for(let k=0;k<nb;k++){const ph=cycle(t*(.5+heat)+k*.37,1);dot(c,385+(k*47)%72+Math.sin(t*3+k)*3,300-ph*80,2+k%3,'#ffffffaa')}c.restore();
  duck(c,420,wy-8,T,t);c.fillStyle=tint+'66';c.fillRect(392,wy+2,56,9);
  spr(c,'c8bg',326,146,188,196,g=>beaker(g,340,160,160,160,null));
  if(T>=100)for(let k=0;k<5;k++){const ph=cycle(t*.6+k*.2,1);c.globalAlpha=.5*(1-ph);dot(c,370+k*25,wy-ph*40,6+ph*8,'#fff');c.globalAlpha=1}
  PT(c,'Water 100 g',420,wy+24,'#0d3b66',13,'center');
  // current arrows: the speed follows I (arrows travel along the wires and through the coil)
  flow(c,heatPath(nt),advance(HF.st,t,p.i*38),12);
  // coil grip (drag up/down) and readouts in plain words
  card(c,'Current I = '+p.i.toFixed(1)+' A',176,124,'left',13);card(c,'Voltage V = '+V.toFixed(1)+' V',176,196,'left',13);
  knob(c,'r',344,380,'',true);card(c,'Coil wire resists R = '+p.r.toFixed(1)+' Ω · drag the dot ↕',372,380,'left',13);
  PT(c,'Heat made',562,226,'#fbf6e6',13,'center');card(c,H.toFixed(0)+' J',562,250,'center',13);PT(c,'Power',562,290,'#fbf6e6',13,'center');card(c,P.toFixed(1)+' W',562,314,'center',13);
  // stopwatch: drag it sideways or tap − / + to change how long the current flows
  const sx=245,sy=280;spr(c,'c8sw'+p.t,196,208,98,118,g=>{g.save();g.shadowColor='#0006';g.shadowBlur=9;g.shadowOffsetY=4;box(g,sx-6,sy-48,12,10,'#90a4ae');dot(g,sx,sy,36,'#eef3f6','#78909c',4);g.restore();
  for(let k=0;k<12;k++){const a=k*TAU/12;ln(g,sx+Math.cos(a)*29,sy+Math.sin(a)*29,sx+Math.cos(a)*33,sy+Math.sin(a)*33,'#78909c',1.5)}
  const ha=-PI/2+TAU*p.t/300;ln(g,sx,sy,sx+Math.cos(ha)*26,sy+Math.sin(ha)*26,'#d62828',3);dot(g,sx,sy,3,'#d62828');PT(g,p.t+' s',sx,sy+17,'#1f3b57',13,'center');PT(g,'Time · drag ↔',sx,sy-62,'#fbf6e6',13,'center');
});
  window.PhysicaHandle(c,'t',sx,sy,36);
  spr(c,'c8th'+T.toFixed(1),596,128,76,240,g=>thermometer(g,650,142,180,T,20,100,20,'°C',13));card(c,T.toFixed(1)+' °C',668,120,'right',13);
  const cw=p.i<1.5?'Small current: only a little electricity flows':p.i<3.5?'Medium current: some electricity flows':'Big current: a lot of electricity flows';
  capBar(c,t,win,cw+(P<25?', so the water warms slowly.':P<100?', so the water warms steadily.':', so the water heats up fast.'),'Boiling! H = I²Rt: the current counts most, because it is squared.');
  if(win)cheer(c,t,200,215,60)},
 assumption:'All the electrical energy becomes heat in the water (no loss to the beaker or air); 100 g of water at 25 °C, specific heat 4186 J/kg·°C; the rise is shown up to 100 °C.'});

/* ======================= Chapter 6: winds ======================= */
add({...E6,id:'c8-sea-breeze',title:'Why does the wind blow? Sea and land breeze',
 description:'Land and sea warm at different rates. Warm air rises, cool air sinks and wind blows from high to low pressure.',
 formula:'Warm air: lower density, lower pressure.  Wind: high pressure → low pressure',
 observe:'The bigger the temperature difference between land and sea, the faster the wind. If land is cooler (night), the wind reverses.',
 tryText:'Set the land cooler than the sea. In which direction does the wind blow now?',
 controls:[R('land','Land temperature',15,45,1,35,'°C'),R('sea','Sea temperature',15,30,1,25,'°C')],
 metrics:p=>{const rho=T=>101325/(287*(T+273.15)),dT=p.land-p.sea,Tm=(p.land+p.sea)/2+273.15,dP=1.18*9.81*1000*Math.abs(dT)/Tm,v=Math.sign(dT)*.25*Math.sqrt(2*dP/1.18);return[N('Air density over land',rho(p.land),'kg/m³',3),N('Air density over sea',rho(p.sea),'kg/m³',3),N('Surface pressure difference',dP,'Pa',0),N('Wind speed',Math.abs(v),'m/s',1),N('Wind',Math.abs(dT)<.5?'Calm':dT>0?'Sea breeze (sea → land)':'Land breeze (land → sea)')]},
 handles:[{key:'land',axis:'y',dir:-1,per:3},{key:'sea',axis:'y',dir:-1,per:7.33}],
 kidGoal:{ask:'Night time! Make the land cooler than the sea so the wind blows OUT to sea. (Drag the sun down or use the thermometers.)',win:'A land breeze! At night the land cools faster, its air is cool and heavy, so the wind blows out to sea.',test:p=>p.land<p.sea-1},
 draw:(c,p,t)=>{const dT=p.land-p.sea,Tm=(p.land+p.sea)/2+273.15,dP=1.18*9.81*1000*Math.abs(dT)/Tm,v=.25*Math.sqrt(2*dP/1.18),dir=dT>=0?1:-1,calm=Math.abs(dT)<.5,G=330,day=clamp((dT+4)/8,0,1),sp=calm?0:v,sx=580,sy=190-(p.land-15)*3,win=p.land<p.sea-1;
  // the sky turns to night when the land is cooler than the sea; the sun (drag it!) climbs as the land warms
  const kg=c.createLinearGradient(0,12,0,360);kg.addColorStop(0,mix('#14204a','#5aa0e0',day));kg.addColorStop(1,mix('#3d4f82','#d6ecf8',day));c.fillStyle=kg;c.fillRect(20,12,650,480);
  if(day<.8){c.save();c.fillStyle='#fff';for(let i=0;i<30;i++){c.globalAlpha=(.8-day)*(.4+.6*((i*7)%5)/5)*(.7+.3*Math.sin(t*2+i));c.fillRect(30+(i*131)%630,16+(i*47)%210,1.6,1.6)}c.restore()}
  c.save();c.globalAlpha=clamp((day-.3)*3,0,1);const sg=c.createRadialGradient(sx,sy,6,sx,sy,64);sg.addColorStop(0,'#fff8d0');sg.addColorStop(.35,'#ffd54a');sg.addColorStop(1,'#ffd54a00');c.fillStyle=sg;c.beginPath();c.arc(sx,sy,64,0,TAU);c.fill();
  for(let k=0;k<10;k++){const a=t*.3+k*TAU/10;ln(c,sx+Math.cos(a)*30,sy+Math.sin(a)*30,sx+Math.cos(a)*40,sy+Math.sin(a)*40,'#ffd54a',3)}dot(c,sx,sy,24,'#ffd54a','#fff3b0',3);c.restore();
  c.save();c.globalAlpha=clamp((.7-day)*3,0,1);dot(c,sx,sy,22,'#f4f1d8');dot(c,sx+9,sy-4,19,'#1c2a55');c.restore();
  for(let k=0;k<3;k++){const x=20+(((k*230+dir*t*(4+sp*9))%650)+650)%650;c.save();c.globalAlpha=.85;c.fillStyle=mix('#5c6a92','#ffffff',day);const y=70+k*38;for(const [dx,dy,r] of[[0,0,18],[20,-7,22],[42,0,17],[20,7,18]]){c.beginPath();c.arc(x+dx,y+dy,r,0,TAU);c.fill()}c.restore()}
  // sea with a sailing boat: the sail fills in the wind
  const sea=c.createLinearGradient(0,G,0,492);sea.addColorStop(0,'#2d86c4');sea.addColorStop(1,'#14527f');c.fillStyle=sea;c.fillRect(20,G,330,162);
  const bob=Math.sin(t*1.6)*2.5,tilt=dir*Math.min(.16,sp*.03)*(calm?0:1),bx=160,by=G+6+bob;c.save();c.translate(bx,by);c.rotate(tilt);c.fillStyle='#8a5a30';c.beginPath();c.moveTo(-34,-4);c.lineTo(34,-4);c.lineTo(24,10);c.lineTo(-24,10);c.closePath();c.fill();ln(c,0,-4,0,-62,'#5b3a1c',3);
  c.fillStyle='#fff';c.beginPath();c.moveTo(2,-60);c.quadraticCurveTo(2+(calm?0:dir)*(10+sp*2.5),-34,2,-8);c.closePath();c.fill();c.strokeStyle='#d8cfae';c.lineWidth=1;c.stroke();c.fillStyle='#e5484d';c.beginPath();c.moveTo(0,-62);c.lineTo(-12,-57);c.lineTo(0,-52);c.closePath();c.fill();c.restore();
  c.strokeStyle='#ffffff77';c.lineWidth=2;const wa=3+sp*.5;for(let r=0;r<3;r++){c.beginPath();for(let x=20;x<=350;x+=6){const y=G+14+r*22+Math.sin(x*.05-dir*t*(1.5+sp*.3)+r)*wa;x===20?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
  // land: warm sand, grass, trees that sway and a windsock that shows the wind
  const lg=c.createLinearGradient(0,G,0,492);lg.addColorStop(0,mix('#c9b27a','#d9a05a',(p.land-15)/30));lg.addColorStop(1,'#7a5a34');c.fillStyle=lg;c.beginPath();c.moveTo(340,G);c.lineTo(670,G);c.lineTo(670,492);c.lineTo(350,492);c.closePath();c.fill();
  c.fillStyle='#3f9a4a';c.fillRect(430,G-8,240,10);for(const x of[455,510,565]){const lean=clamp(dir*sp*1.3,-8,8)+Math.sin(t*2+x)*sp*.3,tx=x+lean,ty=G-32;ln(c,x,G-6,tx,ty,'#5b3a1c',5);for(const [dx,dy,r] of[[0,-9,16],[-11,0,12],[11,0,12]])dot(c,tx+dx,ty+dy,r,'#2f7d3a')}
  ln(c,395,G+2,395,G-62,'#cfd6dc',3);{const raise=clamp(sp/5,0,1);let x=395,y=G-60;c.save();c.lineCap='butt';for(let i=0;i<4;i++){const a=(1-raise)*1.35+Math.sin(t*6+i)*.05*raise,nx=x+(calm?0:dir)*Math.cos(a)*10,ny=y+Math.sin(a)*10;ln(c,x,y,nx,ny,i%2?'#ffffff':'#ff5a36',10-i*1.6);x=nx;y=ny}c.restore()}
  // the air loop: warm air rises over the hotter place, cool air sinks over the cooler one
  const pts=[[140,300],[520,300],[520,140],[140,140]],per=[380,160,380,160],tot=1080;
  if(!calm){c.save();c.lineWidth=2;c.setLineDash([6,8]);c.strokeStyle='#ffffffaa';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();c.restore();
    for(let k=0;k<16;k++){let d=cycle(dir*t*(v*9)+k*tot/16,tot),i=0;while(d>per[i]){d-=per[i];i++}const a=pts[i],b=pts[(i+1)%4],x=a[0]+(b[0]-a[0])*d/per[i],y=a[1]+(b[1]-a[1])*d/per[i];
      const warm=dir>0?(x>330?1:0):(x<330?1:0);dot(c,x,y,4.5,mix('#3b82f6','#ff5a36',warm*.9+.05),'#ffffffaa',1)}
    const ax=dir>0?190:470;arrow(c,ax,266,ax+dir*Math.min(150,30+v*16),266,'#ffffff',4,12)}
  const hotX=dir>=0?520:140,coldX=dir>=0?140:520;
  if(!calm)for(let k=0;k<3;k++){const ph=cycle(t*.5+k/3,1);c.globalAlpha=Math.sin(ph*PI);arrow(c,hotX-30+k*30,285-ph*90,hotX-30+k*30,255-ph*90,'#ff5a36',3,8);arrow(c,coldX-30+k*30,170+ph*90,coldX-30+k*30,200+ph*90,'#3b82f6',3,8);c.globalAlpha=1}
  // thermometers: drag the red top up or down
  const hs=205+110*(1-(p.sea-15)/15),hl=225+90*(1-(p.land-15)/30);thermometer(c,76,205,110,p.sea,15,30,5);thermometer(c,640,225,90,p.land,15,45,10);
  grip(c,76,hs,true);window.PhysicaHandle(c,'sea',76,hs,16);grip(c,640,hl,true);window.PhysicaHandle(c,'land',640,hl,16);window.PhysicaHandle(c,'land',sx,sy,30);
  LB(c,calm?'Same temperature: no wind, the air is calm':dT>0?'Day: land is '+Math.round(dT)+'° warmer, so the wind blows from SEA to LAND':'Night: land is '+Math.round(-dT)+'° cooler, so the wind blows from LAND to SEA',345,86,'center',14);
  LB(c,dir>=0?'Sea: cooler, higher pressure':'Sea: warmer, lower pressure',30,362,'left');LB(c,dir>=0?'Land: warmer, lower pressure':'Land: cooler, higher pressure',660,362,'right');
  LB(c,'Sea '+p.sea+' °C',30,388,'left');LB(c,'Land '+p.land+' °C',660,388,'right');
  if(calm)LB(c,'No temperature difference: calm air',345,200,'center');if(win)cheer(c,t,330,170,110)},
 assumption:'Ideal-gas air at 101 325 Pa; pressure difference from a 1 km warm column (ΔP ≈ ρ g H ΔT / T); a friction factor of 0.25 is used for the surface wind (real winds are slowed by friction).'});

/* ======================= Chapter 8: elements, compounds, mixtures ======================= */
const KIND={element:'Element: oxygen gas (O₂)',compound:'Compound: water (H₂O)',mixture:'Mixture: oxygen and nitrogen'};
// the molecule list of the view: [species] for n molecules (deterministic)
const molecules=p=>{const n=p.n,out=[];for(let i=0;i<n;i++)out.push(p.kind==='element'?'O2':p.kind==='compound'?'H2O':(i<Math.round(n*p.o2/100)?'O2':'N2'));return out};
const SP={O2:[['#e5484d',0,0,15],['#e5484d',0,0,15]],N2:[['#3b6fd8',0,0,14],['#3b6fd8',0,0,14]],H2O:[['#e5484d',0,0,16],['#f4f4f4',-1,0,9],['#f4f4f4',1,0,9]]};
add({...E8,id:'c8-elements-compounds',title:'Element, compound or mixture?',
 description:'Zoom into a sample to see its particles. An element has one kind of atom, a compound has different atoms joined in a fixed ratio, a mixture has different substances just mixed.',
 formula:'Element: one kind of atom.  Compound: fixed ratio, joined.  Mixture: any ratio, not joined',
 observe:'Water always has 2 H for every 1 O. In the mixture the ratio of oxygen to nitrogen can be anything.',
 tryText:'Change the oxygen share in the mixture. Does its composition change? Then try the compound.',
 controls:[S('kind','Sample',  'mixture',Object.entries(KIND)),R('n','Molecules in the view',6,20,2,12),R('o2','Oxygen share in the mixture',10,60,5,25,'%')],
 metrics:p=>{const m=molecules(p),cnt={};for(const s of m)for(const a of SP[s])cnt[a[0]]=(cnt[a[0]]||0)+1;const c=k=>m.filter(s=>s===k).length,o=p.kind==='compound'?m.length:p.kind==='element'?2*m.length:2*c('O2'),h=2*c('H2O'),nn=2*c('N2');
  const atoms=p.kind==='compound'?`H ${h}, O ${o}`:p.kind==='element'?`O ${o}`:`O ${o}, N ${nn}`;
  return[N('Class of matter',p.kind==='element'?'Element':p.kind==='compound'?'Compound':'Mixture'),N('Kinds of atoms',p.kind==='element'?1:2,'',0),N('Atoms in the view',atoms),
   N('Ratio of atoms',p.kind==='compound'?`H : O = ${h/o} : 1 (always fixed)`:p.kind==='element'?'Only O':`O : N = ${o/Math.max(nn,1)>20?'—':(o/Math.max(nn,1)).toFixed(2)} (can change)`),
   N('Separated by',p.kind==='element'?'Cannot be broken down':p.kind==='compound'?'Chemical reaction (electrolysis)':'Physical method (cooling air)')]},
 handles:[{key:'o2',axis:'y',dir:-1,per:2.5}],
 kidGoal:{ask:'A mixture can have ANY ratio! Drag the line in the bar up until oxygen is half or more of the mixture.',win:'Yes! You changed the ratio freely because it is only a mixture. Try that with water: its H : O ratio is stuck at 2 : 1.',test:ELO},
 draw:(c,p,t)=>{bg(c,'bench');const m=molecules(p),n=m.length,cx=400,cy=255,Rr=145,ord=[...Array(n).keys()].sort((a,b)=>Math.sin(a*12.9)-Math.sin(b*12.9));
  // the sample jar (left) and the magnifier lens that zooms in on it
  c.save();c.shadowColor='#0006';c.shadowBlur=12;c.shadowOffsetY=5;c.fillStyle=p.kind==='compound'?'#a9dcf3cc':'#e8f4f833';c.strokeStyle='#d5efe6';c.lineWidth=3;c.beginPath();c.roundRect(60,215,80,110,[8,8,12,12]);c.fill();c.stroke();c.restore();
  for(let k=0;k<7;k++){const x=75+(k*37)%50,y=235+(k*53)%75+Math.sin(t*2+k)*3;dot(c,x,y,3,p.kind==='compound'?'#ffffffcc':k%3||p.kind==='element'?'#e5484d':'#3b6fd8')}
  box(c,67,203,66,16,'#8a6a3d','#4b3920',4);PT(c,p.kind==='compound'?'Water':p.kind==='element'?'Oxygen':'Air-like gas',100,338,'#fbf6e6',13,'center');
  ln(c,140,225,cx-Rr+14,cy-50,'#ffffff55',1.5,[5,5]);ln(c,140,315,cx-Rr+14,cy+50,'#ffffff55',1.5,[5,5]);
  ln(c,cx+Rr*.71,cy+Rr*.71,cx+Rr*.71+34,cy+Rr*.71+30,'#6b4a2a',11);
  c.save();c.shadowColor='#0008';c.shadowBlur=14;c.shadowOffsetY=5;const lg=c.createRadialGradient(cx,cy,20,cx,cy,Rr);lg.addColorStop(0,'#e8f6ff');lg.addColorStop(1,'#bcd9ec');dot(c,cx,cy,Rr,lg,'#8a6a3d',9);c.restore();
  c.save();c.beginPath();c.arc(cx,cy,Rr-5,0,TAU);c.clip();
  m.forEach((s,i)=>{const sl=ord[i],gx=sl%5,gy=Math.floor(sl/5),bx=cx-96+gx*48+((gy%2)*14)+Math.sin(i*7.1)*5,by=cy-84+gy*56+Math.cos(i*3.7)*5,x=bx+Math.sin(t*1.2+i*2.1)*8,y=by+Math.cos(t*1.0+i*1.7)*8,rot=t*.5+i,bond=15;
    if(s==='H2O'){const a=104.5/2*PI/180,l=23;for(const sg of[-1,1]){const hx=x+sg*Math.sin(a)*l,hy=y+Math.cos(a)*l;ln(c,x,y,hx,hy,'#444',3);dot(c,hx,hy,6,'#f7f7f7','#8896a3')}dot(c,x,y,10.5,'#e5484d','#7a1f22');dot(c,x-3,y-3,2.5,'#ffffff88')}
    else{const col=s==='O2'?'#e5484d':'#3b6fd8';ln(c,x-bond/2*Math.cos(rot),y-bond/2*Math.sin(rot),x+bond/2*Math.cos(rot),y+bond/2*Math.sin(rot),'#444',3);
      for(const sg of[-1,1]){const ax=x+sg*bond/2*Math.cos(rot),ay=y+sg*bond/2*Math.sin(rot);dot(c,ax,ay,9.5,col,'#0006');dot(c,ax-3,ay-3,2.5,'#ffffff88')}}});
  c.restore();
  LB(c,KIND[p.kind],cx,90,'center',13);PT(c,'Molecules  '+p.n,100,360,'#fbf6e6',13,'center');tapBtn(c,'n',72,384,-1);tapBtn(c,'n',128,384,1);
  const key=p.kind==='compound'?[['#e5484d','Oxygen atom'],['#f7f7f7','Hydrogen atom']]:p.kind==='element'?[['#e5484d','Oxygen atom']]:[['#e5484d','Oxygen atom'],['#3b6fd8','Nitrogen atom']];
  key.forEach(([col,name],i)=>{dot(c,56,118+i*24,7,col,'#0006');PT(c,name,69,118+i*24,'#fbf6e6',12.5)});
  // the composition bar: in a mixture you may slide the line to any ratio; in a compound it is locked
  const bx0=590,bw=56,y0=120,hh=250,mixk=p.kind==='mixture',fr=mixk?p.o2/100:p.kind==='element'?1:1/3,top=y0+hh*(1-fr);PT(c,'Sample share',618,104,'#fbf6e6',11,'center');
  c.save();c.shadowColor='#0006';c.shadowBlur=8;c.shadowOffsetY=3;box(c,bx0,y0,bw,hh,'#3b6fd8','#fbf6e6',8);c.restore();
  if(p.kind==='compound'){box(c,bx0,y0,bw,hh,'#f7f7f7','#fbf6e6',8)}
  c.save();c.beginPath();c.roundRect(bx0,y0,bw,hh,8);c.clip();c.fillStyle='#e5484d';c.fillRect(bx0,top,bw,y0+hh-top);c.restore();
  if(hh*fr>20)PT(c,p.kind==='compound'?'O':'O₂',bx0+bw/2,top+(y0+hh-top)/2,'#fff',13,'center');if(mixk&&hh*(1-fr)>20)PT(c,'N₂',bx0+bw/2,y0+(top-y0)/2,'#fff',13,'center');if(p.kind==='compound')PT(c,'H',bx0+bw/2,y0+(top-y0)/2,'#1f3b57',13,'center');
  if(mixk){ln(c,bx0-6,top,bx0+bw+6,top,'#ffd43b',4);grip(c,bx0+bw/2,top,true);window.PhysicaHandle(c,'o2',bx0+bw/2,top,22);PT(c,'O₂ '+p.o2+'% · N₂ '+(100-p.o2)+'%',618,386,'#fbf6e6',12,'center')}
  else{c.save();c.fillStyle='#ffd43b';c.beginPath();c.roundRect(bx0+bw/2-9,236,18,14,3);c.fill();c.strokeStyle='#ffd43b';c.lineWidth=3;c.beginPath();c.arc(bx0+bw/2,236,6,PI,0);c.stroke();c.restore();PT(c,p.kind==='compound'?'H : O = 2 : 1 fixed':'One kind of atom',618,386,'#fbf6e6',12,'center')}
  if(ELO(p))cheer(c,t,cx,cy,100)},
 assumption:'A teaching model: molecules are drawn bigger than life and spread evenly; real air also contains other gases.'});

/* ======================= Chapter 9: solutions ======================= */
// solubility in g per 100 g of water at 0,20,40,60,80,100 °C (rounded textbook values)
const SOL={salt:{n:'Common salt (NaCl)',v:[35.7,35.9,36.4,37.1,38,39.2],col:'#9fc4d8'},kno3:{n:'Potassium nitrate (KNO₃)',v:[13.3,31.6,63.9,110,169,246],col:'#b9d6e6'},cuso4:{n:'Copper sulphate (CuSO₄)',v:[23.1,32,44.6,61.8,83.8,114],col:'#2f7fd8'}};
const solub=(k,T)=>{const v=SOL[k].v,x=clamp(T,0,100)/20,i=Math.min(4,Math.floor(x));return v[i]+(v[i+1]-v[i])*(x-i)};
add({...E9,id:'c8-solubility',title:'How much solute dissolves in water?',
 description:'Add a solid to 100 g of water and heat it. A solution that cannot dissolve any more at that temperature is called saturated.',
 formula:'Solubility = grams of solute that dissolve in 100 g of water at a given temperature',
 observe:'For most solids, solubility rises with temperature. Extra solid that cannot dissolve settles at the bottom.',
 tryText:'Add 60 g of potassium nitrate at 20 °C. Now heat to 60 °C. What happens to the solid at the bottom?',
 controls:[S('s','Solute','kno3',Object.entries(SOL).map(([k,v])=>[k,v.n])),R('T','Water temperature',0,100,5,20,'°C'),R('m','Solute added to 100 g water',5,200,5,40,'g')],
 metrics:p=>{const sol=solub(p.s,p.T),dis=Math.min(p.m,sol),un=p.m-dis;return[N('Solubility at this temperature',sol,'g / 100 g',1),N('Dissolved',dis,'g',1),N('Undissolved at the bottom',un,'g',1),N('Concentration of solution',100*dis/(100+dis),'% by mass',1),N('The solution is',un>.05?'Saturated (with extra solid)':Math.abs(dis-sol)<.05?'Just saturated':'Unsaturated')]},
 handles:[{key:'m',axis:'y',dir:-1,per:.8},{key:'T',axis:'y',dir:-1,per:2}],
 kidGoal:{ask:'Dissolve 100 g of potassium nitrate completely (no solid left at the bottom). Hot water holds much more!',win:'All dissolved! For most solids the hotter the water, the more solute it can hold: solubility rises with temperature.',test:p=>p.s==='kno3'&&p.m>=100&&p.m<=solub('kno3',p.T)+.05},
 draw:(c,p,t)=>{const o=SOL[p.s],sol=solub(p.s,p.T),dis=Math.min(p.m,sol),un=p.m-dis,heat=p.T/100,now=performance.now(),bx=60,by=170,bw=170,bh=170,lvl=.75,wy=by+bh*(1-lvl),win=p.s==='kno3'&&p.m>=100&&un<.05;bg(c,'bench');
  // the shaker pours (grains fall into the water) whenever more solute is added
  const dt=SLS.ts?Math.min(.05,(now-SLS.ts)/1000):0;SLS.ts=now;if(t<SLS.t0-.5)SLS.m=null;SLS.t0=t;if(SLS.m!==null&&p.m>SLS.m)SLS.q=Math.min(40,SLS.q+p.m-SLS.m);SLS.m=p.m;
  SLS.ang+=((SLS.q>0?2.5:0)-SLS.ang)*Math.min(1,dt*8);const cap={x:145+32*Math.sin(SLS.ang),y:140-32*Math.cos(SLS.ang)};
  if(SLS.q>0&&SLS.ang>1.8)for(let i=0,n=Math.ceil(dt*70);i<n&&SLS.q>0;i++){SLS.gr.push({x:cap.x+(Math.random()-.5)*5,y:cap.y,vx:Math.random()*8,vy:30+Math.random()*30});SLS.q-=.5}
  plate(c,45,342,200,heat);const tint=p.s==='cuso4'?mix('#bfe3f5','#2f7fd8',dis/130):mix('#bfe3f5','#d2e9f5',dis/60);beaker(c,bx,by,bw,bh,tint,lvl);
  const nd=Math.round(dis/200*70);c.save();c.beginPath();c.rect(bx+3,wy+3,bw-6,bh*lvl-8);c.clip();for(let k=0;k<nd;k++){const x=bx+14+((k*53)%(bw-28))+Math.sin(t*(.6+heat)+k)*6,y=wy+12+((k*89)%(bh*lvl-30))+Math.cos(t*(.5+heat)+k*1.3)*6;dot(c,x,y,2.2,p.s==='cuso4'?'#1c5fb0':'#ffffffaa')}
  const nc=Math.round(un/200*60);for(let k=0;k<nc;k++){const x=bx+8+((k*37)%(bw-24)),yy=by+bh-10-(k%4)*5-Math.floor(k/14)*5;c.fillStyle=o.col;c.strokeStyle='#ffffffaa';c.lineWidth=1;c.beginPath();c.moveTo(x,yy);c.lineTo(x+8,yy-3);c.lineTo(x+13,yy+2);c.lineTo(x+4,yy+6);c.closePath();c.fill();c.stroke()}
  const nbub=Math.round(clamp((p.T-40)/60,0,1)*14);for(let k=0;k<nbub;k++){const ph=cycle(t*(.5+heat*.8)+k*.37,1);c.globalAlpha=.7;dot(c,bx+14+(k*47)%(bw-28)+Math.sin(t*3+k)*3,by+bh-8-ph*(bh*lvl-10),1.8+k%3,'#ffffffaa');c.globalAlpha=1}c.restore();
  beaker(c,bx,by,bw,bh,null);
  if(p.T>=85)for(let k=0;k<3;k++){const ph=cycle(t*.4+k/3,1);c.globalAlpha=.35*(1-ph);dot(c,bx+40+k*45+Math.sin(t+k)*5,wy-ph*40,8+ph*8,'#fff');c.globalAlpha=1}
  SLS.gr=SLS.gr.filter(g=>{g.vy+=500*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;if(g.y>=wy+2){SLS.rp.push({x:g.x,t:now});return false}dot(c,g.x,g.y,2.4,p.s==='cuso4'?'#2f7fd8':'#fff','#0003',.8);return true});
  SLS.rp=SLS.rp.filter(r=>now-r.t<450);for(const r of SLS.rp){const a=(now-r.t)/450;c.globalAlpha=.6*(1-a);c.strokeStyle='#fff';c.lineWidth=1.5;c.beginPath();c.ellipse(r.x,wy+1,4+a*12,1.5+a*3,0,0,TAU);c.stroke();c.globalAlpha=1}
  // the solute shaker: drag it up or down, or tap − / +
  c.save();c.translate(145,140);c.rotate(SLS.ang);c.shadowColor='#0005';c.shadowBlur=6;c.shadowOffsetY=3;const gg=c.createLinearGradient(-16,0,16,0);gg.addColorStop(0,'#cfe9f2');gg.addColorStop(.5,'#f4fbfd');gg.addColorStop(1,'#a9cbd8');box(c,-16,-22,32,44,gg,'#7aa3b5',7);c.shadowColor='transparent';
  c.fillStyle=p.s==='cuso4'?'#2f7fd8':p.s==='salt'?'#ffffff':'#e9f1f5';c.beginPath();c.roundRect(-13,-4,26,23,5);c.fill();box(c,-17,-32,34,12,'#b0bec5','#607d8b',5);for(const x of[-7,0,7])dot(c,x,-26,1.5,'#37474f');c.restore();
  window.PhysicaHandle(c,'m',145,140,28);tapBtn(c,'m',76,140,-1);tapBtn(c,'m',214,140,1);
  thermometer(c,285,112,200,p.T,0,100,20);const gy=112+200*(1-p.T/100);grip(c,285,gy,true);window.PhysicaHandle(c,'T',285,gy,16);
  LB(c,o.n,145,86,'center');LB(c,'100 g water + '+p.m+' g solute',145,390,'center');LB(c,p.T+' °C',285,92,'center');
  box(c,335,88,325,320,'#0d1f33','#2b4a66',10);
  window.PhysicaLab.chart(c,355,120,285,260,{xmin:0,xmax:100,ymin:0,ymax:Math.ceil(Math.max(...o.v)/50)*50,series:[{fn:T=>solub(p.s,T),col:'#42d9ca'}],marker:[p.T,sol],title:'Solubility curve',xl:'Temperature (°C)',yl:'g per 100 g water'});
  if(win)cheer(c,t,500,250,90)},
 assumption:'Rounded textbook solubility values interpolated between 0, 20, 40, 60, 80 and 100 °C; the solution is assumed not to be supersaturated.'});

/* ======================= Chapter 11: moon phases ======================= */
const SYN=29.53;
const phaseName=d=>d<1||d>28.5?'New Moon':d<6.4?'Waxing Crescent':d<8.4?'First Quarter':d<13.8?'Waxing Gibbous':d<15.8?'Full Moon':d<21.1?'Waning Gibbous':d<23.1?'Last Quarter':'Waning Crescent';
// the lit part of the Moon's disc as seen from Earth (northern hemisphere) for phase angle th
function moonDisc(c,x,y,r,th){c.save();dot(c,x,y,r,'#1d2433');const k=Math.cos(th),sg=th<PI?1:-1;c.beginPath();
  for(let i=0;i<=40;i++){const a=-PI/2+PI*i/40;const px=x+sg*r*Math.cos(a),py=y+r*Math.sin(a);i?c.lineTo(px,py):c.moveTo(px,py)}
  for(let i=40;i>=0;i--){const a=-PI/2+PI*i/40;c.lineTo(x+sg*k*r*Math.cos(a),y+r*Math.sin(a))}
  c.closePath();const g=c.createRadialGradient(x-r*.3,y-r*.3,2,x,y,r);g.addColorStop(0,'#fff9e6');g.addColorStop(1,'#cfc8a8');c.fillStyle=g;c.fill();
  c.globalAlpha=.18;for(const [dx,dy,rr] of[[-.3,-.2,.18],[.25,.1,.22],[-.1,.45,.14],[.35,-.4,.12]]){dot(c,x+dx*r,y+dy*r,rr*r,'#7a7660')}c.globalAlpha=1;c.strokeStyle='#ffffff44';c.lineWidth=1.5;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.restore()}
add({...E11,id:'c8-moon-phases',title:'Phases of the Moon',
 description:'The Moon always has one half lit by the Sun. As it goes round the Earth in about 29.5 days, we see different amounts of the lit half.',
 formula:'One lunar month = 29.53 days;  lit part seen = (1 − cos θ) / 2',
 observe:'Half of the Moon is always lit. At new moon its lit side faces away from us; at full moon it faces us.',
 tryText:'Move to day 7, day 15 and day 22. At what time does the Moon rise on each of these days?',
 controls:[R('d','Days since new moon',0,29.5,.5,7,'days',1)],
 metrics:p=>{const th=TAU*p.d/SYN,lit=(1-Math.cos(th))/2,rise=(6+24*p.d/SYN)%24,hh=Math.floor(rise),mm=Math.round((rise-hh)*60)%60;return[N('Phase',phaseName(p.d)),N('Part of the disc lit',100*lit,'%',0),N('Angle Sun–Earth–Moon',(th<PI?th:TAU-th)*180/PI,'°',0),N('Moonrise (about)',`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`),N('Next full moon in',(p.d<SYN/2?SYN/2-p.d:SYN*1.5-p.d),'days',1)]},
 handles:[{key:'d',axis:'ang',cx:330,cy:240,dir:-1,per:TAU/SYN}],
 kidGoal:{ask:'Make a FULL MOON! Drag the Moon around the Earth until the whole lit face looks at us.',win:'Full Moon! The Moon is on the far side of Earth from the Sun, so the lit half faces us.',test:p=>p.d>=14&&p.d<=15.5},
 draw:(c,p,t)=>{const th=TAU*p.d/SYN,ex=330,ey=240,R0=96,mx=ex-R0*Math.cos(th),my=ey+R0*Math.sin(th),win=p.d>=14&&p.d<=15.5;bg(c,'space');
  const sg=c.createRadialGradient(20,ey,10,20,ey,110);sg.addColorStop(0,'#fff4b0');sg.addColorStop(.45,'#ffcf4a');sg.addColorStop(1,'#ffcf4a00');c.fillStyle=sg;c.fillRect(20,ey-110,120,220);
  for(const dy of[-70,-35,0,35,70])arrow(c,110,ey+dy,170,ey+dy,'#ffd36677',2.5,8);PT(c,'Sunlight',70,ey-100,'#ffe28a',13,'center');
  c.save();c.setLineDash([4,6]);c.strokeStyle='#5d7aa6';c.lineWidth=1.5;c.beginPath();c.arc(ex,ey,R0,0,TAU);c.stroke();c.restore();
  // Earth: sunlit on the left, spinning continents
  const eg=c.createRadialGradient(ex-8,ey-8,3,ex,ey,23);eg.addColorStop(0,'#6cc1ff');eg.addColorStop(1,'#1c5aa8');dot(c,ex,ey,23,eg);c.save();c.beginPath();c.arc(ex,ey,23,0,TAU);c.clip();c.fillStyle='#3fa35a';for(const [a,r,s] of[[0,10,7],[2.1,12,6],[4.3,8,8]]){const ang=a+t*.4;dot(c,ex+Math.cos(ang)*r*Math.cos(ang*.5),ey+Math.sin(ang*1.3)*r*.8,s,'#3fa35a')}c.fillStyle='#0a1a3088';c.fillRect(ex,ey-30,32,60);c.restore();
  ln(c,ex,ey,mx,my,'#ffffff44',1.5,[3,5]);
  dot(c,mx,my,14,'#1d2433');c.save();c.beginPath();c.arc(mx,my,14,0,TAU);c.clip();c.fillStyle='#e8e1c0';c.fillRect(mx-14,my-14,14,28);c.restore();c.strokeStyle='#ffffff77';c.lineWidth=1.4;c.beginPath();c.arc(mx,my,14,0,TAU);c.stroke();
  window.PhysicaHandle(c,'d',mx,my,22);
  PT(c,'Earth',ex,ey+38,'#cfe3ff',12.5,'center');PT(c,"Moon's orbit (not to scale)",ex,ey-R0-18,'#8ea8cc',12,'center');
  box(c,490,92,170,225,'#0b1426','#2b4a66',12);PT(c,'As seen from Earth',575,112,'#cfe3ff',12.5,'center');moonDisc(c,575,185,58,th);PT(c,phaseName(p.d),575,270,'#ffe28a',14,'center');PT(c,'Day '+p.d.toFixed(1),575,292,'#8ea8cc',12.5,'center');
  PT(c,'Tap a small moon to jump',575,342,'#8ea8cc',12,'center');
  // the eight phases along the month: the one you are at is ringed
  const cur=Math.round(th/(TAU/8))%8;for(let i=0;i<8;i++){const x=70+i*60;moonDisc(c,x,388,12,i*TAU/8);window.PhysicaHandle(c,'d',x,388,17,i*SYN/8-p.d);if(i===cur){c.strokeStyle='#ffd43b';c.lineWidth=2.5;c.beginPath();c.arc(x,388,16,0,TAU);c.stroke()}}
  if(win)cheer(c,t,ex,ey,110)},
 assumption:'Circular Moon orbit, synodic month 29.53 days, northern-hemisphere view; moonrise is about 6:00 at new moon and 50 minutes later each day on average.'});

/* ======================= Chapter 13: Earth, a life-sustaining planet ======================= */
const SIGMA=5.670374e-8,S0=1361;
const teq=(d,A)=>Math.pow(S0/(d*d)*(1-A)/(4*SIGMA),.25);
add({...E13,id:'c8-habitable-planet',title:'Why Earth supports life',
 description:'A planet needs the right distance from the Sun, and an atmosphere that traps some heat, to keep water liquid on its surface.',
 formula:'Surface temperature = temperature from sunlight + greenhouse warming',
 observe:'The green band is where surface water stays liquid (0 to 100 °C). Earth sits inside it, and our atmosphere warms us by about 33 °C.',
 tryText:'Put the planet at Venus’s distance (0.72) with 33 °C greenhouse warming. Then remove the atmosphere (0 °C) at Earth’s distance. What happens?',
 controls:[R('d','Distance from the Sun',.4,2,.02,1,'AU',2),R('g','Greenhouse warming by the atmosphere',0,60,1,33,'°C'),R('a','Reflected sunlight (albedo)',.1,.6,.01,.3,'',2)],
 metrics:p=>{const Te=teq(p.d,p.a)-273.15,Ts=Te+p.g,lo=Math.sqrt(S0*(1-p.a)/(4*SIGMA))/Math.pow(373.15-p.g,2),hi=Math.sqrt(S0*(1-p.a)/(4*SIGMA))/Math.pow(273.15-p.g,2);return[N('Sunlight received',S0/(p.d*p.d),'W/m²',0),N('Temperature from sunlight alone',Te,'°C',1),N('Surface temperature',Ts,'°C',1),N('Water on the surface',Ts<0?'Ice':Ts>100?'Water vapour (too hot)':'Liquid water'),N('Liquid-water zone',`${lo.toFixed(2)} to ${hi.toFixed(2)} AU`)]},
 handles:[{key:'d',axis:'x',dir:1,per:337.5},{key:'g',axis:'y',dir:-1,per:.5},{key:'a',axis:'x',dir:1,per:200}],
 kidGoal:{ask:'Mars (1.5 AU or farther) is freezing. Move the planet out there and make it warm enough for liquid water: more greenhouse, fewer clouds!',win:'Liquid water, even far from the Sun! A thick atmosphere traps heat. (Real Mars has too thin an air for this.)',test:p=>p.d>=1.5&&HAB(p)>=0&&HAB(p)<=100},
 draw:(c,p,t)=>{const Ts=HAB(p),X=d=>110+(d-.4)/1.6*540,k=Math.sqrt(S0*(1-p.a)/(4*SIGMA)),lo=k/Math.pow(373.15-p.g,2),hi=k/Math.pow(273.15-p.g,2),win=p.d>=1.5&&Ts>=0&&Ts<=100;bg(c,'space');
  const zx0=X(clamp(lo,.4,2)),zx1=X(clamp(hi,.4,2));if(zx1>zx0){const zg=c.createLinearGradient(zx0,0,zx1,0);zg.addColorStop(0,'#3ddc9722');zg.addColorStop(.5,'#3ddc9744');zg.addColorStop(1,'#3ddc9722');c.fillStyle=zg;c.fillRect(zx0,134,zx1-zx0,206)}
  const sg=c.createRadialGradient(20,225,20,20,225,120);sg.addColorStop(0,'#fff4b0');sg.addColorStop(.5,'#ffbf3a');sg.addColorStop(1,'#ffbf3a00');c.fillStyle=sg;c.fillRect(20,105,130,240);
  const px=X(p.d),py=224,PR=38,Ra=PR+9+p.g*.35,state=Ts<0?0:Ts>100?2:1;
  // sunlight in (yellow) and the part reflected by clouds (white, goes back)
  if(px>190)for(const dy of[-30,0,30]){arrow(c,110,py+dy,px-PR-10,py+dy*.6,'#ffd36655',2,8);if(p.a>.12)arrow(c,px-PR-12,py+dy*.6+9,px-PR-12-p.a*190,py+dy*.6+9,'#ffffffaa',2,7)}
  // atmosphere: a glow that gets thicker with the greenhouse warming (blue = air, amber = too hot)
  {const ag=c.createRadialGradient(px,py,PR-2,px,py,Ra);ag.addColorStop(0,state===2?'#ffb36acc':state===0?'#cfe9ff99':'#6db4ffaa');ag.addColorStop(1,'#00000000');c.fillStyle=ag;c.beginPath();c.arc(px,py,Ra,0,TAU);c.fill()}
  // the planet: a lit sphere with oceans, rotating continents, ice caps and clouds; frozen = white, too hot = dry and cracked
  const ocean=state===0?'#9ec3de':state===2?'#8a5a34':'#1f66b8',land=state===0?'#e8f3f9':state===2?'#c08a4a':'#4f9a4b';
  c.save();c.beginPath();c.arc(px,py,PR,0,TAU);c.clip();
  let g=c.createRadialGradient(px-PR*.35,py-PR*.3,PR*.1,px,py,PR*1.05);g.addColorStop(0,mix(ocean,'#ffffff',.25));g.addColorStop(.6,ocean);g.addColorStop(1,mix(ocean,'#000000',.55));c.fillStyle=g;c.fillRect(px-PR,py-PR,2*PR,2*PR);
  c.fillStyle=land;for(const [l0,lat,w,h] of[[0,.3,.34,.2],[1.7,-.2,.3,.28],[3.1,.45,.4,.16],[4.4,-.5,.28,.14],[5.3,.1,.25,.22]]){const lon=l0+t*.12,vis=Math.cos(lon);if(vis>-.25){c.beginPath();c.ellipse(px+PR*Math.cos(lat)*Math.sin(lon),py-PR*Math.sin(lat),PR*w*Math.max(.12,vis),PR*h,0,0,TAU);c.fill()}}
  if(state===2){c.strokeStyle='#ff7a2acc';c.lineWidth=1.3;for(let i=0;i<7;i++){const a0=i*1.9+t*.12,x0=px+Math.sin(a0)*PR*.7,y0=py+Math.cos(a0*1.7)*PR*.6;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+9,y0+6);c.lineTo(x0+14,y0+1);c.stroke()}}
  c.fillStyle='#f4fbff';c.beginPath();c.ellipse(px,py-PR,PR*(state===0?.9:.38),PR*(state===0?.34:.16),0,0,TAU);c.fill();c.beginPath();c.ellipse(px,py+PR,PR*(state===0?.9:.34),PR*(state===0?.34:.14),0,0,TAU);c.fill();
  c.fillStyle='#ffffffcc';for(let i=0,n=2+Math.round((p.a-.1)*16);i<n;i++){const lon=t*.22+i*2.1,lat=((i*37)%10-5)/10,vis=Math.cos(lon);if(vis>-.1)for(let q=0;q<3;q++){c.beginPath();c.ellipse(px+PR*Math.cos(lat)*Math.sin(lon)+q*5-5,py-PR*Math.sin(lat)+q%2*3,Math.max(2,9*Math.max(.3,vis)),3.4,0,0,TAU);c.fill()}}
  g=c.createLinearGradient(px-PR,0,px+PR,0);g.addColorStop(0,'#02081600');g.addColorStop(.55,'#02081633');g.addColorStop(1,'#020816cc');c.fillStyle=g;c.fillRect(px-PR,py-PR,2*PR,2*PR);c.restore();
  c.strokeStyle='#ffffff33';c.lineWidth=1.5;c.beginPath();c.arc(px,py,PR,0,TAU);c.stroke();dot(c,px-PR*.45,py-PR*.4,3.5,'#ffffff77');
  if(state===2){for(let i=0;i<4;i++){const ph=cycle(t*.5+i/4,1);c.globalAlpha=.5*(1-ph);dot(c,px-14+i*10+Math.sin(t*2+i)*3,py-PR-ph*26,5+ph*7,'#ffffff');c.globalAlpha=1}}
  window.PhysicaHandle(c,'d',px,py,PR);
  // two drag dots: the air layer (greenhouse) on the planet's shoulder, the clouds (reflected sunlight) on a small cloud
  const ax=px+Ra*.74,ay=py-Ra*.74;grip(c,ax,ay,true);window.PhysicaHandle(c,'g',ax,ay,16);PT(c,'Air layer: '+Math.round(p.g)+' °C',ax+(ax>560?-14:14),ay-16,'#cfe3ff',12,ax>560?'right':'left');
  const cx2=px,cy2=py+Ra+18;for(const [dx,dy,r] of[[-13,2,7],[-3,-3,9],[9,1,7]])dot(c,cx2+dx,cy2+dy-14,r,'#ffffffdd');grip(c,cx2,cy2,false);window.PhysicaHandle(c,'a',cx2,cy2,16);PT(c,'Clouds: '+Math.round(p.a*100)+' %',cx2,cy2+25,'#cfe3ff',12,'center');
  // temperature scale: a strip from -80 to 180 °C; water is liquid only in the green part
  {const x0=240,w=420,y=84,T0=-80,T1=180,tx=t=>x0+w*(clamp(t,T0,T1)-T0)/(T1-T0);box(c,x0,y,w,20,'#0b1426','#2b4a66',10);c.save();c.beginPath();c.roundRect(x0+1,y+1,w-2,18,9);c.clip();c.fillStyle='#8fc7ee';c.fillRect(x0,y,tx(0)-x0,20);c.fillStyle='#3ddc97';c.fillRect(tx(0),y,tx(100)-tx(0),20);c.fillStyle='#ff9a5a';c.fillRect(tx(100),y,x0+w-tx(100),20);c.restore();
   PT(c,'ice',(x0+tx(0))/2,y+10.5,'#0b1426',11.5,'center','800');PT(c,'liquid water',(tx(0)+tx(100))/2,y+10.5,'#0b1426',11.5,'center','800');PT(c,'too hot',(tx(100)+x0+w)/2,y+10.5,'#0b1426',11.5,'center','800');
   const mx=tx(Ts);c.fillStyle='#fff';c.strokeStyle='#0b1426';c.lineWidth=2;c.beginPath();c.moveTo(mx,y+22);c.lineTo(mx-7,y+34);c.lineTo(mx+7,y+34);c.closePath();c.fill();c.stroke();LB(c,'Surface '+Ts.toFixed(0)+' °C',clamp(mx,x0+60,x0+w-60),y+46,'center',13)}
  LB(c,state===0?'Frozen: water is ice':state===2?'Too hot: water boils away':'Liquid water: life is possible',clamp(px,150,560),py+Ra+66>340?330:py+Ra+66,'center',13);
  ln(c,110,362,650,362,'#5d7aa6',2);for(const [d,n] of[[.72,'Venus'],[1,'Earth'],[1.52,'Mars']]){dot(c,X(d),362,4,'#cfe3ff');PT(c,n,X(d),378,'#cfe3ff',12,'center')}
  dot(c,px,362,7,'#ffe28a');PT(c,p.d.toFixed(2)+' AU',px,350,'#ffe28a',12,'center');
  if(zx1>zx0)PT(c,'Liquid water zone',(zx0+zx1)/2,146,'#8ef0b4',13,'center');if(win)cheer(c,t,330,190,150)},
 assumption:'Planet as a rotating sphere in radiative balance (S₀ = 1361 W/m² at 1 AU); the greenhouse warming is set by hand (Earth ≈ 33 °C). Real planets are more complicated.'});

/* ======================= Chapter 5-6, 11: forces, springs, pendulum, pressure, Pascal (rebuilt as hands-on bench scenes) ======================= */
// the handle's pixels-per-unit can depend on the current drawing scale: the sim updates it each frame so the grip stays under the finger
const setPer=(key,v)=>{const s=window.PhysicaState?.sim?.handles?.find(h=>h.key===key);if(s)s.per=v};
// a metal coil spring from x0 to x1 on centre line y: back strands darker, front strands bright, `hot` (0..1) warms the metal as energy is stored
function coil(c,x0,x1,y,amp,turns,w,hot){const n=turns*9,P=[];for(let i=0;i<=n;i++){const a=i/n*turns*TAU;P.push([x0+10+(x1-x0-20)*i/n+Math.sin(a)*4,y+Math.cos(a)*amp,Math.sin(a)])}
  c.save();c.lineCap='round';c.lineJoin='round';c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetY=4;
  for(const [front,col,lw,dy] of [[0,mix('#5c7080','#b04a22',hot),w,0],[1,mix('#a9bcc9','#ee6a2e',hot),w+1.5,0],[1,mix('#e8f1f6','#ffc08a',hot),w*.55,-w*.2]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();
    for(let i=0;i<n;i++){if((P[i][2]+P[i+1][2]>=0)===!!front){c.moveTo(P[i][0],P[i][1]+dy);c.lineTo(P[i+1][0],P[i+1][1]+dy)}}c.stroke();c.shadowColor='transparent'}
  c.strokeStyle=mix('#a9bcc9','#ee6a2e',hot);c.lineWidth=w;c.beginPath();c.moveTo(x0,y);c.lineTo(x0+10,y);c.moveTo(x1-10,y);c.lineTo(x1,y);c.stroke();c.restore()}
// a wooden crate (planks, nails, metal plate) with its mass on the plate
function crate(c,x,y,w,h,txt){c.save();c.shadowColor='#0007';c.shadowBlur=12;c.shadowOffsetY=6;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#e3b575');g.addColorStop(1,'#b8803f');box(c,x,y,w,h,g,'#6d4521',5);c.restore();
  c.strokeStyle='#8a5a2b';c.lineWidth=2;c.beginPath();c.moveTo(x+4,y+h*.33);c.lineTo(x+w-4,y+h*.33);c.moveTo(x+4,y+h*.66);c.lineTo(x+w-4,y+h*.66);c.stroke();
  for(const [a,b] of [[x+7,y+7],[x+w-7,y+7],[x+7,y+h-7],[x+w-7,y+h-7]])dot(c,a,b,2,'#6d4521');
  box(c,x+w/2-26,y+h/2-11,52,22,'#e9eef2','#78909c',4);PT(c,txt,x+w/2,y+h/2+1,'#1f3b57',13,'center')}
// a small cartoon car (side view) with its bottom at y; fits in about 150 px
function car(c,x,y){c.save();c.shadowColor='#0006';c.shadowBlur=9;c.shadowOffsetY=4;const g=c.createLinearGradient(0,y-46,0,y-10);g.addColorStop(0,'#ff6b5e');g.addColorStop(1,'#c92f2f');
  c.fillStyle=g;c.beginPath();c.moveTo(x-72,y-12);c.lineTo(x-72,y-26);c.quadraticCurveTo(x-72,y-32,x-60,y-34);c.lineTo(x-38,y-36);c.lineTo(x-22,y-54);c.lineTo(x+30,y-54);c.lineTo(x+48,y-36);c.lineTo(x+64,y-32);c.quadraticCurveTo(x+72,y-30,x+72,y-22);c.lineTo(x+72,y-12);c.closePath();c.fill();c.shadowColor='transparent';
  c.fillStyle='#bfe6ff';c.beginPath();c.moveTo(x-30,y-37);c.lineTo(x-18,y-50);c.lineTo(x-2,y-50);c.lineTo(x-2,y-37);c.closePath();c.fill();c.beginPath();c.moveTo(x+4,y-37);c.lineTo(x+4,y-50);c.lineTo(x+28,y-50);c.lineTo(x+42,y-37);c.closePath();c.fill();
  dot(c,x+66,y-24,4,'#fff3b0');for(const wx of[-44,44]){dot(c,x+wx,y-10,13,'#222');dot(c,x+wx,y-10,6,'#cfd8dc')}c.restore()}
// a round pressure gauge: scale 0..max with `n` labelled ticks and a needle at v
function dial(c,x,y,r,v,max,n,unit){c.save();c.shadowColor='#0006';c.shadowBlur=10;c.shadowOffsetY=4;dot(c,x,y,r+6,'#8e9aa3','#59646d',3);c.restore();dot(c,x,y,r,'#f7fafb','#b0bec5',2);
  const A0=PI*.75,A1=PI*2.25;for(let i=0;i<=n*2;i++){const a=A0+(A1-A0)*i/(n*2),big=i%2===0;ln(c,x+Math.cos(a)*(r-(big?9:5)),y+Math.sin(a)*(r-(big?9:5)),x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2),'#455a64',big?2:1)}
  for(let i=0;i<=n;i++){const a=A0+(A1-A0)*i/n;PT(c,Math.round(max*i/n),x+Math.cos(a)*(r-20),y+Math.sin(a)*(r-20),'#1f3b57',10.5,'center')}
  PT(c,unit,x,y+r*.62,'#607d8b',10.5,'center');const a=A0+(A1-A0)*clamp(v/max,0,1);ln(c,x,y,x+Math.cos(a)*(r-8),y+Math.sin(a)*(r-8),'#d62828',3);dot(c,x,y,5,'#37474f')}
const FS5=['Ice','Polished wood','Wooden floor','Rough concrete','Sandpaper'],surf=m=>FS5[m<.1?0:m<.3?1:m<.5?2:m<.65?3:4];

add({...ch(5,'Exploring Forces','physics','MOTION, FORCE AND ENERGY'),id:'c8-hooke',title:'Stretching a spring',
 description:'Pull the block and see how spring stiffness sets its extension.',formula:'F = kx',
 observe:'Doubling the applied force doubles extension while the spring stays in its elastic range.',tryText:'Keep the force fixed and choose a stiffer spring.',
 controls:[R('force','Pulling force',5,50,1,22,'N'),R('stiffness','Spring constant',100,500,10,220,'N/m')],
 metrics:p=>[N('Extension',`${(p.force/p.stiffness*100).toFixed(1)} cm`),N('Elastic energy',`${(.5*p.force*p.force/p.stiffness).toFixed(2)} J`)],
 handles:[{key:'force',axis:'x',dir:1,per:2.2},{key:'stiffness',axis:'x',dir:1,per:.6}],
 kidGoal:{ask:'Stretch the spring by 20 cm or more! Pull harder, or pick a softer spring.',win:'Hooke’s law: x = F / k. A bigger pull or a softer spring (smaller k) stretches the spring more.',test:p=>p.force/p.stiffness*100>=20},
 draw:(c,p,t)=>{const k=p.stiffness,F=p.force,ext=F/k*100,ex=ext*5.2,bx=180+ex,Y=-38,by=289+Y,en=.5*F*F/k,win=ext>=20;bg(c,'bench');
  // aluminium track, wall clamp and a trolley on wheels
  c.save();c.shadowColor='#0007';c.shadowBlur=10;c.shadowOffsetY=5;let g=c.createLinearGradient(0,326+Y,0,336+Y);g.addColorStop(0,'#dfe6ea');g.addColorStop(1,'#8a979f');box(c,40,326+Y,600,10,g,'#5d6a72',3);
  g=c.createLinearGradient(40,0,66,0);g.addColorStop(0,'#c9d3d9');g.addColorStop(1,'#7d8b94');box(c,40,252+Y,26,84,g,'#4b565d',4);c.restore();dot(c,53,272+Y,3,'#4b565d');dot(c,53,316+Y,3,'#4b565d');
  // ruler under the track (0 = natural length of the spring), a dashed natural-length line and a red pointer
  g=c.createLinearGradient(0,348+Y,0,372+Y);g.addColorStop(0,'#fbf3d6');g.addColorStop(1,'#e8dba8');box(c,176,348+Y,274,24,g,'#b8a86a',3);
  for(let i=0;i<=50;i++){const x=180+i*5.2,L=i%10===0?10:i%5===0?7:4;ln(c,x,348+Y,x,348+Y+L,'#5a4a1e',1)}for(let i=0;i<=50;i+=10)PT(c,i,180+i*5.2,364+Y,'#3a2e0e',11,'center');PT(c,'cm',462,362+Y,'#fbf6e6',11,'left');
  ln(c,180,246+Y,180,348+Y,'#fbf6e6aa',2,[5,4]);ln(c,bx,318+Y,bx,348+Y,'#d62828',2);dot(c,bx,348+Y,4,'#d62828','#fff',1.5);
  // spring, warmed by the energy it stores
  coil(c,66,bx,by,20,14,2.6+k/130,clamp(en/12.5,0,1));
  // trolley
  c.save();c.shadowColor='#0007';c.shadowBlur=9;c.shadowOffsetY=4;g=c.createLinearGradient(0,262+Y,0,314+Y);g.addColorStop(0,'#e3b575');g.addColorStop(1,'#b8803f');box(c,bx,262+Y,56,52,g,'#6d4521',5);c.restore();
  ln(c,bx+4,288+Y,bx+52,288+Y,'#8a5a2b',2);dot(c,bx+14,319+Y,7,'#263238','#90a4ae',2);dot(c,bx+42,319+Y,7,'#263238','#90a4ae',2);dot(c,bx,by,3.5,'#cfd8dc','#546e7a');
  // the pull: an arrow ending in a grip
  const tx=bx+56+14+2.2*F;arrow(c,bx+58,by,tx,by,'#ff9800',6,14);grip(c,tx+10,by,false);window.PhysicaHandle(c,'force',tx+10,by,18);
  LB(c,'Pull F = '+F+' N',490,334,'left',13);
  // stretch bar and read-outs
  if(ex>14){arrow(c,180+3,247+Y,bx-3,247+Y,'#2e7d32',3,8);arrow(c,bx-3,247+Y,180+3,247+Y,'#2e7d32',3,8)}LB(c,'Stretch x = '+ext.toFixed(1)+' cm',Math.max(150,180+ex/2),226+Y,'center');
  LB(c,'Energy stored = '+en.toFixed(2)+' J',470,396+Y+4,'left');
  // spring picker: drag the knob along the track (soft to stiff)
  knob(c,'stiffness',170,350,'Spring k = '+k+' N/m (drag)');
  prog(c,34,86,300,clamp(ext/20,0,1),win,'Stretch: '+ext.toFixed(1)+' of 20 cm goal')
  if(win)cheer(c,t,300,150,70)},
 assumption:'Ideal spring inside its elastic limit (extension proportional to force); the trolley rolls without friction. The ruler is drawn about 5 px per cm.'});

// ---- Forces and friction. ONE model for the drawing, the read-outs and the classroom demo.
// At rest, friction matches the push up to the most static friction can give (muS*m*g). Once sliding it is muK*m*g, opposing motion.
// The slider is muS; muK = 0.75*muS (0.40 -> 0.30, the classroom preset). g = 9.8 m/s2.
const FG=9.8,FKIN=.75,FPXM=32,FX0=200,FSTEPS=[[5,10],[5,30],[10,30]];
const fModel=(m,F,mus)=>{const lim=mus*m*FG,kin=FKIN*mus*m*FG,moves=F>lim;return{lim,kin,moves,rest:Math.min(F,lim),a:moves?(F-kin)/m:0}};
// demo state shared by the scene and the panel: phase 'predict' holds the block at rest until the class has answered "Will it move?"
const FD=window.PhysicaForcesDemo={on:false,phase:'off',step:1,pred:null,model:fModel,snap:{x:0,v:0,state:'ask'}};
let FS={k:'',t:null,x:0,v:0,end:false,endT:0};
// moves the block on by the time the lab clock advanced (a paused lab does not advance, so pausing freezes it); any change of a slider starts a fresh trial from rest
function fAdvance(p,t,hold,maxX,loop){const k=p.mass+'|'+p.force+'|'+p.friction,M=fModel(p.mass,p.force,p.friction);
  if(hold||FS.t==null||t<FS.t||FS.k!==k||(loop&&FS.end&&t-FS.endT>1.5)){FS={k,t,x:0,v:0,end:false,endT:t};return}
  const dt=Math.min(t-FS.t,.06);FS.t=t;if(!M.moves||FS.end)return;
  for(let i=0;i<4;i++){FS.v+=M.a*dt/4;FS.x+=FS.v*dt/4;if(FS.x>=maxX){FS.x=maxX;FS.v=0;FS.end=true;FS.endT=t;break}}}
// a big rounded status chip
function chip(c,s,x,y,fill,ink,size=24){c.save();c.font='800 '+size+'px system-ui,sans-serif';const w=c.measureText(s).width+36;box(c,x-w/2,y-22,w,44,fill,'#0003',22);PT(c,s,x,y+1,ink,size,'center','800');c.restore()}

add({...ch(5,'Exploring Forces','physics','MOTION, FORCE AND ENERGY'),id:'c8-forces',title:'Forces and friction',
 description:'Why does the same push move a lighter block but not a heavier one? Predict, push and see friction at work.',formula:'Fₙₑₜ = ma',
 observe:'At rest, friction pushes back exactly as hard as you push, up to a limit. Beat that limit and the block slides.',tryText:'Keep the push at 30 N and make the block heavier. Does it still move?',
 controls:[R('mass','Block mass',2,15,1,5,'kg'),R('force','Push',0,100,1,30,'N'),R('friction','Floor grip (static friction μₛ)',0,.8,.05,.4,'',2)],
 metrics:p=>{const M=fModel(p.mass,p.force,p.friction);if(FD.on&&FD.phase==='predict')return[N('Friction force','?'),N('Net force','?'),N('Acceleration','?')];
  return[N('Friction force',`${(M.moves?M.kin:M.rest).toFixed(1)} N`),N('Most static friction can give',`${M.lim.toFixed(1)} N`),N('Net force',`${(M.moves?p.force-M.kin:0).toFixed(1)} N`),N('Acceleration',`${M.a.toFixed(2)} m/s²`)]},
 handles:[{key:'force',axis:'x',dir:-1,per:3.2},{key:'mass',axis:'x',dir:1,per:10}],
 kidGoal:{ask:'Make the block speed up faster than 8 m/s²! Push harder, use a lighter block or a slippery floor.',win:'a = (push − sliding friction) / mass: more push, less friction or less mass gives more acceleration.',test:p=>fModel(p.mass,p.force,p.friction).a>=8},
 draw:(c,p,t)=>{const m=p.mass,F=p.force,mu=p.friction,M=fModel(m,F,mu),D=FD.on,ask=D&&FD.phase==='predict',w=90+m*2.5,h=62+m*1.4,fy=320,ay=fy-h/2;
  fAdvance(p,t,ask,(640-FX0-w)/FPXM,!D);
  const x0=FX0+FS.x*FPXM,sl=M.moves&&!ask,fr=sl?M.kin:M.rest,state=ask?'ask':!M.moves?'still':FS.end?'end':'slide',win=!ask&&M.a>=8;
  FD.snap={x:FS.x,v:FS.v,state,fr,lim:M.lim,kin:M.kin,a:M.a,end:FS.end};
  // wall, floor (grainier = more grip), track ticks and the end post
  let g=c.createLinearGradient(0,12,0,fy);g.addColorStop(0,'#cfe0ec');g.addColorStop(1,'#eef4f8');c.fillStyle=g;c.fillRect(20,12,650,fy-12);
  g=c.createLinearGradient(0,fy,0,492);g.addColorStop(0,mix('#c6e6f6','#d2ae72',mu/.8));g.addColorStop(1,mix('#8fc3e0','#a58450',mu/.8));c.fillStyle=g;c.fillRect(20,fy,650,172);ln(c,20,fy,670,fy,'#ffffffaa',2);
  c.save();c.fillStyle=mix('#8a6a3a','#6b4a22',mu/.8);c.globalAlpha=.4;for(let i=0,n=Math.round(mu*90);i<n;i++)c.fillRect(24+((i*137)%640),fy+70+(i*53)%80,2+(i%3),2);c.restore();
  for(let d=0;d<=10;d+=2){const tx=FX0+d*FPXM;ln(c,tx,fy,tx,fy+7,'#3a5266',2);PT(c,d+' m',tx,fy+17,'#27445c',12,'center')}
  ln(c,648,fy-86,648,fy,'#b71c1c',5);box(c,640,fy-92,28,16,'#fff','#b71c1c',3);PT(c,'END',654,fy-84,'#b71c1c',10,'center','800');
  // the block: its mass on a big plate
  crate(c,x0,fy-h,w,h,'');box(c,x0+w/2-36,ay-17,72,34,'#e9eef2','#78909c',7);PT(c,m+' kg',x0+w/2,ay+1,'#1f3b57',22,'center','800');
  // the two force arrows (same scale, capped so they stay on the stage); the friction value stays hidden until the class has answered
  if(F>0){const L=Math.min(F*3.2,150),tx=x0-6-L;arrow(c,tx,ay,x0-6,ay,'#e65100',10,22);LB(c,'Push '+F+' N',x0-10,ay-34,'right',22);
    if(!D){grip(c,tx-12,ay,false);window.PhysicaHandle(c,'force',tx-12,ay,20)}}
  if(ask){ln(c,x0+w,fy+34,x0+w-80,fy+34,'#c62828',6,[10,8]);LB(c,'Friction: ?',x0+w,fy+62,'right',22)}
  else if(fr>.05){const L=Math.min(fr*3.2,150);arrow(c,x0+w,fy+34,x0+w-L,fy+34,'#c62828',10,22);LB(c,'Friction '+fr.toFixed(1)+' N',x0+w,fy+62,'right',22)}
  else LB(c,'Friction 0 N',x0+w,fy+62,'right',22);
  if(!D)knob(c,'mass',x0+w/2,fy-h-16,'Block: '+m+' kg (drag)');
  // plain-language status
  const S={ask:['Will it move?','#dbe8ff','#1a2e6b'],still:['Balanced: stays still','#d7f5dc','#14532d'],slide:['Unbalanced: speeds up','#ffe2b0','#6b3a00'],end:['Reached the end of the track','#e6e0f5','#3b2a6b']}[state];
  chip(c,S[0],345,104,S[1],S[2]);
  if(state==='slide')LB(c,'Speed '+FS.v.toFixed(1)+' m/s',345,146,'center',18);
  if(!D)prog(c,40,176,300,clamp(M.a/8,0,1),win,'Speeding up: '+M.a.toFixed(1)+' of 8 m/s² goal');
  if(win&&!D)cheer(c,t,300,200,70)},
 assumption:'Friction matches the push while the block is at rest, up to the most static friction can give (μₛ·m·g). Once sliding it is μₖ·m·g, with μₖ = 0.75 × μₛ (0.40 gives 0.30). g = 9.8 m/s². Arrows use one scale (capped at 47 N). Changing a value restarts the trial from rest; the block stops at the end of the track.'});

// ---- Classroom Demo panel (mounted under the stage by sim-ux.js; plain DOM; nothing leaves the device)
if(typeof document!=='undefined'){const $=id=>document.getElementById(id),el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e},
 setCtl=(key,v)=>{const i=$('control-'+key);if(i){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))}},
 P=()=>window.PhysicaState.params,paused=()=>($('play')?.getAttribute('aria-label')||'').startsWith('Play'),clickPlay=()=>$('play')?.click(),
 root=document.documentElement,f1=x=>x.toFixed(1);
 (window.PhysicaSimPanels=window.PhysicaSimPanels||{})['c8-forces']=host=>{
  host.className='fd';const intro=el('div','fd-intro'),demo=el('div','fd-demo');demo.hidden=true;host.append(intro,demo);
  let wasPlaying=true,key='',tick=0;
  const go=el('button','fd-go','▶ Classroom Demo');go.type='button';go.dataset.testid='fd-start';
  intro.append(el('h2','','Why does the same push move a lighter block but not a heavier one?'),el('p','','A 60-second class demo: predict, watch, explain. No sound, no login.'),go);
  const steps=el('div','fd-steps');steps.setAttribute('role','group');steps.setAttribute('aria-label','Demo steps');
  const stepBtns=FSTEPS.map(([m,F],i)=>{const b=el('button','fd-step',`${i+1} · ${m} kg, ${F} N`);b.type='button';b.dataset.testid='fd-step-'+(i+1);b.onclick=()=>begin(i+1);steps.append(b);return b});
  const card=el('div','fd-card');card.setAttribute('role','status');card.setAttribute('aria-live','polite');card.dataset.testid='fd-card';
  const sl=(k,label,unit,min,max)=>{const row=el('div','fd-row'),lab=el('label','',label),val=el('output','fd-val');lab.htmlFor='fd-'+k;
   const dec=el('button','fd-pm','−'),inc=el('button','fd-pm','+'),r=el('input');dec.type=inc.type='button';dec.setAttribute('aria-label','Less '+label);inc.setAttribute('aria-label','More '+label);
   r.type='range';r.id='fd-'+k;r.min=min;r.max=max;r.step=1;r.dataset.testid='fd-'+k;
   const put=v=>{v=Math.max(min,Math.min(max,v));if(FD.phase==='run'){FD.phase='predict';FD.pred=null}setCtl(k,v);paint()};
   r.oninput=()=>put(+r.value);dec.onclick=()=>put(+P()[k]-1);inc.onclick=()=>put(+P()[k]+1);
   const top=el('div','fd-top');top.append(lab,val);row.append(top,el('div','fd-ctl'));row.lastChild.append(dec,r,inc);row.set=v=>{r.value=v;val.textContent=v+' '+unit};return row};
  const push=sl('force','Push (N)','N',0,60),mass=sl('mass','Mass (kg)','kg',2,15);
  const acts=el('div','fd-acts'),btn=(txt,tid,fn)=>{const b=el('button','fd-btn',txt);b.type='button';b.dataset.testid=tid;b.onclick=fn;acts.append(b);return b};
  const playB=btn('Pause','fd-play',()=>clickPlay()),resetB=btn('Reset Demo','fd-reset',()=>reset()),expB=btn('Explore','fd-explore',()=>{const on=root.classList.toggle('forces-explore');expB.setAttribute('aria-expanded',String(on))});
  expB.setAttribute('aria-expanded','false');
  demo.append(steps,card,push,mass,acts);
  // what the card says for the current step and phase
  const paint=()=>{const p=P(),M=fModel(p.mass,p.force,p.friction),n=FD.step;card.replaceChildren();
   stepBtns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===n)));push.set(p.force);mass.set(p.mass);
   if(FD.phase==='predict'){card.append(el('h3','',`Step ${n} · Will it move?`),el('p','',`A ${p.mass} kg block, pushed with ${p.force} N. Ask the class, then tap an answer.`));
    const row=el('div','fd-pick');for(const [txt,v] of [['It moves',1],['It stays still',0],['Just show me',null]]){const b=el('button','fd-btn'+(v==null?' ghost':''),txt);b.type='button';b.dataset.testid='fd-pred-'+(v==null?'show':v?'moves':'still');b.onclick=()=>reveal(v);row.append(b)}card.append(row);return}
   const right=FD.pred==null?'':(FD.pred===+M.moves?'✓ You predicted right. ':'✗ Not this time. ');
   card.append(el('h3','',M.moves?'Unbalanced: speeds up':'Balanced: stays still'));
   card.append(el('p','',right+(M.moves?`The push (${p.force} N) is bigger than the most static friction can give (${f1(M.lim)} N), so the block moves. Once sliding, friction is ${f1(M.kin)} N, so the push still wins.`
     :`The ${p.force} N push and ${f1(M.rest)} N of static friction balance, so the block stays still. Friction can hold up to ${f1(M.lim)} N.`+(n===3?' A heavier block presses harder on the floor, so friction can hold more.':''))));
   const d=el('details','fd-eq');d.append(el('summary','','Show the equations'),el('p','',`Most static friction = μₛ m g = ${p.friction.toFixed(2)} × ${p.mass} × 9.8 = ${f1(M.lim)} N`),el('p','',M.moves?`Sliding friction = μₖ m g = ${(p.friction*FKIN).toFixed(2)} × ${p.mass} × 9.8 = ${f1(M.kin)} N; net force = ${p.force} − ${f1(M.kin)} = ${f1(p.force-M.kin)} N; a = ${M.a.toFixed(2)} m/s²`:`At rest friction = push = ${f1(M.rest)} N, and it is not more than ${f1(M.lim)} N`));card.append(d);
   if(n<3){const nx=el('button','fd-btn primary','Next step ▶');nx.type='button';nx.dataset.testid='fd-next';nx.onclick=()=>begin(n+1);card.append(nx)}
   else card.append(el('p','fd-cue','Teacher cue: Draw the two force arrows in Physica Notes.'))};
  // each step starts at rest with its own values (step 3 keeps the 30 N push)
  const begin=n=>{FD.step=n;FD.phase='predict';FD.pred=null;setCtl('mass',FSTEPS[n-1][0]);setCtl('force',FSTEPS[n-1][1]);$('restart')?.click();paint()};
  const reveal=v=>{FD.pred=v;FD.phase='run';if(paused())clickPlay();paint();window.PhysicaWake?.()};
  const reset=()=>{root.classList.remove('forces-explore');expB.setAttribute('aria-expanded','false');setCtl('friction',.4);if(paused()===wasPlaying)clickPlay();begin(1)};
  const stageBlock=e=>{if(FD.on&&e.target.closest('canvas'))e.stopPropagation()},stage=document.querySelector('.stage');
  go.onclick=()=>{$('mode-2d')?.getAttribute('aria-pressed')==='false'&&$('mode-2d').click();wasPlaying=!paused();FD.on=true;root.classList.add('forces-demo-on');intro.hidden=true;demo.hidden=false;setCtl('friction',.4);begin(1);playB.focus({preventScroll:true})};
  // the home-page link /?demo=forces#c8-forces opens the demo straight away (still waits for the class to answer before anything moves)
  if(/[?&]demo=forces\b/.test(location.search)){history.replaceState(null,'',location.pathname+location.hash);setTimeout(()=>go.click(),0)}
  stage?.addEventListener('pointerdown',stageBlock,true);
  tick=setInterval(()=>{if(!FD.on)return;const p=P(),k=[p.mass,p.force,p.friction,FD.phase].join();playB.textContent=paused()?'Play':'Pause';if(k!==key){key=k;paint()}},250);
  return()=>{clearInterval(tick);stage?.removeEventListener('pointerdown',stageBlock,true);FD.on=false;FD.phase='off';root.classList.remove('forces-demo-on','forces-explore')}}}

add({...E11,id:'c8-pendulum',title:'Simple pendulum',
 description:'Set the length and release angle to watch a pendulum swing.',formula:'T ≈ 2π√(L / g)',
 observe:'For small angles, the period depends mostly on length, not on the bob’s mass.',tryText:'Double the length and see whether the period doubles.',
 controls:[R('length','String length',.5,2.5,.1,1.5,'m',1),R('amplitude','Release angle',5,35,1,22,'°')],
 metrics:p=>[N('Period (small angle)',`${(2*Math.PI*Math.sqrt(p.length/9.8)).toFixed(2)} s`),N('Frequency',`${(1/(2*Math.PI*Math.sqrt(p.length/9.8))).toFixed(2)} Hz`)],
 handles:[{key:'amplitude',axis:'ang',cx:420,cy:92,dir:-1,per:PI/180},{key:'length',axis:'y',dir:1,per:108}],
 kidGoal:{ask:'Build a “seconds pendulum”: one full swing (to and fro) should take 2 seconds. Change the string length!',win:'T = 2π√(L/g): a string of about 1 m gives T = 2 s. The bob’s mass and the angle do not matter.',test:p=>Math.abs(2*PI*Math.sqrt(p.length/9.8)-2)<.1},
 draw:(c,p,t)=>{const L=p.length,A=p.amplitude,T=2*PI*Math.sqrt(L/9.8),w=Math.sqrt(9.8/L),th=rad(A)*Math.cos(w*t),cx=420,cy=92,S=108,Lp=L*S,win=Math.abs(T-2)<.1,
   bxp=cx+Lp*Math.sin(th),byp=cy+Lp*Math.cos(th),gx=cx+112*Math.sin(rad(A)),gy=cy+112*Math.cos(rad(A));
  // lab wall and bench, retort stand with a horizontal arm and a clamp that pinches the thread
  let g=c.createLinearGradient(0,12,0,392);g.addColorStop(0,'#e4eef5');g.addColorStop(1,'#c5d6e3');c.fillStyle=g;c.fillRect(20,12,650,380);
  g=c.createLinearGradient(0,392,0,492);g.addColorStop(0,'#a5753f');g.addColorStop(1,'#6e4a26');c.fillStyle=g;c.fillRect(20,392,650,100);ln(c,20,392,670,392,'#ffffffaa',2);
  c.save();c.shadowColor='#0006';c.shadowBlur=9;c.shadowOffsetY=4;g=c.createLinearGradient(104,0,118,0);g.addColorStop(0,'#eef2f4');g.addColorStop(1,'#8c99a2');c.fillStyle=g;c.fillRect(104,92,12,292);
  g=c.createLinearGradient(0,86,0,98);g.addColorStop(0,'#eef2f4');g.addColorStop(1,'#8c99a2');c.fillStyle=g;c.fillRect(104,86,330,10);box(c,60,380,100,13,'#37474f','#1c2429',3);box(c,96,80,28,26,'#78909c','#37474f',4);box(c,cx-12,94,24,10,'#78909c','#37474f',3);c.restore();
  // protractor band behind the thread (grab the yellow knob on it to change the release angle)
  c.save();c.fillStyle='#ffffffb0';c.strokeStyle='#8fa8ba';c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,124,PI/2-rad(42),PI/2+rad(42));c.arc(cx,cy,100,PI/2+rad(42),PI/2-rad(42),true);c.closePath();c.fill();c.stroke();c.restore();
  for(let a=-40;a<=40;a+=5){const q=PI/2+rad(a),big=a%10===0;ln(c,cx+Math.cos(q)*(124-(big?10:5)),cy+Math.sin(q)*(124-(big?10:5)),cx+Math.cos(q)*124,cy+Math.sin(q)*124,'#4a6a82',big?1.6:1);if(big&&a!==0&&Math.abs(a)<=30)PT(c,Math.abs(a),cx+Math.cos(q)*109,cy+Math.sin(q)*109,'#2c4a63',11,'center')}
  ln(c,cx,cy,cx,cy+Lp+30,'#7f93a3aa',1.5,[5,5]);
  // release marker: dashed thread and ghost bob at the release angle
  c.save();c.globalAlpha=.55;ln(c,cx,cy,cx+Lp*Math.sin(rad(A)),cy+Lp*Math.cos(rad(A)),'#4a6a82',1.5,[6,5]);dot(c,cx+Lp*Math.sin(rad(A)),cy+Lp*Math.cos(rad(A)),15,'#ffffff55','#4a6a82',1.5);c.restore();
  // thread and a steel bob with a highlight and a soft shadow on the bench
  ln(c,cx,cy,bxp,byp,'#3a3a3a',1.8);c.save();c.shadowColor='#0006';c.shadowBlur=10;c.shadowOffsetY=5;const rg=c.createRadialGradient(bxp-5,byp-5,2,bxp,byp,16);rg.addColorStop(0,'#f4f7f9');rg.addColorStop(.5,'#a9b6bf');rg.addColorStop(1,'#4d5b64');c.fillStyle=rg;c.beginPath();c.arc(bxp,byp,15,0,TAU);c.fill();c.restore();dot(c,cx,cy,3.5,'#455a64');
  c.save();c.globalAlpha=.25;c.fillStyle='#000';c.beginPath();c.ellipse(bxp,396,18,4,0,0,TAU);c.fill();c.restore();
  grip(c,gx,gy,false);window.PhysicaHandle(c,'amplitude',gx,gy,16);
  // read-outs and string-length buttons (left of the swing)
  knob(c,'length',110,230,'',true);PT(c,'Drag the dot ↕',130,230,'#1f3b57',12,'left');PT(c,'to change the string',130,246,'#1f3b57',12,'left');LB(c,'String length L = '+L.toFixed(1)+' m',130,172,'left');
  PT(c,'One full swing',130,270,'#1f3b57',12,'left');LB(c,'T = '+T.toFixed(2)+' s  (goal 2 s)',130,295,'left');prog(c,130,308,200,clamp(1-Math.abs(T-2)/2,0,1),win,'Closer to 2 s is better')
  PT(c,'Swings counted',130,350,'#1f3b57',12,'left');LB(c,String(Math.floor(t/T)),130,374,'left');
  if(win)cheer(c,t,300,230,70)},
 assumption:'Point bob on a light, inextensible thread, no air drag; the swing is drawn as a sine in time (exact for small angles), and g = 9.8 m/s².'});

add({...E6,id:'c8-pressure-depth',title:'Pressure at depth in a tank',
 description:'Lower a pressure probe into a tank and change the liquid. Find the force on one side wall too.',formula:'P = P₀ + ρgh ;  F_wall = ½ρgH²W',
 observe:'Pressure depends only on depth and density — not on the tank’s shape or the amount of liquid.',tryText:'Switch to mercury and keep the probe depth fixed.',
 controls:[S('fluid','Liquid',1000,[[1000,'Water (1000 kg/m³)'],[800,'Oil (800 kg/m³)'],[13600,'Mercury (13 600 kg/m³)']]),R('H','Liquid depth H',.5,5,.1,3,'m',1),R('h','Probe depth (fraction of H)',0,1,.05,.6,'',2),R('W','Wall width W',1,5,.5,2,'m',1)],
 metrics:p=>{const rho=Number(p.fluid),d=p.h*p.H,P=101325+rho*9.81*d;return[N('Probe depth',d,'m'),N('Gauge pressure',rho*9.81*d/1000,'kPa',1),N('Absolute pressure',P/1000,'kPa',1),N('Force on side wall',.5*rho*9.81*p.H**2*p.W/1000,'kN',1)]},
 handles:[{key:'h',axis:'y',dir:1,per:150},{key:'H',axis:'y',dir:-1,per:50},{key:'W',axis:'x',dir:1,per:40}],
 kidGoal:{ask:'Dive the probe deeper (or make the tank deeper) until the gauge reads 25 kPa or more!',win:'P = ρgh: pressure grows with depth and with the liquid’s density, whatever the width of the tank.',test:p=>Number(p.fluid)*9.81*p.h*p.H/1000>=25},
 draw:(c,p,t)=>{const rho=Number(p.fluid),H=p.H,Hp=H*50,bot=382,sy=bot-Hp,yp=sy+p.h*Hp,gauge=rho*9.81*p.h*H/1000,top=rho*9.81*H/1000,max=[10,20,50,100,200,500,1000,2000].find(v=>v>=top)||2000,
   dd=8+p.W*9,dx=dd*.6,dy=-dd*.45,X0=150,X1=390,col=rho>2000?['#d8dfe5','#8b98a3']:rho<900?['#f0c14a','#c88a12']:['#6bc2f2','#2b86c4'],win=gauge>=25;setPer('h',Hp);bg(c,'bench');
  // glass tank (front face, right face and top edge) with liquid: a vertical gradient, side face and a bright surface line
  c.save();c.shadowColor='#0007';c.shadowBlur=14;c.shadowOffsetY=6;c.fillStyle='#dff3ea33';c.fillRect(X0,110,X1-X0,bot-110);c.restore();
  let g=c.createLinearGradient(0,sy,0,bot);g.addColorStop(0,col[0]+'dd');g.addColorStop(1,col[1]+'ee');c.fillStyle=g;c.fillRect(X0,sy,X1-X0,Hp);
  c.fillStyle=col[1]+'bb';c.beginPath();c.moveTo(X1,sy);c.lineTo(X1+dx,sy+dy);c.lineTo(X1+dx,bot+dy);c.lineTo(X1,bot);c.closePath();c.fill();
  c.fillStyle=col[0]+'cc';c.beginPath();c.moveTo(X0,sy);c.lineTo(X1,sy);c.lineTo(X1+dx,sy+dy);c.lineTo(X0+dx,sy+dy);c.closePath();c.fill();
  c.strokeStyle='#d5efe6';c.lineWidth=2.5;c.beginPath();c.rect(X0,110,X1-X0,bot-110);c.moveTo(X1,110);c.lineTo(X1+dx,110+dy);c.lineTo(X1+dx,bot+dy);c.lineTo(X1,bot);c.moveTo(X0,110);c.lineTo(X0+dx,110+dy);c.lineTo(X1+dx,110+dy);c.stroke();ln(c,X0,sy,X1,sy,'#ffffffcc',2);ln(c,X0+8,sy+6,X0+8,bot-8,'#ffffff55',5);
  // metre marks inside the glass
  for(let m=1;m<=Math.floor(H);m++){const y=sy+m*50;if(y>bot-10)break;ln(c,X0,y,X0+14,y,'#12324f',1.8);PT(c,m+' m',X0+20,y,'#12324f',11.5,'left')}
  // wall pressure arrows (liquid pushes outward; lower = harder), same scale for the five
  const na=clamp(Math.floor(Hp/24),2,5);for(let i=1;i<=na;i++){const y=sy+i*Hp/na-(i===na?6:0),L=14+i*55/na;arrow(c,X0-2,y,X0-2-L,y,'#ffb300',3.5,9)}PT(c,'Side wall force',30,122,'#fbf6e6',12.5,'left');LB(c,(.5*rho*9.81*H*H*p.W/1000).toFixed(1)+' kN',30,146,'left');PT(c,'longer arrow = more',30,172,'#fbf6e6',11,'left');PT(c,'pressure',30,186,'#fbf6e6',11,'left');
  // probe: rod from above, brass sensor with a red membrane; arrows show equal pressure from all sides
  const px=270;ln(c,px,92,px,yp-12,'#cfd8dc',4);ln(c,px,92,px,yp-12,'#ffffff77',1.5);c.save();c.shadowColor='#0005';c.shadowBlur=6;c.shadowOffsetY=2;g=c.createLinearGradient(px-12,0,px+12,0);g.addColorStop(0,'#e8c36a');g.addColorStop(1,'#9a7420');c.fillStyle=g;c.beginPath();c.roundRect(px-12,yp-12,24,24,6);c.fill();c.restore();dot(c,px,yp,6.5,'#d62828','#fff',1.5);
  const al=6+12*p.h;for(const [ax,ay] of [[1,0],[-1,0],[0,1],[0,-1]])arrow(c,px+ax*(16+al),yp+ay*(16+al),px+ax*15,yp+ay*15,'#ffffff',2.4,6);
  LB(c,'h = '+(p.h*H).toFixed(2)+' m',px+44,yp,'left');
  grip(c,px,yp-30,true);window.PhysicaHandle(c,'h',px,yp-30,16);
  // tube to the dial, and the dial itself
  c.strokeStyle='#37474f';c.lineWidth=5;c.beginPath();c.moveTo(px,92);c.bezierCurveTo(px,64,520,64,540,140);c.stroke();c.strokeStyle='#ffffff40';c.lineWidth=1.5;c.stroke();
  dial(c,570,190,46,gauge,max,max%4?5:4,'kPa');LB(c,gauge.toFixed(1)+' kPa gauge',570,252,'center');
  // depth grip on the liquid surface (drag up = deeper tank)
  grip(c,X1+dx+16,sy+dy,true);window.PhysicaHandle(c,'H',X1+dx+16,sy+dy,16);PT(c,'Tank depth',X1+dx+32,sy+dy,'#fbf6e6',11.5,'left');
  // wall width buttons
  knob(c,'W',572,330,'Wall width: '+p.W.toFixed(1)+' m');
  prog(c,34,76,216,clamp(gauge/25,0,1),win,'Gauge: '+gauge.toFixed(1)+' of 25 kPa goal')
  if(win)cheer(c,t,300,140,80)},
 assumption:'Liquid at rest, incompressible; atmospheric pressure P₀ = 101.3 kPa at the surface.'});

add({...E6,id:'c8-hydraulic-lift',title:'Hydraulic lift (Pascal)',
 description:'Press a small piston and lift a big load on the wide piston.',formula:'F₂ = F₁·A₂/A₁',
 observe:'Pressure spreads equally, so a larger area multiplies the force.',tryText:'Widen the output piston and lift a heavier load.',
 controls:[R('force','Input force',10,200,10,60,'N'),R('a1','Input area',1,10,1,2,'cm²'),R('a2','Output area',5,60,5,30,'cm²')],
 metrics:p=>[N('Output force',p.force*p.a2/p.a1,'N',0),N('Pressure',p.force/(p.a1/1e4)/1000,'kPa',1),N('Force gain',p.a2/p.a1,'×',1)],
 handles:[{key:'force',axis:'y',dir:-1,per:.3},{key:'a1',axis:'x',dir:1,per:14},{key:'a2',axis:'x',dir:1,per:3}],
 kidGoal:{ask:'Lift the 1000 kg car (it weighs 9810 N)! Push harder, make the small piston thinner or the big piston wider.',win:'F₂ = F₁ × A₂/A₁: the same pressure on a bigger area gives a much bigger force, so a small push lifts a car.',test:p=>p.force*p.a2/p.a1>=9810},
 draw:(c,p,t)=>{const F=p.force,F2=F*p.a2/p.a1,P=F/(p.a1/1e4)/1000,lift=F2>=9810,d1=10*Math.sqrt(p.a1),d2=10*Math.sqrt(p.a2),xi=150,xo=470,s1=lift?24*(1-Math.cos(t*1.3))/2:0,s2=s1*p.a1/p.a2,
   hi=212+s1,ho=242-s2,pipeY=312,botY=340,win=lift;bg(c,'bench');
  const cyl=(x,d,top,hd,liq)=>{c.save();c.shadowColor='#0006';c.shadowBlur=10;c.shadowOffsetY=4;let g=c.createLinearGradient(x-d/2-8,0,x+d/2+8,0);g.addColorStop(0,'#b8c2c9');g.addColorStop(.5,'#eef2f4');g.addColorStop(1,'#8a979f');c.fillStyle=g;c.beginPath();c.roundRect(x-d/2-8,top,d+16,botY-top,5);c.fill();c.restore();
    g=c.createLinearGradient(x-d/2,0,x+d/2,0);g.addColorStop(0,liq[0]);g.addColorStop(.5,liq[1]);g.addColorStop(1,liq[0]);c.fillStyle=g;c.fillRect(x-d/2,hd+12,d,botY-hd-12-4)};
  const liq=['#d9541e','#ff8a3d'];
  // connecting pipe full of oil, then the two cylinders
  c.save();c.shadowColor='#0006';c.shadowBlur=9;c.shadowOffsetY=4;let g=c.createLinearGradient(0,pipeY-8,0,botY);g.addColorStop(0,'#eef2f4');g.addColorStop(1,'#8a979f');box(c,xi,pipeY-8,xo-xi,botY-pipeY+8,g,'#59646d',5);c.restore();
  g=c.createLinearGradient(0,pipeY,0,botY-6);g.addColorStop(0,liq[1]);g.addColorStop(1,liq[0]);c.fillStyle=g;c.fillRect(xi,pipeY,xo-xi,botY-pipeY-6);
  cyl(xi,d1,200,hi,liq);cyl(xo,d2,200,ho,liq);
  // pistons: steel head with a dark seal and a rod; the output carries a platform and the car
  for(const [x,d,hd,rodTop] of [[xi,d1,hi,177+s1],[xo,d2,ho,187-s2]]){c.save();c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetY=3;g=c.createLinearGradient(x-d/2,0,x+d/2,0);g.addColorStop(0,'#9aa6ae');g.addColorStop(.5,'#f2f5f7');g.addColorStop(1,'#7b8891');c.fillStyle=g;c.fillRect(x-4,rodTop,8,hd-rodTop);box(c,x-d/2,hd,d,12,g,'#37474f',3);c.restore();ln(c,x-d/2,hd+12,x+d/2,hd+12,'#263238',2)}
  // input pad with the push arrow and its grip
  const padY=177+s1;box(c,xi-26,padY-8,52,10,'#78909c','#37474f',3);const tail=padY-10-14-.3*F;arrow(c,xi,tail,xi,padY-12,'#ff9800',6,13);grip(c,xi,tail-8,true);window.PhysicaHandle(c,'force',xi,tail-8,18);
  LB(c,'Push F₁ = '+F+' N',xi+22,(tail+padY)/2-6,'left');
  // platform, car and the lifting force
  const platY=187-s2;box(c,xo-85,platY-8,170,10,'#78909c','#37474f',3);car(c,xo,platY-8);
  const ah=clamp(10+F2*.007,10,80);arrow(c,572,platY-8,572,platY-8-ah,lift?'#2e7d32':'#8a6d00',6,13);LB(c,'F₂ = '+Math.round(F2)+' N',620,platY-8-ah-16,'center');
  prog(c,230,96,300,clamp(F2/9810,0,1),lift,lift?'Car lifted!':'Lifting force '+Math.round(F2)+' of 9810 N needed')
  LB(c,(p.a2/p.a1).toFixed(0)+'× the area = '+(p.a2/p.a1).toFixed(0)+'× the push',305,232,'center',13);
  // pressure label, pipe flow dots, and area pickers
  LB(c,'Same pressure everywhere: '+P.toFixed(0)+' kPa',310,268,'center');
  if(lift)for(let i=0;i<4;i++){const u=cycle(t*.5+i/4,1);dot(c,xi+(xo-xi)*u,(pipeY+botY)/2-3,3,'#ffe0b2')}
  knob(c,'a1',xi,356,'Small piston A₁ = '+p.a1+' cm²');knob(c,'a2',xo,356,'Big piston A₂ = '+p.a2+' cm²');
  if(win)cheer(c,t,300,130,80)},
 assumption:'Incompressible oil and ideal pistons (no friction or leaks). Piston diameters are drawn in proportion to the square root of their areas; the pump cycle repeats while the load can be lifted.'});


/* ======================= Chapter 1: propagating errors (a wooden cube on a lab scale, measured with a ruler) ======================= */
add({...ch(1,'Exploring the Investigative World of Science','physics','EXPLORING SCIENCE'),id:'c8-error-propagation',title:'Propagating errors: density of a cube',
 description:'Measure a cube’s side and mass with instrument uncertainty and see how the errors combine in ρ = m/a³.',
 formula:'Δρ/ρ = Δm/m + 3Δa/a',
 observe:'The side length is cubed, so its relative error counts three times in the density.',
 tryText:'Halve Δa and compare how much the total error falls versus halving Δm.',
 controls:[R('a','Side length a',1,5,.01,2.5,'cm',2),R('da','Side uncertainty Δa',.01,.1,.01,.01,'cm',2),R('m','Mass m',10,500,1,120,'g'),R('dm','Mass uncertainty Δm',.1,5,.1,.5,'g',1)],
 handles:[{key:'a',axis:'x',dir:1,per:20},{key:'da',axis:'x',dir:1,per:180},{key:'m',axis:'x',dir:1,per:200/490},{key:'dm',axis:'x',dir:1,per:200/4.9}],
 kidGoal:{ask:'Make the error in the density smaller than 1 %! Which measurement hurts most: the side or the mass? Shrink that one.',win:'Δρ/ρ = Δm/m + 3Δa/a: the side is cubed, so its error counts three times. A bigger cube or a finer ruler cuts the error the most.',test:p=>p.dm/p.m+3*p.da/p.a<.01},
 metrics:p=>{const rho=p.m/p.a**3,rel=p.dm/p.m+3*p.da/p.a,fx=(x,d)=>x.toFixed(d);return[N('Density ρ',rho,'g/cm³',3),N('Relative error',rel*100,'%',2),N('Result',`${fx(rho,2)} ± ${fx(rho*rel,2)} g/cm³`),N('Share from side',`${fx(3*p.da/p.a/rel*100,0)} %`)]},
 draw:(c,p,t)=>{const rho=p.m/p.a**3,rm=p.dm/p.m*100,ra=3*p.da/p.a*100,rel=rm+ra,S=20,s=p.a*S,cl=110,cr=cl+s,yb=256,yt=yb-s,dx=s*.3,dy=-s*.25,win=rel<1;bg(c,'bench');
  LB(c,'Measured: a = '+p.a.toFixed(2)+' ± '+p.da.toFixed(2)+' cm, m = '+p.m+' ± '+p.dm.toFixed(1)+' g',34,92,'left',13);LB(c,'Δρ/ρ = Δm/m + 3Δa/a = '+rm.toFixed(2)+' % + '+ra.toFixed(2)+' % = '+rel.toFixed(2)+' %',34,118,'left',13);
  // lab scale: steel pan, a lip and a body with the green display
  c.save();c.shadowColor='#0007';c.shadowBlur=6;c.shadowOffsetY=4;let g=c.createLinearGradient(0,232,0,292);g.addColorStop(0,'#eef2f4');g.addColorStop(1,'#bcc6cc');box(c,70,232,220,60,g,'#7d8b94',10);c.restore();
  g=c.createLinearGradient(0,292,0,332);g.addColorStop(0,'#78848c');g.addColorStop(1,'#4b565d');box(c,64,292,232,40,g,'#2f373c',8);box(c,110,299,140,26,'#16301f','#0b1710',5);PT(c,p.m.toFixed(1)+' g',180,312,'#7cffb2',18,'center','800');
  // the cube: a soft shadow, front, top and right faces of wood with a little grain
  c.fillStyle='#00000030';c.beginPath();c.ellipse(cl+s/2+dx/2,yb+4,s/2+dx*.8,6+s*.04,0,0,TAU);c.fill();
  g=c.createLinearGradient(0,yt,0,yb);g.addColorStop(0,'#e6b26a');g.addColorStop(1,'#c58a3f');c.fillStyle=g;c.fillRect(cl,yt,s,s);
  c.fillStyle='#f3cf92';c.beginPath();c.moveTo(cl,yt);c.lineTo(cr,yt);c.lineTo(cr+dx,yt+dy);c.lineTo(cl+dx,yt+dy);c.closePath();c.fill();
  c.fillStyle='#a8702f';c.beginPath();c.moveTo(cr,yt);c.lineTo(cr+dx,yt+dy);c.lineTo(cr+dx,yb+dy);c.lineTo(cr,yb);c.closePath();c.fill();
  c.strokeStyle='#8a5a22';c.lineWidth=1;c.globalAlpha=.45;for(let i=1;i<5;i++){c.beginPath();c.moveTo(cl+2,yt+s*i/5);c.quadraticCurveTo(cl+s/2,yt+s*i/5+(i%2?3:-3),cr-2,yt+s*i/5);c.stroke()}c.globalAlpha=1;
  c.strokeStyle='#7a4a1c';c.lineWidth=1.8;c.strokeRect(cl,yt,s,s);c.beginPath();c.moveTo(cl,yt);c.lineTo(cl+dx,yt+dy);c.lineTo(cr+dx,yt+dy);c.lineTo(cr+dx,yb+dy);c.lineTo(cr,yb);c.moveTo(cr,yt);c.lineTo(cr+dx,yt+dy);c.stroke();
  // wooden ruler lying in front of the cube: 0 at the cube's left edge, the red line marks the right edge
  c.save();g=c.createLinearGradient(0,262,0,286);g.addColorStop(0,'#fbf3d6');g.addColorStop(1,'#e8dba8');box(c,cl-10,262,140,24,g,'#b8a86a',3);c.restore();
  for(let i=0;i<=60;i++){const x=cl+i*2,L=i%10===0?8:i%5===0?6:3;ln(c,x,262,x,262+L,'#5a4a1e',1)}for(let i=0;i<=6;i++)PT(c,i,cl+i*S,278,'#3a2e0e',13,'center');
  ln(c,cr,yb,cr,286,'#d62828',2);dot(c,cr,yb,4,'#d62828','#fff',1.5);
  c.fillStyle='#ffd43b';c.beginPath();c.arc(cr,yb-s/2,12,0,TAU);c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke();window.PhysicaHandle(c,'a',cr,yb-s/2,18);grip(c,cr,yb-s/2,false);
  // magnifier: the ruler's ticks are 1 mm apart; the orange band is the reading uncertainty ±Δa, drag its edge to change it
  const lx=425,ly=215,mm=18,hw=p.da*10*mm;ln(c,cr,266,lx-36,ly+38,'#ffffffaa',1.5,[4,4]);ln(c,lx+37,ly+37,lx+62,ly+62,'#4b3a22',9);
  c.save();c.beginPath();c.arc(lx,ly,52,0,TAU);c.clip();c.fillStyle='#fbf6e6';c.fillRect(lx-52,ly-52,104,104);c.fillStyle='#f1e4b3';c.fillRect(lx-52,ly+8,104,44);
  c.fillStyle='#ff922b88';c.fillRect(lx-hw,ly-52,2*hw,104);const r0=Math.round(p.a*10);for(let k=r0-4;k<=r0+4;k++){const x=lx+(k-p.a*10)*mm,L=k%10===0?20:k%5===0?14:9;ln(c,x,ly+8,x,ly+8+L,'#5a4a1e',1.6)}
  ln(c,lx,ly-52,lx,ly+52,'#d62828',2);c.restore();dot(c,lx,ly,52,null,'#6a7279',6);PT(c,'± Δa',lx,ly-34,'#7a3a00',14,'center','800');
  dot(c,lx+hw,ly-14,11,'#ffd43b','#fff',2.5);window.PhysicaHandle(c,'da',lx+hw,ly-14,16);
  // error budget: how much of the total error comes from the mass and how much from the (cubed) side
  box(c,492,88,164,204,'#fff8e6ee','#d8cfae',10);PT(c,'ρ = '+rho.toFixed(2)+' ± '+(rho*rel/100).toFixed(2)+' g/cm³',574,106,'#1f3b57',13,'center','800');PT(c,'Share of the error',574,130,'#1f3b57',13,'center');
  for(const [x,v,col,name] of[[536,rm,'#3b82f6','mass'],[612,ra,'#f59f00','3 × side']]){const sh=v/rel,hh=Math.max(3,sh*96);c.fillStyle=col;c.fillRect(x-22,262-hh,44,hh);c.strokeStyle='#1f3b57';c.lineWidth=1.5;c.strokeRect(x-22,262-hh,44,hh);PT(c,Math.round(sh*100)+' %',x,262-hh-12,'#1f3b57',13,'center','800');PT(c,name,x,278,'#1f3b57',13,'center')}
  // sliders for the mass and its uncertainty
  knob(c,'m',130,352,'Mass m = '+p.m+' g (drag)');knob(c,'dm',320,352,'Mass error Δm = '+p.dm.toFixed(1)+' g');
  prog(c,340,318,316,clamp(1/rel,0,1),win,'Total error '+rel.toFixed(2)+' % · goal: under 1 %')
  if(win)cheer(c,t,250,170,60)},
 assumption:'Maximum (linear) error propagation for small independent errors. The ruler reading is drawn magnified 18 times so you can see the ± Δa band; the density is ρ = m / a³.'});

/* ======================= Chapter 10: spherical mirrors on a ray-drawing board ======================= */
// A label placer: each label tries a few vertical shifts and takes the first spot that touches no other label, handle or hint (so nothing overlaps at any slider value); text has a white halo so it reads over rays.
function lay(c,obst=[]){const used=obst.slice(),hit=(a,b)=>a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3];
  const api={block(x,y,w,h){used.push([x,y,w,h])},
   add(s,x,y,ink='#1f3b57',align='center',size=13.5,lo=84,hi=392){c.save();c.font='700 '+size+'px system-ui,sans-serif';const w=c.measureText(String(s)).width+4,x0=clamp(align==='center'?x-w/2:align==='right'?x-w:x,30,660-w);let by=y,best=1e9;
    let bx=x0;for(const d of[0,-20,20,-40,40,-60,60,-80,80]){if(best<0)break;for(const e of[0,-60,60]){const yy=clamp(y+d,lo,hi),xx=clamp(x0+e,30,660-w),b=[xx,yy-9,w,18];if(!used.some(u=>hit(b,u))){by=yy;bx=xx;best=-1;break}const k=Math.abs(d)+Math.abs(e);if(k<best){best=k;by=yy;bx=xx}}}
    used.push([bx,by-9,w,18]);c.textAlign='left';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#fffffff2';c.strokeText(String(s),bx+2,by);c.fillStyle=ink;c.fillText(String(s),bx+2,by);c.restore()}};return api}
window.PhysicaGradeKit.lay=lay;
{
const INF=46,TH=Math.tan(6*PI/180),fx=window.PhysicaLab.f,SC=8,XL=34,XR=656,TOP=86,BOT=392,X=500,AX=240,HM=150;
const MH=[{key:'h',axis:'y',dir:-1,per:SC},{key:'u',axis:'x',dir:-1,per:SC},{key:'f',axis:'x',dir:-1,per:SC}];
const COL={obj:'#0c8599',real:'#e03131',virt:'#ae3ec9',r1:'#1c7ed6',r2:'#2f9e44',r3:'#e8590c',ink:'#24364a',mute:'#566879'};
const fmt=(x,d=1)=>(x>0?'+':'')+fx(x,d);
// the mirror formula 1/v + 1/u = 1/f with the Cartesian sign convention (light travels left to right, distances left of the pole P are negative)
const maxH=F=>Math.floor(Math.min(2*F*SC*Math.sin(55*PI/180),HM)/SC*2)/2;
function solveM(p){const cc=p.type!=='convex',F=p.f,fs=cc?-F:F,oInf=p.u>=INF,U=p.u,h=Math.min(p.h,maxH(F));
  let v,m,hi,real,iInf=false;
  if(oInf){v=fs;hi=cc?-F*TH:F*TH;real=cc;m=0}
  else{const u=-U;iInf=cc&&Math.abs(U-F)<1e-9;v=iInf?-Infinity:1/(1/fs-1/u);m=iInf?-Infinity:-v/u;hi=iInf?-Infinity:m*h;real=cc&&(U>F||iInf)}
  const at=(a,b)=>Math.abs(a-b)<1e-9;let img,size;
  if(oInf){img=cc?'At the focus F':'At F, behind the mirror';size='Highly diminished (point-sized)'}
  else{if(!cc)img='Between P and F, behind the mirror';else if(iInf)img='At infinity';else if(U<F)img='Behind the mirror';else if(at(U,2*F))img='At C';else if(U<2*F)img='Beyond C';else img='Between F and C';
    size=iInf?'Highly magnified':at(Math.abs(m),1)?'Same size':Math.abs(m)>1?'Magnified':'Diminished'}
  return{cc,F,fs,U,h,oInf,iInf,v,m,hi,real,erect:!real,img,size}}
// objects 100 units tall standing on the axis (negative height = upside down); the arrow is a bright pointer, the candle burns, the tree is green
function shapeM(c,kind,x,y0,hpx,alpha,t,tint){if(!hpx)return;const k=Math.abs(hpx)/100;c.save();c.globalAlpha=alpha;c.translate(x,y0);c.scale(k,hpx<0?-k:k);
  if(kind==='candle'){c.fillStyle='#f6ead0';c.fillRect(-11,-66,22,66);c.fillStyle='rgba(0,0,0,.15)';c.fillRect(4,-66,7,66);c.strokeStyle='#3b3226';c.lineWidth=2;c.beginPath();c.moveTo(0,-66);c.lineTo(0,-74);c.stroke();
    const fl=1+.06*Math.sin(t*13)+.04*Math.sin(t*7.3);c.fillStyle='#ff9f1c';c.beginPath();c.ellipse(0,-86,8,15*fl,0,0,TAU);c.fill();c.fillStyle='#fff3b0';c.beginPath();c.ellipse(0,-83,4,8*fl,0,0,TAU);c.fill()}
  else if(kind==='tree'){c.fillStyle='#8a5a34';c.fillRect(-6,-42,12,42);c.fillStyle='#2f9e44';for(const [cx,cy,r] of[[0,-70,26],[-17,-55,18],[17,-55,18],[0,-90,14]]){c.beginPath();c.arc(cx,cy,r,0,TAU);c.fill()}c.fillStyle='rgba(255,255,255,.2)';c.beginPath();c.arc(-6,-78,10,0,TAU);c.fill()}
  else{c.strokeStyle=tint;c.lineWidth=clamp(5/k,3,10);c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,-82);c.stroke();c.fillStyle=tint;c.beginPath();c.moveTo(0,-100);c.lineTo(-13,-76);c.lineTo(13,-76);c.closePath();c.fill()}
  c.restore()}
// a yellow round -/+ tap button that changes control `key` by d steps
const pm=(c,x,y,key,d)=>{c.fillStyle='#ffd43b';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,15,0,TAU);c.fill();c.stroke();c.fillStyle='#3a2200';c.fillRect(x-7,y-1.5,14,3);if(d>0)c.fillRect(x-1.5,y-7,3,14);window.PhysicaHandle(c,key,x,y,15,d)};
let BOARD=null;
const uCtl=R('u','Object distance |u|',2,INF,.5,30,'cm',1);uCtl.show=v=>v>=INF?'∞ (infinity)':`${fx(v,1)} cm`;
add({...ch(10,'Light: Mirrors and Lenses','physics','NATURAL PHENOMENA'),id:'c8-spherical-mirrors',title:'Spherical mirrors: ray diagram',
 description:'Concave and convex spherical mirrors: move the object - even to infinity - and see where the image forms and whether it is real or virtual, erect or inverted, magnified or diminished.',
 formula:'1/v + 1/u = 1/f  ·  m = −v/u  ·  f = R/2',
 observe:'A concave mirror gives a real, inverted image until the object comes inside F; then the image is virtual, erect and magnified. A convex mirror always gives a virtual, erect, diminished image between P and F.',
 tryText:'Concave: drag the object from infinity towards the mirror and watch the image travel from F past C to infinity, then appear behind the mirror.',
 controls:[S('type','Mirror','concave',[['concave','Concave'],['convex','Convex']]),S('obj','Object','arrow',[['arrow','Arrow'],['candle','Candle'],['tree','Tree']]),uCtl,R('f','Focal length |f|',5,20,1,12,'cm'),R('h','Object height',1,10,.5,5,'cm',1)],
 handles:MH,
 kidGoal:{ask:'Make a BIG, upright image like a shaving mirror! Use the concave mirror and bring the object closer than F.',win:'Inside F (u < f) a concave mirror gives a virtual, erect, magnified image: 1/v = 1/f − 1/u gives a v behind the mirror with |v| > |u|.',test:p=>p.type!=='convex'&&p.u<p.f},
 metrics:p=>{const s=solveM(p);return[N('Image position',s.img),N('Image distance v',s.iInf?'∞':`${fmt(s.v,2)} cm`),N('Magnification m',s.iInf?'∞':s.oInf?'≈ 0':fx(s.m,2)),N('Nature',s.real?'Real':'Virtual'),N('Orientation',s.erect?'Erect':'Inverted'),N('Size',s.size+(s.oInf||s.iInf||s.size.startsWith('Same')?'':` (${fx(Math.abs(s.m),2)}× the object)`))]},
 presets:[['Concave · object at infinity',{type:'concave',u:INF,f:12}],['Concave · object beyond C',{type:'concave',u:34,f:12}],['Concave · object at C',{type:'concave',u:24,f:12}],['Concave · object between C and F',{type:'concave',u:18,f:12}],['Concave · object at F (image at infinity)',{type:'concave',u:12,f:12}],['Concave · object between P and F',{type:'concave',u:7,f:12}],['Convex · object at infinity',{type:'convex',u:INF,f:12}],['Convex · object in front',{type:'convex',u:24,f:12}]],
 draw:(c,p,t)=>{const s=solveM(p),{cc,F}=s,side=cc?-1:1,Rr=2*F*SC,Cx=X+side*Rr,Fx=X+side*F*SC,Hm=Math.min(Rr*Math.sin(55*PI/180),HM),ang=Math.asin(Hm/Rr),win=cc&&s.U<F&&!s.oInf;
  // the bench, the squared paper (one square = 5 cm) and the pins never change: drawn once into a picture and stamped every frame
  if(!BOARD){const k=1.5,o=document.createElement('canvas');o.width=650*k;o.height=480*k;const q=o.getContext('2d');q.scale(k,k);q.translate(-20,-12);bg(q,'bench');
    q.save();q.shadowColor='#0008';q.shadowBlur=14;q.shadowOffsetY=5;q.fillStyle='#fdfcf6';q.fillRect(30,80,630,316);q.restore();
    q.save();q.beginPath();q.rect(30,80,630,316);q.clip();q.strokeStyle='#cfe0ee';q.lineWidth=1;q.beginPath();for(let x=X-40*Math.ceil((X-30)/40);x<660;x+=40){q.moveTo(x,80);q.lineTo(x,396)}for(let y=AX-40*Math.floor((AX-80)/40);y<396;y+=40){q.moveTo(30,y);q.lineTo(660,y)}q.stroke();q.restore();
    for(const [x,y] of[[46,94],[644,94],[46,382],[644,382]]){q.save();q.shadowColor='#0006';q.shadowBlur=4;q.shadowOffsetY=2;dot(q,x,y,5,'#e03131','#a51111',1);q.restore();dot(q,x-1.5,y-1.5,1.6,'#fff')}BOARD=o}
  c.drawImage(BOARD,20,12,650,480);
  c.save();c.beginPath();c.rect(XL,TOP,XR-XL,BOT-TOP);c.clip();
  // the sphere this mirror is cut from
  c.save();c.globalAlpha=.5;c.strokeStyle='#8fa3b5';c.lineWidth=1.3;c.setLineDash([5,7]);c.beginPath();c.arc(Cx,AX,Rr,0,TAU);c.stroke();c.restore();
  ln(c,XL,AX,XR,AX,'#3b4856',1.6);
  // the mirror: a thick steel back, a bright silvered face and a highlight
  const arc=()=>{c.beginPath();cc?c.arc(Cx,AX,Rr,-ang,ang):c.arc(Cx,AX,Rr,PI-ang,PI+ang)};
  c.save();c.lineCap='round';c.translate(side>0?-4:4,4);c.strokeStyle='#0003';c.lineWidth=12;arc();c.stroke();c.translate(side>0?4:-4,-4);c.strokeStyle='#4d5964';c.lineWidth=11;arc();c.stroke();c.strokeStyle='#e7eef4';c.lineWidth=4.5;arc();c.stroke();c.strokeStyle='#ffffffcc';c.lineWidth=1.4;c.translate(side>0?-1.2:-1.5,0);arc();c.stroke();c.restore();
  c.save();c.strokeStyle='#8b98a4';c.lineWidth=1.3;for(let a=-ang+.04;a<ang;a+=Math.max(.035,9/Rr)){const x0=Cx-side*Rr*Math.cos(a)+(cc?4:-4),y0=AX+Rr*Math.sin(a);c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+(cc?6:-6),y0-6);c.stroke()}c.restore();
  // where a line meets the mirror, and where a ray leaves the paper
  const hitArc=(A,d)=>{const ox=A[0]-Cx,oy=A[1]-AX,a=d[0]*d[0]+d[1]*d[1],b=2*(ox*d[0]+oy*d[1]),q=ox*ox+oy*oy-Rr*Rr,D=b*b-4*a*q;if(D<0)return null;const r=Math.sqrt(D),hs=[(-b-r)/(2*a),(-b+r)/(2*a)].filter(k=>k>0).map(k=>[A[0]+d[0]*k,A[1]+d[1]*k]).filter(h=>Math.abs(h[1]-AX)<=Hm+.5&&(cc?h[0]>=Cx:h[0]<=Cx));if(!hs.length)return null;return hs.sort((u,w)=>cc?w[0]-u[0]:u[0]-w[0])[0]};
  const edge=(P0,d)=>{let k=1e9;if(d[0]>0)k=Math.min(k,(XR-P0[0])/d[0]);if(d[0]<0)k=Math.min(k,(XL-P0[0])/d[0]);if(d[1]>0)k=Math.min(k,(BOT-P0[1])/d[1]);if(d[1]<0)k=Math.min(k,(TOP-P0[1])/d[1]);return[P0[0]+d[0]*k,P0[1]+d[1]*k]};
  const ox=s.oInf?null:X-s.U*SC,oy=s.oInf?null:AX-s.h*SC,O=s.oInf?null:[ox,oy],ix=s.iInf?null:X+s.v*SC,iy=s.iInf?null:AX-s.hi*SC,I=s.iInf?null:[ix,iy];
  // the three standard rays
  const rays=[],dirInf=[1,TH],Pp=[X,AX],Fp=[Fx,AX],Cp=[Cx,AX];
  const via=(Q,col)=>{let A,d;if(s.oInf){d=dirInf;A=[XL,Q[1]-(Q[0]-XL)*d[1]/d[0]]}else{d=[Q[0]-O[0],Q[1]-O[1]];if(Math.abs(d[0])<1)return false;if(d[0]<0)d=[-d[0],-d[1]];A=O}const n=Math.hypot(d[0],d[1]);d=[d[0]/n,d[1]/n];const H=hitArc(A,d);if(!H||(!s.oInf&&H[0]<=O[0]+2))return false;rays.push({A,H,col});return true};
  if(s.oInf){via(Pp,COL.r2);via(Fp,COL.r1)||via(Cp,COL.r1);via(Cp,COL.r3)}
  else{const H=hitArc(O,[1,0]);if(H)rays.push({A:O,H,col:COL.r1});via(Pp,COL.r2);via(Fp,COL.r3)||via(Cp,COL.r3)}
  const pulses=[];
  for(const {A,H,col} of rays){ln(c,A[0],A[1],H[0],H[1],col,2.6);let d;if(s.iInf){const q=[X-ox,AX-oy];d=[-q[0],q[1]]}else if(s.real)d=[I[0]-H[0],I[1]-H[1]];else d=[H[0]-I[0],H[1]-I[1]];
    const n=Math.hypot(d[0],d[1])||1;d=[d[0]/n,d[1]/n];if(d[0]>0)d=[-d[0],-d[1]];const E=edge(H,d);ln(c,H[0],H[1],E[0],E[1],col,2.6);
    if(!s.real&&!s.iInf){const B=edge(H,[-d[0],-d[1]]),far=Math.hypot(I[0]-H[0],I[1]-H[1])<Math.hypot(B[0]-H[0],B[1]-H[1])?I:B;ln(c,H[0],H[1],far[0],far[1],col,1.8,[7,6])}
    pulses.push([A,H,E,col])}
  // light pulses travel along the rays (arrow heads are the little dots at the middle of each ray)
  for(const [A,H,E,col] of pulses){const l1=Math.hypot(H[0]-A[0],H[1]-A[1]),l2=Math.hypot(E[0]-H[0],E[1]-H[1]),LL=l1+l2;if(LL<1)continue;for(let k=0;k<2;k++){const dd=((t*150+k*LL/2)%LL+LL)%LL,Q=dd<l1?[A[0]+(H[0]-A[0])*dd/l1,A[1]+(H[1]-A[1])*dd/l1]:[H[0]+(E[0]-H[0])*(dd-l1)/l2,H[1]+(E[1]-H[1])*(dd-l1)/l2];c.globalAlpha=.3;dot(c,Q[0],Q[1],8,col);c.globalAlpha=1;dot(c,Q[0],Q[1],4.5,col,'#fff',1.5)}}
  // P, F, C dots on the axis
  const marks=[['P',X],['F',Fx],['C',Cx]];for(const [,x] of marks)if(x>XL+4&&x<XR-4)dot(c,x,AX,4,'#c92a2a','#fff',1.5);
  // object, then image
  if(!s.oInf)shapeM(c,p.obj,ox,AX,s.h*SC,1,t,COL.obj);
  let imgOn=false,hp=0;
  if(!s.iInf&&ix>=XL&&ix<=XR){hp=s.hi*SC;imgOn=true;const col=s.real?COL.real:COL.virt;
    if(Math.abs(hp)<3)dot(c,ix,AX,4.5,col);else shapeM(c,p.obj,ix,AX,hp,s.real?.92:.5,t,col);
    if(!s.real){c.save();c.strokeStyle=col;c.setLineDash([5,5]);c.lineWidth=1.6;ln(c,ix,AX,ix,clamp(iy,TOP,BOT),col,1.6,[5,5]);c.restore()}}
  c.restore();
  // handles: the yellow dot on the tip changes the height, the one under the base slides the object along the axis (to the far left = infinity)
  const hx=s.oInf?XL+34:ox,gy=AX+16;
  if(!s.oInf){grip(c,ox,oy-14,true);window.PhysicaHandle(c,'h',ox,oy-14,15)}
  grip(c,hx,gy,false);window.PhysicaHandle(c,'u',hx,gy,15);
  const L=lay(c,[[56,96,260,38]]),fy=s.oInf?gy:oy-14,fxh=s.oInf?hx:ox;
  L.block(hx-15,gy-15,30,30);if(!s.oInf)L.block(ox-15,oy-29,30,30);L.block(fxh-45,fy-15-12-11,90,22);
  // focal-length buttons
  MH[2].dir=cc?-1:1;if(Fx>XL+20&&Fx<XR-20){grip(c,Fx,AX+58,false);window.PhysicaHandle(c,'f',Fx,AX+58,15);L.block(Fx-15,AX+43,30,30);c.save();c.font='700 12.5px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=COL.ink;c.fillText('drag F',Fx,AX+78,80);c.restore();L.block(Fx-30,AX+70,60,16)}
  // heading
  c.save();c.font='800 15px system-ui,sans-serif';c.textBaseline='middle';c.fillStyle=cc?'#c92a2a':'#1864ab';c.fillText(cc?'CONCAVE MIRROR':'CONVEX MIRROR',62,106);c.fillStyle=COL.mute;c.font='700 13.5px system-ui,sans-serif';c.fillText(`f = ${fmt(s.fs,0)} cm · R = ${fmt(2*s.fs,0)} cm`,62,124);c.restore();
  // labels (never overlapping)
  for(const [l,x] of marks)if(x>XL+8&&x<XR-8)L.add(l,x,AX+20,'#c92a2a','center',15);else L.add(l+(x<XL?' ←':' →'),clamp(x,XL+30,XR-30),AX+20,'#c92a2a','center',14);
  if(!s.oInf)L.add('Object',ox,oy-40,COL.obj);else L.add('Object at infinity',XL+78,AX-44,COL.obj);
  if(s.iInf)L.add('Image at infinity',(XL+X)/2,TOP+30,COL.real);
  else if(imgOn)L.add(s.real?'Real image':'Virtual image',clamp(ix,XL+44,XR-44),hp>=0?iy-20:iy+24,s.real?COL.real:COL.virt);
  else L.add(`Image far ${ix<XL?'left':'behind'}`,clamp(ix,XL+60,XR-60),AX-60,s.real?COL.real:COL.virt);
  // u and v along the bottom
  const dim=(x0,x1,y,label,col)=>{const a=clamp(x0,XL,XR),b=clamp(x1,XL,XR);if(Math.abs(b-a)<6)return;ln(c,a,y,b,y,col,1.6,[4,3]);for(const x of[a,b])ln(c,x,y-5,x,y+5,col,1.6);L.add(label,(a+b)/2,y-13,col)};
  if(!s.oInf)dim(ox,X,334,`u = ${fmt(-s.U)} cm`,COL.obj);else L.add('u = −∞',XL+50,321,COL.obj);
  if(!s.iInf)dim(X,ix,360,`v = ${fmt(s.v)} cm`,s.real?COL.real:COL.virt);else L.add('v = ∞',XL+50,347,COL.real);
  if(win)cheer(c,t,340,150,120);
  },
 assumption:'Paraxial rays: the reflected rays are drawn through the image given by the mirror formula, as in textbook ray diagrams. Cartesian sign convention, distances from the pole P. One paper square is 5 cm.'});
}

/* ======================= Chapter 4: Ohm's law circuit (kid version) ======================= */
const CF={st:{t:0,d:0},path:mkPath([[70,152],[540,152],[540,292],[70,292]])};
add({...E4,id:'c8-circuit',title:'Ohm’s law circuit',
 description:'Change battery voltage and resistance to control the current in a closed circuit.',
 formula:'V = IR',
 observe:'At fixed resistance, twice the voltage gives twice the current.',
 tryText:'Try this: 1) Set the battery push to 12 V and the resistor to 10 Ω, then read the current. 2) Double the push to 24 V: the current doubles. 3) Now go back to 12 V and double the resistor to 20 Ω: the current halves.',
 controls:[R('voltage','Push of the battery (voltage V)',1,24,1,12,'V'),R('resistance','How hard the resistor resists the current (resistance R)',2,40,1,10,'Ω')],
 metrics:p=>[N('Current',`${(p.voltage/p.resistance).toFixed(2)} A`),N('Power',`${(p.voltage**2/p.resistance).toFixed(1)} W`)],
 handles:[{key:'voltage',axis:'x',dir:1,per:5.65},{key:'resistance',axis:'x',dir:1,per:3.42}],
 kidGoal:{ask:'Make a BIG current of 2 A or more! Push harder with the battery, or let the resistor resist less.',win:'Ohm’s law, I = V ÷ R: more push or less resistance gives more current.',test:p=>p.voltage/p.resistance>=2},
 draw:(c,p,t)=>{const V=p.voltage,Rr=p.resistance,I=V/Rr,Pw=V*I,win=I>=2,heat=clamp(Pw/150,0,1);
  layer(c,'c8c','x',g=>{bg(g,'bench');
  // wires (red from the + of the battery to the ammeter, black back to the - of the battery)
  g.save();g.lineJoin='round';g.lineCap='round';for(const [col,pts] of [['#c0392b',[[70,190],[70,152],[540,152],[540,194]]],['#2b2b2b',[[540,250],[540,292],[70,292],[70,254]]]]){g.strokeStyle=col;g.lineWidth=6;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.strokeStyle='#ffffff30';g.lineWidth=1.5;g.stroke()}g.restore();
  // the voltmeter is joined across the resistor with two thin leads
  for(const [x1,x2] of [[268,292],[342,318]]){ln(g,x1,152,x2,200,'#7e57c2',2.5,[6,4]);dot(g,x1,152,4,'#7e57c2')}
  // the battery: a green cell with + at the top
  g.save();g.shadowColor='#0006';g.shadowBlur=8;g.shadowOffsetY=3;const bg2=g.createLinearGradient(50,0,92,0);bg2.addColorStop(0,'#46b35a');bg2.addColorStop(.5,'#2f9e44');bg2.addColorStop(1,'#1f7a32');box(g,50,190,40,64,bg2,'#14532a',6);box(g,60,183,20,9,'#d4af37','#8a6d12',2);g.restore();
  PT(g,'+',70,205,'#fff',20,'center','800');PT(g,'−',70,239,'#fff',20,'center','800');
  });
  // the resistor: a ceramic body with colour bands; it glows when it gets hot (cached per heat step)
  const hq=Math.round(heat*16)/16;spr(c,'c8r'+hq,220,105,170,95,g=>{g.save();g.shadowColor=hq>.05?'#ff6a2b':'#0006';g.shadowBlur=hq>.05?6+18*hq:8;g.shadowOffsetY=hq>.05?0:3;const rg=g.createLinearGradient(0,139,0,165);rg.addColorStop(0,mix('#f3e3bd','#ff8a3d',hq));rg.addColorStop(1,mix('#c9a76a','#c0391b',hq));box(g,255,139,100,26,rg,'#7a5c2e',12);g.restore();
    for(const [x,col] of [[278,'#8d4b1c'],[294,'#222'],[310,'#d62828'],[336,'#d4af37']])g.fillStyle=col,g.fillRect(x,140,8,24)});
  // meters and the moving arrows (drawn over the wires, under the meters)
  flow(c,CF.path,advance(CF.st,t,I*40),16);
  meter(c,540,222,'A',I,12,'#2f7de1');meter(c,305,222,'V',V,24,'#7e57c2');
  // live numbers in plain words
  card(c,'Battery '+V.toFixed(1)+' V',104,222,'left',13);card(c,'Resistor R = '+Rr.toFixed(0)+' Ω',305,122,'center',13);
  card(c,'Voltage V = '+V.toFixed(1)+' V',305,266,'center',13);card(c,'Current I = '+I.toFixed(2)+' A',540,266,'center',13);card(c,'Power '+Pw.toFixed(1)+' W',425,222,'center',13);
  // the two sliders on the table: the battery push (first handle) and the resistor
  knob(c,'voltage',70,336,'Battery: '+V.toFixed(0)+' V');knob(c,'resistance',305,152,'');
  card(c,'I = V ÷ R = '+V.toFixed(0)+' ÷ '+Rr.toFixed(0)+' = '+I.toFixed(2)+' A',400,346,'center',14);PT(c,'Drag the dots on the battery and the resistor',400,380,'#fbf6e6',12.5,'center');
  const cw=I<.5?'Tiny current: only a trickle of electricity flows':I<2?'Small current: a little electricity flows':I<5?'Medium current: some electricity flows':'Big current: a lot of electricity flows';
  capBar(c,t,win,cw+'. Push '+(V<8?'small':V<16?'medium':'big')+', resistor '+(Rr<12?'easy':Rr<26?'medium':'hard')+'.','Ohm’s law, I = V ÷ R: more push or less resistance gives more current.');
  if(win)cheer(c,t,425,190,50)},
 assumption:'An ideal battery (no internal resistance), wires with no resistance and one resistor; the voltmeter reads the battery voltage because it is joined across the resistor. Meter needles go up to 12 A and 24 V.'});

/* ======================= Chapter 4: bar magnet and compass (kid version) ======================= */
const MG={lines:new Map(),a:[],v:[],t:0},MPOLE=78,MREF=(()=>{const f=(x,y)=>{const a=Math.hypot(x+MPOLE,y)**3,b=Math.hypot(x-MPOLE,y)**3;return Math.hypot((x+MPOLE)/a-(x-MPOLE)/b,y/a-y/b)};return f(170,0)})();
// field of the bar magnet at a point (x,y) measured from its centre in stage px: two poles (N on the left, S on the right), in units of the field 170 px from the centre on its axis (strength 1)
function magB(x,y){const ax=x+MPOLE,bx=x-MPOLE,a=Math.hypot(ax,y)**3,b=Math.hypot(bx,y)**3;return[(ax/a-bx/b)/MREF,(y/a-y/b)/MREF]}
// field lines of one half-plane count h: start around the N pole, follow the field in small steps and keep only lines that come back to S inside the picture; returned as plain point lists plus arrow spots
function magLines(h){let L=MG.lines.get(h);if(L)return L;const ok=[];
  for(let k=0;k<64;k++){const ph=PI*(.04+.92*k/63);let x=-MPOLE+10*Math.cos(ph),y=-10*Math.sin(ph),done=false,vis=false;const pts=[[x,y]];
    for(let i=0;i<500;i++){const [bx,by]=magB(x,y),m=Math.hypot(bx,by)||1;x+=5*bx/m;y+=5*by/m;pts.push([x,y]);if(Math.abs(x)>94||Math.abs(y)>22)vis=true;if(Math.hypot(x-MPOLE,y)<8){done=true;break}if(Math.abs(x)>300||Math.abs(y)>118)break}
    if(done&&vis)ok.push(pts)}
  L=[];for(let k=0;k<h&&ok.length;k++){const pts=ok[Math.round((k+.5)*ok.length/h-.5)];L.push(pts,pts.map(([x,y])=>[x,-y]))}MG.lines.set(h,L);return L}
add({...E4,id:'c8-magnet',title:'Bar magnet and compass',
 description:'Explore the field around a bar magnet and the direction a compass points.',
 formula:'B ∝ magnetic moment / r³',
 observe:'Outside the magnet, magnetic field lines leave the north pole and enter the south pole.',
 tryText:'Try this: 1) Look at the five compasses: the red end of each needle follows the field line next to it. 2) Make the magnet very strong: the field lines crowd closer and every needle snaps to them. 3) Make it weak: the needles far away start to lean towards Earth’s north (up).',
 controls:[R('strength','How strong the magnet is (field strength B)',.5,3,.1,1.4,'×',1)],
 metrics:p=>[N('Field strength',`${p.strength.toFixed(1)}× reference`),N('Outside field','N → S')],
 handles:[{key:'strength',axis:'x',dir:1,per:64}],
 kidGoal:{ask:'Make a STRONG magnet! Drag the yellow dot on the magnet to the right and watch the field lines crowd together.',win:'A stronger magnet crowds the field lines and pulls every needle harder.',test:p=>p.strength>=2.5},
 draw:(c,p,t)=>{const s=p.strength,cx=345,cy=235,win=s>=2.5,h=Math.round(2+s*2.2);
  // the still picture (bench, field lines for this strength, the magnet) is drawn once per strength; the needles and numbers are live
  layer(c,'c8m',s.toFixed(1),g=>{bg(g,'bench');
  // field lines (cached per count): pale yellow with white arrowheads that point from N to S
  g.save();g.lineCap='round';g.lineJoin='round';g.strokeStyle='#fff1b8';g.lineWidth=1.6+s*.3;g.globalAlpha=.9;
  for(const pts of magLines(h)){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(cx+x,cy+y):g.moveTo(cx+x,cy+y));g.stroke()}
  g.fillStyle='#fff';for(const pts of magLines(h)){for(const f of[.3,.65]){const i=Math.floor(pts.length*f),[x1,y1]=pts[i-1],[x2,y2]=pts[i];if(Math.abs(x2)<96&&Math.abs(y2)<24)continue;const a=Math.atan2(y2-y1,x2-x1);g.save();g.translate(cx+x2,cy+y2);g.rotate(a);g.beginPath();g.moveTo(7,0);g.lineTo(-5,-5.5);g.lineTo(-5,5.5);g.closePath();g.fill();g.restore()}}
  g.restore();
  // the magnet: red N, blue S, steel edge and a highlight
  g.save();g.shadowColor='#0007';g.shadowBlur=12;g.shadowOffsetY=5;let lg=g.createLinearGradient(0,cy-21,0,cy+21);lg.addColorStop(0,'#f0605a');lg.addColorStop(1,'#b3261e');box(g,cx-94,cy-21,94,42,lg,'#5a1410',6);lg=g.createLinearGradient(0,cy-21,0,cy+21);lg.addColorStop(0,'#5b8ff0');lg.addColorStop(1,'#2447a8');box(g,cx,cy-21,94,42,lg,'#14275e',6);g.restore();
  g.fillStyle='#ffffff55';g.fillRect(cx-90,cy-18,86,5);g.fillRect(cx+4,cy-18,86,5);PT(g,'N',cx-47,cy+3,'#fff',22,'center','800');PT(g,'S',cx+47,cy+3,'#fff',22,'center','800');
  });
  // five compasses: each needle turns (with a little wobble) to the total field = the magnet + Earth's weak field (up)
  const dt=clamp(t-MG.t,0,.05);MG.t=t;const spots=[[0,-100,'r'],[168,0,'r'],[0,100,'r'],[-168,0,'l'],[135,-68,'r']];
  spots.forEach(([dx,dy,side],i)=>{const [mx,my]=magB(dx,dy),bx=s*mx,by=s*my-.1,bm=Math.hypot(bx,by),tar=Math.atan2(by,bx);if(MG.a[i]===undefined){MG.a[i]=tar;MG.v[i]=0}
    for(let k=0;k<2;k++){MG.v[i]+=(wrapA(tar-MG.a[i])*(30+28*Math.min(bm,4))-6*MG.v[i])*dt/2;MG.a[i]+=MG.v[i]*dt/2}
    const x=cx+dx,y=cy+dy,a=MG.a[i];spr(c,'c8cf',x-30,y-30,60,60,g=>{g.save();g.shadowColor='#0006';g.shadowBlur=6;g.shadowOffsetY=2;dot(g,x,y,23,'#fffdf5','#5c6b78',3.5);g.restore();for(let q=0;q<4;q++){const b=q*PI/2;ln(g,x+Math.cos(b)*17,y+Math.sin(b)*17,x+Math.cos(b)*21,y+Math.sin(b)*21,'#8a97a2',1.5)}});
    c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#d62828';c.beginPath();c.moveTo(18,0);c.lineTo(0,-5);c.lineTo(0,5);c.closePath();c.fill();c.fillStyle='#cfd8dc';c.beginPath();c.moveTo(-18,0);c.lineTo(0,-5);c.lineTo(0,5);c.closePath();c.fill();c.restore();dot(c,x,y,2.6,'#37474f');
    });
  // the strength slider (the first handle: nothing above its knob but the hint)
  knob(c,'strength',cx,cy,'');LB(c,'Magnet: '+(s<1?'weak':s<2.2?'medium':'strong')+' · drag the dot ↔',cx,cy+58,'center',13);
  box(c,34,364,626,32,'#fbf6e6ee','#d8cfae',8);PT(c,'Yellow lines = the magnet\'s field, running from N to S. Each needle follows the line next to it:',44,373,'#1f3b57',12,'left','700');PT(c,'its red tip points away from N and towards S.',44,388,'#1f3b57',12,'left','700');
  capBar(c,t,win,s<1?'Weak magnet: few field lines, and the needles feel only a small pull.':s<2.2?'Medium magnet: the needles follow the field lines around it.':'Strong magnet: crowded field lines and a big pull on the needles.','A stronger magnet crowds the field lines and pulls every needle harder.');
  if(win)cheer(c,t,190,200,60)},
 assumption:'The magnet is drawn as two poles at its ends (N and S); the field is the sum of the two pole fields and is shown in units of the field on its axis 170 px (about 20 cm) from its centre at strength 1 ×. Each compass also feels Earth’s weak field (0.1 of that unit, pointing up the page), so needles far from a weak magnet lean towards Earth’s north.'});

done();
})();
