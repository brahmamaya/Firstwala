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

/* ===================== Kinematics: a toy car on a road with metre posts, and its position-time graph ===================== */
const KN_WIN=p=>p.acceleration===0&&p.velocity>=10;
// horizontal bar with a draggable knob on it (a round yellow grip): value v between lo and hi runs over x0..x0+w
function hbar(c,x0,y,w,fillCol,frac){c.save();c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,x0-6,y-6,w+12,12,'#ffd54a','#c99a12',5);c.restore();box(c,x0-6,y-6,w*frac+12,12,fillCol,null,5)}
redo('kinematics',{
 handles:[{key:'velocity',axis:'x',dir:1,per:130/17},{key:'acceleration',axis:'x',dir:1,per:26}],
 kidGoal:{ask:'Make a straight-line graph at 10 m/s or more: no speeding up!',win:'Straight line! With a = 0 the speed never changes, so the position is simply x = v t.',test:KN_WIN},
 draw:(c,p,t)=>{const v=p.velocity,a=p.acceleration,tt=cycle(t,8),x=v*tt+.5*a*tt*tt,mx=Math.max(90,8*v+32*Math.max(0,a)),sc=520/mx,px=90+x*sc,vn=v+a*tt,won=KN_WIN(p),
   step=[10,20,25,50,100].find(s=>mx/s<=6)||100,gx=424,gy=122,gw=214,gh=112;
  // sky, hills, lawn with the metre posts, the road with its centre line and the start flag (cached; the posts follow the zoom)
  layer(c,'kn',mx.toFixed(1),c=>{sky(c,300,[96,90]);
   let g=c.createLinearGradient(0,300,0,330);g.addColorStop(0,'#86d672');g.addColorStop(1,'#4aa650');c.fillStyle=g;c.fillRect(20,300,650,30);
   for(const [x,h] of[[560,44],[640,36],[300,40]]){ln(c,x,306,x,306-h*.4,'#7a4b22',5);dot(c,x,306-h*.4-14,15,'#2f9e44');dot(c,x-4,306-h*.4-18,7,'#51cf66')}
   g=c.createLinearGradient(0,330,0,384);g.addColorStop(0,'#6b7480');g.addColorStop(1,'#444b54');c.fillStyle=g;c.fillRect(20,330,650,54);c.fillStyle='#d8dde2';c.fillRect(20,328,650,4);
   c.strokeStyle='#ffe066';c.lineWidth=3;c.setLineDash([22,16]);c.beginPath();c.moveTo(20,357);c.lineTo(670,357);c.stroke();c.setLineDash([]);
   c.save();c.shadowColor='#0004';c.shadowBlur=4;c.shadowOffsetY=2;c.font='700 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
   for(let m=step;m*sc+90<=640;m+=step){const X=90+m*sc;ln(c,X,330,X,295,'#8a96a3',3);box(c,X-17,276,34,19,'#1c7ed6','#fff',4);c.shadowColor='transparent';c.fillStyle='#fff';c.fillText(m,X,286);c.shadowColor='#0004'}
   c.restore();ln(c,90,330,90,290,'#fff',3);c.fillStyle='#e03131';c.beginPath();c.moveTo(90,290);c.lineTo(114,297);c.lineTo(90,304);c.fill()});
  // the car: wheels turn with the distance driven, speed lines and a puff of exhaust behind it
  const wy=366,ang=x/9;
  if(vn>2){c.save();c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.lineCap='round';for(let i=0;i<3;i++){const L=Math.min(46,4+vn*2.2)*(1-i*.2);c.beginPath();c.moveTo(px-44-i*5,342+i*10);c.lineTo(px-44-L-i*5,342+i*10);c.stroke()}c.restore()}
  if(a>0){c.save();for(let i=0;i<3;i++){const r=cycle(t*1.5+i/3,1);c.globalAlpha=(1-r)*.5;dot(c,px-48-r*26,360-r*10,3+r*7,'#e9ecef')}c.restore()}
  shd(c,px,376,36,.3);
  c.save();c.translate(px,0);spr(c,'toycar',-42,326,84,42,g=>{g.shadowColor='#0005';g.shadowBlur=5;g.shadowOffsetY=2;let q=g.createLinearGradient(0,340,0,364);q.addColorStop(0,'#ffa94d');q.addColorStop(1,'#e8590c');box(g,-38,342,76,22,q,'#9c3d08',8);
   g.shadowColor='transparent';g.fillStyle='#fd7e14';g.beginPath();g.moveTo(-22,343);g.lineTo(-14,327);g.lineTo(14,327);g.lineTo(24,343);g.closePath();g.fill();g.strokeStyle='#9c3d08';g.lineWidth=1.5;g.stroke();
   g.fillStyle='#a5d8ff';g.beginPath();g.moveTo(-17,342);g.lineTo(-12,330);g.lineTo(-1,330);g.lineTo(-1,342);g.fill();g.beginPath();g.moveTo(3,342);g.lineTo(3,330);g.lineTo(12,330);g.lineTo(19,342);g.fill();
   dot(g,35,349,3.5,'#fff3bf','#b8860b',1);box(g,-38,347,5,7,'#ff6b6b',null,2);g.fillStyle='#ffffff66';g.fillRect(-30,346,50,2)});c.restore();
  for(const wx of[-22,22]){c.save();c.translate(px+wx,wy-3);c.rotate(ang);dot(c,0,0,10,'#2b2f36','#111',1.5);dot(c,0,0,5.5,'#ced4da');ln(c,-5,0,5,0,'#868e96',2);ln(c,0,-5,0,5,'#868e96',2);c.restore()}
  // velocity arrow above the car (its length is the speed now)
  ar(c,px,314,px+Math.min(130,vn*6.5)+6,314,'#2f9e44',4,11);
  // position-time graph: the curve x = v t + a t^2 / 2, with a dot for 'now'
  c.save();c.shadowColor='#0004';c.shadowBlur=8;c.shadowOffsetY=3;box(c,gx-30,gy-22,gw+52,gh+46,'#fbf6e6','#d8cfae',8);c.restore();
  const GX=u=>gx+u/8*gw,GY=m=>gy+gh-m/mx*gh;
  ln(c,gx,gy+gh,gx+gw+8,gy+gh,'#3b4a5a',2);ln(c,gx,gy+gh,gx,gy-8,'#3b4a5a',2);PT(c,'x',gx-14,gy-6,'#1864ab',13,'center');PT(c,'t',gx+gw+16,gy+gh+13,'#1864ab',13,'center');
  c.save();c.strokeStyle='#e8590c';c.lineWidth=3.5;c.lineJoin='round';c.beginPath();for(let i=0;i<=40;i++){const u=i/5,m=v*u+.5*a*u*u;i?c.lineTo(GX(u),GY(m)):c.moveTo(GX(u),GY(m))}c.stroke();
  c.strokeStyle='#e8590c66';c.lineWidth=1.5;c.setLineDash([4,4]);c.beginPath();c.moveTo(GX(tt),GY(x));c.lineTo(GX(tt),gy+gh);c.moveTo(GX(tt),GY(x));c.lineTo(gx,GY(x));c.stroke();c.restore();dot(c,GX(tt),GY(x),6,'#fcc419','#e8590c',2);
  PT(c,'→ green arrow = speed now',34,250,'#1b5e20',13);
  // the two control bars in the sky: start speed and push (acceleration); drag the knobs
  PT(c,'Start speed',238,203,'#0b3d6b',13);hbar(c,238,172,130,'#40c057',(v-1)/17);knob(c,238+(v-1)*130/17,172,false,'velocity',20);
  PT(c,'Push (acceleration)',238,264,'#0b3d6b',13);hbar(c,238,232,130,'#ff922b',a/5);knob(c,238+a*26,232,false,'acceleration',20);
  row(c,150,'velocity','Start '+v+' m/s');row(c,200,'acceleration','Push '+a.toFixed(1)+' m/s²');
  goal(c,t,won,'Goal: straight-line graph at 10 m/s or more','Straight line!  a = 0, so x = v t')},
});

/* ===================== Energy: a ball swinging in a skate bowl, with PE and KE bars ===================== */
const EN_V=p=>Math.sqrt(2*9.8*p.height),EN_WIN=p=>EN_V(p)>=12;
const EN_A=9/(190/26)**2; // the bowl is y = a x^2 (metres), 9 m high at its rims, 190 px = 7.3 m from the middle
// the frictionless motion of a ball released from rest at height h on the left wall: (x, speed) every 4 ms for one full swing there and back
function bowlTrack(h){const xs=[],vs=[],dt=.004,a=EN_A,g=9.8;let x=-Math.sqrt(h/a),u=0,turns=0,last=0;
  for(let i=0;i<4000;i++){xs.push(x);vs.push(Math.abs(u)*Math.hypot(1,2*a*x));const k=2*a*x,acc=-(g*k+k*2*a*u*u)/(1+k*k);u+=acc*dt;x+=u*dt;
   if(last<=0&&u>0&&i>5||last>=0&&u<0&&i>5){if(++turns>=2)break}last=u}
  return{xs,vs,dt,T:xs.length*dt}}
redo('energy',{
 handles:[{key:'height',axis:'y',dir:-1,per:26}],
 kidGoal:{ask:'Make the ball race at 12 m/s or more at the bottom! Set the start height.',win:'Fast! Height energy turns into motion: mgh = ½mv², so v = √(2gh). Mass cancels out.',test:EN_WIN},
 draw:(c,p,t)=>{const S=26,y0=362,xc=445,h=p.height,m=p.mass,won=EN_WIN(p),tr=memo('en'+h,()=>bowlTrack(h)),k=Math.min(tr.xs.length-1,Math.floor(cycle(t,tr.T)/tr.dt)),xm=tr.xs[k],a=EN_A,
   sx=xc+S*xm,sy=y0-S*a*xm*xm,sl=-2*a*xm,nl=Math.hypot(sl,1),r=8+m*.9,bx=sx+sl/nl*r,by=sy-1/nl*r,spd=tr.vs[k],ym=a*xm*xm,tot=m*9.8*h,pe=m*9.8*ym,ke=Math.max(0,tot-pe);
  // the park, the concrete bowl on its steel legs and the height ruler (cached)
  layer(c,'en','x',c=>{sky(c,378,[620,98]);let g=c.createLinearGradient(0,378,0,492);g.addColorStop(0,'#7fd36b');g.addColorStop(1,'#3f9a45');c.fillStyle=g;c.fillRect(20,378,650,114);c.fillStyle='#ffffff55';c.fillRect(20,378,650,2);
   for(const [x,hh] of[[84,120],[654,100]]){ln(c,x,380,x,380-hh*.5,'#7a4b22',7);dot(c,x,380-hh*.5-26,26,'#2f9e44');dot(c,x-8,380-hh*.5-34,12,'#51cf66')}
   const pts=[];for(let d=-190;d<=190;d+=5)pts.push([xc+d,y0-234*(d/190)**2]);
   c.strokeStyle='#6c7680';c.lineWidth=6;for(const d of[-170,-130,-90,-50,50,90,130,170]){const [X,Y]=[xc+d,y0-234*(d/190)**2+14];c.beginPath();c.moveTo(X,Y);c.lineTo(X,378);c.stroke()}
   c.save();c.shadowColor='#0005';c.shadowBlur=10;c.shadowOffsetY=4;g=c.createLinearGradient(0,126,0,380);g.addColorStop(0,'#cfd6dc');g.addColorStop(1,'#8d98a3');c.fillStyle=g;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));for(let i=pts.length-1;i>=0;i--)c.lineTo(pts[i][0],pts[i][1]+16);c.closePath();c.fill();c.restore();
   c.strokeStyle='#ffd43b';c.lineWidth=4;c.lineJoin='round';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.strokeStyle='#ffffff90';c.lineWidth=1.5;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y+2.5):c.moveTo(x,y+2.5));c.stroke();
   for(const x of[xc-190,xc+190])dot(c,x,126,6,'#aab4be','#5d6872',2);
   // the ruler: metre marks from the ground up to 9 m
   c.save();c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,229,y0-9*S-10,14,9*S+12,'#ffd54a','#c99a12',4);c.restore();c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();for(let i=0;i<=9;i++){const y=y0-i*S;c.moveTo(229,y);c.lineTo(229+(i%5?7:12),y)}c.stroke()});
  // the energy panel: PE (blue) and KE (orange) bars that always add up to the total
  c.save();c.shadowColor='#0004';c.shadowBlur=8;c.shadowOffsetY=3;box(c,372,112,146,174,'#fbf6e6','#d8cfae',8);c.restore();
  PT(c,'Energy',445,128,'#1f3b57',13,'center');
  box(c,392,244-88*pe/tot,40,Math.max(2,88*pe/tot),'#4dabf7','#1864ab',3);box(c,458,244-88*ke/tot,40,Math.max(2,88*ke/tot),'#ffa94d','#c2410c',3);
  PT(c,Math.round(pe)+' J',412,232-88*pe/tot,'#1864ab',13,'center');PT(c,Math.round(ke)+' J',478,232-88*ke/tot,'#c2410c',13,'center');
  PT(c,'Height',412,258,'#1864ab',13,'center');PT(c,'Motion',478,258,'#c2410c',13,'center');PT(c,'Total '+Math.round(tot)+' J',445,275,'#1f3b57',13,'center');
  // ruler fill up to the start height, dotted line to the ball's start point, then the ball
  box(c,231,y0-S*h,10,S*h+1,'#40c057',null,3);const x0=xc-S*Math.sqrt(h/a);ln(c,246,y0-S*h,x0-6,y0-S*h,'#ffffffc0',2,[3,5]);
  c.save();c.translate(bx,by);c.rotate(xm*S/r);spr(c,'eb'+r,-r-5,-r-5,2*r+10,2*r+12,g=>{const q=g.createRadialGradient(-r*.35,-r*.35,2,0,0,r);q.addColorStop(0,'#ffa8a8');q.addColorStop(.45,'#f03e3e');q.addColorStop(1,'#a51d14');g.shadowColor='#0005';g.shadowBlur=6;g.shadowOffsetY=3;dot(g,0,0,r,q,'#7a130d',1.5);g.shadowColor='transparent';g.strokeStyle='#ffffffc0';g.lineWidth=2;g.beginPath();g.arc(0,0,r*.62,.3,2.2);g.stroke();g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.strokeStyle='#7a130d66';g.stroke()});c.restore();
  if(spd>.5){const d=Math.sign(tr.xs[Math.min(k+1,tr.xs.length-1)]-xm)||1,L=Math.min(64,spd*5),px=bx+sl/nl*(r+8),py=by-1/nl*(r+8);ar(c,px,py,px+d*L/nl,py+d*L*sl/nl,'#2f9e44',3,9)}
  knob(c,236,y0-S*h,true,'height',20);
  row(c,150,'height','Height '+h+' m');row(c,200,'mass','Mass '+m+' kg');
  lb(c,'Speed '+spd.toFixed(1)+' m/s',34,250);
  goal(c,t,won,'Goal: reach 12 m/s or more at the bottom','Fast!  ½mv² = mgh, v = √(2gh)')},
});

/* ===================== Rotation: a merry-go-round seen from above, pushed at one point ===================== */
const RO_AL=p=>p.force*p.radius/p.inertia,RO_WIN=p=>RO_AL(p)>=5;
// the playground wheel (cached per number of sandbags, drawn at the origin, rotated when blitted): 8 colour sectors, wooden rim, steel rails
function wheelSprite(c,n,ang){c.save();c.rotate(ang);spr(c,'mgr'+n,-122,-122,244,244,g=>{const cols=['#ff6b6b','#ffd43b','#51cf66','#4dabf7'];
   dot(g,0,0,118,'#9c6b30');dot(g,0,0,112,'#c98a4b');
   for(let k=0;k<8;k++){g.fillStyle=cols[k%4];g.beginPath();g.moveTo(0,0);g.arc(0,0,106,k*PI/4,(k+1)*PI/4);g.closePath();g.fill()}
   g.strokeStyle='#ffffff80';g.lineWidth=2;g.beginPath();g.arc(0,0,106,0,TAU);g.stroke();
   g.lineCap='round';for(const [w,col] of[[7,'#5d6872'],[4,'#dfe5ea']]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();for(let k=0;k<4;k++){g.moveTo(0,0);g.lineTo(104*Math.cos(k*PI/2+PI/4),104*Math.sin(k*PI/2+PI/4))}g.stroke();g.beginPath();g.arc(0,0,44,0,TAU);g.stroke()}
   dot(g,0,0,14,'#aab4be','#5d6872',2.5);dot(g,-3,-3,5,'#ffffffa0');
   for(let i=0;i<n;i++){const a=i*TAU/n+.4;g.save();g.translate(78*Math.cos(a),78*Math.sin(a));g.rotate(a);g.shadowColor='#0005';g.shadowBlur=4;g.shadowOffsetY=2;box(g,-12,-9,24,18,'#a47148','#5e3b1c',6);g.shadowColor='transparent';g.fillStyle='#e0b37a';g.fillRect(-2,-9,4,18);g.restore()}});c.restore()}
redo('rotation',{
 handles:[{key:'force',axis:'x',dir:1,per:130/18},{key:'radius',axis:'x',dir:1,per:130/1.2}],
 kidGoal:{ask:'Spin it up fast! Make the merry-go-round speed up by 5 rad/s² or more.',win:'Fast spin-up! α = torque / I = F r / I: push harder, push farther from the middle, or take the sandbags off.',test:RO_WIN},
 draw:(c,p,t)=>{const F=p.force,r=p.radius,I=p.inertia,al=RO_AL(p),cx=360,cy=234,won=RO_WIN(p),Tl=clamp(18/al,.8,5),tt=cycle(t,Tl+1.2),pushing=tt<Tl,ph=Math.min(tt,Tl),
   ang=.5*al*ph*ph+(pushing?0:al*Tl*(tt-Tl)),rp=r*72,ha=ang+1.5;
  // grass with mowing stripes, a round sandpit with a wooden border, trees (cached)
  layer(c,'ro','x',c=>{let g=c.createRadialGradient(cx,cy,60,cx,cy,420);g.addColorStop(0,'#9be37f');g.addColorStop(1,'#4eb35a');c.fillStyle=g;c.fillRect(20,12,650,480);
   c.fillStyle='#ffffff14';for(let x=20;x<670;x+=60)c.fillRect(x,12,30,480);
   c.save();c.shadowColor='#0004';c.shadowBlur=14;c.shadowOffsetY=5;dot(c,cx,cy,136,'#f1dba2','#b07a3f',9);c.restore();dot(c,cx,cy,128,'#f4e3b0');c.strokeStyle='#e3cc8a';c.lineWidth=1.5;for(let i=0;i<40;i++){const a=i*2.4,d=122-(i%7)*6;c.beginPath();c.arc(cx+d*Math.cos(a),cy+d*Math.sin(a)*.95,1.4,0,TAU);c.stroke()}
   for(const [x,y,s] of[[648,352,1],[600,120,.7]]){c.save();c.shadowColor='#0004';c.shadowBlur=8;c.shadowOffsetY=4;dot(c,x,y,28*s,'#2f9e44');c.restore();dot(c,x-6*s,y-6*s,16*s,'#51cf66');dot(c,x-10*s,y-10*s,6*s,'#8ce99a')}
   for(const [x,y] of[[260,392],[470,100],[62,330],[110,384]]){for(const [dx,col] of[[0,'#ff8787'],[8,'#ffd43b'],[-8,'#fff']])dot(c,x+dx,y+(dx?3:0),3.6,col)}});
  // the wheel, with the sandbags (more weight = more inertia) and a faint ring of its soft shadow
  c.save();c.translate(cx,cy);c.fillStyle='#0003';c.beginPath();c.ellipse(5,7,114,114,0,0,TAU);c.fill();wheelSprite(c,Math.round(I),ang);c.restore();
  // the push: a hand at lever arm r (red line from the middle) with a force arrow along the rim direction; it lets go when the push ends
  const hx=cx+rp*Math.cos(ha),hy=cy+rp*Math.sin(ha);
  ln(c,cx,cy,hx,hy,'#e03131',3,[7,5]);
  if(pushing){ar(c,hx,hy,hx-Math.sin(ha)*(10+F*3.6),hy+Math.cos(ha)*(10+F*3.6),'#1c7ed6',5,13)}
  c.save();c.translate(hx,hy);spr(c,'hand',-14,-14,28,30,g=>{g.shadowColor='#0005';g.shadowBlur=4;g.shadowOffsetY=2;dot(g,0,0,10,'#ffcfa3','#c2793a',2);g.shadowColor='transparent';g.fillStyle='#ffb27a';for(const dx of[-5,-1.7,1.7,5])g.fillRect(dx-1,-9,2,5)});c.restore();
  // two stationary bars on the right to drag: the push (force) and the lever arm (distance from the middle)
  hbar(c,505,165,130,'#4dabf7',(F-2)/18);knob(c,505+(F-2)*130/18,165,false,'force',20);PT(c,'Push (force)',505,194,'#0b3d6b',13);
  hbar(c,505,240,130,'#ff6b6b',(r-.3)/1.2);knob(c,505+(r-.3)*130/1.2,240,false,'radius',20);PT(c,'Lever arm (r)',505,269,'#0b3d6b',13);
  row(c,150,'force','Push '+F+' N');row(c,200,'radius','Arm '+r.toFixed(1)+' m');row(c,250,'inertia','Load '+I.toFixed(1));
  lb(c,'Torque = '+(F*r).toFixed(1)+' N·m',224,372,'center');lb(c,'Spin-up '+al.toFixed(2)+' rad/s²',470,372,'center');
  goal(c,t,won,'Goal: speed up by 5 rad/s² or more','Fast spin-up!  α = F r / I')},
});

/* ===================== Gravity: a satellite circling a blue Earth in space ===================== */
const GR_WIN=p=>p.altitude===400;
redo('gravity',{
 handles:[{key:'altitude',axis:'y',dir:-1,per:240/1800}],
 kidGoal:{ask:'Park the satellite at 400 km, where the space station flies!',win:'Space station height! Gravity gives v = √(GM / r): the higher the orbit, the slower it goes.',test:GR_WIN},
 draw:(c,p,t)=>{const alt=p.altitude,r=6371+alt,v=Math.sqrt(3.986e5/r),T=TAU*r/v,cx=370,cy=243,Re=80,ro=Re+10+alt*.025,ang=t*TAU*2000/T-.7,sx=cx+ro*Math.cos(ang),sy=cy+ro*Math.sin(ang),won=GR_WIN(p),ly=370-(alt-200)*240/1800;
  // deep-blue space with stars, the Earth with oceans, land and an atmosphere glow, lit from the left (cached)
  layer(c,'gr','x',c=>{let g=c.createLinearGradient(0,12,0,492);g.addColorStop(0,'#0b1233');g.addColorStop(1,'#241552');c.fillStyle=g;c.fillRect(20,12,650,480);
   let s=7;for(let i=0;i<110;i++){s=(s*9301+49297)%233280;const x=20+s/233280*650;s=(s*9301+49297)%233280;const y=12+s/233280*480;dot(c,x,y,i%9?.9:1.7,i%5?'#ffffffb0':'#ffe9a8')}
   g=c.createRadialGradient(cx,cy,Re,cx,cy,Re+22);g.addColorStop(0,'#74c0fcaa');g.addColorStop(1,'#74c0fc00');c.fillStyle=g;c.beginPath();c.arc(cx,cy,Re+22,0,TAU);c.fill();
   c.save();c.beginPath();c.arc(cx,cy,Re,0,TAU);c.clip();g=c.createRadialGradient(cx-30,cy-30,10,cx,cy,Re);g.addColorStop(0,'#4dabf7');g.addColorStop(1,'#1864ab');c.fillStyle=g;c.fillRect(cx-Re,cy-Re,2*Re,2*Re);
   c.fillStyle='#51b04f';for(const [dx,dy,w,h,a] of[[-30,-30,34,22,.4],[-8,-4,22,38,-.3],[28,-22,30,18,.2],[34,26,26,20,-.5],[-44,20,22,24,.3],[10,46,28,12,0]]){c.beginPath();c.ellipse(cx+dx,cy+dy,w,h,a,0,TAU);c.fill()}
   c.fillStyle='#e9f5ffcc';for(const [dx,dy,w] of[[-20,-52,26],[30,8,22],[-40,36,24],[6,-18,18]]){c.beginPath();c.ellipse(cx+dx,cy+dy,w,6,.2,0,TAU);c.fill()}
   g=c.createRadialGradient(cx-34,cy-34,Re*.8,cx-34,cy-34,Re*2.2);g.addColorStop(0,'#0000');g.addColorStop(1,'#050a2a99');c.fillStyle=g;c.fillRect(cx-Re,cy-Re,2*Re,2*Re);c.restore();
   // the altitude ladder: a rocket-scale bar with ticks
   c.save();c.shadowColor='#0008';c.shadowBlur=6;c.shadowOffsetY=2;box(c,598,118,24,262,'#ffd54a','#c99a12',6);c.restore();c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();for(let k=200,i=0;k<=2000;k+=200,i++){const y=370-(k-200)*240/1800;c.moveTo(598,y);c.lineTo(598+(k%1000?7:13),y)}c.stroke()});
  // twinkling stars, the orbit as a dotted ring, then the satellite with its two arrows
  for(let i=0;i<6;i++){const a=.4+.6*Math.sin(t*2+i*1.7);c.save();c.globalAlpha=a;dot(c,60+(i*113)%560,120+((i*71)%240),2,'#fff');c.restore()}
  c.save();c.strokeStyle='#ffffff70';c.lineWidth=2;c.setLineDash([3,7]);c.beginPath();c.arc(cx,cy,ro,0,TAU);c.stroke();c.restore();
  c.save();c.translate(sx,sy);c.rotate(ang+PI/2);spr(c,'sat',-32,-18,64,36,g=>{g.shadowColor='#0008';g.shadowBlur=5;g.shadowOffsetY=2;
   for(const sg of[-1,1]){let q=g.createLinearGradient(0,-5,0,5);q.addColorStop(0,'#4dabf7');q.addColorStop(1,'#1c4fa0');g.fillStyle=q;g.fillRect(sg>0?9:-30,-5,21,10);g.strokeStyle='#d0ebff';g.lineWidth=.8;g.beginPath();for(let i=1;i<4;i++){const x=(sg>0?9:-30)+i*5.25;g.moveTo(x,-5);g.lineTo(x,5)}g.moveTo(sg>0?9:-30,0);g.lineTo(sg>0?30:-9,0);g.stroke()}
   g.shadowColor='transparent';box(g,-9,-9,18,18,'#ffd43b','#b8860b',3);g.fillStyle='#ffe9a0';g.fillRect(-6,-6,12,4);dot(g,0,10,4,'#dee2e6','#868e96',1);g.strokeStyle='#dee2e6';g.lineWidth=1.5;g.beginPath();g.moveTo(0,9);g.lineTo(0,15);g.stroke()});c.restore();
  ar(c,sx+(cx-sx)*.12,sy+(cy-sy)*.12,sx+(cx-sx)*.42,sy+(cy-sy)*.42,'#ffd43b',4,11);ar(c,sx-Math.sin(ang)*12,sy+Math.cos(ang)*12,sx-Math.sin(ang)*(v*8+8),sy+Math.cos(ang)*(v*8+8),'#69db7c',4,11);
  // drag knob on the ladder: altitude 200 km at the bottom, 2000 km at the top
  knob(c,610,ly,true,'altitude',20);PT(c,'Height',610,392,'#fff3bf',13,'center');
  row(c,150,'altitude','Height '+alt+' km');
  lb(c,'Speed '+v.toFixed(2)+' km/s',34,290);lb(c,'One lap '+(T/60).toFixed(1)+' min',34,318);
  PT(c,'→ it moves sideways',34,350,'#b2f2bb',13);PT(c,'↙ gravity pulls it in',34,370,'#ffe066',13);
  goal(c,t,won,'Goal: park it at 400 km (space station)','Space station!  v = √(GM/r)')},
});
done();
})();
