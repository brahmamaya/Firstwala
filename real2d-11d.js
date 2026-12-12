/* Class 11 simulations (part 4) whose flat 2D picture is redone in the realistic, hands-on style of docs/REALISTIC-SIMS.md
   (recipe: 'Class 11/12 2D redesign recipe'): first-law, calorimetry, newton-cooling, carnot, venturimeter.
   Same mechanism as real2d-11b.js: only the default 2D drawing changes (plus drag handles and a goal card); controls, metrics,
   lesson text, graphs' numbers and the Ultra-Realistic 3D scene stay exactly as the library built them. */
(() => {
'use strict';
const {clamp,cycle,pack,PI,TAU}=window.PhysicaLab;
const {ln,arrow,dot,box,mix,PT,grip,cheer}=window.PhysicaGradeKit;
// the sandbox that indexes the packs (tools/subject-manifest.js) has no library yet: nothing to redo there
const lib=window.PhysicaSims;
if(!lib)return;
const {add,done}=pack();
// Replaces the 2D drawing of an existing sim; title, text, controls and metrics are copied from the live sim, never retyped;
// the lesson that pack() would overwrite is put back exactly as it was (or removed if there was none).
function redo(id,spec){const o=lib.find(s=>s.id===id);if(!o)return;const old=window.SimulationLessons[id];
  add({base:o.base,id,title:o.title,description:o.description,formula:o.formula,observe:o.observe,tryText:o.try,controls:o.controls,metrics:o.metrics,flat:true,assumption:old?.assumption,...spec});
  if(old)window.SimulationLessons[id]=old;else delete window.SimulationLessons[id]}
// Speed: slider-only things go into ONE cached 2x offscreen layer per sim, small moving objects are cached sprites (see real2d-11.js).
const SP=new Map(),LY={},mc=document.createElement('canvas').getContext('2d');
function spr(c,key,rx,ry,w,h,fn){let s=SP.get(key);if(!s){if(SP.size>200)SP.clear();s=document.createElement('canvas');s.width=w*2;s.height=h*2;const g=s.getContext('2d');g.scale(2,2);g.translate(-rx,-ry);fn(g);SP.set(key,s)}c.drawImage(s,rx,ry,w,h)}
function layer(c,id,key,fn){let l=LY[id];if(!l||l.key!==key){const cv=l?.cv||document.createElement('canvas');cv.width=1300;cv.height=960;const g=cv.getContext('2d');g.scale(2,2);g.translate(-20,-12);fn(g);l=LY[id]={key,cv}}c.drawImage(l.cv,20,12,650,480)}
// cream label card, 13 px (cached by its text)
const lb=(c,s,x,y,al='left')=>{mc.font='700 13px system-ui,sans-serif';const w=mc.measureText(String(s)).width+14,x0=al==='center'?x-w/2:al==='right'?x-w:x;
  c.save();c.translate(x0,y);spr(c,'lb|'+s,-8,-19,w+16,38,g=>window.PhysicaGradeKit.LB(g,s,0,0,'left',13));c.restore()};
// the same card for text that changes every frame (a live temperature): drawn directly, without the cached shadow sprite
const lbd=(c,s,x,y,al='left')=>{mc.font='700 13px system-ui,sans-serif';const w=mc.measureText(s).width+14,x0=al==='center'?x-w/2:x;box(c,x0,y-11,w,22,'#fbf6e6','#d8cfae',6);PT(c,s,x0+7,y+.5,'#1f3b57',13)};
// yellow round -/+ tap button that is also a handle; a yellow grip knob that is also a drag handle
const pmb=(c,x,y,key,d)=>{c.save();c.translate(x,y);spr(c,'pm'+d,-20,-20,40,40,g=>{g.fillStyle='#ffd43b';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,15,0,TAU);g.fill();g.stroke();g.fillStyle='#3a2200';g.fillRect(-7,-1.5,14,3);if(d>0)g.fillRect(-1.5,-7,3,14)});c.restore();window.PhysicaHandle(c,key,x,y,15,d)};
const knob=(c,x,y,vert,key,r)=>{c.save();c.translate(x,y);spr(c,'gr'+vert,-16,-16,32,32,g=>grip(g,0,0,vert));c.restore();window.PhysicaHandle(c,key,x,y,r)};
// one row of the left control column: - button, value card, + button (all three at the same height)
const row=(c,y,key,txt)=>{pmb(c,48,y,key,-1);lb(c,txt,120,y,'center');pmb(c,192,y,key,1)};
// the room: pastel wall, skirting board and a wooden table / floor from height yT
function room(c,wall,yT){c.save();let g=c.createLinearGradient(0,12,0,yT);g.addColorStop(0,wall[0]);g.addColorStop(1,wall[1]);c.fillStyle=g;c.fillRect(20,12,650,yT-12);
  c.fillStyle=mix(wall[1],'#000000',.1);c.fillRect(20,yT-10,650,10);
  g=c.createLinearGradient(0,yT,0,492);g.addColorStop(0,'#d9a066');g.addColorStop(1,'#8f5d2e');c.fillStyle=g;c.fillRect(20,yT,650,492-yT);
  c.fillStyle='#ffffff66';c.fillRect(20,yT,650,3);c.strokeStyle='#00000024';c.lineWidth=1.5;c.beginPath();for(let y=yT+16;y<492;y+=20){c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1)}c.stroke();c.restore()}
// steel-grey vertical gradient for metal parts
const steel=(c,y0,y1)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#d5dbe0');g.addColorStop(1,'#7d8891');return g};
// triangle wave 0..1 with period 2 in u: a dot bouncing between two walls
const tri=u=>Math.abs(((u%2)+2)%2-1);
// pseudo-random number 0..1 from an index (the same dots every frame)
const rnd=i=>{const x=Math.sin(i*12.9898+4.1)*43758.5453;return x-Math.floor(x)};
// a phase that advances at a speed which can change with the sliders, so the motion never jumps when a slider moves
const PH={};
function adv(id,t,sp){const s=PH[id]||(PH[id]={t,v:0});const dt=clamp(t-s.t,0,.1);s.t=t;s.v+=dt*sp;return s.v}
const goal=(c,t,won,ask,msg)=>won?cheer(c,t,msg):lb(c,ask,34,92);

/* ===================== First law: a gas in a cylinder with a piston, a burner (or ice) below and an energy bar chart ===================== */
const FL_WIN=p=>p.heat>0&&p.heat===p.work;
// flame whose size follows s (0..1), flickering with time; (x,y) = burner top
function flame(c,x,y,s,t){for(const [w,h,col] of[[26,1,'#ff6a00'],[18,.72,'#ffb300'],[10,.45,'#fff3a0']]){const hh=(10+34*s)*h*(1+.08*Math.sin(t*11+w)),ww=w*(.5+.5*s)/2;c.fillStyle=col;c.beginPath();c.moveTo(x-ww,y);c.quadraticCurveTo(x-ww,y-hh*.5,x+Math.sin(t*9+w)*3,y-hh);c.quadraticCurveTo(x+ww,y-hh*.5,x+ww,y);c.closePath();c.fill()}}
redo('first-law',{
 handles:[{key:'work',axis:'y',dir:-1,per:.25},{key:'heat',axis:'x',dir:1,per:.5}],
 kidGoal:{ask:'Make the heat put in equal to the work done by the gas. Then the gas keeps its energy!',win:'ΔU = 0! All the heat became work, so the energy of the gas does not change: ΔU = Q − W.',test:FL_WIN},
 draw:(c,p,t)=>{const du=p.heat-p.work,won=FL_WIN(p),pY=235-p.work*.25,gTop=pY+12,gBot=298,k=clamp(.5+du/600,0,1),ph=adv('fl',t,1.1*clamp(1+du/250,.3,2.2));
  layer(c,'fl','x',c=>{room(c,['#fff1e0','#fff9ef'],388);
   // glass cylinder on a steel plate, a gas burner under it with a hose to the wall panel
   c.save();c.shadowColor='#0004';c.shadowBlur=10;c.shadowOffsetY=4;c.fillStyle='#ffffff40';c.fillRect(300,150,90,150);c.restore();
   c.strokeStyle='#9cc3d8';c.lineWidth=8;c.lineJoin='round';c.beginPath();c.moveTo(296,150);c.lineTo(296,302);c.lineTo(394,302);c.lineTo(394,150);c.stroke();
   c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=3;box(c,286,298,118,14,steel(c,298,312),'#4b5560',4);box(c,315,352,60,36,steel(c,352,388),'#3c444b',6);c.restore();dot(c,345,372,7,'#e03131','#fff',2);
   ln(c,375,372,402,372,'#5d6872',8);
   c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,400,356,248,34,'#37424d',null,10);c.restore();ln(c,440,373,590,373,'#12171c',8);
   PT(c,'Ice',408,373,'#cfe8ff',13);PT(c,'Fire',612,373,'#ffd8a8',13);
   // the energy panel
   c.save();c.shadowColor='#0003';c.shadowBlur=8;c.shadowOffsetY=3;box(c,455,100,207,242,'#fffdf2','#d8cfae',12);c.restore();ln(c,466,220,652,220,'#868e96',1.5);PT(c,'ΔU = Q − W',558,328,'#1f3b57',13,'center')});
  // the gas under the piston: warmer colour and faster molecules when ΔU is positive
  c.fillStyle=(k<.5?mix('#8fd0ff','#ffe9a8',k*2):mix('#ffe9a8','#ff9c5c',k*2-1))+'c0';c.fillRect(300,gTop,90,gBot-gTop);
  const hot=du<0?'#1971c2':du>0?'#e8590c':'#7048e8';for(let i=0;i<22;i++){const x=306+tri(rnd(i)*2+ph*(.6+rnd(i+30)))*78,y=gTop+5+tri(rnd(i+60)*2+ph*(.6+rnd(i+90)))*Math.max(2,gBot-gTop-10);dot(c,x,y,3.2,hot)}
  // burner flame (heat in) or ice block (heat out)
  if(p.heat>0)flame(c,345,352,p.heat/200,t);else if(p.heat<0){const s=Math.round(20+14*-p.heat/100);spr(c,'fli'+s,300,312,90,40,g=>{for(const [dx,sz] of[[-22,s*.9],[0,s],[22,s*.85]]){const x=345+dx-sz/2;box(g,x,352-sz,sz,sz,'#d0ebffd0','#74c0fc',4);g.fillStyle='#ffffffb0';g.fillRect(x+4,352-sz+4,sz*.35,3)}})}
  // piston with its rod; drag the yellow knob up and down (the gas does work when it pushes the piston up)
  c.save();c.translate(0,pY);spr(c,'flp',296,-2,104,18,g=>{box(g,300,0,90,12,steel(g,0,12),'#3c444b',3);g.strokeStyle='#3c444b';g.lineWidth=1.3;g.beginPath();g.moveTo(300,4);g.lineTo(390,4);g.moveTo(300,8);g.lineTo(390,8);g.stroke()});c.restore();
  c.fillStyle=steel(c,pY-30,pY);c.fillRect(341,pY-30,8,32);
  knob(c,345,pY-34,true,'work',20);
  // heat lever on the wall panel: slide it from ice (cold) to fire (heat)
  const hx=440+(p.heat+100)*.5;ln(c,440,373,hx,373,p.heat>0?'#ff922b':p.heat<0?'#74c0fc':'#868e96',8);knob(c,hx,373,false,'heat',20);
  // energy bars: heat in, work out, change in internal energy (same numbers as the sim)
  [[p.heat,'#e03131','Heat Q'],[p.work,'#f59f00','Work W'],[du,'#2f9e44','ΔU']].forEach(([v,col,nm],i)=>{const x=505+i*60,h=v*.22;c.fillStyle=col;c.fillRect(x-17,h>0?220-h:220,34,Math.abs(h));
   PT(c,nm,x,118,'#1f3b57',13,'center');PT(c,(v>0?'+':'')+v+' J',x,h>=0?220-h-14:220-h+14,'#1f3b57',13,'center')});
  row(c,150,'heat','Heat Q '+p.heat+' J');row(c,200,'work','Work W '+p.work+' J');
  lb(c,du>0?'Gas warms':du<0?'Gas cools':'Gas stays the same',34,250);
  goal(c,t,won,'Goal: heat in = work out','ΔU = 0!  heat in = work out')},
});

/* ===================== Calorimetry: hot and cold water in two beakers joined by a copper bar ===================== */
const CA_EQ=p=>(p.hot+p.ratio*p.cold)/(1+p.ratio),CA_WIN=p=>Math.abs(CA_EQ(p)-40)<.3;
const CA_BOT=386,CA_H=196,CA_LV=m=>CA_H*(.22+.2*m),tcol=T=>{const k=(T-5)/90;return k<.5?mix('#58b8f5','#ffcf5a',k*2):mix('#ffcf5a','#ff5a36',k*2-1)};
redo('calorimetry',{
 handles:[{key:'ratio',axis:'y',dir:-1,per:39.2},{key:'hot',axis:'y',dir:-1,per:3.11},{key:'cold',axis:'y',dir:-1,per:4}],
 kidGoal:{ask:'Make both beakers settle at exactly 40 °C! Change the temperatures or the amount of cold water.',win:'40 °C! Heat lost by the hot water equals heat gained by the cold water, so Tf = (m₁T₁ + m₂T₂) / (m₁ + m₂).',test:CA_WIN},
 draw:(c,p,t)=>{const eq=CA_EQ(p),q=Math.exp(-(t%12)/2),Th=eq+(p.hot-eq)*q,Tc=eq+(p.cold-eq)*q,tyH=T=>330-(T-50)/45*140,tyC=T=>330-(T-5)/35*140,won=CA_WIN(p),lvC=CA_LV(p.ratio),lvH=CA_LV(1);
  layer(c,'ca',p.hot+'|'+p.cold,c=>{room(c,['#e6f4ff','#f6fbff'],388);
   // copper bar that carries the heat from the hot to the cold beaker
   let g=c.createLinearGradient(0,340,0,352);g.addColorStop(0,'#f2b27a');g.addColorStop(.5,'#c9743a');g.addColorStop(1,'#8f4b1f');box(c,378,339,124,12,g,'#7a3f18',4);
   // the two glass beakers
   for(const x of[285,495]){c.save();c.shadowColor='#0004';c.shadowBlur=12;c.shadowOffsetY=5;c.fillStyle='#ffffff30';c.fillRect(x,190,100,196);c.restore();
    c.strokeStyle='#9cc3d8';c.lineWidth=5;c.lineJoin='round';c.beginPath();c.moveTo(x-6,188);c.lineTo(x,194);c.lineTo(x,380);c.quadraticCurveTo(x,386,x+8,386);c.lineTo(x+92,386);c.quadraticCurveTo(x+100,386,x+100,380);c.lineTo(x+100,194);c.lineTo(x+106,188);c.stroke()}
   // start-temperature thermometers: the red column shows the temperature each sample starts at
   for(const [x,ty,T] of[[245,tyH,p.hot],[630,tyC,p.cold]]){box(c,x-6,184,12,156,'#f4f8fa','#9fb4c2',6);dot(c,x,342,11,'#f4f8fa','#9fb4c2');c.fillStyle='#d62828';c.fillRect(x-3,ty(T),6,342-ty(T));dot(c,x,342,8,'#d62828');
    box(c,x-25,358,50,22,'#fbf6e6','#d8cfae',6);PT(c,'start',x,369,'#1f3b57',13,'center')}});
  // water in the beakers: its colour follows the temperature, its height follows the amount (cold amount = ratio x hot amount)
  for(const [x,T,lv] of[[285,Th,lvH],[495,Tc,lvC]]){const L=Math.round(lv),Tq=Math.round(T);spr(c,'cw'+L+'|'+Tq,x+2,CA_BOT-L,96,L,g=>{g.fillStyle=tcol(Tq)+'e0';g.beginPath();g.moveTo(x+2,CA_BOT-L);g.lineTo(x+98,CA_BOT-L);g.lineTo(x+98,CA_BOT-6);g.quadraticCurveTo(x+98,CA_BOT-1,x+90,CA_BOT-1);g.lineTo(x+10,CA_BOT-1);g.quadraticCurveTo(x+2,CA_BOT-1,x+2,CA_BOT-6);g.closePath();g.fill();
   g.fillStyle='#ffffffaa';g.fillRect(x+2,CA_BOT-L-1,96,2.5);g.fillStyle='#ffffff40';g.fillRect(x+10,CA_BOT-L+8,5,L-24)})}
  // heat dots drift along the copper bar from hot to cold, fading as the two temperatures meet
  c.save();c.globalAlpha=.25+.75*q;for(let i=0;i<5;i++)dot(c,384+cycle(t*.7+i/5,1)*112,345,3.8,'#ffe066','#ff8a5c',1);c.restore();
  lb(c,'Heat flows',440,316,'center');
  lbd(c,Th.toFixed(1)+' °C',335,160,'center');lbd(c,Tc.toFixed(1)+' °C',545,160,'center');
  knob(c,545,CA_BOT-lvC,true,'ratio',20);knob(c,245,tyH(p.hot),true,'hot',20);knob(c,630,tyC(p.cold),true,'cold',20);
  row(c,150,'hot','Hot '+p.hot+' °C');row(c,200,'cold','Cold '+p.cold+' °C');row(c,250,'ratio','Cold mass ×'+p.ratio.toFixed(1));
  lb(c,'Settles at '+eq.toFixed(1)+' °C',34,300);
  goal(c,t,won,'Goal: both settle at 40 °C','40 °C!  heat lost = heat gained')},
});

/* ===================== Newton's cooling: a mug of hot tea beside a graph of its temperature ===================== */
const NC_WIN=p=>Math.abs(p.rate-.1)<.005,NC_X=s=>315+s*325/80,NC_Y=T=>330-1.8*T,NC_T=(p,s)=>p.ambient+(p.initial-p.ambient)*Math.exp(-p.rate*s);
redo('newton-cooling',{
 handles:[{key:'initial',axis:'y',dir:-1,per:1.8},{key:'ambient',axis:'y',dir:-1,per:1.8}],
 kidGoal:{ask:'Give the tea a time constant of 10 s: set the cooling constant k to 0.10.',win:'Time constant 10 s! The gap to room temperature shrinks to 37% every 1/k seconds, and it shrinks slowly once the tea is nearly cool.',test:NC_WIN},
 draw:(c,p,t)=>{const s=((t*4)%80+80)%80,T=NC_T(p,s),won=NC_WIN(p),hotk=clamp((T-25)/75,0,1);
  layer(c,'nc',p.initial+'|'+p.ambient+'|'+p.rate,c=>{room(c,['#fff1e0','#fff9ef'],388);
   // a mug with tea
   c.save();c.fillStyle='#0003';c.beginPath();c.ellipse(96,389,52,6,0,0,TAU);c.fill();c.restore();
   c.strokeStyle='#e8590c';c.lineWidth=7;c.beginPath();c.arc(138,360,15,-1.3,1.3);c.stroke();
   let g=c.createLinearGradient(54,0,138,0);g.addColorStop(0,'#ff8787');g.addColorStop(.35,'#ffc9c9');g.addColorStop(1,'#e03131');c.fillStyle=g;c.beginPath();c.moveTo(54,336);c.lineTo(138,336);c.lineTo(134,380);c.quadraticCurveTo(134,388,126,388);c.lineTo(66,388);c.quadraticCurveTo(58,388,58,380);c.closePath();c.fill();
   c.strokeStyle='#9c1f17';c.lineWidth=1.5;c.stroke();c.fillStyle='#fff';c.fillRect(60,358,74,7);
   c.fillStyle='#fff5f5';c.beginPath();c.ellipse(96,336,42,8,0,0,TAU);c.fill();c.fillStyle='#b5651d';c.beginPath();c.ellipse(96,337,37,6,0,0,TAU);c.fill();c.fillStyle='#ffffff50';c.beginPath();c.ellipse(86,336,14,2.5,0,0,TAU);c.fill();
   // the graph paper
   c.save();c.shadowColor='#0003';c.shadowBlur=8;c.shadowOffsetY=3;box(c,258,112,404,266,'#fffdf5','#d8cfae',12);c.restore();
   c.strokeStyle='#00000018';c.lineWidth=1;c.beginPath();for(let k=0;k<=4;k++){c.moveTo(NC_X(k*20),NC_Y(100));c.lineTo(NC_X(k*20),330)}for(const T of[25,50,75,100]){c.moveTo(315,NC_Y(T));c.lineTo(640,NC_Y(T))}c.stroke();
   arrow(c,315,330,650,330,'#4a4a4a',2,8);arrow(c,315,330,315,142,'#4a4a4a',2,8);
   for(let k=0;k<=4;k++)PT(c,k*20,NC_X(k*20),346,'#4a4a4a',13,'center');for(const v of[0,50,100])PT(c,v,648,NC_Y(v)-(v?0:12),'#4a4a4a',13,'right');PT(c,'°C',648,126,'#4a4a4a',13,'right');PT(c,'Time (s)',480,364,'#4a4a4a',13,'center');
   // room temperature line and the cooling curve (the same formula as the sim)
   ln(c,315,NC_Y(p.ambient),640,NC_Y(p.ambient),'#12b886',2.5,[7,5]);
   c.beginPath();c.moveTo(315,330);for(let q=0;q<=80;q+=2)c.lineTo(NC_X(q),NC_Y(NC_T(p,q)));c.lineTo(640,330);c.closePath();c.fillStyle='#ff922b22';c.fill();
   c.beginPath();for(let q=0;q<=80;q+=2)q?c.lineTo(NC_X(q),NC_Y(NC_T(p,q))):c.moveTo(NC_X(q),NC_Y(NC_T(p,q)));c.strokeStyle='#e8590c';c.lineWidth=4;c.lineJoin='round';c.stroke();
   ln(c,528,134,552,134,'#e8590c',4);PT(c,'Tea',560,134,'#1f3b57',13);ln(c,528,156,552,156,'#12b886',3,[5,4]);PT(c,'Room',560,156,'#1f3b57',13)});
  // steam from the mug: stronger while the tea is hot
  c.save();c.lineCap='round';c.strokeStyle='#8a8f98';c.lineWidth=3;for(let i=0;i<3;i++){c.globalAlpha=hotk*.55;c.beginPath();const x0=76+i*20;for(let y=0;y<=24;y+=3){const x=x0+Math.sin(y*.3+t*3+i*2)*4;y?c.lineTo(x,330-y):c.moveTo(x,330)}c.stroke()}c.restore();
  // moving marker on the curve and the knobs: tea start temperature and room temperature
  const mx=NC_X(s),my=NC_Y(T),pul=1+.25*Math.sin(t*6);dot(c,mx,my,10*pul,'#ff922b55');dot(c,mx,my,6.5,'#e8590c','#fff',2.5);
  knob(c,315,NC_Y(p.initial),true,'initial',20);knob(c,610,NC_Y(p.ambient),true,'ambient',20);
  row(c,150,'initial','Tea start '+p.initial+' °C');row(c,200,'ambient','Room '+p.ambient+' °C');row(c,250,'rate','Cooling k '+p.rate.toFixed(2));
  lbd(c,'Tea '+T.toFixed(1)+' °C',34,292);
  goal(c,t,won,'Goal: time constant 10 s (k = 0.10)','10 s!  gap shrinks to 37% every 1/k')},
});

/* ===================== Carnot engine: a piston engine between a hot and a cold reservoir, with its P-V loop ===================== */
const CN_F=p=>(p.hot/p.cold)**1.5,CN_ETA=p=>1-p.cold/p.hot,CN_WIN=p=>Math.abs(CN_ETA(p)-.6)<.005;
const CN_NAMES=['Heat absorbed at Th','Adiabatic expansion','Heat rejected at Tc','Adiabatic compression'],CN_COL=['#f08c00','#2f9e44','#1c7ed6','#2f9e44'];
// pressure (same four formulas as the sim: two isotherms and two adiabats) at volume v on step k
const CN_P=(p,k,v)=>{const f=CN_F(p),a=.1*8.314;return k===0?a*p.hot/v:k===1?(a*p.hot/p.ratio)*(p.ratio/v)**(5/3):k===2?a*p.cold/v:(a*p.cold/f)*(f/v)**(5/3)};
redo('carnot',{
 handles:[{key:'hot',axis:'y',dir:-1,per:.3},{key:'cold',axis:'y',dir:-1,per:.4}],
 kidGoal:{ask:'Make the engine 60% efficient! Change the temperature of the hot or the cold reservoir.',win:'60%! Efficiency η = 1 − Tc/Th = 1 − 300/750. A hotter source or a colder sink makes a better engine.',test:CN_WIN},
 draw:(c,p,t)=>{const f=CN_F(p),V=[1,p.ratio,p.ratio*f,f],maxV=V[2],maxP=.1*8.314*p.hot,gx=v=>498+148*v/maxV,gy=P=>330-170*P/maxP,hH=60+(p.hot-450)*.3,hC=50+(p.cold-250)*.4,won=CN_WIN(p);
  layer(c,'cn',p.hot+'|'+p.cold+'|'+p.ratio,c=>{room(c,['#e8f2ff','#f7fbff'],388);
   // hot (red) and cold (blue) reservoirs: the taller, the hotter; insulating pedestal under the cylinder
   for(const [x,h,a,b,lab] of[[218,hH,'#ff8787','#c92a2a','HOT'],[418,hC,'#74c0fc','#1864ab','COLD']]){c.save();c.shadowColor='#0004';c.shadowBlur=8;c.shadowOffsetY=3;let g=c.createLinearGradient(x,0,x+44,0);g.addColorStop(0,a);g.addColorStop(1,b);box(c,x,388-h,44,h,g,null,6);c.restore();c.fillStyle='#ffffff40';c.fillRect(x+6,388-h+8,5,h-16);PT(c,lab,x+22,376,'#fff',13,'center')}
   box(c,318,354,44,34,'#adb5bd','#6c757d',4);
   // glass cylinder on a steel base
   c.save();c.shadowColor='#0004';c.shadowBlur=10;c.shadowOffsetY=4;c.fillStyle='#ffffff40';c.fillRect(308,160,64,180);c.restore();
   c.strokeStyle='#9cc3d8';c.lineWidth=8;c.lineJoin='round';c.beginPath();c.moveTo(304,160);c.lineTo(304,344);c.lineTo(376,344);c.lineTo(376,160);c.stroke();box(c,294,340,92,14,steel(c,340,354),'#4b5560',4);
   // the P-V graph paper, the loop and its four steps
   c.save();c.shadowColor='#0003';c.shadowBlur=8;c.shadowOffsetY=3;box(c,474,112,188,266,'#fffdf5','#d8cfae',12);c.restore();
   arrow(c,498,330,652,330,'#4a4a4a',2,8);arrow(c,498,330,498,142,'#4a4a4a',2,8);PT(c,'P',482,148,'#4a4a4a',13,'center');PT(c,'V',646,346,'#4a4a4a',13,'center');
   const seg=[];for(let k=0;k<4;k++){const a=V[k],b=V[(k+1)%4],s=[];for(let i=0;i<=60;i++){const v=a+(b-a)*i/60;s.push([gx(v),gy(CN_P(p,k,v))])}seg.push(s)}
   c.beginPath();seg.flat().forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle='#42d9ca33';c.fill();
   c.lineWidth=4;c.lineJoin='round';seg.forEach((s,k)=>{c.beginPath();s.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.strokeStyle=CN_COL[k];c.stroke()});
   PT(c,'Area = net work',568,366,'#1f3b57',13,'center')});
  // one step lasts 3 s: k = step, fr = how far through it
  const ph=(t%12+12)%12/3,k=Math.min(3,Math.floor(ph)),fr=ph-k,a=V[k],b=V[(k+1)%4],v=a+(b-a)*fr,Tn=k===0?p.hot:k===2?p.cold:k===1?p.hot+(p.cold-p.hot)*fr:p.cold+(p.hot-p.cold)*fr,h=Math.max(14,180*v/maxV),pY=340-h;
  // gas, piston and rod
  c.fillStyle=mix('#a5d8ff','#ffa94d',(Tn-p.cold)/(p.hot-p.cold))+'b0';c.fillRect(308,pY+12,64,340-pY-12);
  for(let i=0;i<14;i++)dot(c,312+tri(rnd(i)*2+t*(.4+rnd(i+20))*.9)*56,pY+16+tri(rnd(i+40)*2+t*(.4+rnd(i+60))*.9)*Math.max(2,h-24),2.8,mix('#1c7ed6','#e8590c',(Tn-p.cold)/(p.hot-p.cold)));
  c.save();c.translate(0,pY);spr(c,'cnp',302,-2,76,18,g=>{box(g,308,0,64,12,steel(g,0,12),'#3c444b',3);g.strokeStyle='#3c444b';g.lineWidth=1.3;g.beginPath();g.moveTo(308,4);g.lineTo(372,4);g.moveTo(308,8);g.lineTo(372,8);g.stroke()});c.restore();
  c.fillStyle=steel(c,pY-34,pY);c.fillRect(336,pY-34,8,36);box(c,322,pY-40,36,8,'#6c757d','#3c444b',3);
  // heat arrows: red from the hot reservoir in step 1, blue into the cold reservoir in step 3 (they pulse)
  const pu=1+.3*Math.sin(t*8);if(k===0)arrow(c,264,347,298,347,'#e03131',5*pu,12);if(k===2)arrow(c,382,347,416,347,'#1c7ed6',5*pu,12);
  // the dot that walks round the P-V loop
  const mx=gx(v),my=gy(CN_P(p,k,v));dot(c,mx,my,11,CN_COL[k]+'44');dot(c,mx,my,7,'#fff',CN_COL[k],2.5);
  PT(c,CN_NAMES[k],484,128,CN_COL[k],13);
  knob(c,240,388-hH-6,true,'hot',20);knob(c,440,388-hC-6,true,'cold',20);
  row(c,150,'hot','Hot '+p.hot+' K');row(c,200,'cold','Cold '+p.cold+' K');row(c,250,'ratio','Expansion '+p.ratio.toFixed(1)+'×');
  lb(c,'Efficiency '+(CN_ETA(p)*100).toFixed(1)+' %',34,300);
  goal(c,t,won,'Goal: efficiency 60 %','60 %!  η = 1 − Tc/Th')},
});

/* ===================== Venturimeter: water through a pipe with a narrow throat and two pressure tubes ===================== */
const VN=p=>{const Q=p.Q/1000,A1=PI*(p.D1/200)**2,A2=PI*(p.D2/200)**2,v1=Q/A1,v2=Q/A2;return{v1,v2,dh:(v2*v2-v1*v1)/(2*9.81)}};
const VN_WIN=p=>Math.abs((p.D1/p.D2)**2-9)<.25;
// pipe radius in pixels at x: main pipe r1, throat r2, with straight tapers between
const VN_R=(x,r1,r2)=>x<345?r1:x<395?r1+(r2-r1)*(x-345)/50:x<475?r2:x<530?r2+(r1-r2)*(x-475)/55:r1;
let VD=null;
redo('venturimeter',{
 handles:[{key:'Q',axis:'y',dir:-1,per:8},{key:'D1',axis:'y',dir:1,per:3},{key:'D2',axis:'y',dir:1,per:3}],
 kidGoal:{ask:'Make the water in the throat 9 times faster than in the main pipe! Change the pipe widths.',win:'9 times! The same water per second must squeeze through a smaller area: v₂/v₁ = (D₁/D₂)² = 3² = 9, and where water is fastest its pressure is lowest.',test:VN_WIN},
 draw:(c,p,t)=>{const {v1,v2,dh}=VN(p),r1=3*p.D1,r2=3*p.D2,yC=300,won=VN_WIN(p),drop=Math.min(.45*dh*100,yC-r2-12-185),y1=185,y2=y1+drop,pt=yC-r1;
  layer(c,'vn',p.D1+'|'+p.D2+'|'+p.Q,c=>{room(c,['#e8f4ff','#f7fbff'],392);
   // two pipe supports, the pipe with glass walls, the two pressure tubes with coloured water
   for(const x of[560,236])box(c,x-8,yC+r1+2,16,392-yC-r1-2,steel(c,yC,392),'#4b5560',3);
   const path=()=>{c.beginPath();c.moveTo(225,yC-r1);c.lineTo(345,yC-r1);c.lineTo(395,yC-r2);c.lineTo(475,yC-r2);c.lineTo(530,yC-r1);c.lineTo(655,yC-r1);c.lineTo(655,yC+r1);c.lineTo(530,yC+r1);c.lineTo(475,yC+r2);c.lineTo(395,yC+r2);c.lineTo(345,yC+r1);c.lineTo(225,yC+r1);c.closePath()};
   for(const [x,y] of[[300,y1],[435,y2]]){const top=yC-VN_R(x,r1,r2);c.fillStyle='#ffffff55';c.fillRect(x-7,140,14,top-140);c.fillStyle='#2f8fe0';c.fillRect(x-5,y,10,top-y+4);c.strokeStyle='#9cc3d8';c.lineWidth=3;c.beginPath();c.moveTo(x-7,140);c.lineTo(x-7,top);c.moveTo(x+7,140);c.lineTo(x+7,top);c.stroke()}
   c.save();c.shadowColor='#0004';c.shadowBlur=10;c.shadowOffsetY=4;path();const g=c.createLinearGradient(0,yC-r1,0,yC+r1);g.addColorStop(0,'#9bd4f5');g.addColorStop(.5,'#4aa3de');g.addColorStop(1,'#2a78b8');c.fillStyle=g;c.fill();c.restore();
   path();c.strokeStyle='#cfe8f5';c.lineWidth=4;c.lineJoin='round';c.stroke();c.fillStyle='#ffffff50';c.fillRect(232,yC-r1+5,110,4);c.fillRect(402,yC-r2+3,66,3);c.fillRect(538,yC-r1+5,110,4);
   box(c,222,yC-r1-4,10,2*r1+8,'#8e99a3','#4b5560',2);box(c,648,yC-r1-4,10,2*r1+8,'#8e99a3','#4b5560',2);
   // the level line of tube 1 and the drop in tube 2
   ln(c,300,y1,490,y1,'#0b3d6b',1.8,[6,4]);ln(c,435,y2,490,y2,'#0b3d6b',1.8,[6,4]);
   if(drop>3){arrow(c,484,(y1+y2)/2,484,y1+2,'#0b3d6b',2,8);arrow(c,484,(y1+y2)/2,484,y2-2,'#0b3d6b',2,8)}
   PT(c,'P₁',300,125,'#1f3b57',13,'center');PT(c,'P₂',435,125,'#1f3b57',13,'center')});
  // water dots: every dot moves with the local water speed (fastest in the throat); speeds are shown squeezed so it stays calm
  const dt=VD?clamp(t-VD.t,0,.1):0;if(!VD)VD={t,x:Array.from({length:30},(_,i)=>232+rnd(i)*414)};VD.t=t;
  for(let i=0;i<30;i++){const x=VD.x[i],r=VN_R(x,r1,r2),vl=p.Q/1000/(PI*(r/600)**2);let nx=x+40*Math.sqrt(vl)*dt;if(nx>648)nx-=416;VD.x[i]=nx;dot(c,nx,yC+(rnd(i+50)-.5)*1.5*r*.9,2.6,'#ffffffd8')}
  // tap on the inlet: the stem rises as you open it (drag the yellow wheel)
  const wy=240-(p.Q-.5)*8;c.fillStyle=steel(c,wy,pt);c.fillRect(249,wy,6,pt-wy);box(c,238,pt-14,28,14,steel(c,pt-14,pt),'#4b5560',3);knob(c,252,wy,true,'Q',20);
  knob(c,270,yC+r1,true,'D1',20);knob(c,435,yC+r2,true,'D2',20);
  row(c,150,'Q','Flow '+p.Q.toFixed(1)+' L/s');row(c,200,'D1','Main '+p.D1.toFixed(1)+' cm');row(c,250,'D2','Throat '+p.D2.toFixed(1)+' cm');
  lb(c,'Main '+v1.toFixed(1)+' m/s',320,372,'center');lb(c,'Throat '+v2.toFixed(1)+' m/s',450,372,'center');
  lb(c,'Δh = '+(dh*100).toFixed(1)+' cm',500,Math.max((y1+y2)/2,y1+16),'left');
  goal(c,t,won,'Goal: throat water 9× faster','9×!  v₂/v₁ = (D₁/D₂)²')},
});
done();
})();
