/* Class 11 simulations whose flat 2D picture is redone in the realistic, hands-on style of docs/REALISTIC-SIMS.md
   (recipe: 'Class 11/12 2D redesign recipe'). Only the default 2D drawing changes: controls, metrics, lesson text and
   the Ultra-Realistic 3D scene stay exactly as the library built them. Works through labkit.js pack(): an entry whose id
   already exists replaces that sim's 2D renderer and adds drag handles and a kid challenge. Runs after class8-new.js. */
(() => {
'use strict';
const {clamp,rad,cycle,pack,PI,TAU}=window.PhysicaLab;
const {ln,arrow,dot,box,mix,PT,grip,cheer}=window.PhysicaGradeKit;
// the sandbox that indexes the packs (tools/subject-manifest.js) has no library yet: nothing to redo there
const lib=window.PhysicaSims;
if(!lib)return;
const {add,done}=pack();
// Replaces the 2D drawing of an existing sim. Title, text, controls and metrics are copied from the live sim, never retyped;
// the lesson (worked line, presets) that pack() would overwrite is put back exactly as it was (or removed if there was none).
function redo(id,spec){const o=lib.find(s=>s.id===id);if(!o)return;const old=window.SimulationLessons[id];
  add({base:o.base,id,title:o.title,description:o.description,formula:o.formula,observe:o.observe,tryText:o.try,controls:o.controls,metrics:o.metrics,flat:true,...spec});
  if(old)window.SimulationLessons[id]=old;else delete window.SimulationLessons[id]}
// Speed: shadows and gradients are the slow part on a phone, so anything that does not move is drawn once into a small
// offscreen canvas (2x for sharpness) and then only blitted. spr = a small sprite kept by key; layer = ONE big picture per sim
// (the room and everything that only changes when a slider changes), rebuilt only when its key changes.
const SP=new Map(),LY={},mc=document.createElement('canvas').getContext('2d');
function spr(c,key,rx,ry,w,h,fn){let s=SP.get(key);if(!s){if(SP.size>200)SP.clear();s=document.createElement('canvas');s.width=w*2;s.height=h*2;const g=s.getContext('2d');g.scale(2,2);g.translate(-rx,-ry);fn(g);SP.set(key,s)}c.drawImage(s,rx,ry,w,h)}
function layer(c,id,key,fn){let l=LY[id];if(!l||l.key!==key){const cv=l?.cv||document.createElement('canvas');cv.width=1300;cv.height=960;const g=cv.getContext('2d');g.scale(2,2);g.translate(-20,-12);fn(g);l=LY[id]={key,cv}}c.drawImage(l.cv,20,12,650,480)}
// cream label card, 13 px (cached by its text)
const lb=(c,s,x,y,al='left')=>{mc.font='700 13px system-ui,sans-serif';const w=mc.measureText(String(s)).width+14,x0=al==='center'?x-w/2:al==='right'?x-w:x;
  c.save();c.translate(x0,y);spr(c,'lb|'+s,-8,-19,w+16,38,g=>window.PhysicaGradeKit.LB(g,s,0,0,'left',13));c.restore()};
// yellow round -/+ tap button (cached picture) that is also a handle; a yellow grip knob that is also a drag handle
const pmb=(c,x,y,key,d)=>{c.save();c.translate(x,y);spr(c,'pm'+d,-20,-20,40,40,g=>{g.fillStyle='#ffd43b';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,15,0,TAU);g.fill();g.stroke();g.fillStyle='#3a2200';g.fillRect(-7,-1.5,14,3);if(d>0)g.fillRect(-1.5,-7,3,14)});c.restore();window.PhysicaHandle(c,key,x,y,15,d)};
const knob=(c,x,y,vert,key,r)=>{c.save();c.translate(x,y);spr(c,'gr'+vert,-16,-16,32,32,g=>grip(g,0,0,vert));c.restore();window.PhysicaHandle(c,key,x,y,r)};
// soft shadow ellipse on a surface
const shd=(c,x,y,rx,a=.22)=>{c.save();c.fillStyle='rgba(30,20,10,'+a+')';c.beginPath();c.ellipse(x,y,rx,rx*.16+1,0,0,TAU);c.fill();c.restore()};
// the room: pastel wall, skirting board and a wooden table top at height yT (one place for every sim here)
function room(c,wall,yT){c.save();let g=c.createLinearGradient(0,12,0,yT);g.addColorStop(0,wall[0]);g.addColorStop(1,wall[1]);c.fillStyle=g;c.fillRect(20,12,650,yT-12);
  c.fillStyle=mix(wall[1],'#000000',.1);c.fillRect(20,yT-10,650,10);
  g=c.createLinearGradient(0,yT,0,492);g.addColorStop(0,'#d9a066');g.addColorStop(1,'#8f5d2e');c.fillStyle=g;c.fillRect(20,yT,650,492-yT);
  c.fillStyle='#ffffff66';c.fillRect(20,yT,650,3);c.strokeStyle='#00000024';c.lineWidth=1.5;c.beginPath();for(let y=yT+16;y<492;y+=20){c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1)}c.stroke();c.restore()}
// a steel rod / pole with a light-to-dark gradient (horizontal gradient for a vertical pole, vertical for a horizontal rod)
function rod(c,x,y,w,h,vert){const g=vert?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#eef2f5');g.addColorStop(.5,'#a9b4be');g.addColorStop(1,'#66727d');c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,3);c.fill()}
// a small tick ruler strip: wooden yellow, ticks every `gap` px (long every 5th), vertical or horizontal
function ruler(c,x,y,w,h,gap){c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,x,y,w,h,'#ffd54a','#c99a12',3);c.shadowColor='transparent';c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();
  for(let i=0,v=y+4;v<y+h-3;i++,v+=gap){const L=i%5?7:13;c.moveTo(x,v);c.lineTo(x+L,v)}c.stroke();c.restore()}
// blue and orange cord colours / arrow colours used by the force arrows
const COL={weight:'#f08c00',pull:'#1c7ed6',fric:'#e03131',goal:'#fff8dc'};
// goal card at the top left, or the cheer when the challenge is solved (the card is plain text: the kid bubble is not shown for Class 11)
const goal=(c,t,won,ask,msg)=>won?cheer(c,t,msg):lb(c,ask,34,92);

/* ===================== Block on an incline: a wooden ramp with a red toy box and a protractor ===================== */
const IP_WIN=p=>p.mu>=.5&&Math.tan(rad(p.angle))>p.mu;
redo('inclined-plane',{
 assumption:window.SimulationLessons['inclined-plane']?.assumption,
 handles:[{key:'angle',axis:'y',dir:-1,per:4.5}],
 kidGoal:{ask:'Make the box slide on a rough ramp! Set the grip to 0.5 or more, then lift the ramp until the box slides.',win:'It slides! Friction can hold the box only while tan θ is not bigger than μ (the grip). Lift the ramp past that and the box slides down.',test:IP_WIN},
 draw:(c,p,t)=>{const th=rad(p.angle),cs=Math.cos(th),sn=Math.sin(th),yT=355,F=[600,yT],L=262,T=[F[0]-L*cs,F[1]-L*sn],acc=Math.max(0,9.8*(sn-p.mu*cs)),won=IP_WIN(p);
  // everything that only changes with the sliders is one cached picture: room, books, wedge, plank with grit, stopper, hinge, protractor
  layer(c,'ip',p.angle+'|'+p.mu,c=>{room(c,['#bfe3fb','#eaf6ff'],yT);
  // a stack of books on the table
  [[44,92,'#e8590c'],[52,78,'#2f9e44'],[40,86,'#1c7ed6']].forEach(([x,w,col],i)=>{box(c,x,yT-14*(i+1),w,14,col,'#00000055',2);c.fillStyle='#ffffff88';c.fillRect(x+4,yT-14*(i+1)+4,w-8,2)});
  shd(c,(T[0]+F[0])/2,yT+5,(F[0]-T[0])/2+14,.12);
  // the wooden wedge under the plank (end grain) and the plank itself on a brass hinge
  let g=c.createLinearGradient(T[0],T[1],F[0],yT);g.addColorStop(0,'#e8b273');g.addColorStop(1,'#b97d3f');c.fillStyle=g;c.beginPath();c.moveTo(T[0],T[1]);c.lineTo(F[0],F[1]);c.lineTo(T[0],yT);c.closePath();c.fill();c.strokeStyle='#8a5a2b';c.lineWidth=2;c.stroke();
  c.save();c.beginPath();c.rect(0,0,960,yT);c.clip();c.translate(T[0],T[1]);c.rotate(th);
  g=c.createLinearGradient(0,0,0,12);g.addColorStop(0,'#f6d49b');g.addColorStop(1,'#d9a05a');c.fillStyle=g;c.beginPath();c.roundRect(-4,0,L+8,12,4);c.fill();c.strokeStyle='#9a6a33';c.lineWidth=1.5;c.stroke();
  // sandpaper grit: the rougher the surface (friction coefficient), the more dark grains; a polished shine when it is smooth
  c.fillStyle='#6b3f17';for(let i=0,n=Math.round(p.mu*100);i<n;i++)c.fillRect(8+(i*97)%(L-30),1+(i*53)%9,1.8,1.8);
  c.fillStyle='rgba(255,255,255,'+(.7*(1-p.mu/.8)).toFixed(2)+')';c.fillRect(6,1.5,L-12,2);
  // green wooden stopper at the foot
  box(c,L-14,-26,14,26,'#40c057','#2b8a3e',3);c.restore();
  dot(c,F[0],F[1],6,'#e6b422','#8a6a00',2);
  // protractor (clear plastic quarter disc) at the foot, then the angle arc
  c.save();c.fillStyle='rgba(255,255,255,.38)';c.strokeStyle='#3b6ea5';c.lineWidth=1.5;c.beginPath();c.moveTo(F[0],F[1]);c.lineTo(F[0]-78,F[1]);c.arc(F[0],F[1],78,PI,1.5*PI);c.closePath();c.fill();c.stroke();
  c.beginPath();for(let k=0;k<=90;k+=10){const r0=k%30?70:62;c.moveTo(F[0]-r0*Math.cos(rad(k)),F[1]-r0*Math.sin(rad(k)));c.lineTo(F[0]-78*Math.cos(rad(k)),F[1]-78*Math.sin(rad(k)))}c.stroke();
  c.fillStyle='rgba(255,196,0,.55)';c.strokeStyle='#f59f00';c.lineWidth=3;c.beginPath();c.moveTo(F[0],F[1]);c.arc(F[0],F[1],50,PI,PI+th);c.closePath();c.fill();c.beginPath();c.arc(F[0],F[1],50,PI,PI+th);c.stroke();c.restore()});
  // the red toy box slides down the plank (its picture is cached; only its place changes)
  const sMax=L-14-26,s=60+Math.min(sMax-60,.5*acc*cycle(t,5)**2*22);
  c.save();c.translate(T[0],T[1]);c.rotate(th);c.translate(s,0);spr(c,'ipbox',-40,-48,80,64,g=>{g.shadowColor='#0005';g.shadowBlur=8;g.shadowOffsetY=3;const q=g.createLinearGradient(0,-34,0,0);q.addColorStop(0,'#ff7a6e');q.addColorStop(1,'#d6342a');box(g,-26,-34,52,34,q,'#9c1f17',5);g.shadowColor='transparent';
  g.fillStyle='#ffd43b';g.fillRect(-26,-22,52,7);g.fillStyle='#ffffff88';g.fillRect(-22,-31,44,3)});c.restore();
  // force arrows from the middle of the box: weight, friction (up the slope) and, in blue, the push of the ramp
  const s0=s,C=[T[0]+s0*cs+17*sn,T[1]+s0*sn-17*cs],fr=Math.min(9.8*sn,p.mu*9.8*cs)*5;
  arrow(c,C[0],C[1],C[0]+sn*9.8*cs*4,C[1]-cs*9.8*cs*4,COL.pull,4,11);
  arrow(c,C[0],C[1],C[0],C[1]+40,COL.weight,5,12);
  if(fr>6){const tx=C[0]-cs*fr,ty=C[1]-sn*fr;arrow(c,C[0],C[1],tx,ty,COL.fric,5,12)}
  // controls: the angle is dragged at the top end of the plank; the grip has - / + buttons
  knob(c,T[0],T[1],true,'angle',20);
  lb(c,'Ramp angle '+p.angle+'°',34,132);pmb(c,50,178,'mu',-1);lb(c,'Grip '+p.mu.toFixed(2),120,178,'center');pmb(c,190,178,'mu',1);
  lb(c,acc>0?'It slides down':'Friction holds it',34,224);PT(c,'↓ Weight',34,252,'#c2410c',13);PT(c,'↖ Friction',34,272,'#c92a2a',13);PT(c,'↗ Push of the ramp',34,292,'#1864ab',13);
  goal(c,t,won,'Goal: grip 0.5 or more, box must slide','It slides!  tan θ > μ')},
});

/* ===================== Atwood machine: two weights on a bench pulley with a ruler ===================== */
const AT_WIN=p=>Math.abs(p.m1-p.m2)<1e-6;
redo('atwood',{
 assumption:window.SimulationLessons.atwood?.assumption,
 handles:[{key:'m1',axis:'y',dir:1,per:14},{key:'m2',axis:'y',dir:1,per:14}],
 kidGoal:{ask:'Balance the machine! Make both weights equal so that nothing moves.',win:'Balanced! With equal masses the net force is zero, so a = 0 and the string pulls with T = m g on each side.',test:AT_WIN},
 draw:(c,p,t)=>{const G=9.8,a=(p.m2-p.m1)*G/(p.m1+p.m2),Tn=2*p.m1*p.m2*G/(p.m1+p.m2),cx=330,cy=150,R=40,yT=398,won=AT_WIN(p);
  const end=a?Math.min(4.5,Math.sqrt(1.2/Math.abs(a))*1.8):1,tt=a?Math.min(cycle(t,end+1.2),end):0,d=Math.sign(a)*45*(tt/end)**2;
  layer(c,'at','x',c=>{room(c,['#fff1b8','#fff8dc'],yT);
  // stand: heavy base, steel pole, boss head and the rod that carries the pulley; a ruler hangs from the rod
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;box(c,470,388,140,10,'#4a5560','#2c333a',3);c.restore();
  rod(c,536,112,9,278,true);box(c,528,138,25,24,'#6c7a86','#3d464e',4);rod(c,cx,cy-4,200,8,false);
  ruler(c,458,150,22,200,10);box(c,455,144,28,10,'#c0c8d0','#6c7a86',2)});
  const w=m=>34+m*2.6,h=m=>30+m*4.5,xL=cx-(R-3),xR=cx+(R-3),t1=262-d,t2=262+d;
  // strings (red cords)
  c.strokeStyle='#d6336c';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(xL,cy);c.lineTo(xL,t1-8);c.moveTo(xR,cy);c.lineTo(xR,t2-8);c.stroke();
  // weights: slotted cylinders, blue on the left and orange on the right, with a hook ring on top
  for(const [x,top,m,c1,c2] of [[xL,t1,p.m1,'#5aa9ff','#1259b5'],[xR,t2,p.m2,'#ffb347','#d9480f']]){const W=w(m),H=h(m);
    c.save();c.translate(x,top);spr(c,'wt|'+m+'|'+c1,-W/2-12,-22,W+24,H+34,g=>{g.shadowColor='#0004';g.shadowBlur=8;g.shadowOffsetY=4;const q=g.createLinearGradient(-W/2,0,W/2,0);q.addColorStop(0,c1);q.addColorStop(.35,mix(c1,'#ffffff',.35));q.addColorStop(1,c2);box(g,-W/2,0,W,H,q,mix(c2,'#000000',.4),6);g.shadowColor='transparent';
      g.strokeStyle='#00000030';g.lineWidth=1.5;g.beginPath();g.moveTo(-W/2+3,7);g.lineTo(W/2-3,7);g.moveTo(-W/2+3,H-7);g.lineTo(W/2-3,H-7);g.stroke();dot(g,0,-5,5,null,'#555',2.5);PT(g,m+' kg',0,H/2,'#fff',14,'center','800')});c.restore()}
  // force arrows beside each weight: blue = string pull T (up), orange = weight m g (down)
  for(const [x,top,m,sd] of [[xL,t1,p.m1,-1],[xR,t2,p.m2,1]]){const ax=x+sd*(w(m)/2+16),ay=top+h(m)/2;arrow(c,ax,ay,ax,ay-Tn*.5,COL.pull,4,10);arrow(c,ax,ay,ax,ay+m*G*.5,COL.weight,4,10)}
  // the pulley: grooved wheel whose spokes turn with the string, brass hub, the cord over the top
  c.save();c.translate(cx,cy);spr(c,'pulley',-R-12,-R-12,2*R+24,2*R+24,g=>{const q=g.createRadialGradient(-8,-8,4,0,0,R);q.addColorStop(0,'#dfe6ec');q.addColorStop(1,'#7b8a98');g.shadowColor='#0005';g.shadowBlur=8;g.shadowOffsetY=3;dot(g,0,0,R,q,'#4a5560',2.5);g.shadowColor='transparent';dot(g,0,0,R-8,'#5d6f80')});c.restore();
    c.strokeStyle='#cfd8df';c.lineWidth=3;const ang=d/R;c.beginPath();for(let i=0;i<4;i++){const q=ang+i*PI/2;c.moveTo(cx,cy);c.lineTo(cx+(R-9)*Math.cos(q),cy+(R-9)*Math.sin(q))}c.stroke();
  dot(c,cx,cy,8,'#e6b422','#8a6a00',2);c.strokeStyle='#d6336c';c.lineWidth=3;c.beginPath();c.arc(cx,cy,R-3,PI,TAU);c.stroke();
  // drag the hook of a weight down to make it heavier, up to make it lighter
  knob(c,xL,t1-14,true,'m1',20);knob(c,xR,t2-14,true,'m2',20);
  PT(c,'↑ String pull T',34,128,'#1864ab',13);PT(c,'↓ Weight m g',34,150,'#c2410c',13);
  lb(c,a>0?'Right side is heavier':a<0?'Left side is heavier':'Balanced: nothing moves',34,180);
  pmb(c,48,385,'m1',-1);lb(c,'Left '+p.m1+' kg',128,385,'center');pmb(c,208,385,'m1',1);pmb(c,450,385,'m2',-1);lb(c,'Right '+p.m2+' kg',530,385,'center');pmb(c,610,385,'m2',1);
  goal(c,t,won,'Goal: make both weights equal','Balanced!  a = 0')},
});

/* ===================== Simple pendulum: a bob on a retort stand with a protractor, a metre rule and a stopwatch ===================== */
const PE_T=p=>2*PI*Math.sqrt(p.length/9.8),PE_WIN=p=>Math.abs(PE_T(p)-2)<.06;
redo('pendulum',{
 assumption:window.SimulationLessons.pendulum?.assumption,
 handles:[{key:'amplitude',axis:'x',dir:-1,per:1.8},{key:'length',axis:'y',dir:1,per:94}],
 kidGoal:{ask:'Build a seconds pendulum: one full swing in 2 s! Change the length until the swing time reads 2.0 s.',win:'A 1 m pendulum swings once in about 2 s: T = 2π√(L/g). Length sets the time, not the size of the swing or the weight of the bob.',test:PE_WIN},
 draw:(c,p,t)=>{const T=PE_T(p),th=rad(p.amplitude)*Math.cos(TAU*t/T),px=300,py=130,S=94,len=p.length*S,yT=398,A=rad(p.amplitude),won=PE_WIN(p);
  layer(c,'pe','x',c=>{room(c,['#d3f3e4','#effaf3'],yT);
  // retort stand: base, pole, boss and the horizontal arm that holds the thread
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;box(c,405,386,130,12,'#4a5560','#2c333a',4);c.restore();
  rod(c,466,108,9,280,true);rod(c,px-4,121,175,9,false);box(c,459,114,24,24,'#6c7a86','#3d464e',4);box(c,px-9,116,18,20,'#c0c8d0','#6c7a86',3);
  // protractor (clear plastic half disc) behind the thread, ticks every 5 degrees
  c.save();c.fillStyle='rgba(120,190,255,.26)';c.strokeStyle='#4a90d9';c.lineWidth=1.5;c.beginPath();c.moveTo(px-100,py);c.arc(px,py,100,PI,0,true);c.closePath();c.fill();c.stroke();
  c.strokeStyle='#3b6ea5';c.lineWidth=1.3;c.beginPath();for(let k=-35;k<=35;k+=5){const r0=k%10?92:86,q=rad(k);c.moveTo(px+r0*Math.sin(q),py+r0*Math.cos(q));c.lineTo(px+100*Math.sin(q),py+100*Math.cos(q))}c.stroke();
  for(const k of[15,30])PT(c,k,px+78*Math.sin(rad(k)),py+78*Math.cos(rad(k)),'#1c4e80',13,'center');c.restore();
  // metre rule beside the stand
  ruler(c,578,py,16,2.5*S+6,S/10);
  for(let m=.5;m<=2.5;m+=.5)PT(c,m%1?m.toFixed(1):m,572,py+m*S,'#2b5a45',13,'right');
  // stopwatch on the table (its hand is drawn each frame)
  c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=3;dot(c,100,372,24,'#f1f3f5','#495057',3);c.restore();box(c,95,342,10,6,'#868e96',null,2);
  c.strokeStyle='#868e96';c.lineWidth=1.5;for(let k=0;k<12;k++){const q=k*TAU/12;c.beginPath();c.moveTo(100+19*Math.sin(q),372-19*Math.cos(q));c.lineTo(100+22*Math.sin(q),372-22*Math.cos(q));c.stroke()}});
  // the swing range tinted on the protractor
  c.fillStyle='rgba(255,140,0,.32)';c.beginPath();c.moveTo(px,py);c.arc(px,py,100,PI/2,PI/2+A);c.closePath();c.fill();
  // the ghost thread to the release angle, the thread and the bob (a cached picture)
  const K=[px-100*Math.sin(A),py+100*Math.cos(A)],B=[px+len*Math.sin(th),py+len*Math.cos(th)];
  ln(c,px,py,px-len*Math.sin(A),py+len*Math.cos(A),'#00000040',2,[6,5]);
  shd(c,B[0],yT-4,24,.2);
  ln(c,px,py,B[0],B[1],'#4a3b2a',2.2);
  c.save();c.translate(B[0],B[1]);spr(c,'bob',-28,-28,60,64,g=>{const q=g.createRadialGradient(-5,-5,2,0,0,16);q.addColorStop(0,'#ffd8d0');q.addColorStop(.35,'#ff5a4f');q.addColorStop(1,'#a51d14');g.shadowColor='#0005';g.shadowBlur=8;g.shadowOffsetY=4;dot(g,0,0,16,q,'#7a130d',1.5)});c.restore();
  // marker on the rule at the thread length; the stopwatch hand makes one turn per swing
  const my=py+len;c.fillStyle='#e03131';c.beginPath();c.moveTo(596,my);c.lineTo(604,my-6);c.lineTo(604,my+6);c.fill();ln(c,578,my,598,my,'#e03131',2.5);
  const q=TAU*cycle(t,T)/T;ln(c,100,372,100+17*Math.sin(q),372-17*Math.cos(q),'#e03131',2.5);dot(c,100,372,3,'#343a40');
  // handles: the orange knob on the protractor rim sets the release angle, the knob at the rule sets the length
  knob(c,K[0],K[1],false,'amplitude',20);knob(c,622,my,true,'length',18);
  pmb(c,48,190,'amplitude',-1);lb(c,'Angle '+p.amplitude+'°',120,190,'center');pmb(c,192,190,'amplitude',1);
  pmb(c,48,235,'length',-1);lb(c,'Length '+p.length.toFixed(1)+' m',120,235,'center');pmb(c,192,235,'length',1);
  lb(c,'One swing = '+T.toFixed(2)+' s',34,285);
  goal(c,t,won,'Goal: one swing in exactly 2 s','Seconds pendulum!  T = 2 s')},
});
// one control row: a - button, a cream card with the value, a + button
const row=(c,y,s,key)=>{pmb(c,50,y,key,-1);lb(c,s,131,y,'center');pmb(c,212,y,key,1)};

/* ===================== Mass-spring oscillation: a trolley on a rail with a steel spring, slotted weights and a ruler ===================== */
const SP_T=p=>TAU*Math.sqrt(p.mass/p.k),SP_WIN=p=>Math.abs(SP_T(p)-1)<.06;
redo('spring-shm',{
 assumption:window.SimulationLessons['spring-shm']?.assumption,
 handles:[{key:'amplitude',axis:'x',dir:1,per:150}],
 kidGoal:{ask:'Make one full swing take exactly 1 second! Use a lighter mass or a stiffer spring until the swing time reads 1.0 s.',win:'T = 2π√(m/k): a lighter mass or a stiffer spring swings faster, and the size of the swing does not change the time. Here T is about 1 s.',test:SP_WIN},
 draw:(c,p,t)=>{const yT=312,eq=455,S=150,A=p.amplitude*S,cs=Math.cos(Math.sqrt(p.k/p.mass)*t),x=eq+cs*A,n=Math.round(p.mass*2),Y=277,won=SP_WIN(p);
  // the room, steel plate, rail, ruler with the two red amplitude flags (changes only with the amplitude)
  layer(c,'sp',p.amplitude,c=>{room(c,['#ffd9e6','#fff1f6'],yT);
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;box(c,240,232,26,80,'#78909c','#37474f',4);c.restore();
  c.strokeStyle='#ffffff66';c.lineWidth=1.5;c.beginPath();for(let y=240;y<306;y+=9){c.moveTo(244,y+6);c.lineTo(262,y)}c.stroke();
  rod(c,266,300,394,12,false);ln(c,eq,262,eq,338,'#00000040',1.5,[5,4]);
  c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,eq-110,338,220,24,'#ffd54a','#c99a12',3);c.restore();
  c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();for(let k=-7;k<=7;k++){const X=eq+15*k;c.moveTo(X,338);c.lineTo(X,338+(k%5?8:14))}c.stroke();
  c.fillStyle='#e03131';for(const X of[eq-A,eq+A]){c.beginPath();c.moveTo(X-7,375);c.lineTo(X+7,375);c.lineTo(X,362);c.fill()}
  PT(c,'Rest',eq,390,'#7a2e4a',13,'center')});
  // the spring (a zig-zag coil) from the plate to the trolley, then the trolley with its slotted weights (one disc per 0.5 kg)
  const xe=x-42,pts=[[266,Y]];for(let i=1;i<26;i++)pts.push([266+(xe-266)*i/26,Y+(i%2?-13:13)]);pts.push([xe,Y]);
  c.save();c.lineJoin='round';c.lineCap='round';for(const [col,w] of[['#0b7285',5],['#66d9e8',2]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()}c.restore();
  c.save();c.translate(x,0);spr(c,'sptr'+n,-56,188,112,120,g=>{g.shadowColor='#0005';g.shadowBlur=7;g.shadowOffsetY=3;const q=g.createLinearGradient(0,262,0,292);q.addColorStop(0,'#74c0fc');q.addColorStop(1,'#1c7ed6');box(g,-42,262,84,30,q,'#124a8c',6);g.shadowColor='transparent';
   for(const wx of[-26,26]){dot(g,wx,294,6,'#343a40','#1a1d20',1.5);dot(g,wx,294,2,'#ced4da')}
   for(let i=0;i<n;i++){const y=262-8*(i+1),q2=g.createLinearGradient(0,y,0,y+7);q2.addColorStop(0,'#ffe066');q2.addColorStop(1,'#e8a317');box(g,-28,y,56,7,q2,'#9a6a00',2)}
   PT(g,(n/2).toFixed(1)+' kg',0,277,'#fff',13,'center','800')});c.restore();
  dot(c,xe,Y,3.5,'#ffd43b','#8a6a00',1.5);
  // energy bar: blue = stored in the spring, orange = moving
  box(c,470,96,180,18,'#fff','#c9b1bb',5);box(c,470,96,Math.max(2,180*cs*cs),18,'#4dabf7',null,5);c.fillStyle='#ffa94d';c.fillRect(470+180*cs*cs,97,180-180*cs*cs-3,16);box(c,470,96,180,18,null,'#7a2e4a',5);
  PT(c,'Stored',470,132,'#1864ab',13);PT(c,'Moving',650,132,'#c2410c',13,'right');
  knob(c,eq+A,350,false,'amplitude',20);
  row(c,132,'Mass '+p.mass.toFixed(1)+' kg','mass');row(c,178,'Spring k '+p.k+' N/m','k');row(c,224,'Swing '+p.amplitude.toFixed(1)+' m','amplitude');
  lb(c,'One swing = '+SP_T(p).toFixed(2)+' s',34,270);
  goal(c,t,won,'Goal: one swing in exactly 1 s','1 s swing!  T = 2π√(m/k)')},
});

/* ===================== Elastic collision: a blue and an orange trolley on a rail with a start flag ===================== */
const CO_WIN=p=>p.m1===p.m2;
redo('collision',{
 assumption:window.SimulationLessons.collision?.assumption,
 handles:[{key:'u',axis:'x',dir:-1,per:28}],
 kidGoal:{ask:'Make the blue trolley stop dead after the hit! Give both trolleys the same mass.',win:'Equal masses swap their velocities in an elastic collision: the blue trolley stops and the orange one moves off with its speed. Momentum and kinetic energy are both conserved.',test:CO_WIN},
 draw:(c,p,t)=>{const s=14,xK=370,yT=326,u=p.u,W1=56+p.m1*9,W2=56+p.m2*9,v1=(p.m1-p.m2)/(p.m1+p.m2)*u,v2=2*p.m1/(p.m1+p.m2)*u,q=cycle(t,7),won=CO_WIN(p);
  // the motion stops when the first trolley reaches an end stop
  let tau=Math.max(0,q-2);const tB=v2>0?(650-W2-xK)/(v2*s):9,tA=v1<0?(xK-W1-46)/(-v1*s):9;tau=Math.min(tau,tA,tB);
  const xA=q<2?xK-W1/2-(2-q)*u*s:xK-W1/2+v1*s*tau,xB=xK+W2/2+v2*s*tau,xf=xK-2*u*s;
  layer(c,'co','x',c=>{room(c,['#dbe4ff','#f1f4ff'],yT);rod(c,30,314,634,12,false);
   for(const X of[34,652]){box(c,X,278,12,36,'#ff6b6b','#a61e1e',4);c.fillStyle='#ffffff88';c.fillRect(X+3,284,3,24)}});
  const tr=(x,W,m,c1,c2,k)=>{const h=30+m*4;c.save();c.translate(x,0);spr(c,'cotr|'+m+k,-W/2-8,250,W+16,70,g=>{g.shadowColor='#0005';g.shadowBlur=7;g.shadowOffsetY=3;const q=g.createLinearGradient(0,308-h,0,308);q.addColorStop(0,c1);q.addColorStop(1,c2);box(g,-W/2,308-h,W,h-4,q,mix(c2,'#000000',.4),6);g.shadowColor='transparent';
    g.fillStyle='#ffffff77';g.fillRect(-W/2+6,308-h+4,W-12,3);for(const wx of[-W/2+14,W/2-14]){dot(g,wx,308,6,'#343a40','#1a1d20',1.5);dot(g,wx,308,2,'#ced4da')}
    PT(g,m+' kg',0,308-h/2-2,'#fff',14,'center','800')});c.restore()};
  // start flag (behind the trolleys): drag its knob left to launch the blue trolley faster
  ln(c,xf,314,xf,284,'#495057',3);c.fillStyle='#40c057';c.beginPath();c.moveTo(xf,284);c.lineTo(xf-20,291);c.lineTo(xf,298);c.fill();
  tr(xA,W1,p.m1,'#74c0fc','#1c7ed6','a');tr(xB,W2,p.m2,'#ffc078','#e8590c','b');
  // velocity arrows above the trolleys (longer arrow = faster, pointing the way it moves)
  const va=q<2?u:v1,vb=q<2?0:v2;if(Math.abs(va)>.05)arrow(c,xA,240,xA+va*9,240,'#1864ab',5,12);if(Math.abs(vb)>.05)arrow(c,xB,222,xB+vb*9,222,'#d9480f',5,12);
  if(q>=2&&q<2.25){c.save();c.strokeStyle='#ffd43b';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10,r0=14+(q-2)*40,r1=r0+14;c.moveTo(xK+r0*Math.cos(a),288+r0*Math.sin(a));c.lineTo(xK+r1*Math.cos(a),288+r1*Math.sin(a))}c.stroke();c.restore()}
  knob(c,xf,358,false,'u',20);PT(c,'Start',xf,388,'#364fc7',13,'center');
  row(c,130,'Blue '+p.m1.toFixed(1)+' kg','m1');row(c,174,'Orange '+p.m2.toFixed(1)+' kg','m2');row(c,218,'Speed '+u+' m/s','u');
  lb(c,q<2?'Before the hit':'After the hit',655,96,'right');
  goal(c,t,won,'Goal: blue trolley stops after the hit','It stops!  m₁ = m₂')},
});

/* ===================== Uniform circular motion: a ball on a string whirled round a post, seen from above ===================== */
const CM_WIN=p=>p.speed*p.speed/p.radius>=20;
redo('circular-motion',{
 assumption:window.SimulationLessons['circular-motion']?.assumption,
 handles:[{key:'radius',axis:'y',dir:-1,per:27}],
 kidGoal:{ask:'Whirl it hard! Make the pull toward the centre 20 m/s² or more: speed it up or use a smaller circle.',win:'a = v²/r: the pull grows with the square of the speed (double the speed, four times the pull) and is bigger on a smaller circle. It always points to the centre, at right angles to the velocity.',test:CM_WIN},
 draw:(c,p,t)=>{const cx=400,cy=248,S=27,R=p.radius*S,a=t*p.speed/p.radius,bx=cx+R*Math.cos(a),by=cy+R*Math.sin(a),ac=p.speed*p.speed/p.radius,won=CM_WIN(p);
  layer(c,'cm',p.radius,c=>{let g=c.createLinearGradient(0,12,0,492);g.addColorStop(0,'#c9f0b0');g.addColorStop(1,'#98d684');c.fillStyle=g;c.fillRect(20,12,650,480);c.fillStyle='#ffffff26';for(let x=20;x<670;x+=70)c.fillRect(x,12,35,480);
   c.strokeStyle='#efdca8';c.lineWidth=34;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.strokeStyle='#c9a85a';c.lineWidth=2;c.setLineDash([7,6]);for(const r of[R-17,R+17]){c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke()}c.setLineDash([]);
   // metre ruler: its zero is level with the post, the red marker shows the radius
   c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,598,cy-5*S-8,16,5*S+16,'#ffd54a','#c99a12',3);c.restore();c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();for(let k=0;k<=10;k++){const y=cy-k*S/2;c.moveTo(598,y);c.lineTo(598+(k%2?7:13),y)}c.stroke();
   for(let k=1;k<=5;k++)PT(c,k,592,cy-k*S,'#2b5a45',13,'right');
   ln(c,614,cy-R,634,cy-R,'#e03131',2.5);c.fillStyle='#e03131';c.beginPath();c.moveTo(614,cy-R);c.lineTo(622,cy-R-6);c.lineTo(622,cy-R+6);c.fill()});
  // string, fading trail, ball with its shadow, arrows: green = velocity (sideways), blue = pull to the centre
  for(let j=1;j<=12;j++){c.globalAlpha=.5-j*.04;dot(c,cx+R*Math.cos(a-j*.07),cy+R*Math.sin(a-j*.07),6-j*.3,'#e03131')}c.globalAlpha=1;
  ln(c,cx,cy,bx,by,'#8d5524',3);
  c.save();c.translate(cx,cy);spr(c,'cmpost',-16,-16,32,32,g=>{g.shadowColor='#0005';g.shadowBlur=5;g.shadowOffsetY=2;dot(g,0,0,10,'#a9743a','#5c3a14',2);g.shadowColor='transparent';dot(g,-2,-2,5,'#d6a366')});c.restore();
  c.save();c.translate(bx,by);spr(c,'cmball',-22,-22,44,44,g=>{g.shadowColor='#0006';g.shadowBlur=8;g.shadowOffsetY=4;const q=g.createRadialGradient(-4,-4,2,0,0,14);q.addColorStop(0,'#ffd8d0');q.addColorStop(.4,'#ff5a4f');q.addColorStop(1,'#a51d14');dot(g,0,0,14,q,'#7a130d',1.5)});c.restore();
  const vl=10+6*p.speed,al=Math.min(R*.8,14+9*Math.sqrt(ac));
  arrow(c,bx,by,bx-vl*Math.sin(a),by+vl*Math.cos(a),'#2f9e44',5,12);arrow(c,bx,by,bx-al*Math.cos(a),by-al*Math.sin(a),'#1c7ed6',5,12);
  knob(c,634,cy-R,true,'radius',18);
  row(c,132,'Speed '+p.speed.toFixed(1)+' m/s','speed');row(c,178,'Radius '+p.radius.toFixed(1)+' m','radius');
  lb(c,'Pull '+ac.toFixed(1)+' m/s²',34,224);lb(c,'One lap = '+(TAU*p.radius/p.speed).toFixed(1)+' s',34,270);
  PT(c,'→ Velocity: sideways',34,316,'#1b6b2c',13);PT(c,'→ Pull: to the centre',34,336,'#1864ab',13);
  goal(c,t,won,'Goal: pull of 20 m/s² or more','Big pull!  a = v²/r')},
});

/* ===================== Rolling without slipping: a toy wheel with a marked point on a table, and a radius ruler ===================== */
const RO_WIN=p=>Math.abs(2*p.speed-4)<.01;
redo('rolling',{
 assumption:window.SimulationLessons.rolling?.assumption,
 handles:[{key:'radius',axis:'y',dir:-1,per:90}],
 kidGoal:{ask:'Make the top of the wheel race at 4 m/s! The top moves twice as fast as the centre, so set the centre speed.',win:'The top of a rolling wheel moves at 2v, twice as fast as the centre, while the point touching the table is at rest (that is why it does not slip). Top 4 m/s means centre 2 m/s.',test:RO_WIN},
 draw:(c,p,t)=>{const yT=380,S=90,R=p.radius*S,x0=310,span=Math.max(60,556-Math.max(R,20*p.speed)-x0),travel=cycle(t*p.speed*S,span),x=x0+travel,y=yT-R,a=travel/R,won=RO_WIN(p);
  layer(c,'ro','x',c=>{room(c,['#e7dcff','#f6f1ff'],yT);
   c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,598,yT-S-3,16,S+3,'#ffd54a','#c99a12',3);c.restore();c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();for(let i=0,v=yT-S+1;v<yT-3;i++,v+=S/10){c.moveTo(598,v);c.lineTo(598+(i%5?7:13),v)}c.stroke();
   PT(c,'1 m',592,yT-S,'#4b3a7a',13,'right');PT(c,'0.5',592,yT-S/2,'#4b3a7a',13,'right')});
  // the cycloid traced by the red valve, the wheel (tyre, rim and hub are one cached picture; the spokes turn)
  c.save();c.strokeStyle='#f76707';c.lineWidth=3;c.lineCap='round';c.beginPath();for(let z=0;z<=travel;z+=4){const X=x0+z-R*Math.sin(z/R),Y=yT-R+R*Math.cos(z/R);z?c.lineTo(X,Y):c.moveTo(X,Y)}c.lineTo(x-R*Math.sin(a),y+R*Math.cos(a));c.stroke();c.restore();
  shd(c,x,yT+4,R*.8,.2);
  c.save();c.translate(x,y);spr(c,'rowh'+p.radius,-R-8,-R-8,2*R+16,2*R+16,g=>{g.shadowColor='#0004';g.shadowBlur=6;g.shadowOffsetY=3;dot(g,0,0,R,'#e03131','#9c1f17',1.5);g.shadowColor='transparent';dot(g,0,0,R-8,'#fff3bf','#e0a800',1.5);dot(g,0,0,R-8,'#ffe27a22')});c.restore();
  c.strokeStyle='#f59f00';c.lineWidth=3;c.beginPath();for(let i=0;i<8;i++){const b=a+i*TAU/8;c.moveTo(x,y);c.lineTo(x-(R-9)*Math.sin(b),y+(R-9)*Math.cos(b))}c.stroke();
  dot(c,x,y,6,'#e6b422','#8a6a00',2);dot(c,x-(R-4)*Math.sin(a),y+(R-4)*Math.cos(a),6,'#1c7ed6','#fff',2);dot(c,x,yT-2,3.5,'#212529');
  // centre velocity v (blue) and top velocity 2v (green)
  arrow(c,x,y,x+p.speed*10,y,'#1864ab',5,12);arrow(c,x,y-R,x+p.speed*20,y-R,'#2f9e44',5,12);
  knob(c,638,yT-R,true,'radius',16);
  row(c,132,'Radius '+p.radius.toFixed(1)+' m','radius');row(c,178,'Speed '+p.speed.toFixed(1)+' m/s','speed');lb(c,'Turning '+(p.speed/p.radius).toFixed(1)+' rad/s',34,224);
  PT(c,'→ Centre speed v',34,290,'#1864ab',13);PT(c,'→ Top speed 2v',34,310,'#1b6b2c',13);PT(c,'● Touching point: 0',34,330,'#343a40',13);
  goal(c,t,won,'Goal: top of the wheel at 4 m/s','Top = 2v = 4 m/s!')},
});

/* ===================== Forces and friction: a wooden crate pushed along a table, with a push meter ===================== */
const FO_WIN=p=>p.force>=30&&p.friction*p.mass*9.8>=p.force;
redo('forces',{
 assumption:window.SimulationLessons.forces?.assumption,
 handles:[{key:'force',axis:'x',dir:1,per:2.4}],
 kidGoal:{ask:'Push with 30 N or more but keep the crate still! Make the floor grippier (friction) or the crate heavier.',win:'Friction can match any push up to μ m g. While the push is not bigger than that limit the net force is zero, so the crate does not move; the push and friction are equal and opposite.',test:FO_WIN},
 draw:(c,p,t)=>{const yT=340,lim=p.friction*p.mass*9.8,f=Math.min(p.force,lim),a=Math.max(0,p.force-lim)/p.mass,W=54+p.mass*2.6,H=40+p.mass*2.4,tt=cycle(t,4.5),xl=300+Math.min(150,.5*a*tt*tt*14),ym=yT-H/2,won=FO_WIN(p),mx=250+2.4*p.force;
  layer(c,'fo',p.friction,c=>{room(c,['#ffe9cc','#fff5e6'],yT);
   c.fillStyle='#5a3414';for(let i=0,n=Math.round(p.friction*300);i<n;i++)c.fillRect(24+(i*97)%640,yT+4+(i*53)%18,2,2);
   c.fillStyle='rgba(255,255,255,'+(.6*(1-p.friction/.8)).toFixed(2)+')';c.fillRect(20,yT+5,650,3);
   // push meter: a tube with a 0-100 N scale; its knob is the push
   c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,238,354,264,14,'#dee2e6','#868e96',7);c.restore();
   c.strokeStyle='#495057';c.lineWidth=1.2;c.beginPath();for(let k=0;k<=10;k++){c.moveTo(250+24*k,368);c.lineTo(250+24*k,k%5?373:378)}c.stroke();
   PT(c,'0',250,392,'#7a3b00',13,'center');PT(c,'50',370,392,'#7a3b00',13,'center');PT(c,'100 N',490,392,'#7a3b00',13,'center')});
  box(c,244,357,mx-244,8,'#4dabf7',null,4);
  shd(c,xl+W/2,yT+3,W*.6,.2);
  c.save();c.translate(xl,yT);spr(c,'fobx'+p.mass,-6,-H-6,W+12,H+10,g=>{g.shadowColor='#0005';g.shadowBlur=7;g.shadowOffsetY=3;const q=g.createLinearGradient(0,-H,0,0);q.addColorStop(0,'#f2b36b');q.addColorStop(1,'#c47a2c');box(g,0,-H,W,H,q,'#7a4a14',4);g.shadowColor='transparent';
   g.strokeStyle='#8a5a22';g.lineWidth=2;g.beginPath();g.moveTo(5,-H+5);g.lineTo(W-5,-5);g.moveTo(W-5,-H+5);g.lineTo(5,-5);g.stroke();g.strokeRect(5,-H+5,W-10,H-10);
   box(g,W/2-22,-H/2-9,44,18,'#fff8dc','#8a5a22',4);PT(g,p.mass+' kg',W/2,-H/2,'#5a3414',13,'center','800')});c.restore();
  // push arrow (blue, pushing from the left) and friction arrow (red, from the right), both pointing at the crate
  const L1=p.force,L2=f;if(L1>3)arrow(c,xl-L1-2,ym,xl-2,ym,'#1c7ed6',6,13);if(L2>3)arrow(c,xl+W+2+L2,yT-10,xl+W+2,yT-10,'#e03131',6,13);
  knob(c,mx,361,false,'force',20);
  row(c,132,'Mass '+p.mass+' kg','mass');row(c,178,'Grip '+p.friction.toFixed(2),'friction');lb(c,'Push '+p.force+' N',34,224);
  lb(c,a>0?'The crate slides':'Friction holds it',34,270);
  PT(c,'→ Push',660,100,'#1864ab',13,'right');PT(c,'← Friction',660,120,'#c92a2a',13,'right');
  goal(c,t,won,'Goal: push 30 N or more, crate stays','Still!  push = friction')},
});

done();
})();
