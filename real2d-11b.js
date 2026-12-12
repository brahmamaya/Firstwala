/* Class 11 simulations (part 2) whose flat 2D picture is redone in the realistic, hands-on style of docs/REALISTIC-SIMS.md
   (recipe: 'Class 11/12 2D redesign recipe'): buoyancy, banked-turn, conical-pendulum, vertical-circle, torricelli.
   Same mechanism as real2d-11.js: only the default 2D drawing changes (plus drag handles and a kid challenge); controls, metrics,
   lesson text and the Ultra-Realistic 3D scene stay exactly as the library built them. Runs after real2d-11.js. */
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

/* ===================== Buoyancy: a wooden or metal cube in a glass tank of liquid ===================== */
const BU_F=p=>p.objectDensity/p.fluidDensity,BU_WIN=p=>Math.abs(BU_F(p)-.5)<.01;
redo('buoyancy',{
 handles:[{key:'objectDensity',axis:'y',dir:1,per:.09}],
 kidGoal:{ask:'Make the block float with exactly half of it under the liquid! Change the block density or the liquid density.',win:'Half under! A floating block pushes aside liquid that weighs as much as the block, so the part under = block density / liquid density. Here that is 1/2.',test:BU_WIN},
 draw:(c,p,t)=>{const yT=388,yW=235,fl=382,side=34*Math.cbrt(p.volume),cx=445,f=BU_F(p),V=p.volume/1000,Wn=p.objectDensity*V*G,won=BU_WIN(p),sinks=f>1;
  // the table, the empty glass tank with its scale (only changes never): one cached picture
  layer(c,'bu','x',c=>{room(c,['#e3f0ff','#f4f9ff'],yT);
   c.save();c.shadowColor='#0004';c.shadowBlur=12;c.shadowOffsetY=5;c.fillStyle='#ffffff40';c.fillRect(250,138,390,248);c.restore();
   c.strokeStyle='#9cc3d8';c.lineWidth=6;c.lineJoin='round';c.beginPath();c.moveTo(250,138);c.lineTo(250,386);c.lineTo(640,386);c.lineTo(640,138);c.stroke();
   c.strokeStyle='#4a7a94';c.lineWidth=1.5;c.beginPath();for(let i=0,y=150;y<376;i++,y+=16){c.moveTo(637,y);c.lineTo(637-(i%5?8:15),y)}c.stroke()});
  // block: slides to the bottom when denser than the liquid, otherwise floats with the part ρ_block/ρ_liquid under the surface
  let bottom;if(sinks){const q=Math.min(1,cycle(t,6)/2.2);bottom=yW+side*.8+(fl-yW-side*.8)*q*q}else bottom=yW+(f<1?f*side+1.6*Math.sin(t*2.2):side+8);
  const top=bottom-side,x0=cx-side/2,cy=top+side/2,sub=Math.max(0,Math.min(side,bottom-yW));
  c.save();c.translate(x0,top);spr(c,'bk|'+side.toFixed(1)+'|'+p.objectDensity,-4,-14,side+24,side+22,g=>{const col=mix('#e9c27d','#8c98a5',(p.objectDensity-300)/1200),dk=mix(col,'#000000',.28),lt=mix(col,'#ffffff',.35);
   let q=g.createLinearGradient(0,0,0,side);q.addColorStop(0,lt);q.addColorStop(1,col);box(g,0,0,side,side,q,dk,3);
   g.fillStyle=lt;g.beginPath();g.moveTo(0,0);g.lineTo(10,-9);g.lineTo(side+10,-9);g.lineTo(side,0);g.fill();g.strokeStyle=dk;g.lineWidth=1.3;g.stroke();
   g.fillStyle=dk;g.beginPath();g.moveTo(side,0);g.lineTo(side+10,-9);g.lineTo(side+10,side-9);g.lineTo(side,side);g.fill();g.stroke();
   g.strokeStyle=mix(col,'#000000',.2);g.lineWidth=1.2;g.beginPath();
   if(p.objectDensity<1000){for(let i=1;i<6;i++){const y=side*i/6;g.moveTo(4,y);g.bezierCurveTo(side*.3,y+3,side*.6,y-3,side-4,y)}}else{for(const [x,y] of[[9,9],[side-9,9],[9,side-9],[side-9,side-9]]){g.moveTo(x+3,y);g.arc(x,y,3,0,TAU)}}g.stroke()});c.restore();
  // the liquid in front of the block (see-through) with its surface; colour follows the liquid density
  spr(c,'bw'+p.fluidDensity,250,yW-8,390,fl+4-(yW-8),g=>{const wc=mix('#a8e6ff','#2f6fd6',(p.fluidDensity-700)/600),q=g.createLinearGradient(0,yW,0,fl);q.addColorStop(0,wc+'80');q.addColorStop(1,mix(wc,'#103a8a',.4)+'c0');g.fillStyle=q;g.fillRect(253,yW,384,fl+2-yW);g.fillStyle='#ffffffaa';g.fillRect(253,yW-1,384,2.5);g.fillStyle='#ffffff30';g.fillRect(259,yW+4,5,fl-yW-10)});
  if(!sinks&&f<1){c.save();c.strokeStyle='#ffffffa0';c.lineWidth=1.6;for(const k of[0,.5]){const r=cycle(t*.5+k,1);c.globalAlpha=1-r;c.beginPath();c.ellipse(cx,yW+1,side/2+8+r*34,3+r*5,0,0,TAU);c.stroke()}c.restore()}
  // weight (orange, from the middle of the block) and buoyancy (blue, from the middle of the part under water)
  const len=F=>Math.min(70,10+F*.12),B=sinks?p.fluidDensity*V*G:Wn;
  ar(c,cx-14,cy,cx-14,cy+len(Wn),COL.weight);ar(c,cx+14,sub>0?bottom-sub/2:cy,cx+14,(sub>0?bottom-sub/2:cy)-len(B),COL.pull);
  knob(c,cx+side/2+36,cy,true,'objectDensity',20);
  row(c,150,'objectDensity','Block ρ '+p.objectDensity);row(c,200,'fluidDensity','Fluid ρ '+p.fluidDensity);row(c,250,'volume','Size '+p.volume+' L');
  lb(c,sinks?'Sinks: weight wins':f<1?'Floats: '+Math.round(f*100)+'% under':'Hangs: equal',34,300);
  PT(c,'↓ Weight',34,338,'#c2410c',13);PT(c,'↑ Buoyancy',34,358,'#1864ab',13);
  goal(c,t,won,'Goal: float with exactly half under','Half under!  ρ block = ½ ρ liquid')},
});

/* ===================== Banked road: a car seen from behind on a tilted road, with a speedometer ===================== */
const BK_V=p=>Math.sqrt(p.radius*G*Math.tan(rad(p.angle))),BK_WIN=p=>Math.abs(BK_V(p)-20)<1;
let HILL;
// scrolling hills and trees (one tileable strip, drawn twice); the scenery slides past because the car goes round the bend
function hills(c,off,yG){if(!HILL){HILL=document.createElement('canvas');HILL.width=1300;HILL.height=260;const g=HILL.getContext('2d');g.scale(2,2);
  for(const [base,amp,col,ph] of[[62,16,'#a5dcae',.5],[92,11,'#7acb86',2]]){g.fillStyle=col;g.beginPath();g.moveTo(0,130);for(let u=0;u<=650;u+=10)g.lineTo(u,base+amp*Math.sin(TAU*u/650+ph)+amp*.5*Math.sin(TAU*3*u/650));g.lineTo(650,130);g.fill()}
  for(const u of[90,260,420,560]){const y=92+11*Math.sin(TAU*u/650+2)+5.5*Math.sin(TAU*3*u/650);g.fillStyle='#7a4b22';g.fillRect(u-2,y-14,4,14);dot(g,u,y-22,12,'#2f9e44');dot(g,u-3,y-25,5,'#51cf66')}}
  c.drawImage(HILL,20+off,yG-130,650,130);c.drawImage(HILL,20+off-650,yG-130,650,130)}
redo('banked-turn',{
 handles:[{key:'angle',axis:'y',dir:-1,per:4.6}],
 kidGoal:{ask:'Find the safe speed! Bank the road so the car can turn at 72 km/h (20 m/s) with no friction.',win:'Safe speed 20 m/s! Without friction the road pushes the car up and inwards; tan θ = v² / (r g), so a steeper bank or a wider bend allows a higher speed.',test:BK_WIN},
 draw:(c,p,t)=>{const th=rad(p.angle),cs=Math.cos(th),sn=Math.sin(th),yG=372,A=[250,yG],W=280,B=[A[0]+W*cs,A[1]-W*sn],v=BK_V(p),om=Math.sqrt(G*Math.tan(th)/p.radius),won=BK_WIN(p);
  layer(c,'bk','x',c=>{let g=c.createLinearGradient(0,12,0,yG);g.addColorStop(0,'#74c0fc');g.addColorStop(1,'#d0ebff');c.fillStyle=g;c.fillRect(20,12,650,yG-12);
   dot(c,648,100,20,'#ffe066');dot(c,648,100,14,'#fff3bf');for(const [x,y,s] of[[300,120,1],[470,150,.8],[130,100,.9]]){c.fillStyle='#ffffffdd';for(const [dx,dy,r] of[[0,0,16],[18,-6,20],[40,2,15],[20,6,14]])dot(c,x+dx*s,y+dy*s,r*s,'#ffffffdd')}});
  hills(c,cycle(t*om*180,650),yG);
  layer(c,'bk2',p.angle,c=>{let g=c.createLinearGradient(0,yG-6,0,492);g.addColorStop(0,'#69c06a');g.addColorStop(1,'#2f8a3c');c.fillStyle=g;c.fillRect(20,yG-6,650,492-yG+6);
   c.fillStyle='#b98b5e';c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(B[0],yG);c.closePath();c.fill();
   c.save();c.translate(A[0],A[1]);c.rotate(-th);c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;g=c.createLinearGradient(0,0,0,13);g.addColorStop(0,'#6b7480');g.addColorStop(1,'#3d444d');c.fillStyle=g;c.fillRect(0,0,W,13);c.shadowColor='transparent';
   c.strokeStyle='#ffffffcc';c.lineWidth=2;c.setLineDash([16,12]);c.beginPath();c.moveTo(14,6.5);c.lineTo(W-18,6.5);c.stroke();c.setLineDash([]);
   box(c,W-12,-13,12,13,'#e03131','#9c1f17',2);c.fillStyle='#fff';c.fillRect(W-12,-8,12,3);c.restore()});
  // the car: a cached picture seen from behind, tilted with the road, jiggling a little
  const s=150,S=[A[0]+s*cs,A[1]-s*sn],C=[S[0]-28*sn,S[1]-28*cs];
  c.save();c.translate(S[0],S[1]);c.rotate(-th);c.translate(0,-Math.abs(Math.sin(t*9))*1.1);spr(c,'car',-48,-62,96,70,g=>{g.shadowColor='#0005';g.shadowBlur=6;g.shadowOffsetY=3;
   for(const x of[-27,27]){box(g,x-8,-20,16,20,'#2b2f36',null,5)}g.shadowColor='transparent';
   let q=g.createLinearGradient(0,-36,0,-12);q.addColorStop(0,'#ff6b6b');q.addColorStop(1,'#c92a2a');box(g,-35,-36,70,24,q,'#8f1d1d',7);
   g.fillStyle='#e03131';g.beginPath();g.moveTo(-26,-36);g.lineTo(-20,-54);g.lineTo(20,-54);g.lineTo(26,-36);g.closePath();g.fill();g.strokeStyle='#8f1d1d';g.lineWidth=1.5;g.stroke();
   g.fillStyle='#a5d8ff';g.beginPath();g.moveTo(-21,-38);g.lineTo(-16,-51);g.lineTo(16,-51);g.lineTo(21,-38);g.closePath();g.fill();g.fillStyle='#ffffff90';g.fillRect(-12,-49,8,9);
   box(g,-30,-30,12,7,'#ffd43b','#b8860b',2);box(g,18,-30,12,7,'#ffd43b','#b8860b',2);box(g,-9,-24,18,8,'#f8f9fa','#868e96',1.5)});c.restore();
  // forces from the middle of the car: weight, push of the road (square to the road) and, in green, the sideways part that turns the car
  const wl=44;ar(c,C[0],C[1],C[0],C[1]+wl,COL.weight);ar(c,C[0],C[1],C[0]-sn/cs*wl,C[1]-wl,COL.pull);
  ar(c,C[0],C[1],C[0]-Math.max(9,wl*Math.tan(th)),C[1],COL.net);
  knob(c,B[0],B[1]-18,true,'angle',20);
  // speedometer: the needle climbs to the safe speed and stays there
  const D=[112,326],val=Math.min(170,v*3.6)*Math.min(1,cycle(t,7)/1.6)**.5,na=rad(135+270*val/170);
  spr(c,'dial',D[0]-52,D[1]-52,104,104,g=>{g.shadowColor='#0005';g.shadowBlur=8;g.shadowOffsetY=3;dot(g,D[0],D[1],46,'#2b3340');g.shadowColor='transparent';dot(g,D[0],D[1],41,'#f8f9fa');g.strokeStyle='#343a40';g.lineWidth=1.6;g.beginPath();
   for(let k=0;k<=170;k+=10){const a=rad(135+270*k/170),r0=k%50?35:30;g.moveTo(D[0]+r0*Math.cos(a),D[1]+r0*Math.sin(a));g.lineTo(D[0]+39*Math.cos(a),D[1]+39*Math.sin(a))}g.stroke()});
  ln(c,D[0],D[1],D[0]+31*Math.cos(na),D[1]+31*Math.sin(na),'#e03131',3);dot(c,D[0],D[1],5,'#343a40');
  row(c,150,'angle','Bank '+p.angle+'°');row(c,200,'radius','Turn '+p.radius+' m');
  lb(c,Math.round(v*3.6)+' km/h safe',D[0],386,'center');
  PT(c,'↓ Weight',486,98,'#c2410c',13);PT(c,'↖ Push of the road',486,118,'#1864ab',13);PT(c,'← Turns the car',486,138,'#2b8a3e',13);
  goal(c,t,won,'Goal: safe speed 72 km/h (20 m/s)','Safe speed 20 m/s!  tan θ = v²/(r g)')},
});

/* ===================== Conical pendulum: a bob whirled from a ceiling hook ===================== */
const CP_WIN=p=>p.th>=60;
redo('conical-pendulum',{
 handles:[{key:'th',axis:'x',dir:1,per:1.5}],
 kidGoal:{ask:'Whirl the bob out to 60° or more, so the string pulls twice as hard as the weight!',win:'At 60° the string pulls with T = mg / cos θ = 2 mg: its upward part must still hold the bob up, so the more it swings out, the harder it pulls.',test:CP_WIN},
 draw:(c,p,t)=>{const S=72,Ls=p.L*S,th=rad(p.th),cs=Math.cos(th),sn=Math.sin(th),px=425,py=98,yT=392,rx=Ls*sn,ry=rx*.24+3,yc=py+Ls*cs,w=Math.sqrt(G/(p.L*cs)),a=w*t,won=CP_WIN(p);
  layer(c,'cp','x',c=>{room(c,['#e5dbff','#f6f2ff'],yT);
   let g=c.createLinearGradient(0,76,0,96);g.addColorStop(0,'#d9a066');g.addColorStop(1,'#a8703a');c.fillStyle=g;c.fillRect(295,76,260,20);c.fillStyle='#8f5d2e';c.fillRect(295,76,6,20);c.fillRect(549,76,6,20);
   c.strokeStyle='#00000030';c.lineWidth=1.2;c.beginPath();c.moveTo(305,84);c.lineTo(545,85);c.moveTo(305,90);c.lineTo(545,89);c.stroke();dot(c,px,98,5,'#c0c8d0','#6c7a86',2)});
  const bx=px+rx*Math.cos(a),by=yc+ry*Math.sin(a),rb=9+p.m*5;
  c.save();c.strokeStyle='#7048e888';c.lineWidth=2;c.setLineDash([6,5]);c.beginPath();c.ellipse(px,yc,rx,ry,0,0,TAU);c.stroke();ln(c,px,py,px,yc,'#7048e855',1.5,[4,4]);c.restore();
  shd(c,bx,yT+20+(by-yc)*.9,rb+6,.25);
  ln(c,px,py,bx,by,'#5c4a2e',2.4);
  c.save();c.translate(bx,by);spr(c,'cb|'+rb.toFixed(1),-rb-6,-rb-6,2*rb+14,2*rb+16,g=>{const q=g.createRadialGradient(-rb*.35,-rb*.35,2,0,0,rb);q.addColorStop(0,'#fff3bf');q.addColorStop(.4,'#fcc419');q.addColorStop(1,'#d9480f');g.shadowColor='#0005';g.shadowBlur=8;g.shadowOffsetY=3;dot(g,0,0,rb,q,'#a8480b',1.5)});c.restore();
  // forces on the bob: weight, pull of the string, and the green sideways part that points to the middle of the circle
  const Wl=18+p.m*14,Tl=Wl/cs,k=Math.min(1,.8*Ls/Tl),dx=px-bx,dy=py-by,dl=Math.hypot(dx,dy),mx=px-bx,my=yc-by,ml=Math.hypot(mx,my)||1;
  ar(c,bx,by,bx,by+Wl*k,COL.weight);ar(c,bx,by,bx+dx/dl*Tl*k,by+dy/dl*Tl*k,COL.pull);
  if(ml>2)ar(c,bx,by,bx+mx/ml*Wl*sn/cs*k,by+my/ml*Wl*sn/cs*k*.9,COL.net);
  knob(c,px+rx,yc,false,'th',20);
  row(c,150,'L','String '+p.L.toFixed(2)+' m');row(c,200,'th','Angle '+p.th+'°');row(c,250,'m','Bob '+p.m.toFixed(1)+' kg');
  lb(c,'One turn = '+(TAU/w).toFixed(2)+' s',34,300);
  PT(c,'↓ Weight',34,340,'#c2410c',13);PT(c,'↗ String pull',34,360,'#1864ab',13);PT(c,'→ Push to the centre',34,380,'#2b8a3e',13);
  goal(c,t,won,'Goal: swing out to 60° or more','60°!  T = 2 mg')},
});

/* ===================== Vertical circle: a ball on a string round a wall peg, with a speed rail ===================== */
// the path of the ball (taut string, or free flight once the string goes slack); copied from the library sim so the picture matches its numbers
function circleTrack(p){const pts=[],dt=.004,R=p.R;let ph=0,om=p.u/R,taut=true,x=0,y=-R,vx=0,vy=0,t=0;
  while(t<12){if(taut){const T=om*om*R+G*Math.cos(ph);if(T<0&&Math.abs(ph)>.1){taut=false;x=R*Math.sin(ph);y=-R*Math.cos(ph);vx=R*om*Math.cos(ph);vy=R*om*Math.sin(ph)}else{om+=-(G/R)*Math.sin(ph)*dt;ph+=om*dt;pts.push([R*Math.sin(ph),-R*Math.cos(ph),1]);if(ph>TAU){ph-=TAU;if(t>1&&pts.length>10)break}}}
   if(!taut){vy-=G*dt;x+=vx*dt;y+=vy*dt;pts.push([x,y,0]);if(Math.hypot(x,y)>=R&&vy<0)break}t+=dt}
  return{pts,dt,T:pts.length*dt}}
const VC_CR=p=>Math.sqrt(5*G*p.R),VC_WIN=p=>p.u>=VC_CR(p)-.005&&p.u<=VC_CR(p)+.15;
redo('vertical-circle',{
 handles:[{key:'u',axis:'x',dir:1,per:27}],
 kidGoal:{ask:'Find the slowest start speed that still lets the ball go all the way round! Slide the knob to the green flag.',win:'Just enough! At the top the string only just stays taut when v² = g R, which needs a start speed of √(5 g R) at the bottom.',test:VC_WIN},
 draw:(c,p,t)=>{const tr=memo('vc2'+p.R+p.u,()=>circleTrack(p)),cx=385,cy=215,Sc=58,Rs=p.R*Sc,crit=VC_CR(p),won=VC_WIN(p),RX=250,KX=u=>RX+(u-2)*27,yR=372;
  layer(c,'vc',p.R,c=>{room(c,['#fff0d6','#fff8ea'],395);
   c.save();c.fillStyle='#ffffff90';c.strokeStyle='#e8c98a';c.lineWidth=2;c.beginPath();c.arc(cx,cy,Rs+20,0,TAU);c.fill();c.stroke();c.restore();
   c.save();c.shadowColor='#0005';c.shadowBlur=6;c.shadowOffsetY=3;dot(c,cx,cy,9,'#e6b422','#8a6a00',2);c.restore();
   c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,RX-14,yR-7,27*10+28,14,'#ffd54a','#c99a12',5);c.restore();
   c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();for(let u=2;u<=12;u++){c.moveTo(KX(u),yR-7);c.lineTo(KX(u),yR-7+(u%5?4:8))}c.stroke()});
  c.save();c.strokeStyle='#e8a33a99';c.lineWidth=2;c.setLineDash([7,6]);c.beginPath();c.arc(cx,cy,Rs,0,TAU);c.stroke();c.restore();
  const k=Math.floor(cycle(t,tr.T)/tr.dt),q=tr.pts[Math.min(k,tr.pts.length-1)],bx=cx+q[0]*Sc,by=cy-q[1]*Sc,taut=!!q[2];
  if(taut)ln(c,cx,cy,bx,by,'#6b4f2a',2.4);else ln(c,cx,cy,bx,by,'#e0313180',1.6,[4,5]);
  c.save();c.translate(bx,by);spr(c,'vb'+taut,-20,-20,40,44,g=>{const q=g.createRadialGradient(-4,-4,2,0,0,13);q.addColorStop(0,taut?'#d3f9d8':'#ffc9c9');q.addColorStop(.4,taut?'#40c057':'#ff6b6b');q.addColorStop(1,taut?'#1b6b2c':'#a51d14');g.shadowColor='#0005';g.shadowBlur=7;g.shadowOffsetY=3;dot(g,0,0,13,q,taut?'#12501f':'#7a130d',1.5)});c.restore();
  // weight and, while the string is taut, the pull of the string (long at the bottom, short or zero at the top)
  ar(c,bx,by+13,bx,by+13+20,COL.weight);
  if(taut){const v2=p.u*p.u-2*G*(q[1]+p.R),T=Math.max(0,v2/p.R-G*q[1]/p.R)/G,d=Math.hypot(cx-bx,cy-by),L=Math.min(128,20*T,d-18);
   if(L>8){const ux=(cx-bx)/d,uy=(cy-by)/d;ar(c,bx+ux*13,by+uy*13,bx+ux*(13+L),by+uy*(13+L),COL.pull)}}
  // the speed rail: drag the knob; the green flag marks the least speed that gets the ball round
  const fx=KX(Math.min(12,crit));ln(c,fx,yR,fx,yR-18,'#2b8a3e',2.5);c.fillStyle='#40c057';c.beginPath();c.moveTo(fx,yR-18);c.lineTo(fx+12,yR-14);c.lineTo(fx,yR-10);c.fill();
  knob(c,KX(p.u),yR,false,'u',20);
  row(c,150,'R','Radius '+p.R.toFixed(2)+' m');row(c,200,'u','Speed '+p.u.toFixed(1)+' m/s');row(c,250,'m','Mass '+p.m.toFixed(1)+' kg');
  lb(c,p.u>=crit?'Goes all the way round':p.u*p.u<=2*G*p.R?'Swings like a pendulum':'String goes slack!',34,300);
  PT(c,'↓ Weight',34,340,'#c2410c',13);PT(c,'↖ String pull',34,360,'#1864ab',13);PT(c,'▶ Green flag = loop speed',34,380,'#2b8a3e',13);
  goal(c,t,won,'Goal: least speed to loop (the flag)','Just enough!  v = √(5gR)')},
});

/* ===================== Torricelli: a water tank on a stand, a jet and a bucket to hit, with a floor ruler ===================== */
const TQ_R=p=>Math.sqrt(3.2*p.head),TQ_WIN=p=>Math.abs(TQ_R(p)-2.5)<=.25;
redo('torricelli',{
 handles:[{key:'head',axis:'y',dir:-1,per:64}],
 kidGoal:{ask:'Make the water jet land in the bucket! Change how deep the water is above the hole.',win:'In the bucket! The jet leaves with v = √(2gh): deeper water gives a faster jet that lands farther away.',test:TQ_WIN},
 draw:(c,p,t)=>{const S=64,yF=388,yH=337,ox=414,yS=yH-p.head*S,v=Math.sqrt(2*G*p.head),fall=Math.sqrt(1.6/G),won=TQ_WIN(p),xL=ox+v*fall*S,ho=2+p.area*2;
  layer(c,'tq',p.head+'|'+p.area,c=>{room(c,['#e0f4ff','#f3fbff'],yF);
   // short wooden stand, the glass tank and the water in it
   c.save();c.shadowColor='#0004';c.shadowBlur=8;c.shadowOffsetY=3;box(c,230,349,180,12,'#c98a4b','#8a5a2b',3);c.restore();box(c,240,361,16,27,'#b97d3f',null,2);box(c,384,361,16,27,'#b97d3f',null,2);
   let g=c.createLinearGradient(0,yS,0,346);g.addColorStop(0,'#74c0fcbb');g.addColorStop(1,'#1c7ed6dd');c.fillStyle=g;c.fillRect(243,yS,154,346-yS);c.fillStyle='#ffffffaa';c.fillRect(243,yS-1,154,2.5);c.fillStyle='#ffffff30';c.fillRect(248,yS+4,5,346-yS-10);
   c.strokeStyle='#9cc3d8';c.lineWidth=6;c.lineJoin='round';c.beginPath();c.moveTo(240,126);c.lineTo(240,348);c.lineTo(400,348);c.lineTo(400,126);c.stroke();
   // nozzle in the wall (opening grows with the hole area) and the tap that keeps the level steady
   box(c,396,yH-ho-3,18,2*ho+6,'#aab4be','#5d6872',2);box(c,398,yH-ho,16,2*ho,'#1a3a52',null,1);
   c.save();c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,320,98,56,12,'#aab4be','#5d6872',4);box(c,366,76,12,34,'#aab4be','#5d6872',3);box(c,350,106,14,16,'#aab4be','#5d6872',3);c.restore();
   // bucket on the floor at 2.5 m and a ruler along the floor, zero under the hole
   const bx=ox+2.5*S;g=c.createLinearGradient(bx-20,0,bx+20,0);g.addColorStop(0,'#ff8787');g.addColorStop(.5,'#ffa8a8');g.addColorStop(1,'#e03131');c.fillStyle=g;c.strokeStyle='#9c1f17';c.lineWidth=1.5;
   c.beginPath();c.moveTo(bx-19,yF-34);c.lineTo(bx+19,yF-34);c.lineTo(bx+15,yF);c.lineTo(bx-15,yF);c.closePath();c.fill();c.stroke();c.fillStyle='#7a130d';c.beginPath();c.ellipse(bx,yF-34,19,4,0,0,TAU);c.fill();
   box(c,ox,yF+5,224+6,13,'#ffd54a','#c99a12',2);c.strokeStyle='#5a4300';c.lineWidth=1.2;c.beginPath();for(let i=0;i<=7;i++){const x=ox+i*32;c.moveTo(x,yF+5);c.lineTo(x,yF+(i%2?11:17))}c.stroke();
   for(let m=1;m<=3;m++)PT(c,m,ox+m*S,yF+32,'#4a3000',13,'center')});
  // the water stream from the tap, the jet and its splash
  const sx=357;c.save();c.strokeStyle='#4dabf7';c.lineWidth=3.5;c.setLineDash([9,5]);c.lineDashOffset=-t*40;c.beginPath();c.moveTo(sx,122);c.lineTo(sx,yS);c.stroke();c.restore();
  c.save();c.strokeStyle='#ffffff90';c.lineWidth=1.5;c.globalAlpha=.8;const rr=cycle(t,1);c.globalAlpha=1-rr;c.beginPath();c.ellipse(sx,yS,6+rr*16,2+rr*3,0,0,TAU);c.stroke();c.restore();
  const jw=2.5+p.area*2.2;c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();for(let i=0;i<=44;i++){const q=fall*i/44,X=ox+v*q*S,Y=yH+.5*G*q*q*S;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.strokeStyle='#4dabf7';c.lineWidth=jw;c.stroke();c.strokeStyle='#e7f5ff';c.lineWidth=Math.max(1,jw*.35);c.stroke();c.restore();
  for(let i=0;i<10;i++){const q=cycle(t*.9+i*fall/10,fall);dot(c,ox+v*q*S,yH+.5*G*q*q*S,jw*.45+.6,'#d0ebff')}
  c.save();c.strokeStyle='#ffffffc0';c.lineWidth=1.8;for(const k of[0,.5]){const r=cycle(t*1.6+k,1);c.globalAlpha=(1-r)*.9;c.beginPath();c.ellipse(xL,yF+1,4+r*18,1.5+r*4,0,0,TAU);c.stroke()}c.restore();
  // head h: the double arrow from the surface down to the hole; drag the yellow knob on the surface to change it
  const mid=(yS+yH)/2;arrow(c,310,mid,310,yS+3,'#0b3d6b',2,8);arrow(c,310,mid,310,yH-3,'#0b3d6b',2,8);PT(c,'h = '+p.head.toFixed(1)+' m',318,mid,'#08305a',13);
  knob(c,268,yS,true,'head',20);
  row(c,150,'head','Head '+p.head.toFixed(1)+' m');row(c,200,'area','Hole '+p.area.toFixed(1)+' cm²');
  lb(c,'Jet speed '+v.toFixed(1)+' m/s',34,250);
  goal(c,t,won,'Goal: land the jet in the bucket','In the bucket!  v = √(2gh)')},
});
done();
})();
