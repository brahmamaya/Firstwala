/* Class 11 simulations whose flat 2D picture is redone in the realistic, hands-on style of docs/REALISTIC-SIMS.md
   (recipe: 'Class 11/12 2D redesign recipe'). Only the default 2D drawing changes: controls, metrics, lesson text and
   the Ultra-Realistic 3D scene stay exactly as the library built them. Works through labkit.js pack(): an entry whose id
   already exists replaces that sim's 2D renderer and adds drag handles and a kid challenge. Runs after class8-new.js. */
(() => {
'use strict';
const {clamp,rad,cycle,pack,PI,TAU}=window.PhysicaLab;
const {ln,arrow,dot,box,mix,PT,grip,pm,cheer}=window.PhysicaGradeKit;
// the sandbox that indexes the packs (tools/subject-manifest.js) has no library yet: nothing to redo there
const lib=window.PhysicaSims;
if(!lib)return;
const {add,done}=pack();
// Replaces the 2D drawing of an existing sim. Title, text, controls and metrics are copied from the live sim, never retyped;
// the lesson (worked line, presets) that pack() would overwrite is put back exactly as it was (or removed if there was none).
function redo(id,spec){const o=lib.find(s=>s.id===id);if(!o)return;const old=window.SimulationLessons[id];
  add({base:o.base,id,title:o.title,description:o.description,formula:o.formula,observe:o.observe,tryText:o.try,controls:o.controls,metrics:o.metrics,flat:true,...spec});
  if(old)window.SimulationLessons[id]=old;else delete window.SimulationLessons[id]}
// cream label card, 13 px
const lb=(c,s,x,y,al='left')=>window.PhysicaGradeKit.LB(c,s,x,y,al,13);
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
  room(c,['#bfe3fb','#eaf6ff'],yT);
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
  box(c,L-14,-26,14,26,'#40c057','#2b8a3e',3);
  const sMax=L-14-26,s=60+Math.min(sMax-60,.5*acc*cycle(t,5)**2*22);
  c.save();c.translate(s,0);c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;g=c.createLinearGradient(0,-34,0,0);g.addColorStop(0,'#ff7a6e');g.addColorStop(1,'#d6342a');box(c,-26,-34,52,34,g,'#9c1f17',5);c.shadowColor='transparent';
  c.fillStyle='#ffd43b';c.fillRect(-26,-22,52,7);c.fillStyle='#ffffff88';c.fillRect(-22,-31,44,3);c.restore();
  c.restore();
  dot(c,F[0],F[1],6,'#e6b422','#8a6a00',2);
  // protractor (clear plastic quarter disc) at the foot, then the angle arc
  c.save();c.fillStyle='rgba(255,255,255,.38)';c.strokeStyle='#3b6ea5';c.lineWidth=1.5;c.beginPath();c.moveTo(F[0],F[1]);c.lineTo(F[0]-78,F[1]);c.arc(F[0],F[1],78,PI,1.5*PI);c.closePath();c.fill();c.stroke();
  c.beginPath();for(let k=0;k<=90;k+=10){const r0=k%30?70:62;c.moveTo(F[0]-r0*Math.cos(rad(k)),F[1]-r0*Math.sin(rad(k)));c.lineTo(F[0]-78*Math.cos(rad(k)),F[1]-78*Math.sin(rad(k)))}c.stroke();
  c.fillStyle='rgba(255,196,0,.55)';c.strokeStyle='#f59f00';c.lineWidth=3;c.beginPath();c.moveTo(F[0],F[1]);c.arc(F[0],F[1],50,PI,PI+th);c.closePath();c.fill();c.beginPath();c.arc(F[0],F[1],50,PI,PI+th);c.stroke();c.restore();
  // force arrows from the middle of the box: weight, friction (up the slope) and, in blue, the push of the ramp
  const s0=s,C=[T[0]+s0*cs+17*sn,T[1]+s0*sn-17*cs],fr=Math.min(9.8*sn,p.mu*9.8*cs)*5;
  arrow(c,C[0],C[1],C[0]+sn*9.8*cs*4,C[1]-cs*9.8*cs*4,COL.pull,4,11);
  arrow(c,C[0],C[1],C[0],C[1]+40,COL.weight,5,12);
  if(fr>6){const tx=C[0]-cs*fr,ty=C[1]-sn*fr;arrow(c,C[0],C[1],tx,ty,COL.fric,5,12)}
  // controls: the angle is dragged at the top end of the plank; the grip has - / + buttons
  grip(c,T[0],T[1],true);window.PhysicaHandle(c,'angle',T[0],T[1],20);
  lb(c,'Ramp angle '+p.angle+'°',34,132);pm(c,50,178,'mu',-1);lb(c,'Grip '+p.mu.toFixed(2),120,178,'center');pm(c,190,178,'mu',1);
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
  room(c,['#fff1b8','#fff8dc'],yT);
  // stand: heavy base, steel pole, boss head and the rod that carries the pulley
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;box(c,470,388,140,10,'#4a5560','#2c333a',3);c.restore();
  rod(c,536,112,9,278,true);box(c,528,138,25,24,'#6c7a86','#3d464e',4);rod(c,cx,cy-4,200,8,false);
  // a hanging ruler (clipped to the rod)
  ruler(c,458,150,22,200,10);box(c,455,144,28,10,'#c0c8d0','#6c7a86',2);
  const w=m=>34+m*2.6,h=m=>30+m*4.5,xL=cx-(R-3),xR=cx+(R-3),t1=262-d,t2=262+d;
  // strings (red cords)
  c.strokeStyle='#d6336c';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(xL,cy);c.lineTo(xL,t1-8);c.moveTo(xR,cy);c.lineTo(xR,t2-8);c.stroke();
  // weights: slotted cylinders, blue on the left and orange on the right, with a hook ring on top
  for(const [x,top,m,c1,c2] of [[xL,t1,p.m1,'#5aa9ff','#1259b5'],[xR,t2,p.m2,'#ffb347','#d9480f']]){const W=w(m),H=h(m);
    c.save();c.shadowColor='#0004';c.shadowBlur=8;c.shadowOffsetY=4;const g=c.createLinearGradient(x-W/2,0,x+W/2,0);g.addColorStop(0,c1);g.addColorStop(.35,mix(c1,'#ffffff',.35));g.addColorStop(1,c2);box(c,x-W/2,top,W,H,g,mix(c2,'#000000',.4),6);c.restore();
    c.strokeStyle='#00000030';c.lineWidth=1.5;c.beginPath();c.moveTo(x-W/2+3,top+7);c.lineTo(x+W/2-3,top+7);c.moveTo(x-W/2+3,top+H-7);c.lineTo(x+W/2-3,top+H-7);c.stroke();
    dot(c,x,top-5,5,null,'#555',2.5);PT(c,m+' kg',x,top+H/2,'#fff',14,'center','800')}
  // force arrows beside each weight: blue = string pull T (up), orange = weight m g (down)
  for(const [x,top,m,sd] of [[xL,t1,p.m1,-1],[xR,t2,p.m2,1]]){const ax=x+sd*(w(m)/2+16),ay=top+h(m)/2;arrow(c,ax,ay,ax,ay-Tn*.5,COL.pull,4,10);arrow(c,ax,ay,ax,ay+m*G*.5,COL.weight,4,10)}
  // the pulley: grooved wheel whose spokes turn with the string, brass hub, the cord over the top
  let g=c.createRadialGradient(cx-8,cy-8,4,cx,cy,R);g.addColorStop(0,'#dfe6ec');g.addColorStop(1,'#7b8a98');c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;dot(c,cx,cy,R,g,'#4a5560',2.5);c.restore();
  dot(c,cx,cy,R-8,'#5d6f80');c.strokeStyle='#cfd8df';c.lineWidth=3;const ang=d/R;c.beginPath();for(let i=0;i<4;i++){const q=ang+i*PI/2;c.moveTo(cx,cy);c.lineTo(cx+(R-9)*Math.cos(q),cy+(R-9)*Math.sin(q))}c.stroke();
  dot(c,cx,cy,8,'#e6b422','#8a6a00',2);c.strokeStyle='#d6336c';c.lineWidth=3;c.beginPath();c.arc(cx,cy,R-3,PI,TAU);c.stroke();
  // drag the hook of a weight down to make it heavier, up to make it lighter
  grip(c,xL,t1-14,true);window.PhysicaHandle(c,'m1',xL,t1-14,20);grip(c,xR,t2-14,true);window.PhysicaHandle(c,'m2',xR,t2-14,20);
  PT(c,'↑ String pull T',34,128,'#1864ab',13);PT(c,'↓ Weight m g',34,150,'#c2410c',13);
  lb(c,a>0?'Right side is heavier':a<0?'Left side is heavier':'Balanced: nothing moves',34,180);
  pm(c,48,385,'m1',-1);lb(c,'Left '+p.m1+' kg',128,385,'center');pm(c,208,385,'m1',1);pm(c,450,385,'m2',-1);lb(c,'Right '+p.m2+' kg',530,385,'center');pm(c,610,385,'m2',1);
  goal(c,t,won,'Goal: make both weights equal','Balanced!  a = 0')},
});

/* ===================== Simple pendulum: a bob on a retort stand with a protractor, a metre rule and a stopwatch ===================== */
const PE_T=p=>2*PI*Math.sqrt(p.length/9.8),PE_WIN=p=>Math.abs(PE_T(p)-2)<.06;
redo('pendulum',{
 assumption:window.SimulationLessons.pendulum?.assumption,
 handles:[{key:'amplitude',axis:'x',dir:-1,per:1.8},{key:'length',axis:'y',dir:1,per:94}],
 kidGoal:{ask:'Build a seconds pendulum: one full swing in 2 s! Change the length until the swing time reads 2.0 s.',win:'A 1 m pendulum swings once in about 2 s: T = 2π√(L/g). Length sets the time, not the size of the swing or the weight of the bob.',test:PE_WIN},
 draw:(c,p,t)=>{const T=PE_T(p),th=rad(p.amplitude)*Math.cos(TAU*t/T),px=300,py=130,S=94,len=p.length*S,yT=398,A=rad(p.amplitude),won=PE_WIN(p);
  room(c,['#d3f3e4','#effaf3'],yT);
  // retort stand: base, pole, boss and the horizontal arm that holds the thread
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;box(c,405,386,130,12,'#4a5560','#2c333a',4);c.restore();
  rod(c,466,108,9,280,true);rod(c,px-4,121,175,9,false);box(c,459,114,24,24,'#6c7a86','#3d464e',4);box(c,px-9,116,18,20,'#c0c8d0','#6c7a86',3);
  // protractor (clear plastic half disc) behind the thread, the swing range tinted, ticks every 5 degrees
  c.save();c.fillStyle='rgba(120,190,255,.26)';c.strokeStyle='#4a90d9';c.lineWidth=1.5;c.beginPath();c.moveTo(px-100,py);c.arc(px,py,100,PI,0,true);c.closePath();c.fill();c.stroke();
  c.fillStyle='rgba(255,140,0,.32)';c.beginPath();c.moveTo(px,py);c.arc(px,py,100,PI/2,PI/2+A);c.closePath();c.fill();
  c.strokeStyle='#3b6ea5';c.lineWidth=1.3;c.beginPath();for(let k=-35;k<=35;k+=5){const r0=k%10?92:86,q=rad(k);c.moveTo(px+r0*Math.sin(q),py+r0*Math.cos(q));c.lineTo(px+100*Math.sin(q),py+100*Math.cos(q))}c.stroke();
  for(const k of[15,30])PT(c,k,px+78*Math.sin(rad(k)),py+78*Math.cos(rad(k)),'#1c4e80',13,'center');c.restore();
  // metre rule beside the stand with the length marker
  ruler(c,578,py,16,2.5*S+6,S/10);
  for(let m=.5;m<=2.5;m+=.5)PT(c,m%1?m.toFixed(1):m,572,py+m*S,'#2b5a45',13,'right');
  // the ghost thread to the release angle, the thread and the bob
  const K=[px-100*Math.sin(A),py+100*Math.cos(A)],B=[px+len*Math.sin(th),py+len*Math.cos(th)];
  ln(c,px,py,px-len*Math.sin(A),py+len*Math.cos(A),'#00000040',2,[6,5]);
  shd(c,B[0],yT-4,24,.2);
  ln(c,px,py,B[0],B[1],'#4a3b2a',2.2);
  {const g=c.createRadialGradient(B[0]-5,B[1]-5,2,B[0],B[1],16);g.addColorStop(0,'#ffd8d0');g.addColorStop(.35,'#ff5a4f');g.addColorStop(1,'#a51d14');c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=4;dot(c,B[0],B[1],16,g,'#7a130d',1.5);c.restore()}
  // marker on the rule at the thread length
  const my=py+len;c.fillStyle='#e03131';c.beginPath();c.moveTo(596,my);c.lineTo(604,my-6);c.lineTo(604,my+6);c.fill();ln(c,578,my,598,my,'#e03131',2.5);
  // stopwatch on the table: its hand makes one turn per swing
  c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=3;dot(c,100,372,24,'#f1f3f5','#495057',3);c.restore();box(c,95,342,10,6,'#868e96',null,2);
  c.strokeStyle='#868e96';c.lineWidth=1.5;for(let k=0;k<12;k++){const q=k*TAU/12;c.beginPath();c.moveTo(100+19*Math.sin(q),372-19*Math.cos(q));c.lineTo(100+22*Math.sin(q),372-22*Math.cos(q));c.stroke()}
  const q=TAU*cycle(t,T)/T;ln(c,100,372,100+17*Math.sin(q),372-17*Math.cos(q),'#e03131',2.5);dot(c,100,372,3,'#343a40');
  // handles: the orange knob on the protractor rim sets the release angle, the knob at the rule sets the length
  grip(c,K[0],K[1],false);window.PhysicaHandle(c,'amplitude',K[0],K[1],20);
  grip(c,622,my,true);window.PhysicaHandle(c,'length',622,my,18);
  pm(c,48,190,'amplitude',-1);lb(c,'Angle '+p.amplitude+'°',120,190,'center');pm(c,192,190,'amplitude',1);
  pm(c,48,235,'length',-1);lb(c,'Length '+p.length.toFixed(1)+' m',120,235,'center');pm(c,192,235,'length',1);
  lb(c,'One swing = '+T.toFixed(2)+' s',34,285);
  goal(c,t,won,'Goal: one swing in exactly 2 s','Seconds pendulum!  T = 2 s')},
});
done();
})();
