/* Class 11 simulations (part 3) whose flat 2D picture is redone in the realistic, hands-on style of docs/REALISTIC-SIMS.md
   (recipe: 'Class 11/12 2D redesign recipe'): projectile, kinematics, energy, rotation, gravity.
   Same mechanism as real2d-11.js / real2d-11b.js: only the default 2D drawing changes (plus drag handles and a kid challenge); controls,
   metrics, lesson text and the Ultra-Realistic 3D scene stay exactly as the library built them. Runs after real2d-11b.js. */
(() => {
'use strict';
const {clamp,rad,cycle,pack,PI,TAU,G,memo}=window.PhysicaLab;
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
// yellow round -/+ tap button that is also a handle; a yellow grip knob that is also a drag handle
const pmb=(c,x,y,key,d)=>{c.save();c.translate(x,y);spr(c,'pm'+d,-20,-20,40,40,g=>{g.fillStyle='#ffd43b';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,15,0,TAU);g.fill();g.stroke();g.fillStyle='#3a2200';g.fillRect(-7,-1.5,14,3);if(d>0)g.fillRect(-1.5,-7,3,14)});c.restore();window.PhysicaHandle(c,key,x,y,15,d)};
const knob=(c,x,y,vert,key,r)=>{c.save();c.translate(x,y);spr(c,'gr'+vert,-16,-16,32,32,g=>grip(g,0,0,vert));c.restore();window.PhysicaHandle(c,key,x,y,r)};
// one row of the left control column: - button, value card, + button (all three at the same height)
const row=(c,y,key,txt)=>{pmb(c,48,y,key,-1);lb(c,txt,120,y,'center');pmb(c,192,y,key,1)};
const shd=(c,x,y,rx,a=.22)=>{c.save();c.fillStyle='rgba(30,20,10,'+a+')';c.beginPath();c.ellipse(x,y,rx,rx*.16+1,0,0,TAU);c.fill();c.restore()};
// force arrow with a white underlay so it reads on wood, water and sky alike
const ar=(c,x1,y1,x2,y2,col,w=4,h=11)=>{arrow(c,x1,y1,x2,y2,'#ffffffd0',w+3,h+4);arrow(c,x1,y1,x2,y2,col,w,h)};
// the room: pastel wall, skirting board and a wooden table / floor from height yT
function room(c,wall,yT){c.save();let g=c.createLinearGradient(0,12,0,yT);g.addColorStop(0,wall[0]);g.addColorStop(1,wall[1]);c.fillStyle=g;c.fillRect(20,12,650,yT-12);
  c.fillStyle=mix(wall[1],'#000000',.1);c.fillRect(20,yT-10,650,10);
  g=c.createLinearGradient(0,yT,0,492);g.addColorStop(0,'#d9a066');g.addColorStop(1,'#8f5d2e');c.fillStyle=g;c.fillRect(20,yT,650,492-yT);
  c.fillStyle='#ffffff66';c.fillRect(20,yT,650,3);c.strokeStyle='#00000024';c.lineWidth=1.5;c.beginPath();for(let y=yT+16;y<492;y+=20){c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1)}c.stroke();c.restore()}
const COL={weight:'#f08c00',pull:'#1c7ed6',net:'#2f9e44'};
const goal=(c,t,won,ask,msg)=>won?cheer(c,t,msg):lb(c,ask,34,92);

// blue sky with a sun and two rows of hills, down to height yG (one place for the outdoor sims)
function sky(c,yG,sun=[620,104]){let g=c.createLinearGradient(0,12,0,yG);g.addColorStop(0,'#5bbcff');g.addColorStop(1,'#d9f2ff');c.fillStyle=g;c.fillRect(20,12,650,yG-12);
  dot(c,sun[0],sun[1],34,'#fff3bf80');dot(c,sun[0],sun[1],22,'#ffe066');
  for(const [base,amp,col,ph] of[[44,16,'#a5dcae',.5],[22,11,'#80cf8c',2]]){c.fillStyle=col;c.beginPath();c.moveTo(20,yG);for(let u=20;u<=670;u+=10)c.lineTo(u,yG-base-amp*Math.sin(TAU*u/650+ph)-amp*.5*Math.sin(TAU*3*u/650));c.lineTo(670,yG);c.fill()}}
// a puffy cloud made of circles (cached sprite)
const cloud=(c,x,y,s)=>{c.save();c.translate(x,y);spr(c,'cl'+s,-20*s,-30*s,80*s,52*s,g=>{for(const [dx,dy,r] of[[0,0,14],[16,-7,18],[36,0,13],[18,5,13]])dot(g,dx*s,dy*s,r*s,'#ffffffe6')});c.restore()};

/* ===================== Projectile: a toy cannon on the grass, a bullseye to hit ===================== */
const PJ_R=p=>p.speed*p.speed*Math.sin(2*rad(p.angle))/p.gravity,PJ_T=70,PJ_WIN=p=>Math.abs(PJ_R(p)-PJ_T)<=3;
redo('projectile',{
 handles:[{key:'angle',axis:'y',dir:-1,per:1},{key:'speed',axis:'x',dir:1,per:7}],
 kidGoal:{ask:'Hit the bullseye 70 m away! Aim the cannon and set the power.',win:'Bullseye! Range R = v² sin 2θ / g: more speed, or an angle near 45°, sends the ball farther.',test:PJ_WIN},
 draw:(c,p,t)=>{const th=rad(p.angle),v=p.speed,g=p.gravity,vx=v*Math.cos(th),vy=v*Math.sin(th),T=2*vy/g,R=PJ_R(p),H=vy*vy/(2*g),won=PJ_WIN(p),
   x0=240,yG=372,yR=yG-13,s=Math.min(400/Math.max(R,75),190/H),D=clamp(T,1.8,5),tt=cycle(t,D+1.3),q=Math.min(tt,D)/D*T,xT=x0+PJ_T*s;
  // sky, hills, grass, soil, the bullseye and the flag at 70 m (cached; the zoom s changes with the sliders)
  layer(c,'pj',s.toFixed(3),c=>{sky(c,yG);let g=c.createLinearGradient(0,yG-4,0,yG+30);g.addColorStop(0,'#7fd36b');g.addColorStop(1,'#3f9a45');c.fillStyle=g;c.fillRect(20,yG-4,650,34);
   g=c.createLinearGradient(0,yG+30,0,492);g.addColorStop(0,'#a9744a');g.addColorStop(1,'#6d4527');c.fillStyle=g;c.fillRect(20,yG+30,650,462-yG);c.fillStyle='#ffffff55';c.fillRect(20,yG-4,650,2);
   c.strokeStyle='#4f9d4c';c.lineWidth=1.5;c.beginPath();for(let u=40;u<670;u+=26){c.moveTo(u,yG+8);c.lineTo(u-3,yG+1);c.moveTo(u+3,yG+8);c.lineTo(u+5,yG+2)}c.stroke();
   const rt=3*s;c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;for(const [k,col] of[[1,'#e03131'],[.66,'#ffffff'],[.33,'#e03131']]){c.fillStyle=col;c.beginPath();c.ellipse(xT,yG+4,rt*k,rt*k*.3+1,0,0,TAU);c.fill()}c.restore();
   ln(c,xT+rt+10,yG+4,xT+rt+10,yG-52,'#7a5a34',3);c.fillStyle='#ffd43b';c.beginPath();c.moveTo(xT+rt+10,yG-52);c.lineTo(xT+rt+36,yG-44);c.lineTo(xT+rt+10,yG-36);c.fill()});
  lb(c,'Target 70 m',xT+10,yG-72,'center');
  cloud(c,cycle(t*5,720)-60,128,1.2);cloud(c,cycle(t*3+300,720)-60,176,.9);
  // the whole path as dashes, from the launch point
  const X=u=>x0+vx*u*s,Y=u=>yR-(vy*u-.5*g*u*u)*s;
  c.save();c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.setLineDash([8,7]);c.beginPath();for(let i=0;i<=60;i++){const u=T*i/60;i?c.lineTo(X(u),Y(u)):c.moveTo(X(u),Y(u))}c.stroke();c.restore();
  // cannon: the barrel kicks back at the shot and smoke puffs from the muzzle
  const rc=Math.max(0,1-tt*5)*6,ax=Math.cos(th),ay=Math.sin(th);
  c.save();c.translate(x0,yR);c.rotate(-th);c.translate(-rc,0);spr(c,'brl',-14,-12,86,24,g=>{g.shadowColor='#0005';g.shadowBlur=5;g.shadowOffsetY=3;let q=g.createLinearGradient(0,-10,0,10);q.addColorStop(0,'#8b96a2');q.addColorStop(.45,'#4b5560');q.addColorStop(1,'#242a31');
   g.fillStyle=q;g.beginPath();g.moveTo(-8,-9);g.lineTo(54,-7);g.lineTo(54,7);g.lineTo(-8,9);g.closePath();g.fill();g.shadowColor='transparent';box(g,50,-9,10,18,'#2f363d','#15191d',3);dot(g,-8,0,9,'#3a424b','#15191d',1.5);g.fillStyle='#ffffff55';g.fillRect(0,-6,48,2)});c.restore();
  c.save();c.translate(x0,yR);spr(c,'whl',-26,-24,52,40,g=>{g.shadowColor='#0005';g.shadowBlur=6;g.shadowOffsetY=3;dot(g,0,0,14,'#c98a4b','#7a4a1d',3);g.shadowColor='transparent';dot(g,0,0,9,'#e8b273');g.strokeStyle='#7a4a1d';g.lineWidth=2;g.beginPath();for(let k=0;k<6;k++){g.moveTo(0,0);g.lineTo(13*Math.cos(k*PI/3),13*Math.sin(k*PI/3))}g.stroke();dot(g,0,0,3.5,'#3a2200')});c.restore();
  if(tt<.7){const r=tt/.7;c.save();for(let i=0;i<4;i++){c.globalAlpha=(1-r)*.55;dot(c,x0+ax*(60+i*9*r+r*14)-rc,yR-ay*(60+i*9*r+r*14)-r*10-i*2,5+r*10+i*2,'#eef1f4')}c.restore()}
  // the ball, its shadow on the grass, a dotted trail, its two velocity arrows, then the dust where it lands
  const bx=X(q),by=Y(q),fly=tt<D,hgt=Math.max(0,(yR-by)/s);
  shd(c,bx,yG+3,8*Math.max(.35,1-hgt/80),.28);
  for(let j=5;j>=1;j--){const u=Math.max(0,q-j*T/60);dot(c,X(u),Y(u),3.2-j*.4,'#ffffff90')}
  if(!fly){const r=Math.min(1,(tt-D)/.6);c.save();c.globalAlpha=1-r;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.ellipse(bx,yG+3,6+r*26,2+r*5,0,0,TAU);c.stroke();dot(c,bx-8-r*10,by-r*14,3+r*4,'#e0c9a6');dot(c,bx+8+r*10,by-r*10,3+r*4,'#e0c9a6');c.restore()}
  c.save();c.translate(bx,by);spr(c,'ball',-12,-12,24,26,g=>{const q=g.createRadialGradient(-3,-3,1,0,0,8);q.addColorStop(0,'#c3cbd3');q.addColorStop(.5,'#454e58');q.addColorStop(1,'#14181d');g.shadowColor='#0005';g.shadowBlur=4;g.shadowOffsetY=2;dot(g,0,0,8,q)});c.restore();
  if(fly){arrow(c,bx,by,bx+vx*2.2,by,'#2f9e44',3,9);arrow(c,bx,by,bx,by-(vy-g*q)*2.2,'#1c7ed6',3,9)}
  // handles: the aim knob on a dotted aiming line, and the power knob on a bar (speed 10 to 35 m/s)
  const kx=x0+ax*92,ky=yR-ay*92;ln(c,x0+ax*64,yR-ay*64,kx,ky,'#ffffffa0',2,[3,5]);knob(c,kx,ky,true,'angle',20);
  c.save();c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,34,294,190,12,'#ffd54a','#c99a12',5);c.restore();box(c,34,294,(v-10)*7+12,12,'#ff922b',null,5);
  knob(c,40+(v-10)*7,300,false,'speed',20);PT(c,'Power',34,276,'#7a3a00',13);
  row(c,150,'speed','Speed '+v+' m/s');row(c,200,'angle','Angle '+p.angle+'°');row(c,250,'gravity','Gravity '+g.toFixed(1));
  PT(c,'→ sideways: steady',34,340,'#1b5e20',13);PT(c,'↑ up: changes',34,358,'#0b4a8a',13);
  lb(c,'Range '+R.toFixed(1)+' m',(x0+X(T))/2,390,'center');
  goal(c,t,won,'Goal: hit the bullseye, 70 m away','Bullseye!  R = v² sin 2θ / g')},
});
done();
})();
