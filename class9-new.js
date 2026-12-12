/* Class 9 (new NCERT Science "Exploration") experiments that the existing library does not already cover, in the
   realistic style of docs/REALISTIC-SIMS.md. Every number shown is computed from the model. Uses the drawing kit
   that class8-new.js publishes (class8-new.js loads first). */
(() => {
'use strict';
const {R,S,N,clamp,cycle,pack,PI,TAU}=window.PhysicaLab;
const {ln,arrow,dot,box,mix,PT,LB,bg,beaker,thermometer,trk,grip}=window.PhysicaGradeKit;
const {add,done}=pack();
// a yellow round -/+ tap button that changes control `key` by d steps (registered as a handle); one place for every sim
const pm=(c,x,y,key,d)=>{c.fillStyle='#ffd43b';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,15,0,TAU);c.fill();c.stroke();c.fillStyle='#3a2200';c.fillRect(x-7,y-1.5,14,3);if(d>0)c.fillRect(x-1.5,y-7,3,14);window.PhysicaHandle(c,key,x,y,15,d)};
// green win banner and drifting stars: drawn when the kid challenge is solved (the sim decides when, from the model)
const cheer=(c,t,msg)=>{for(let i=0;i<6;i++){const a=t*1.4+i*1.05;PT(c,'★',60+(i*105)%560+Math.sin(a)*14,140+Math.sin(a*1.3)*26,'#ffc107',22+(i%3)*4,'center')}
  c.save();c.font='800 14px system-ui,sans-serif';const w=c.measureText(msg).width+26;box(c,345-w/2,78,w,28,'#2f9e44','#fff',14);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(msg,345,92);c.restore()};
const ch=(no,chapter,subject,group)=>({grade:9,chapterNo:no,chapter,subject,group,flat:true});
const E5=ch(5,'Exploring Mixtures and their Separation','chemistry','CHEMICAL SUBSTANCES'),E7=ch(7,'Work, Energy, and Simple Machines','physics','MOTION, FORCE AND ENERGY'),
  E8=ch(8,'Journey Inside the Atom','chemistry','CHEMICAL SUBSTANCES'),E10=ch(10,'Sound Waves: Characteristics and Applications','physics','NATURAL PHENOMENA'),
  E13=ch(13,'Earth as a System: Energy, Matter, and Life','botany','NATURAL RESOURCES');

/* ======================= Chapter 5: separating a liquid mixture by distillation ======================= */
// volatile liquid [name, boiling point °C, density g/mL, specific heat J/g°C, latent heat kJ/g]; the other liquid is water
const VOL={eth:['Ethanol',78.4,.789,2.44,.846],ace:['Acetone',56.1,.791,2.15,.501]};
// heat needed in four stages (kJ) and the state of the flask after q kJ have been supplied (ideal: the more volatile liquid boils off first)
function distil(k,q){const [name,bp,rho,c1,L1]=VOL[k],m1=40*rho,m2=60,C=m1*c1+m2*4.18,Q1=C*(bp-25)/1000,Q2=m1*L1,Q3=m2*4.18*(100-bp)/1000,Q4=m2*2.26;
  let T,v1,v2;if(q<=Q1){T=25+q*1000/C;v1=0;v2=0}else if(q<=Q1+Q2){T=bp;v1=40*(q-Q1)/Q2;v2=0}else if(q<=Q1+Q2+Q3){T=bp+(q-Q1-Q2)*1000/(m2*4.18);v1=40;v2=0}else{T=100;v1=40;v2=60*Math.min(1,(q-Q1-Q2-Q3)/Q4)}
  return{name,bp,T,v1,v2,total:Q1+Q2+Q3+Q4,boiling:(q>Q1&&q<Q1+Q2)?name:(q>Q1+Q2+Q3&&v2<60)?'Water':''}}
add({...E5,id:'c9-distillation',title:'Separating liquids by distillation',
 description:'Heat a mixture of two liquids with different boiling points. The liquid with the lower boiling point boils first, is cooled in the condenser and is collected.',
 formula:'Boil at the boiling point; vapour → condenser → liquid (distillate)',
 observe:'The thermometer stays at the boiling point of the liquid that is boiling, so the first distillate is the lower-boiling liquid.',
 tryText:'Supply enough heat to boil off all the ethanol. What does the thermometer read? What then collects in the receiver?',
 controls:[S('mix','Mixture (40 mL + 60 mL water)','eth',[['eth','Ethanol + water'],['ace','Acetone + water']]),R('q','Heat supplied',0,200,2,20,'kJ')],
 handles:[{key:'q',axis:'x',dir:1,per:.95}],
 kidGoal:{ask:'Collect pure ethanol! Slide the gas tap until all the ethanol has dripped over, but stop before the water starts to boil.',win:'Pure ethanol in the receiver and no water yet. Nice distilling!',test:p=>{const d=distil(p.mix,p.q);return d.v1>=39.9&&d.v2<.5}},
 metrics:p=>{const d=distil(p.mix,p.q);return[N('Flask temperature',d.T,'°C',1),N('Boiling point of '+d.name.toLowerCase(),d.bp,'°C',1),N('Distillate collected',d.v1+d.v2,'mL',1),N(d.name+' collected',d.v1,'mL',1),N('Water collected',d.v2,'mL',1),N('Now boiling',d.boiling||'Nothing yet / heating up')]},
 draw:(c,p,t)=>{const d=distil(p.mix,p.q),on=p.q>0&&p.q<d.total,flow=d.boiling?1:0;bg(c,'bench');
  const fx=130,fy=268,fr=46,res=1-(d.v1+d.v2)/100;
  // burner and flame
  c.save();const bgd=c.createLinearGradient(100,0,160,0);bgd.addColorStop(0,'#7b848c');bgd.addColorStop(.5,'#d3d9de');bgd.addColorStop(1,'#6a7279');c.fillStyle=bgd;c.fillRect(120,360,20,34);box(c,98,392,64,10,'#4b535a','#2c3237',3);c.restore();
  if(on){const h=12+p.q*.14+Math.sin(t*14)*3+6*flow;const fg=c.createLinearGradient(0,360-h,0,360);fg.addColorStop(0,'#ffcf5a00');fg.addColorStop(.4,'#ffb43a');fg.addColorStop(1,'#3a7bff');c.fillStyle=fg;c.beginPath();c.moveTo(122,360);c.quadraticCurveTo(130+Math.sin(t*9)*3,360-h*1.4,138,360);c.fill()}
  // round-bottom flask: glass, liquid, neck
  c.save();c.shadowColor='#0005';c.shadowBlur=10;c.shadowOffsetY=4;c.fillStyle='#dff3ea22';c.beginPath();c.arc(fx,fy,fr,0,TAU);c.fill();c.fillRect(fx-9,150,18,fy-fr-146);c.restore();
  c.save();c.beginPath();c.arc(fx,fy,fr-2,0,TAU);c.clip();const ly=fy+fr-2*fr*clamp(res*.7+.1,0,1);c.fillStyle='#bfe3f5cc';c.fillRect(fx-fr,ly,2*fr,2*fr);
  if(d.boiling||d.T>60)for(let k=0;k<7;k++){const ph=cycle(t*(.6+flow)+k*.31,1);dot(c,fx-24+(k*17)%48,fy+fr-6-ph*(fy+fr-ly),2+k%2,'#ffffffbb')}c.restore();
  c.strokeStyle='#d5efe6';c.lineWidth=2.5;c.beginPath();c.arc(fx,fy,fr,-PI*.38,PI*1.38);c.stroke();ln(c,fx-9,150,fx-9,fy-fr+4,'#d5efe6',2.5);ln(c,fx+9,150,fx+9,fy-fr+4,'#d5efe6',2.5);
  // thermometer in the neck and a side arm that leads to the condenser
  ln(c,fx,128,fx,205,'#d62828',3);box(c,fx-4,118,8,70,'#ffffff55','#9fb4c2',4);
  c.strokeStyle='#d5efe6';c.lineWidth=2.5;c.beginPath();c.moveTo(fx+9,160);c.lineTo(205,160);c.lineTo(222,172);c.stroke();
  if(flow)for(let k=0;k<4;k++){const ph=cycle(t*.8+k/4,1);dot(c,fx,fy-fr+4-ph*(fy-fr-150),3,'#ffffffaa')}
  // Liebig condenser: inner tube with a cold-water jacket, slanted downwards
  const ax=222,ay=172,bx=440,by=262,an=Math.atan2(by-ay,bx-ax),len=Math.hypot(bx-ax,by-ay);
  c.save();c.translate(ax,ay);c.rotate(an);c.fillStyle='#7ec8f088';c.strokeStyle='#bfe4f4';c.lineWidth=2;c.beginPath();c.roundRect(0,-14,len,28,6);c.fill();c.stroke();ln(c,0,0,len+16,0,'#e9f6ff',5);
  c.fillStyle='#ffffff55';for(let k=0;k<6;k++)dot(c,(cycle(t*40*(on?1:0)+k*len/6,len)),-8+(k%2)*16,2,'#ffffff77');c.restore();
  // receiving conical flask, distillate level from the model
  const rx=470,ry=330,vol=d.v1+d.v2;c.save();c.shadowColor='#0005';c.shadowBlur=10;c.shadowOffsetY=4;c.fillStyle='#dff3ea22';c.beginPath();c.moveTo(rx-9,ry-70);c.lineTo(rx-44,ry);c.lineTo(rx+44,ry);c.lineTo(rx+9,ry-70);c.closePath();c.fill();c.restore();
  const lv=clamp(vol/100,0,1)*.75;if(vol>0){c.save();c.beginPath();c.moveTo(rx-9,ry-70);c.lineTo(rx-44,ry);c.lineTo(rx+44,ry);c.lineTo(rx+9,ry-70);c.closePath();c.clip();c.fillStyle=d.v2>0.1&&d.v1>0.1?'#9ed3f0cc':d.v2>.1?'#8fd0f0cc':'#cfeaf7cc';c.fillRect(rx-44,ry-lv*70,88,lv*70);c.restore()}
  c.strokeStyle='#d5efe6';c.lineWidth=2.5;c.beginPath();c.moveTo(rx-9,ry-72);c.lineTo(rx-9,ry-70);c.lineTo(rx-44,ry);c.lineTo(rx+44,ry);c.lineTo(rx+9,ry-70);c.lineTo(rx+9,ry-72);c.stroke();
  if(flow){const ph=cycle(t*2,1);dot(c,bx+14,by+4+ph*(ry-72-by),3,'#cfeaf7')}
  LB(c,d.T.toFixed(1)+' °C',fx+24,128,'left');LB(c,'Flask',30,318,'left');LB(c,'Condenser (cold water jacket)',330,196,'center');LB(c,'Distillate '+vol.toFixed(0)+' mL',rx,372,'center');
  if(d.boiling)LB(c,d.boiling+' boiling!',190,316,'left');
  // gas tap: a track under the burner, the round knob is the handle (more heat = knob to the right)
  const kx=200+p.q*.95,tg=c.createLinearGradient(200,0,390,0);tg.addColorStop(0,'#4aa3ff');tg.addColorStop(1,'#ff7a45');c.save();c.lineCap='round';c.strokeStyle='#2a1a0c';c.lineWidth=12;c.beginPath();c.moveTo(200,384);c.lineTo(390,384);c.stroke();c.strokeStyle=tg;c.lineWidth=7;c.beginPath();c.moveTo(200,384);c.lineTo(kx,384);c.stroke();c.restore();
  dot(c,kx,384,13,'#ffd43b','#fff',3);LB(c,'Heat supplied '+p.q+' kJ',270,360,'left');window.PhysicaHandle(c,'q',kx,384,16);
  if(d.v1>=39.9&&d.v2<.5)cheer(c,t,'Pure '+d.name.toLowerCase()+' collected!')},
 assumption:'Ideal case: the lower-boiling liquid boils off completely before the water starts to boil; no heat is lost to the air or the glass; 40 mL of the volatile liquid in 60 mL of water, starting at 25 °C.'});

/* ======================= Chapter 7: the lever ======================= */
// Lever state kept between frames: the plank swings like a spring toward the heavier moment and bumps the ground (dust puffs).
const LV={th:0,v:0,ts:0,puffs:[]};
add({...E7,id:'c9-lever',title:'Lever: a simple machine',
 description:'A lever turns about a fixed point called the fulcrum. A small effort far from the fulcrum can balance a big load close to it.',
 formula:'Effort × effort arm = Load × load arm,  M.A. = effort arm / load arm',
 observe:'A longer effort arm needs a smaller effort but the effort end must move farther. Work in = work out (ideal lever). The side with the bigger moment (force × arm) goes down.',
 tryText:'Make the effort arm three times the load arm. How does the effort needed compare with the load?',
 controls:[R('w','Load W',20,100,5,60,'N'),R('la','Load arm',.2,1,.05,.4,'m',2),R('le','Effort arm',.2,1.5,.05,1.2,'m',2),R('e','Effort pushed',0,100,5,40,'N')],
 handles:[{key:'la',axis:'x',dir:-1,per:180},{key:'le',axis:'x',dir:1,per:180},{key:'e',axis:'y',dir:-1,per:.7},{key:'w',axis:'y',dir:-1,per:1.6}],
 metrics:p=>{const E=p.w*p.la/p.le,h=.1,de=h*p.le/p.la,Ml=p.w*p.la,Me=p.e*p.le;return[N('Effort needed to balance E',E,'N',1),N('Mechanical advantage',p.w/E,'',2),N('Moment of load / effort',Ml.toFixed(1)+' / '+Me.toFixed(1)+' N m'),N('The see-saw',Math.abs(Ml-Me)<.5?'Balanced':Me>Ml?'Effort side goes down':'Load side goes down'),N('Load raised',h*100,'cm',0),N('Effort end moves down',de*100,'cm',1),N('Work done on load',p.w*h,'J',2),N('Work done by effort',E*de,'J',2)]},
 kidGoal:{ask:'Lift the load with just ¼ of its weight! Make the effort arm 4 times the load arm.',win:'Great! Effort arm = 4 × load arm, so the effort is only ¼ of the load.',num:'le',den:'la',min:4},
 draw:(c,p,t)=>{const E=p.w*p.la/p.le,s=180,fx=330,fy=292,win=p.le/p.la>=3.999,Ml=p.w*p.la,Me=p.e*p.le,now=performance.now(),bal=Math.abs(Ml-Me)<.5;bg(c,'sky');
  // plank angle: spring toward the heavier moment; the end that goes down is stopped by the ground (dust puff on landing)
  const lim=arm=>Math.min(.2,Math.asin(Math.min(1,46/(arm*s)))),dt=LV.ts?Math.min(.04,(now-LV.ts)/1000):0;LV.ts=now;
  const r=bal?0:(Me-Ml)/(Me+Ml),tg=Math.sign(r)*Math.min(1,Math.abs(r)*3)*(r>0?lim(p.le):lim(p.la));LV.v+=((tg-LV.th)*60-LV.v*9)*dt;LV.th+=LV.v*dt;
  const lm=LV.th>0?lim(p.le):lim(p.la);if(Math.abs(LV.th)>lm){if(Math.abs(LV.v)>.35){const a=LV.th>0?p.le:-p.la;LV.puffs.push({x:fx+Math.cos(LV.th)*a*s,y:fy+Math.sin(LV.th)*a*s+4,t:now})}LV.th=Math.sign(LV.th)*lm;LV.v*=-.25}
  const th=LV.th,mood=side=>bal?1:(th*side>0?1:-1);LV.puffs=LV.puffs.filter(q=>now-q.t<800);
  // sun, drifting clouds, hills, a tree and the play-park ground
  const sg=c.createRadialGradient(540,120,4,540,120,60);sg.addColorStop(0,'#fff6b0');sg.addColorStop(.35,'#ffd84a');sg.addColorStop(1,'#ffd84a00');c.fillStyle=sg;c.beginPath();c.arc(540,120,60,0,TAU);c.fill();
  for(const [cx,cy,k] of[[120,105,1],[420,88,.8]]){const x=20+(cx+t*6*k-20)%650;c.fillStyle='#ffffffd9';for(const [dx,dy,r] of[[0,0,20],[22,-8,24],[46,0,19],[22,8,20]]){c.beginPath();c.arc(x+dx,cy+dy,r*k,0,TAU);c.fill()}}
  c.fillStyle='#7fbf5f';c.beginPath();c.ellipse(170,345,260,60,0,Math.PI,TAU);c.fill();c.fillStyle='#6aae4e';c.beginPath();c.ellipse(560,345,240,46,0,Math.PI,TAU);c.fill();
  c.fillStyle='#8a5a30';c.fillRect(627,262,12,84);c.fillStyle='#3f9a46';for(const [dx,dy,r] of[[0,0,34],[-24,14,26],[26,14,26]]){c.beginPath();c.arc(633+dx,250+dy,r,0,TAU);c.fill()}
  const gg=c.createLinearGradient(0,340,0,492);gg.addColorStop(0,'#78c24f');gg.addColorStop(1,'#4b8a35');c.fillStyle=gg;c.fillRect(20,340,650,152);
  c.fillStyle='#e8d29a';c.beginPath();c.ellipse(fx,352,150,12,0,0,TAU);c.fill();
  c.fillStyle='#ffd84a';for(const [x,y] of[[70,400],[150,440],[540,410],[610,450],[40,460]]){c.beginPath();c.arc(x,y,4,0,TAU);c.fill();c.fillStyle='#ffffff';c.fillRect(x-1,y-1,2,2);c.fillStyle='#ffd84a'}
  // fulcrum (a steel wedge on a wooden block)
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;const fg=c.createLinearGradient(fx-30,0,fx+30,0);fg.addColorStop(0,'#c5ccd3');fg.addColorStop(1,'#6a7279');c.fillStyle=fg;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+30,350);c.lineTo(fx-30,350);c.closePath();c.fill();c.restore();
  // a child sits on the plank (dir = +1 faces right); k scales the child; mood 1 smile, -1 surprised "o"; arms go up when the goal is reached
  const kid=(x,k,dir,shirt,cheer,md)=>{c.save();c.translate(x,-14);c.scale(k,k);c.lineCap='round';c.strokeStyle='#2f5aa8';c.lineWidth=9;c.beginPath();c.moveTo(0,-8);c.lineTo(dir*26,-8);c.stroke();c.fillStyle='#d8352a';c.beginPath();c.ellipse(dir*30,-6,7,5,0,0,TAU);c.fill();
   c.fillStyle=shirt;c.beginPath();c.roundRect(-9,-38,18,32,7);c.fill();c.strokeStyle='#f0b98f';c.lineWidth=6;c.beginPath();if(cheer||md<0){c.moveTo(-7,-33);c.lineTo(-15,-52);c.moveTo(7,-33);c.lineTo(15,-52)}else{c.moveTo(-3,-32);c.lineTo(dir*14,-20);c.moveTo(3,-32);c.lineTo(dir*14,-20)}c.stroke();
   c.fillStyle='#f6c9a0';c.beginPath();c.arc(0,-48,11,0,TAU);c.fill();c.fillStyle='#3b2a1a';c.beginPath();c.arc(0,-50,11.5,Math.PI,TAU);c.fill();c.fillRect(-11.5,-50,5,6);
   const blink=cycle(t+x*.01,3.4)<.06;c.fillStyle='#222';c.strokeStyle='#222';c.lineWidth=1.6;if(blink){c.beginPath();c.moveTo(dir*4-2,-49);c.lineTo(dir*4+2,-49);c.stroke()}else{c.beginPath();c.arc(dir*4,-49,md<0?2.4:1.5,0,TAU);c.fill()}
   c.strokeStyle='#a1432a';c.lineWidth=1.6;c.beginPath();if(md<0){c.fillStyle='#7a2a1a';c.arc(dir*3,-43,2.4,0,TAU);c.fill()}else{c.arc(dir*3,-46,4,.2,Math.PI-.2);c.stroke()}c.restore()};
  // plank, rotated about the fulcrum; the load child sits at distance la, the effort child at distance le
  c.save();c.translate(fx,fy);c.rotate(th);c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;const pg=c.createLinearGradient(0,-14,0,0);pg.addColorStop(0,'#f0a64a');pg.addColorStop(1,'#b8742c');c.fillStyle=pg;c.beginPath();c.roundRect(-p.la*s-24,-14,(p.la+p.le)*s+48,14,6);c.fill();c.shadowColor='transparent';
  c.fillStyle='#d62828';for(const x of[-p.la*s,p.le*s]){c.beginPath();c.arc(x+(x<0?-12:12),-7,3,0,TAU);c.fill()}
  const kl=.7+p.w*.006;kid(-p.la*s+2,kl,1,'#e5484d',win,mood(-1));kid(p.le*s-2,.78,-1,'#2d7ff9',win,mood(1));
  dot(c,0,-7,3,'#2d2012');c.restore();
  const W=(x,y)=>[fx+Math.cos(th)*x-Math.sin(th)*y,fy+Math.sin(th)*x+Math.cos(th)*y];
  // dust puffs where the plank landed
  for(const q of LV.puffs){const a=(now-q.t)/800;c.save();c.globalAlpha=.55*(1-a);c.fillStyle='#d9c9a3';for(let i=0;i<5;i++){const d=(i-2)*(8+a*14);c.beginPath();c.arc(q.x+d,q.y-a*16-Math.abs(i-2)*3,5+a*9,0,TAU);c.fill()}c.restore()}
  // handles: both kids slide along the plank, the red arrow is the effort pushed, the weight blocks change the load
  const [lx0,ly0]=W(-p.la*s,-14-34*kl),[ex0,ey0]=W(p.le*s,-14-34*.78);window.PhysicaHandle(c,'la',lx0,ly0,26);window.PhysicaHandle(c,'le',ex0,ey0,26);
  const [ex,ey]=W(p.le*s,-14),al=14+p.e*.62,ay=ey-64;if(p.e>0)arrow(c,ex,ay-al,ex,ay,'#d62828',5,13);window.PhysicaHandle(c,'e',ex,ay-al,16);
  LB(c,'Effort pushed '+p.e+' N',ex-14,ay-al/2-8,'right',13);LB(c,'(balance needs '+E.toFixed(1)+' N)',ex-14,ay-al/2+10,'right',11);
  LB(c,'Load W = '+p.w+' N',lx0-30,ly0-24,'right');
  // weight blocks: tap − / + (or drag the stack up and down)
  const nb=Math.ceil(p.w/10),bx=70,by=350;for(let i=0;i<nb;i++){const hf=i===nb-1&&p.w%10?.5:1,y=by-16*(i+1)+(hf<1?8:0);c.save();c.shadowColor='#0004';c.shadowBlur=4;c.shadowOffsetY=2;c.fillStyle=i%2?'#5b6f82':'#46586a';c.beginPath();c.roundRect(bx-30,y,60,14*hf+(hf<1?0:0),4);c.fill();c.restore();c.fillStyle='#ffffffaa';c.fillRect(bx-26,y+2,52,2)}
  window.PhysicaHandle(c,'w',bx,by-8*nb,30);LB(c,'Load blocks',bx,by-16*nb-14,'center',12);
  pm(c,bx-27,376,'w',-1);pm(c,bx+27,376,'w',1);
  if(win)for(let i=0;i<6;i++){const a=t*1.4+i*1.05,x=fx+Math.cos(a)*(120+i*14),y=190+Math.sin(a*1.3)*50;PT(c,'★',x,y,'#ffc107',22+(i%3)*4,'center')}
  // distances under the plank
  ln(c,fx-p.la*s,368,fx,368,'#fff',2);ln(c,fx,368,fx+p.le*s,368,'#fff',2);for(const x of[fx-p.la*s,fx,fx+p.le*s])ln(c,x,362,x,374,'#fff',2);
  LB(c,'load arm '+p.la.toFixed(2)+' m',fx-p.la*s/2,384,'center',12);LB(c,'effort arm '+p.le.toFixed(2)+' m',fx+p.le*s/2,384,'center',12)},
 assumption:'Ideal first-class lever: the plank is light and there is no friction at the fulcrum; effort and load act vertically. The plank tilts toward the larger moment (force × arm) and stops when it touches the ground.'});



/* ======================= Rebuilt Class 9 sims: forces, motion, circular motion, work at an angle, waves (were flat diagrams) ======================= */
const E4=ch(4,'Describing Motion Around Us','physics','MOTION, FORCE AND ENERGY'),E6=ch(6,'How Forces Affect Motion','physics','MOTION, FORCE AND ENERGY');
// Outdoor backdrop: sky, sun, drifting clouds, two hills and a ground colour from y=gy down; written once so the road, pond and playground sims look like one family.
const scene=(c,t,gy,g0,g1)=>{bg(c,'sky');
  const sg=c.createRadialGradient(600,115,4,600,115,55);sg.addColorStop(0,'#fff6b0');sg.addColorStop(.35,'#ffd84a');sg.addColorStop(1,'#ffd84a00');c.fillStyle=sg;c.beginPath();c.arc(600,115,55,0,TAU);c.fill();
  for(const [cx,cy,k] of[[130,112,1],[400,98,.8]]){const x=20+(cx+t*6*k-20)%650;c.fillStyle='#ffffffd9';for(const [dx,dy,r] of[[0,0,20],[22,-8,24],[46,0,19],[22,8,20]]){c.beginPath();c.arc(x+dx*k,cy+dy*k,r*k,0,TAU);c.fill()}}
  c.fillStyle='#7fbf5f';c.beginPath();c.ellipse(170,gy,260,50,0,PI,TAU);c.fill();c.fillStyle='#6aae4e';c.beginPath();c.ellipse(540,gy,230,38,0,PI,TAU);c.fill();
  const g=c.createLinearGradient(0,gy,0,492);g.addColorStop(0,g0);g.addColorStop(1,g1);c.fillStyle=g;c.fillRect(20,gy,650,492-gy)};
// A child standing on the line gy, facing dir (+1 = right): legs swing by `step` (-1..1), the body leans `lean` px, every point in `hands` gets an arm from the shoulder;
// mood 1 smile, 0 straining, -1 worried; sweat drops fall when `sweat` is set. One figure for the pusher (forces) and the puller (work at an angle).
const person=(c,x,gy,dir,{k=1,shirt='#2d7ff9',pants='#2f4a7a',lean=0,step=0,hands=[],mood=1,sweat=0,t=0})=>{
  const hip=[x+lean*.25,gy-44*k],sh=[x+lean*.7,gy-82*k],hd=[x+lean,gy-100*k];c.save();c.lineCap='round';
  c.fillStyle='#0003';c.beginPath();c.ellipse(x,gy+3,24*k,5,0,0,TAU);c.fill();
  for(const s of[-1,1]){const fx=x+s*step*20*k,lift=step*s>0?-4:0;c.strokeStyle=pants;c.lineWidth=10*k;c.beginPath();c.moveTo(hip[0],hip[1]);c.lineTo(fx,gy-6+lift);c.stroke();c.fillStyle='#2b2b3a';c.beginPath();c.ellipse(fx+dir*5,gy-3+lift,10*k,5*k,0,0,TAU);c.fill()}
  c.strokeStyle=shirt;c.lineWidth=22*k;c.beginPath();c.moveTo(hip[0],hip[1]);c.lineTo(sh[0],sh[1]+4);c.stroke();
  for(const h of hands){const m=[sh[0]+(h[0]-sh[0])*.5,sh[1]+6+(h[1]-sh[1]-6)*.5];c.strokeStyle=shirt;c.lineWidth=8*k;c.beginPath();c.moveTo(sh[0],sh[1]+6);c.lineTo(m[0],m[1]);c.stroke();c.strokeStyle='#f0b98f';c.lineWidth=6*k;c.beginPath();c.moveTo(m[0],m[1]);c.lineTo(h[0],h[1]);c.stroke();dot(c,h[0],h[1],4*k,'#f0b98f')}
  dot(c,hd[0],hd[1],11*k,'#f6c9a0');c.fillStyle='#3b2a1a';c.beginPath();c.arc(hd[0],hd[1]-1.5*k,11.5*k,PI,TAU);c.fill();c.fillRect(dir>0?hd[0]-11.5*k:hd[0]+6.5*k,hd[1]-2*k,5*k,7*k);
  dot(c,hd[0]+dir*4*k,hd[1]-1*k,1.7*k,'#222');c.strokeStyle='#a1432a';c.lineWidth=1.6;c.beginPath();
  if(mood>0)c.arc(hd[0]+dir*3*k,hd[1]+1*k,4*k,.2,PI-.2);else if(mood===0){c.moveTo(hd[0]+dir*3*k-4*k,hd[1]+6*k);c.lineTo(hd[0]+dir*3*k+4*k,hd[1]+6*k)}else c.arc(hd[0]+dir*3*k,hd[1]+6*k,2.4*k,0,TAU);c.stroke();
  if(sweat)for(let i=0;i<3;i++){c.globalAlpha=.8;c.fillStyle='#7cc7f2';const yy=hd[1]-12*k+((t*38+i*11)%24);c.beginPath();c.ellipse(hd[0]-dir*(14+i*5)*k,yy,2.2,3.4,0,0,TAU);c.fill()}c.restore()};
// A wooden crate of side s standing on y=yb, with a cream label plate; dark planks, steel-grey corner bolts, a soft shadow.
const crate=(c,x,yb,s,label)=>{c.save();c.shadowColor='#0006';c.shadowBlur=10;c.shadowOffsetY=4;const g=c.createLinearGradient(0,yb-s,0,yb);g.addColorStop(0,'#e0aa66');g.addColorStop(1,'#b0742f');c.fillStyle=g;c.beginPath();c.roundRect(x-s/2,yb-s,s,s,5);c.fill();c.restore();
  c.strokeStyle='#8a5a22';c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(x-s/2,yb-s*i/4);c.lineTo(x+s/2,yb-s*i/4);c.stroke()}
  c.strokeStyle='#9c6528';c.lineWidth=7;c.strokeRect(x-s/2+4,yb-s+4,s-8,s-8);c.lineWidth=6;c.beginPath();c.moveTo(x-s/2+6,yb-s+6);c.lineTo(x+s/2-6,yb-6);c.stroke();
  c.fillStyle='#ffffff30';c.fillRect(x-s/2+3,yb-s+3,s-6,4);for(const [dx,dy] of[[7,7],[s-7,7],[7,s-7],[s-7,s-7]])dot(c,x-s/2+dx,yb-s+dy,2.6,'#8f98a0');
  box(c,x-24,yb-s/2-11,48,22,'#fbf6e6','#8a6a30',5);PT(c,label,x,yb-s/2+.5,'#1f3b57',13,'center','800')};

/* ======================= Chapter 6: forces and friction (a boy pushes a crate) ======================= */
add({...E6,id:'c9-forces',title:'Forces and friction',
 description:'Push a block and see when the applied force overcomes friction.',
 formula:'Fₙₑₜ = ma',
 observe:'The block stays still until the applied force exceeds the maximum friction shown.',
 tryText:'Increase the mass without changing the applied force. Does it still move?',
 controls:[R('mass','Block mass',2,15,1,6,'kg'),R('force','Applied force',0,100,1,55,'N'),R('friction','Friction coefficient',0,.8,.05,.35,'',2)],
 handles:[{key:'force',axis:'x',dir:1,per:1.6},{key:'mass',axis:'y',dir:-1,per:10},{key:'friction',axis:'y',dir:-1,per:60}],
 kidGoal:{ask:'Load the crate to 12 kg or more and still make it slide! Push harder than the friction can hold.',win:'It slides! The push was bigger than the friction force (μ × m × g), so there is a net force and the crate speeds up.',test:p=>p.mass>=12&&p.force>p.friction*p.mass*9.8},
 metrics:p=>{const limit=p.friction*p.mass*9.8,actual=Math.min(p.force,limit),net=Math.max(0,p.force-limit);return[N('Friction force',`${actual.toFixed(1)} N`),N('Net force',`${net.toFixed(1)} N`),N('Acceleration',`${(net/p.mass).toFixed(2)} m/s²`)]},
 draw:(c,p,t)=>{const lim=p.friction*p.mass*9.8,fr=Math.min(p.force,lim),net=Math.max(0,p.force-lim),a=net/p.mass,u=cycle(t,5),tt=Math.min(u,4),av=a<10?a:10+(a-10)*.15,off=18*.5*av*tt*tt,
   moving=a>0&&u<4,yg=340,s=70+p.mass*3,cx=395,win=p.mass>=12&&net>0,strain=!moving&&p.force>0,shake=strain?Math.sin(t*45)*Math.min(2.5,p.force/Math.max(lim,1)*2):0,cl=cx-s/2+shake,top=yg-s;
  // a bright room: pale wall, a window with drifting cloud, a skirting board and a wooden floor whose seams slide past as the crate moves
  const wg=c.createLinearGradient(0,12,0,yg);wg.addColorStop(0,'#fbefd5');wg.addColorStop(1,'#efd9b0');c.fillStyle=wg;c.fillRect(20,12,650,yg-12);
  c.save();c.shadowColor='#0003';c.shadowBlur=8;c.shadowOffsetY=3;c.fillStyle='#fff';c.fillRect(66,92,132,112);c.restore();const sk=c.createLinearGradient(0,98,0,198);sk.addColorStop(0,'#6fb4ec');sk.addColorStop(1,'#d6ecf8');c.fillStyle=sk;c.fillRect(72,98,56,100);c.fillRect(136,98,56,100);
  c.fillStyle='#ffffffcc';c.beginPath();c.ellipse(100+Math.sin(t*.3)*8,130,18,9,0,0,TAU);c.fill();c.beginPath();c.ellipse(165,150,16,8,0,0,TAU);c.fill();c.fillStyle='#d8c39a';c.fillRect(60,204,144,8);
  c.fillStyle='#b98547';c.fillRect(20,yg-14,650,14);
  const fg=c.createLinearGradient(0,yg,0,492);fg.addColorStop(0,'#cf9858');fg.addColorStop(1,'#946130');c.fillStyle=fg;c.fillRect(20,yg,650,152);
  const rows=[yg,yg+22,yg+52,yg+92,yg+142];c.strokeStyle='#0000002e';c.lineWidth=1.5;c.beginPath();for(let r=0;r<4;r++){c.moveTo(20,rows[r+1]);c.lineTo(670,rows[r+1]);const sp=70+r*30;for(let i=0;i<10;i++){const x=20+(((i*sp+r*37-off*(1+r*.3))%672)+672)%672;if(x<670){c.moveTo(x,rows[r]);c.lineTo(x,rows[r+1])}}}c.stroke();
  // the rough floor surface: sawtooth bumps whose height is the friction coefficient (a smooth floor is nearly flat)
  const amp=1+p.friction*7,sh0=off%12;c.strokeStyle='#6b4220';c.lineWidth=2.5;c.beginPath();c.moveTo(20,yg);for(let i=0;i<=109;i++){const x=20+i*6-sh0;if(x>=20&&x<=670)c.lineTo(x,yg+(i%2?amp:0))}c.lineTo(670,yg);c.stroke();
  if(moving)for(let i=0;i<3;i++){const y=yg-s*(.25+i*.25),len=Math.min(60,av*tt*5);ln(c,cx+s/2+10,y,cx+s/2+10+len,y,'#ffffffcc',3)}
  crate(c,cx+shake,yg+1,s,p.mass+' kg');
  const lean=Math.min(26,p.force*.3);person(c,cl-42-lean*.7,yg,1,{lean,step:moving?Math.sin(off/9)*.9:p.force>0?.6:0,hands:[[cl,yg-s*.62],[cl,yg-s*.42]],mood:win||moving?1:strain?0:1,sweat:strain,t});
  // arrows: the push (orange) above the crate, the friction (red) along the floor; drag the orange tip to push harder
  const ay=top-26,len=p.force*1.6;if(len>3)arrow(c,cl,ay,cl+len,ay,'#ff8a00',6,14);dot(c,cl+len,ay,7,'#fff','#ff8a00',3);window.PhysicaHandle(c,'force',cl+len,ay,22);LB(c,'Push '+p.force+' N',cl+len+16,ay,'left');
  const xr=cx+s/2;if(fr>1)arrow(c,xr,yg+22,xr-fr*1.6,yg+22,'#d62828',6,14);LB(c,'Friction '+fr.toFixed(1)+' N',xr+14,yg+22,'left');LB(c,'Most friction can hold: '+lim.toFixed(1)+' N',xr+14,yg+48,'left',11.5);
  LB(c,moving?'Sliding!  a = '+a.toFixed(2)+' m/s²':p.force>0?'Stuck: push is not more than friction':'No push yet',500,135,'center',13);
  LB(c,'Crate '+p.mass+' kg',105,388,'center');pm(c,40,388,'mass',-1);pm(c,170,388,'mass',1);LB(c,'Floor grip '+p.friction.toFixed(2),280,388,'center');pm(c,215,388,'friction',-1);pm(c,345,388,'friction',1);
  if(win)cheer(c,t,'It slides!')},
 assumption:'A crate on a level floor; friction is the same whether it is still or sliding (F = μ m g, g = 9.8 m/s²). The floor pattern slides past faster as the acceleration grows but is not drawn to the exact scale for large accelerations.'});

/* ======================= Chapter 4: position-time graph of a toy car ======================= */
add({...E4,id:'c9-kinematics',title:'Motion in one dimension',
 description:'Follow a cart and watch its position graph curve as its velocity changes.',
 formula:'x = ut + ½at²',
 observe:'With constant acceleration, velocity changes steadily while the position graph bends.',
 tryText:'Set acceleration to zero. What happens to the graph?',
 controls:[R('velocity','Initial velocity',1,18,1,7,'m/s'),R('acceleration','Acceleration',0,5,.2,2,'m/s²',1)],
 handles:[{key:'velocity',axis:'x',dir:1,per:8},{key:'acceleration',axis:'y',dir:-1,per:30}],
 kidGoal:{ask:'Race the toy car to the golden 250 m post before 8 s are over! Start faster and speed up.',win:'Goal! Both the start speed and the acceleration add distance: x = ut + ½at².',test:p=>p.velocity*8+32*p.acceleration>=250},
 metrics:(p,t)=>{const q=t%8;return[N('Position',`${(p.velocity*q+.5*p.acceleration*q*q).toFixed(1)} m`),N('Current speed',`${(p.velocity+p.acceleration*q).toFixed(1)} m/s`),N('Acceleration',`${p.acceleration.toFixed(1)} m/s²`)]},
 draw:(c,p,t)=>{const q=t%8,v0=p.velocity,ac=p.acceleration,pos=m=>v0*m+.5*ac*m*m,x=pos(q),v=v0+ac*q,X=m=>70+m*1.75,ex=pos(8),Ym=Math.max(50,Math.ceil(ex/50)*50),win=ex>=250;
  scene(c,t,296,'#79c257','#56983c');
  // the road with a dashed yellow centre line and distance posts every 50 m (the 250 m post is gold: the goal)
  const rg=c.createLinearGradient(0,312,0,372);rg.addColorStop(0,'#6a6f78');rg.addColorStop(1,'#464b53');c.fillStyle=rg;c.fillRect(20,312,650,60);ln(c,20,316,670,316,'#fff',2);ln(c,20,368,670,368,'#fff',2);for(let i=0;i<15;i++)ln(c,28+i*42,339,52+i*42,339,'#ffd43b',3);
  for(let m=0;m<=300;m+=50){const px=X(m);ln(c,px,278,px,312,'#8a8f98',4);c.save();c.shadowColor='#0003';c.shadowBlur=4;c.shadowOffsetY=2;box(c,px-23,258,46,20,m===250?'#ffd43b':'#fff','#d62828',4);c.restore();PT(c,m+' m',px,268.5,'#1f3b57',11,'center','800')}
  PT(c,'★',X(250),249,'#ffc107',16,'center');
  // yellow dots: where the car was at each whole second (they spread out when it speeds up)
  for(let k=0;k<=q;k++)dot(c,X(pos(k)),363,3.2,'#ffd43b','#fff',1);
  // the toy car: wheels turn as far as it rolls
  const px=X(x);toyCar(c,px,349,x*1.75/9);
  const vl=6+v*1.1;arrow(c,px,306,px+vl,306,'#2f9e44',4,11);LB(c,'v = '+v.toFixed(1)+' m/s',clamp(px,90,600),293,'center');
  // start speed: a green arrow above the start line; drag its tip
  arrow(c,70,214,70+v0*8,214,'#2f9e44',5,13);dot(c,70+v0*8,214,8,'#fff','#2f9e44',3);window.PhysicaHandle(c,'velocity',70+v0*8,214,22);LB(c,'Start '+v0+' m/s',70+v0*8+40,214,'left');
  // the position-time graph on a paper card
  c.save();c.shadowColor='#0004';c.shadowBlur=10;c.shadowOffsetY=3;box(c,385,80,275,164,'#fffdf5','#d8cfae',10);c.restore();
  const ox=440,oy=206,wx=205,hy=92,GX=s=>ox+s/8*wx,GY=m=>oy-m/Ym*hy;PT(c,'Position–time graph',397,94,'#1f3b57',12.5,'left','800');PT(c,'t = '+q.toFixed(1)+' s',650,94,'#1f3b57',12,'right');
  for(const m of[0,Ym/2,Ym]){ln(c,ox,GY(m),ox+wx,GY(m),'#e7dfc3',1);ln(c,ox-4,GY(m),ox,GY(m),'#1f3b57',1.5);PT(c,m,ox-7,GY(m),'#1f3b57',11,'right')}
  ln(c,ox,oy,ox+wx+6,oy,'#1f3b57',2);ln(c,ox,oy,ox,oy-hy-6,'#1f3b57',2);for(let s=0;s<=8;s+=2){ln(c,GX(s),oy,GX(s),oy+4,'#1f3b57',1.5);PT(c,s,GX(s),oy+14,'#1f3b57',11,'center')}
  PT(c,'Time (s)',ox+wx/2,oy+30,'#1f3b57',11.5,'center');c.save();c.translate(398,oy-hy/2);c.rotate(-PI/2);PT(c,'Position (m)',0,0,'#1f3b57',11.5,'center');c.restore();
  for(const [lim,col,w] of[[8,'#a9c8f2',3],[q,'#2d7ff9',4]]){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();const n=Math.max(2,Math.ceil(lim*4));for(let i=0;i<=n;i++){const s=lim*i/n;i?c.lineTo(GX(s),GY(pos(s))):c.moveTo(GX(s),GY(pos(s)))}c.stroke()}
  ln(c,GX(q),GY(x),GX(q),oy,'#ff8a00',1.5,[4,4]);ln(c,ox,GY(x),GX(q),GY(x),'#ff8a00',1.5,[4,4]);dot(c,GX(q),GY(x),6,'#ff8a00','#fff',2);
  LB(c,'Throttle: a = '+ac.toFixed(1)+' m/s²',140,388,'center');pm(c,42,388,'acceleration',-1);pm(c,238,388,'acceleration',1);LB(c,'Yellow dots: where the car was each second',335,388,'left',12);
  if(win)cheer(c,t,'Goal!')},
 assumption:'Straight road, constant acceleration, the car starts at the 0 m post. The picture repeats every 8 s. Posts are 50 m apart.'});

/* ======================= Chapter 4: uniform circular motion (a stone on a string, seen from above) ======================= */
add({...E4,id:'c9-circular-motion',title:'Uniform circular motion',
 description:'Watch speed stay constant while velocity changes direction.',
 formula:'a = v²/r',
 observe:'Acceleration points toward the centre, perpendicular to velocity.',
 tryText:'Double speed and compare centripetal acceleration.',
 controls:[R('radius','Radius',1,5,.5,3,'m',1),R('speed','Speed',1,8,.5,4,'m/s',1)],
 presets:[['Slow circle',{speed:2,radius:3}],['Faster circle',{speed:6,radius:3}]],
 handles:[{key:'radius',axis:'x',dir:1,per:20},{key:'speed',axis:'y',dir:-1,per:20}],
 kidGoal:{ask:'Whirl the stone so hard that the string pulls with 20 m/s² or more! Spin it faster or use a shorter string.',win:'A strong pull! a = v²/r: double the speed and the pull becomes 4 times bigger.',test:p=>p.speed**2/p.radius>=20},
 metrics:p=>[N('Acceleration',p.speed**2/p.radius,'m/s²',2),N('Period',TAU*p.radius/p.speed,'s',2)],
 draw:(c,p,t)=>{const cx=400,cy=235,R=36+p.radius*20,w=p.speed/p.radius,ang=t*w,ac=p.speed**2/p.radius,T=TAU*p.radius/p.speed,win=ac>=20,ca=Math.cos(ang),sa=Math.sin(ang),sx=cx+R*ca,sy=cy+R*sa;
  // a grass field seen from above with mowing stripes, flowers and a dirt track where the stone runs
  const gg=c.createLinearGradient(0,12,0,492);gg.addColorStop(0,'#8fd16a');gg.addColorStop(1,'#5da843');c.fillStyle=gg;c.fillRect(20,12,650,480);c.fillStyle='#ffffff14';for(let x=20;x<670;x+=80)c.fillRect(x,12,40,480);
  [[60,170,'#fff'],[95,300,'#ffd43b'],[610,160,'#ff8fab'],[640,330,'#fff'],[560,430,'#ffd43b'],[45,410,'#ff8fab'],[620,250,'#ffd43b']].forEach(([x,y,col])=>{dot(c,x,y,3.2,col);dot(c,x,y,1.2,'#f0a020')});
  c.save();c.strokeStyle='#d9bd86';c.lineWidth=22;c.globalAlpha=.75;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.globalAlpha=1;c.strokeStyle='#c4a46a';c.lineWidth=2;for(const d of[-11,11]){c.beginPath();c.arc(cx,cy,R+d,0,TAU);c.stroke()}c.restore();
  // a wooden ruler lies from the child: its marks are the string length in metres; drag the orange peg to change it
  c.save();c.shadowColor='#0003';c.shadowBlur=5;c.shadowOffsetY=2;box(c,cx+24,cy+14,140,22,'#f2d98b','#b8943f',3);c.restore();
  for(let r=1;r<=5;r+=.5){const x=cx+36+20*r;ln(c,x,cy+14,x,cy+(r%1?22:28),'#7a5a1a',1.2);if(r%1===0)PT(c,r,x,cy+31,'#4a3510',10,'center','700')}
  c.fillStyle='#e03131';c.beginPath();c.moveTo(cx+R,cy+37);c.lineTo(cx+R-7,cy+50);c.lineTo(cx+R+7,cy+50);c.closePath();c.fill();ln(c,cx+R,cy+50,cx+R,cy+84,'#e03131',2);dot(c,cx+R,cy+84,10,'#ff8a00','#fff',3);
  c.save();for(let i=10;i>=1;i--){const a2=ang-i*w*.03;c.globalAlpha=.4-i*.035;dot(c,cx+R*Math.cos(a2),cy+R*Math.sin(a2),6.5-i*.4,'#6e757d')}c.restore();
  const hx=cx+16*ca,hy=cy+16*sa;ln(c,hx,hy,sx,sy,'#6b5a3a',4);ln(c,hx,hy,sx,sy,'#f4efe2',2);
  c.fillStyle='#0004';c.beginPath();c.ellipse(sx+3,sy+4,11,9,0,0,TAU);c.fill();const sg=c.createRadialGradient(sx-4,sy-4,2,sx,sy,12);sg.addColorStop(0,'#d5dae0');sg.addColorStop(1,'#6e757d');c.fillStyle=sg;c.beginPath();c.arc(sx,sy,11,0,TAU);c.fill();
  const al=Math.min(R-26,14+ac*1.5),vl=14+p.speed*7;arrow(c,sx-11*ca,sy-11*sa,sx-(11+al)*ca,sy-(11+al)*sa,'#e03131',5,13);arrow(c,sx-11*sa,sy+11*ca,sx-(11+vl)*sa,sy+(11+vl)*ca,'#1c7ed6',5,13);
  c.save();c.translate(cx,cy);c.rotate(ang+PI/2);c.fillStyle='#2d7ff9';c.beginPath();c.ellipse(0,0,15,9,0,0,TAU);c.fill();c.restore();ln(c,cx,cy,hx,hy,'#2d7ff9',6);dot(c,hx,hy,4,'#f0b98f');dot(c,cx,cy,8,'#f6c9a0');dot(c,cx,cy-1,6.5,'#d8352a');
  window.PhysicaHandle(c,'radius',cx+R,cy+84,22);
  arrow(c,28,92,52,92,'#1c7ed6',4,9);LB(c,'Velocity (along the path)',62,92,'left');arrow(c,52,118,28,118,'#e03131',4,9);LB(c,'String pull (to centre)',62,118,'left');LB(c,'String length r = '+p.radius.toFixed(1)+' m',34,144,'left');
  LB(c,'One lap takes '+T.toFixed(1)+' s',660,358,'right');LB(c,'a = v²/r = '+p.speed+'² / '+p.radius+' = '+ac.toFixed(1)+' m/s²',660,386,'right');
  LB(c,'Speed '+p.speed.toFixed(1)+' m/s',130,388,'center');pm(c,50,388,'speed',-1);pm(c,210,388,'speed',1);
  if(win)cheer(c,t,'Strong pull!')},
 assumption:'The stone moves at constant speed on a horizontal circle; the string is straight and weightless, and the arrow lengths show direction, not a shared numerical scale.'});

/* ======================= Chapter 7: work done by a force at an angle (a wagon pulled by a rope) ======================= */
add({...E7,id:'c9-work-angle',title:'Work done by a force at an angle',
 description:'Change the direction of a force and see how much work it does.',
 formula:'W = Fd cosθ',
 observe:'Only the component along the motion does work; a perpendicular force does none.',
 tryText:'Set the angle to 90° — the work drops to zero.',
 controls:[R('force','Force',5,50,1,20,'N'),R('distance','Distance',1,10,1,5,'m'),R('angle','Angle to motion',0,90,5,30,'°')],
 handles:[{key:'angle',axis:'y',dir:-1,per:1.7},{key:'distance',axis:'x',dir:1,per:30},{key:'force',axis:'y',dir:-1,per:1}],
 kidGoal:{ask:'Pull hard (30 N or more) but do ZERO work! Where must the rope point? Drag the hand up.',win:'Zero work! A pull at 90° to the motion has no part along the path, so W = F d cos 90° = 0.',test:p=>p.force>=30&&p.angle>=90},
 metrics:p=>{const th=p.angle*PI/180;return[N('Work done',p.force*p.distance*Math.cos(th),'J',2),N('Useful component',p.force*Math.cos(th),'N',2)]},
 draw:(c,p,t)=>{const th=p.angle*PI/180,yg=360,x0=110,pxm=30,u=cycle(t,4),prog=clamp(u/3,0,1),xb=x0+prog*p.distance*pxm,xF=x0+p.distance*pxm,Fc=p.force*Math.cos(th),W=Fc*p.distance,H=[xb+40,336],Lr=130,hp=[H[0]+Lr*Math.cos(th),H[1]-Lr*Math.sin(th)],win=p.force>=30&&p.angle>=90;
  scene(c,t,336,'#79c257','#56983c');c.fillStyle='#e6d3a3';c.fillRect(20,340,650,42);ln(c,20,340,670,340,'#cdb780',2);ln(c,20,382,670,382,'#cdb780',2);
  // start flag (green) and finish flag (red, drag it to change the distance)
  for(const [x,col] of[[x0,'#2f9e44'],[xF,'#e03131']]){ln(c,x,340,x,298,'#6b6b6b',3);c.fillStyle=col;c.beginPath();c.moveTo(x,298);c.lineTo(x+22,306);c.lineTo(x,314);c.closePath();c.fill()}
  // the red wagon with a cardboard box on it
  c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=4;c.fillStyle='#e5484d';c.beginPath();c.roundRect(xb-38,322,76,24,6);c.fill();c.restore();c.fillStyle='#d9a864';c.beginPath();c.roundRect(xb-26,296,52,26,3);c.fill();c.fillStyle='#b9822f';c.fillRect(xb-3,296,6,26);
  for(const dx of[-22,22]){dot(c,xb+dx,350,10,'#2b2f36');dot(c,xb+dx,350,5,'#cfd6de');const a=xb/10;ln(c,xb+dx-5*Math.cos(a),350-5*Math.sin(a),xb+dx+5*Math.cos(a),350+5*Math.sin(a),'#2b2f36',1.6)}
  ln(c,xb+38,336,H[0],336,'#555',4);ln(c,H[0],H[1],hp[0],hp[1],'#8a5a30',3);
  // the angle wedge, the useful horizontal part (green) and the whole pull (orange) with its dashed upward part
  if(th>.02){c.fillStyle='#ffd43b77';c.beginPath();c.moveTo(H[0],H[1]);c.arc(H[0],H[1],40,-th,0);c.closePath();c.fill();c.strokeStyle='#b8860b';c.lineWidth=1.5;c.beginPath();c.arc(H[0],H[1],40,-th,0);c.stroke()}
  const Ft=Math.min(120,p.force*2.4),T=[H[0]+Ft*Math.cos(th),H[1]-Ft*Math.sin(th)];if(Ft*Math.cos(th)>3)arrow(c,H[0],H[1],T[0],H[1],'#2f9e44',6,13);if(th>.05)ln(c,T[0],T[1],T[0],H[1],'#555',1.5,[4,4]);arrow(c,H[0],H[1],T[0],T[1],'#ff8a00',5,13);
  person(c,hp[0]+16,yg,1,{shirt:'#7950f2',pants:'#364fc7',lean:Math.min(18,p.force*.35),step:u<3?Math.sin(xb/8)*.9:0,hands:[hp]});
  window.PhysicaHandle(c,'angle',hp[0],hp[1],24);dot(c,hp[0],hp[1],5,'#f0b98f','#fff',2);window.PhysicaHandle(c,'distance',xF+10,306,24);
  ln(c,x0,370,xF,370,'#1f3b57',2);ln(c,x0,364,x0,376,'#1f3b57',2);ln(c,xF,364,xF,376,'#1f3b57',2);LB(c,'Distance d = '+p.distance+' m',(x0+xF)/2,390,'center');
  arrow(c,28,92,52,92,'#ff8a00',4,9);LB(c,'Pull F = '+p.force+' N',62,92,'left');arrow(c,28,118,52,118,'#2f9e44',4,9);LB(c,'Useful part F cos θ = '+Fc.toFixed(1)+' N',62,118,'left');
  LB(c,'Angle θ = '+p.angle+'° between rope and path',34,144,'left');LB(c,'Work W = F cos θ × d = '+Fc.toFixed(1)+' × '+p.distance+' = '+W.toFixed(1)+' J',34,170,'left',13);
  LB(c,'Pull '+p.force+' N',590,388,'center');pm(c,530,388,'force',-1);pm(c,650,388,'force',1);
  if(win)cheer(c,t,'Zero work!')},
 assumption:'The rope is straight and the wagon moves along level ground at steady speed; only the part of the pull along the path (F cos θ) does work.'});

/* ======================= Chapter 10: a travelling wave on a pond ======================= */
add({...E10,id:'c9-wave',title:'Travelling wave',
 description:'Change amplitude, wavelength and frequency to see a wave move through a medium.',
 formula:'v = fλ',
 observe:'The pattern travels while each marked point oscillates about its own equilibrium position.',
 tryText:'Double frequency while keeping wavelength fixed. How does speed change?',
 controls:[R('amplitude','Amplitude',.5,2.5,.1,1.3,'units',1),R('frequency','Frequency',.2,2,.1,.7,'Hz',1),R('wavelength','Wavelength',1,4,.1,2.5,'m',1)],
 handles:[{key:'amplitude',axis:'y',dir:-1,per:22},{key:'wavelength',axis:'x',dir:1,per:60},{key:'frequency',axis:'y',dir:-1,per:20}],
 kidGoal:{ask:'Make a fast wave that travels at 3 m/s or more! More waves per second or longer waves both help.',win:'A fast wave! Wave speed = frequency × wavelength, so a higher frequency or a longer wavelength makes it faster.',test:p=>p.frequency*p.wavelength>=3},
 metrics:p=>[N('Wave speed',`${(p.frequency*p.wavelength).toFixed(2)} m/s`),N('Period',`${(1/p.frequency).toFixed(2)} s`)],
 draw:(c,p,t)=>{const y0=262,lam=p.wavelength*60,A=p.amplitude*22,k=TAU/lam,W=TAU*p.frequency*t,yAt=x=>y0-A*Math.sin(k*x-W),sp=p.frequency*p.wavelength,win=sp>=3;
  scene(c,t,296,'#4cc3e8','#4cc3e8');
  // pond water: a gradient body under the moving surface, two fainter swells below it, a bright surface line and the calm-water level
  const wg=c.createLinearGradient(0,y0-60,0,492);wg.addColorStop(0,'#5fd0ee');wg.addColorStop(1,'#1f78ad');c.fillStyle=wg;c.beginPath();c.moveTo(20,492);for(let x=20;x<=670;x+=6)c.lineTo(x,yAt(x));c.lineTo(670,yAt(670));c.lineTo(670,492);c.closePath();c.fill();
  c.lineWidth=2;for(const j of[1,2]){c.strokeStyle='#ffffff2a';c.beginPath();for(let x=20;x<=670;x+=6){const y=yAt(x)+j*30;x===20?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
  c.strokeStyle='#ffffffdd';c.lineWidth=3.5;c.lineJoin='round';c.beginPath();for(let x=20;x<=670;x+=6)x===20?c.moveTo(x,yAt(x)):c.lineTo(x,yAt(x));c.stroke();ln(c,20,y0,670,y0,'#ffffffaa',1.5,[6,6]);
  // buoys and a duck: each only bobs up and down in its own place while the wave passes
  for(const x of[330,430,530,620]){ln(c,x,y0-66,x,y0+66,'#ffffff77',1.2,[3,4]);const y=yAt(x);dot(c,x,y-4,7,'#e03131','#fff',2);c.fillStyle='#fff';c.fillRect(x-6,y-6,12,3)}
  const dx=210,dyy=yAt(dx)-3;c.save();c.translate(dx,dyy);c.rotate(Math.atan(clamp(-A*k*Math.cos(k*dx-W)*.6,-.9,.9)));c.fillStyle='#ffd43b';c.beginPath();c.ellipse(0,-9,19,11,0,0,TAU);c.fill();c.beginPath();c.moveTo(-17,-12);c.lineTo(-27,-20);c.lineTo(-14,-6);c.fill();dot(c,14,-24,8.5,'#ffd43b');c.fillStyle='#ff8a00';c.beginPath();c.ellipse(24,-22,6,3,0,0,TAU);c.fill();dot(c,16,-26,1.8,'#222');c.fillStyle='#f2b705';c.beginPath();c.ellipse(-2,-9,10,6,-.2,0,TAU);c.fill();c.restore();
  ln(c,dx,y0-66,dx,y0+66,'#ffffff77',1.2,[3,4]);
  // amplitude marker (drag its top) and wavelength bracket (drag its right end)
  arrow(c,76,y0,76,y0-A,'#ff8a00',4,10);dot(c,76,y0-A,8,'#fff','#ff8a00',3);window.PhysicaHandle(c,'amplitude',76,y0-A,22);LB(c,'Amplitude A = '+p.amplitude.toFixed(1),112,y0-A-22,'left');
  const bx=250;ln(c,bx,168,bx+lam,168,'#1f3b57',2.5);ln(c,bx,160,bx,176,'#1f3b57',2.5);ln(c,bx+lam,160,bx+lam,176,'#1f3b57',2.5);dot(c,bx+lam,168,8,'#fff','#1f3b57',3);window.PhysicaHandle(c,'wavelength',bx+lam,168,22);LB(c,'Wavelength λ = '+p.wavelength.toFixed(1)+' m (crest to crest)',bx+lam/2,146,'center');
  LB(c,'Wave travels this way',515,86,'center',12);arrow(c,470,106,560,106,'#d62828',4,11);
  LB(c,'Wave speed v = f × λ = '+p.frequency.toFixed(1)+' × '+p.wavelength.toFixed(1)+' = '+sp.toFixed(2)+' m/s',34,360,'left',13);
  LB(c,'Frequency '+p.frequency.toFixed(1)+' Hz',560,388,'center');pm(c,475,388,'frequency',-1);pm(c,645,388,'frequency',1);
  if(win)cheer(c,t,'Fast wave!')},
 assumption:'A smooth sine wave on deep water; every floating thing only moves up and down, the pattern moves along at v = fλ. One metre of wavelength is drawn 60 pixels long.'});

/* ======================= Chapter 8: building atoms ======================= */
const EL=['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca'],NM=['Hydrogen','Helium','Lithium','Beryllium','Boron','Carbon','Nitrogen','Oxygen','Fluorine','Neon','Sodium','Magnesium','Aluminium','Silicon','Phosphorus','Sulphur','Chlorine','Argon','Potassium','Calcium'];
// electrons in shells K, L, M, N (capacities 2, 8, 8, 2 up to calcium)
const shells=e=>{const cap=[2,8,8,8],o=[];let r=e;for(const k of cap){const n=Math.min(k,r);if(n>0)o.push(n);r-=n}return o};
// when a particle count changes: remember the time and where, so a soft ring "pops" out of the nucleus or the outer shell
const AT={z:0,n:0,e:0,pop:[]};
add({...E8,id:'c9-atom-builder',title:'Build an atom',
 description:'Add protons, neutrons and electrons. The number of protons decides the element; electrons fill the shells K, L, M, N in order (2, 8, 8, 2).',
 formula:'Mass number A = protons + neutrons;  charge = protons − electrons',
 observe:'Changing the neutrons makes an isotope of the same element. Changing the electrons makes an ion, not a new element.',
 tryText:'Build sodium (11 protons). Remove one electron. What charge does the ion have, and what is its electron arrangement?',
 controls:[R('z','Protons (atomic number Z)',1,20,1,11),R('n','Neutrons',0,24,1,12),R('e','Electrons',0,20,1,11)],
 handles:[{key:'n',axis:'y',dir:-1,per:12},{key:'z',axis:'y',dir:-1,per:1},{key:'e',axis:'y',dir:-1,per:1}],
 kidGoal:{ask:'Make a positive ion! Tap the electron − button so protons outnumber electrons (try sodium, 11 protons).',win:'An ion! Losing an electron leaves the atom with a + charge, but it is still the same element.',num:'z',den:'e',min:1.05},
 metrics:p=>{const sh=shells(p.e),A=p.z+p.n,q=p.z-p.e,val=sh.length?sh[sh.length-1]:0,v=q===0?(val===0||val===8||(sh.length===1&&val===2)?0:val<=4?val:8-val):null;return[N('Element',NM[p.z-1]+' ('+EL[p.z-1]+')'),N('Mass number A',A,'',0),N('Charge',q===0?'0 (neutral atom)':(q>0?'+':'')+q+' (ion)'),N('Electron arrangement',sh.join(', ')||'none'),N('Isotope',NM[p.z-1]+'-'+A),N('Valency (neutral atom)',v===null?'—':v,'',0)]},
 draw:(c,p,t)=>{const cx=250,cy=250,A=p.z+p.n,q=p.z-p.e,sh=shells(p.e),RR=[48,82,114,144],now=performance.now();bg(c,'space');
  for(const k of['z','n','e'])if(AT[k]!==p[k]){if(AT[k])AT.pop.push({k,t:now});AT[k]=p[k]}AT.pop=AT.pop.filter(o=>now-o.t<700);
  for(let i=0;i<4;i++){c.strokeStyle='#5d7aa655';c.lineWidth=1.3;c.beginPath();c.arc(cx,cy,RR[i],0,TAU);c.stroke();PT(c,'KLMN'[i],cx+RR[i]*.71+8,cy-RR[i]*.71-6,'#8ea8cc',11,'center')}
  // a full outer shell (2 in K, 8 otherwise) glows green: the atom is happy and stable
  const last=sh.length-1,full=last>=0&&sh[last]===(last?8:2);if(full){c.save();c.strokeStyle='#8ef0b4';c.lineWidth=3+Math.sin(t*3);c.shadowColor='#8ef0b4';c.shadowBlur=14;c.beginPath();c.arc(cx,cy,RR[last],0,TAU);c.stroke();c.restore()}
  // nucleus: protons and neutrons packed on a sunflower spiral
  const ng=c.createRadialGradient(cx,cy,2,cx,cy,34);ng.addColorStop(0,'#ff6a5a55');ng.addColorStop(1,'#ff6a5a00');c.fillStyle=ng;c.beginPath();c.arc(cx,cy,34,0,TAU);c.fill();
  const tot=p.z+p.n,rr=tot>30?3.6:tot>20?4.4:5.6;for(let k=0;k<tot;k++){const r=rr*1.45*Math.sqrt(k+.5),a=k*2.39996,isP=(k*7)%tot<p.z;dot(c,cx+r*Math.cos(a),cy+r*Math.sin(a),rr,isP?'#e5484d':'#9aa3ad','#0006',1)}
  // electrons orbit; inner shells are faster
  sh.forEach((n,i)=>{for(let k=0;k<n;k++){const a=t*(1.6-i*.3)+k*TAU/n+i;dot(c,cx+RR[i]*Math.cos(a),cy+RR[i]*Math.sin(a),5,'#5aa8ff','#cfe6ff',1)}});
  for(const o of AT.pop){const a=(now-o.t)/700;c.save();c.globalAlpha=1-a;c.strokeStyle=o.k==='e'?'#5aa8ff':o.k==='z'?'#e5484d':'#cfd6de';c.lineWidth=4;c.beginPath();c.arc(cx,cy,(o.k==='e'?RR[Math.max(last,0)]-6:30)+a*22,0,TAU);c.stroke();c.restore()}
  window.PhysicaHandle(c,'n',cx,cy,32);
  if(q){dot(c,380,112,17,q>0?'#e5484d':'#5aa8ff','#fff',2);PT(c,q>0?'+':'−',380,113,'#fff',24,'center','800')}
  if(full)LB(c,'Full outer shell: stable!',30,100,'left',12.5);
  // element tile like the periodic table
  box(c,470,90,170,172,'#0b1426','#2b4a66',12);PT(c,'Mass number '+A,485,112,'#cfe3ff',12.5);PT(c,'Atomic number '+p.z,485,132,'#cfe3ff',12.5);
  c.save();c.font='800 56px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=q===0?'#8ef0b4':'#ffe28a';c.fillText(EL[p.z-1],555,184,150);c.restore();
  PT(c,NM[p.z-1],555,224,'#e9f6ff',15,'center');PT(c,q===0?'neutral atom':'ion '+(q>0?'+':'')+q,555,246,q===0?'#8ef0b4':'#ffe28a',13,'center');
  // tap rows: add or remove one particle
  [['#e5484d','Protons',p.z,'z'],['#9aa3ad','Neutrons',p.n,'n'],['#5aa8ff','Electrons',p.e,'e']].forEach(([col,nm,v,k],i)=>{const y=296+i*38;dot(c,484,y,7,col,'#0006');PT(c,nm+' '+v,498,y,'#e9f6ff',12.5);pm(c,603,y,k,-1);pm(c,638,y,k,1)})},
 assumption:'Bohr-type shell model for the first 20 elements (shell capacities 2, 8, 8, 2); the nucleus is drawn schematically and is not to scale.'});

/* ======================= Chapter 10: echo ======================= */
add({...E10,id:'c9-echo',title:'Echo: sound reflected from a wall',
 description:'Clap near a tall wall or cliff. The sound travels to the wall and comes back. You hear a separate echo only if it returns at least 0.1 s after the clap.',
 formula:'Echo time t = 2d / v,   v ≈ 331 + 0.6 T (m/s)',
 observe:'The echo arrives later when the wall is farther. If it returns in less than 0.1 s it merges with the clap and you cannot tell them apart.',
 tryText:'Reduce the distance until the echo time falls below 0.1 s. What is the shortest distance for a clear echo at 20 °C?',
 controls:[R('d','Distance to the wall',5,150,5,10,'m'),R('T','Air temperature',0,40,1,20,'°C')],
 handles:[{key:'d',axis:'x',dir:-1,per:430/150},{key:'T',axis:'y',dir:-1,per:3}],
 kidGoal:{ask:'Walk away from the wall until you hear a clear, separate echo (it must return after at least 0.1 s).',win:'A clear echo! It came back after more than 0.1 s, so your ear could tell it from the clap.',test:p=>2*p.d/(331+.6*p.T)>=.1},
 metrics:p=>{const v=331+.6*p.T,t=2*p.d/v;return[N('Speed of sound in air',v,'m/s',1),N('Path there and back',2*p.d,'m',0),N('Echo returns after',t,'s',3),N('Shortest distance for an echo',v*.1/2,'m',1),N('You hear',t>=.1?'A separate echo':'No clear echo (merges with the clap)')]},
 draw:(c,p,t)=>{const v=331+.6*p.T,te=2*p.d/v,wx=585,px=wx-p.d*430/150,gy=305,ok=te>=.1;bg(c,'sky');
  for(const [cx,cy,k] of[[150,160,.8],[420,150,.6]]){const x=20+(cx+t*5*k-20)%650;c.fillStyle='#ffffffcc';for(const [dx,dy,r] of[[0,0,16],[18,-6,20],[38,0,15]]){c.beginPath();c.arc(x+dx*k,cy+dy*k,r*k,0,TAU);c.fill()}}
  const grd=c.createLinearGradient(0,gy,0,492);grd.addColorStop(0,'#7fbf5f');grd.addColorStop(1,'#4b8a35');c.fillStyle=grd;c.fillRect(20,gy,650,172);
  // cliff wall: stone blocks, fixed; the girl walks, so the distance changes
  const wg=c.createLinearGradient(wx,0,670,0);wg.addColorStop(0,'#a39888');wg.addColorStop(1,'#6e6558');c.fillStyle=wg;c.fillRect(wx,110,85,gy-110+30);
  for(let y=132;y<gy+30;y+=22){ln(c,wx,y,670,y,'#5a5246',1.2);for(let x=wx+((y/22|0)%2)*28;x<670;x+=56)if(x>wx)ln(c,x,y,x,y+22,'#5a5246',1.2)}
  // air thermometer: drag the red liquid up and down
  thermometer(c,70,170,120,p.T,0,40,10);window.PhysicaHandle(c,'T',70,290-p.T*3,15);LB(c,'Air '+p.T+' °C',24,146,'left');
  // the girl: stands at distance d; she claps every 5 s (slow motion), a "?" or a smile when the echo comes back
  const u=cycle(t,5),clap=u<.4?1:0,f=clamp(u/2,0,1),b=clamp((u-2)/2,0,1);
  c.save();c.fillStyle='#00000030';c.beginPath();c.ellipse(px,gy+2,20,5,0,0,TAU);c.fill();c.restore();
  ln(c,px-5,gy-20,px-5,gy,'#243447',6);ln(c,px+5,gy-20,px+5,gy,'#243447',6);c.fillStyle='#e8639b';c.beginPath();c.roundRect(px-10,gy-52,20,34,7);c.fill();
  ln(c,px-9,gy-44,px-3+clap*8,gy-62,'#f0b98f',5);ln(c,px+9,gy-44,px+3-clap*8,gy-62,'#f0b98f',5);
  dot(c,px,gy-64,11,'#f6c9a0');c.fillStyle='#2b1a10';c.beginPath();c.arc(px,gy-66,11.5,PI,TAU);c.fill();c.fillRect(px-11.5,gy-66,5,10);dot(c,px+4,gy-64,1.6,'#222');
  c.strokeStyle='#a1432a';c.lineWidth=1.6;c.beginPath();if(u>4&&!ok){c.moveTo(px+1,gy-58);c.lineTo(px+7,gy-58)}else c.arc(px+3,gy-61,4,.2,PI-.2);c.stroke();
  window.PhysicaHandle(c,'d',px,gy-34,30);
  if(clap)LB(c,'CLAP!',px,gy-96,'center',13);
  if(u>=4&&u<5)LB(c,ok?'Echo! I heard it twice':'Hmm, just one sound',clamp(px,110,560),gy-96,'center',13);
  // sound pulse, slowed down: out and back in 2 s each (the real time is in the readouts); a flash where it hits the wall
  if(u<4){const x=b>0?wx-(wx-px)*b:px+(wx-px)*f,col=b>0?'#ff7a45':'#2b6cb0';c.save();c.strokeStyle=col;c.lineWidth=3;for(let k=0;k<3;k++){const r=14+k*10;c.globalAlpha=1-k*.28;c.beginPath();c.arc(x,gy-64,r,b>0?PI*.66:-PI*.34,b>0?PI*1.34:PI*.34,false);c.stroke()}c.restore()}
  if(u>1.9&&u<2.5){c.save();c.globalAlpha=1-(u-1.9)/.6;c.strokeStyle='#ffd43b';c.lineWidth=4;c.beginPath();c.arc(wx,gy-64,10+(u-1.9)*50,PI*.6,PI*1.4);c.stroke();c.restore()}
  PT(c,'Slow motion: sound goes out (blue) and comes back (orange)',345,124,'#103a5f',12.5,'center');
  // distance tape and the timeline of the echo against the 0.1 s limit
  ln(c,px,324,wx,324,'#fff',2.5);ln(c,px,318,px,330,'#fff',2.5);ln(c,wx,318,wx,330,'#fff',2.5);LB(c,'distance d = '+p.d+' m',(px+wx)/2,324,'center',12);
  const tx0=60,tx1=620,tl=Math.max(.6,te*1.2),TX=s=>tx0+s/tl*(tx1-tx0);ln(c,tx0,368,tx1,368,'#2b2b2b',3);
  ln(c,TX(.1),358,TX(.1),378,'#2f9e44',3);PT(c,'0.1 s limit',TX(.1),386,'#1b6b2f',12,'center');dot(c,TX(te),368,7,ok?'#ff7a45':'#c0392b','#fff',2);LB(c,'echo at '+te.toFixed(2)+' s',clamp(TX(te),110,590),348,'center',12);
  if(ok)cheer(c,t,'A clear echo!')},
 assumption:'Speed of sound v = 331 + 0.6 T m/s in dry air; the sound is assumed to reflect from a flat wall without loss; the ear keeps a sound for about 0.1 s.'});

/* ======================= Chapter 13: the water cycle ======================= */
add({...E13,id:'c9-water-cycle',title:'The water cycle and energy from the Sun',
 description:'Sunlight evaporates sea water. The vapour rises, cools into clouds, falls as rain on land and rivers carry the water back to the sea.',
 formula:'Evaporation = absorbed energy ÷ latent heat of vaporisation (2.45 MJ/kg)',
 observe:'More sunlight means more evaporation, more clouds and more rain. In a steady state, the water in the rivers equals the rain on land.',
 tryText:'Double the sunlight. By how much does the rainfall on land change? Where does the energy go?',
 controls:[R('i','Sunlight absorbed by the sea',100,400,10,200,'W/m²'),R('f','Share of vapour carried over land',10,60,5,30,'%')],
 handles:[{key:'i',axis:'y',dir:-1,per:.35},{key:'f',axis:'x',dir:1,per:3.2}],
 kidGoal:{ask:'Make it pour! Drag the Sun higher to heat the sea, and stretch the wind arrow so more vapour reaches the land (3 mm/day of rain).',win:'It is pouring! A hotter sea evaporates more water and the wind carries it over the land.',test:p=>.6*p.i*86400/2.45e6*p.f/100>=3},
 metrics:p=>{const ev=.6*p.i*86400/2.45e6;return[N('Evaporation from the sea',ev,'mm/day',2),N('Vapour carried over land',ev*p.f/100,'mm/day',2),N('Rain on land (per m² of sea)',ev*p.f/100,'mm/day',2),N('River flow back to the sea',ev*p.f/100,'mm/day',2),N('Energy carried by vapour',.6*p.i,'W/m²',0)]},
 draw:(c,p,t)=>{const ev=.6*p.i*86400/2.45e6,rain=ev*p.f/100,sy=225-(p.i-100)*.35,hot=(p.i-100)/300;bg(c,'sky');
  // the Sun: higher = stronger sunlight; rays spin, a face with sunglasses when it is very strong
  const sun=c.createRadialGradient(90,sy,6,90,sy,80);sun.addColorStop(0,'#fff8d0');sun.addColorStop(.3,'#ffd54a');sun.addColorStop(1,'#ffd54a00');c.fillStyle=sun;c.beginPath();c.arc(90,sy,80,0,TAU);c.fill();
  c.save();c.translate(90,sy);c.rotate(t*.3);c.strokeStyle='#ffc400';c.lineWidth=4;c.lineCap='round';for(let k=0;k<12;k++){const a=k*TAU/12,r0=30,r1=36+10*hot;ln(c,Math.cos(a)*r0,Math.sin(a)*r0,Math.cos(a)*r1,Math.sin(a)*r1,'#ffc400',4)}c.restore();
  dot(c,90,sy,26,'#ffd43b','#f2a900',2);c.fillStyle='#3a2200';c.strokeStyle='#3a2200';c.lineWidth=2;
  if(hot>.6){c.fillRect(77,sy-9,13,8);c.fillRect(92,sy-9,13,8);c.fillRect(88,sy-7,5,2)}else{dot(c,82,sy-5,2.5,'#3a2200');dot(c,98,sy-5,2.5,'#3a2200')}
  c.beginPath();c.arc(90,sy+3,9,.2,PI-.2);c.stroke();window.PhysicaHandle(c,'i',90,sy,34);
  // sea, land, mountain
  const sg=c.createLinearGradient(0,300,0,492);sg.addColorStop(0,'#2d86c4');sg.addColorStop(1,'#14527f');c.fillStyle=sg;c.fillRect(20,300,290,192);
  c.strokeStyle='#ffffff77';c.lineWidth=2;for(let r=0;r<3;r++){c.beginPath();for(let x=20;x<=310;x+=6){const y=316+r*20+Math.sin(x*.05+t*1.5+r)*3;x===20?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
  const bob=Math.sin(t*1.6)*3;c.save();c.translate(235,308+bob);c.rotate(Math.sin(t*1.6)*.06);c.fillStyle='#e5484d';c.beginPath();c.moveTo(-22,0);c.lineTo(22,0);c.lineTo(15,12);c.lineTo(-15,12);c.closePath();c.fill();ln(c,0,0,0,-26,'#5a3a1a',2.5);c.fillStyle='#fff';c.beginPath();c.moveTo(2,-25);c.lineTo(20,-6);c.lineTo(2,-6);c.closePath();c.fill();c.restore();
  const mg=c.createLinearGradient(0,150,0,420);mg.addColorStop(0,'#8a8f94');mg.addColorStop(.35,'#7a8a5a');mg.addColorStop(1,'#4b7a3a');c.fillStyle=mg;c.beginPath();c.moveTo(300,330);c.lineTo(300,310);c.lineTo(420,200);c.lineTo(470,235);c.lineTo(560,150);c.lineTo(670,260);c.lineTo(670,492);c.lineTo(300,492);c.closePath();c.fill();
  c.fillStyle='#f4f8fb';c.beginPath();c.moveTo(560,150);c.lineTo(530,182);c.lineTo(552,176);c.lineTo(570,190);c.lineTo(592,176);c.lineTo(612,196);c.closePath();c.fill();
  c.fillStyle='#8a5a30';c.fillRect(612,330,8,26);c.fillStyle='#3f9a46';c.beginPath();c.arc(616,322,18,0,TAU);c.fill();c.beginPath();c.arc(604,332,13,0,TAU);c.fill();
  // river from the mountain to the sea; width from the model, little ripples run downstream
  c.save();c.strokeStyle='#58b4e8';c.lineWidth=2+clamp(rain,0,3)*2;c.lineCap='round';c.beginPath();c.moveTo(520,235);c.bezierCurveTo(500,290,420,310,340,330);c.lineTo(300,332);c.stroke();c.restore();
  // vapour rising from the sea (count follows evaporation) and drifting toward the land with the wind
  const nv=Math.round(ev*3);for(let k=0;k<nv;k++){const ph=cycle(t*.35+k/nv,1),x=60+(k*43)%200+Math.sin(ph*9+k)*5+ph*p.f*1.3;c.globalAlpha=Math.sin(ph*PI)*.9;dot(c,x,300-ph*150,3.2,'#fff');c.globalAlpha=1}
  // cloud (greyer when it rains harder) and rain
  const gr=clamp(rain/4,0,1),cc=mix('#f6f9fc','#aeb9c6',gr);for(let k=0;k<4;k++){c.globalAlpha=.94;c.fillStyle=cc;c.beginPath();c.ellipse(430+k*26,130+(k%2)*8,40,20,0,0,TAU);c.fill();c.globalAlpha=1}
  c.fillStyle=mix('#dfe7ee','#9aa6b4',gr);c.beginPath();c.ellipse(500,145,48,16,0,0,TAU);c.fill();
  const nr=Math.round(rain*14);for(let k=0;k<nr;k++){const ph=cycle(t*.9+k*.173,1),x=420+(k*37)%120,y=155+ph*(205-(x-420)*.3);ln(c,x,y,x-2,y+8,'#2b6cb0',2)}
  // wind arrow: its length is the share of vapour carried over land (drag the head)
  const hx=170+p.f*3.2;c.save();c.strokeStyle='#ffffffdd';c.lineWidth=6;c.lineCap='round';c.setLineDash([12,9]);c.lineDashOffset=-t*30;c.beginPath();c.moveTo(170,205);c.lineTo(hx-10,205);c.stroke();c.restore();arrow(c,hx-18,205,hx,205,'#ffffff',6,13);window.PhysicaHandle(c,'f',hx,205,18);
  LB(c,'Wind to land '+p.f+'%',170,232,'left',12);LB(c,'Sunlight '+p.i+' W/m²',30,100,'left',12);LB(c,'Evaporation '+ev.toFixed(1)+' mm/day',30,284,'left',12);LB(c,'Cloud: vapour condenses',470,100,'left',12);LB(c,'Rain '+rain.toFixed(1)+' mm/day',590,385,'right',12);LB(c,'River back to the sea',305,372,'left',12);
  if(rain>=3)cheer(c,t,'It is pouring!')},
 assumption:'Steady state: 60% of the absorbed sunlight goes into evaporation (the rest heats the air and water); latent heat 2.45 MJ/kg; all the vapour that goes over land falls as rain and flows back by rivers.'});

/* ======================= Rebuilt Class 9 sims, batch 2: average vs instantaneous velocity, connected trolleys, pendulum dimensions, Doppler, elevator (were flat diagrams) ======================= */
const E1=ch(1,'Exploration: Entering the World of Secondary Science','physics','EXPLORING SCIENCE');
// the red toy car with a passenger, centred at px, wheels turned by ang: one place for the car of every motion sim
const toyCar=(c,px,cy,ang)=>{c.save();c.shadowColor='#0005';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle='#e5484d';c.beginPath();c.roundRect(px-30,cy-24,60,22,8);c.fill();c.fillStyle='#d03a40';c.beginPath();c.roundRect(px-17,cy-40,36,18,7);c.fill();c.restore();
  c.fillStyle='#bfe6ff';c.beginPath();c.roundRect(px-13,cy-37,28,12,4);c.fill();dot(c,px+2,cy-31,5,'#f6c9a0');dot(c,px+4,cy-32,1.2,'#222');dot(c,px+28,cy-14,3,'#ffe066');c.fillStyle='#ffffff55';c.fillRect(px-26,cy-21,52,3);
  for(const dx of[-18,18]){dot(c,px+dx,cy-2,9,'#2b2f36');dot(c,px+dx,cy-2,4.6,'#cfd6de');c.strokeStyle='#2b2f36';c.lineWidth=1.6;c.beginPath();for(let s=0;s<2;s++){c.moveTo(px+dx+4.6*Math.cos(ang+s*PI/2),cy-2+4.6*Math.sin(ang+s*PI/2));c.lineTo(px+dx-4.6*Math.cos(ang+s*PI/2),cy-2-4.6*Math.sin(ang+s*PI/2))}c.stroke()}};
// like LB but the text has its own ink colour, so a label can match the colour of the arrow or line it names (one place for every sim below)
const LBc=(c,s,x,y,align,ink,size=13)=>{c.save();c.font='700 '+size+'px system-ui,sans-serif';const w=c.measureText(String(s)).width+14,x0=align==='center'?x-w/2:align==='right'?x-w:x;c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,x0,y-11,w,22,'#fbf6e6','#d8cfae',6);c.shadowColor='transparent';c.textAlign='left';c.textBaseline='middle';c.fillStyle=ink;c.fillText(String(s),x0+7,y+.5);c.restore()};

/* ======================= Chapter 4: average vs instantaneous velocity (a toy car, a stopwatch and an x-t graph) ======================= */
// the kid goal is solved when the interval is so short that the average and the instantaneous speed differ by less than 0.1 m/s while the car speeds up
const aiWin=p=>p.a>=1&&Math.abs(p.a*p.dt/2)<.1;
add({...E4,id:'c9-average-instant',title:'Average vs instantaneous velocity',
 description:'Shrink the time interval and watch the secant slope approach the tangent slope on the x–t graph.',
 formula:'v̄ = Δx/Δt → v = dx/dt as Δt → 0',
 observe:'For uniform acceleration the average over [t₁, t₁+Δt] equals the instantaneous velocity at the interval midpoint.',
 tryText:'Make Δt very small. How close do the two velocities get?',
 controls:[R('u','Initial velocity u',0,10,.5,2,'m/s',1),R('a','Acceleration a',-2,4,.1,1.5,'m/s²',1),R('t1','Start time t₁',0,5,.1,2,'s',1),R('dt','Interval Δt',.1,4,.1,2,'s',1)],
 handles:[{key:'t1',axis:'x',dir:1,per:16.3},{key:'dt',axis:'x',dir:1,per:16.3}],
 kidGoal:{ask:'Make the two speeds almost equal! Squeeze the gold point towards the green one (tiny Δt) while the car is speeding up.',win:'As Δt gets tiny, the average speed over the interval becomes the speed at one instant: v = dx/dt.',test:aiWin},
 metrics:p=>{const x=t=>p.u*t+.5*p.a*t*t,avg=(x(p.t1+p.dt)-x(p.t1))/p.dt,inst=p.u+p.a*p.t1;return[N('Average velocity',avg,'m/s'),N('Instantaneous v(t₁)',inst,'m/s'),N('Difference = aΔt/2',avg-inst,'m/s')]},
 draw:(c,p,t)=>{const {u,a,t1,dt}=p,X=s=>u*s+.5*a*s*s,t2=t1+dt,tau=cycle(t,Math.max(6,t2+.5)),avg=(X(t2)-X(t1))/dt,inst=u+a*t1,v=u+a*tau;
  let lo=0,hi=10;for(let s=0;s<=10;s+=.5){lo=Math.min(lo,X(s));hi=Math.max(hi,X(s))}lo=Math.floor(lo/10)*10;hi=Math.ceil(hi/10)*10;
  scene(c,t,296,'#79c257','#56983c');
  // stopwatch (one lap = 10 s): the orange wedge is the interval, the red hand is the car's clock
  const sx=86,sy=152,sr=42,ag=s=>-PI/2+s/10*TAU;
  c.save();c.shadowColor='#0005';c.shadowBlur=9;c.shadowOffsetY=4;box(c,sx-6,sy-sr-13,12,10,'#aab2ba','#6a7279',3);dot(c,sx,sy,sr+5,'#c9d0d6');c.restore();dot(c,sx,sy,sr,'#fff');
  c.fillStyle='#ffa94d';c.beginPath();c.moveTo(sx,sy);c.arc(sx,sy,sr-4,ag(t1),ag(Math.min(t2,10)));c.closePath();c.fill();
  for(let i=0;i<10;i++)ln(c,sx+Math.cos(ag(i))*(sr-5),sy+Math.sin(ag(i))*(sr-5),sx+Math.cos(ag(i))*(sr-1),sy+Math.sin(ag(i))*(sr-1),'#1f3b57',2);
  ln(c,sx,sy,sx+Math.cos(ag(tau))*(sr-8),sy+Math.sin(ag(tau))*(sr-8),'#d62828',3);dot(c,sx,sy,4,'#1f3b57');box(c,sx-23,sy+11,46,19,'#ffffffe6',null,8);PT(c,tau.toFixed(1)+' s',sx,sy+21,'#1f3b57',13,'center','800');
  // speedometer: needle shows the car's speed right now (instantaneous velocity)
  const vx=194,vr=42,va=s=>PI*.75+(clamp(s,-10,50)+10)/60*PI*1.5;
  c.save();c.shadowColor='#0005';c.shadowBlur=9;c.shadowOffsetY=4;dot(c,vx,sy,vr+5,'#c9d0d6');c.restore();dot(c,vx,sy,vr,'#1b2a3d');
  c.lineWidth=6;c.lineCap='butt';for(const [s0,s1,col] of[[-10,20,'#2fbf71'],[20,35,'#ffd43b'],[35,50,'#ff6b6b']]){c.strokeStyle=col;c.beginPath();c.arc(vx,sy,vr-8,va(s0),va(s1));c.stroke()}
  ln(c,vx,sy,vx+Math.cos(va(v))*(vr-10),sy+Math.sin(va(v))*(vr-10),'#fff',3);dot(c,vx,sy,4,'#fff');PT(c,v.toFixed(1)+' m/s',vx,sy+24,'#fff',13,'center','800');
  PT(c,'Stopwatch',sx,206,'#1f3b57',13,'center','800');PT(c,'Speedometer',vx,206,'#1f3b57',13,'center','800');
  LBc(c,'Average speed (orange)',30,232,'left','#d9480f');LBc(c,'Speed at the instant (green)',30,257,'left','#2b8a3e');
  // road with two flags: green at t1 (cloth to the left) and gold at t1+Δt (cloth to the right), so they never hide each other
  const TX=m=>90+(m-lo)/(hi-lo)*480,rg=c.createLinearGradient(0,312,0,372);rg.addColorStop(0,'#6a6f78');rg.addColorStop(1,'#464b53');c.fillStyle=rg;c.fillRect(20,312,650,60);ln(c,20,316,670,316,'#fff',2);ln(c,20,368,670,368,'#fff',2);for(let i=0;i<15;i++)ln(c,28+i*42,339,52+i*42,339,'#ffd43b',3);
  const flag=(x,dir,col)=>{ln(c,x,312,x,284,'#6b7480',4);c.fillStyle=col;c.beginPath();c.moveTo(x,285);c.lineTo(x+dir*30,293);c.lineTo(x,301);c.closePath();c.fill();dot(c,x,282,3.5,'#fff')};
  flag(TX(X(t1)),-1,'#2f9e44');flag(TX(X(t2)),1,'#f59f00');
  for(let k=0;k<=tau;k++)dot(c,TX(X(k)),363,3.2,'#ffd43b','#fff',1);
  toyCar(c,TX(X(tau)),349,X(tau)*480/(hi-lo)/9);
  // the position-time graph: blue curve, orange secant through the two points, green tangent at the first point
  c.save();c.shadowColor='#0004';c.shadowBlur=10;c.shadowOffsetY=3;box(c,385,78,277,196,'#fffdf5','#d8cfae',10);c.restore();
  const ox=445,oy=236,wx=195,hy=108,GX=s=>ox+32+s*(wx-32)/10,GY=m=>oy-(m-lo)/(hi-lo)*hy,ink='#1f3b57';
  for(const m of[...new Set([lo,0,hi])].filter(m=>m===lo||m===hi||Math.abs(m-lo)>(hi-lo)*.15&&Math.abs(m-hi)>(hi-lo)*.15)){ln(c,ox,GY(m),ox+wx,GY(m),'#e7dfc3',1);PT(c,m,ox-7,GY(m),ink,12.5,'right')}
  ln(c,ox,oy,ox+wx+6,oy,ink,2);ln(c,ox,oy,ox,oy-hy-6,ink,2);for(let s=0;s<=10;s+=2){ln(c,GX(s),oy,GX(s),oy+4,ink,1.5);PT(c,s,GX(s),oy+14,ink,12.5,'center')}
  PT(c,'Time (s)',ox+wx/2,oy+31,ink,13,'center');c.save();c.translate(399,oy-hy/2);c.rotate(-PI/2);PT(c,'Position (m)',0,0,ink,13,'center');c.restore();
  c.save();c.beginPath();c.rect(ox,oy-hy-3,wx,hy+6);c.clip();
  c.strokeStyle='#2d7ff9';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let i=0;i<=40;i++){const s=i/4;i?c.lineTo(GX(s),GY(X(s))):c.moveTo(GX(s),GY(X(s)))}c.stroke();
  ln(c,GX(t1-1.6),GY(X(t1)-inst*1.6),GX(t1+1.6),GY(X(t1)+inst*1.6),'#2f9e44',3.5,[8,5]);ln(c,GX(t1-1.6),GY(X(t1)-avg*1.6),GX(t2+1.6),GY(X(t1)+avg*(dt+1.6)),'#e8590c',3.5);c.restore();
  ln(c,GX(t1),GY(X(t1)),GX(t1),oy,'#2f9e44',1.5,[4,4]);ln(c,GX(t2),GY(X(t2)),GX(t2),oy,'#f59f00',1.5,[4,4]);dot(c,GX(tau),GY(X(tau)),5,'#e5484d','#fff',1.5);
  dot(c,GX(t1),GY(X(t1)),7,'#2f9e44','#fff',2.5);dot(c,GX(t2),GY(X(t2)),7,'#f59f00','#fff',2.5);window.PhysicaHandle(c,'t1',GX(t1),GY(X(t1)),14);window.PhysicaHandle(c,'dt',GX(t2),GY(X(t2)),14);
  LB(c,'Interval Δt = '+dt.toFixed(1)+' s',140,388,'center',13);pm(c,42,388,'dt',-1);pm(c,238,388,'dt',1);LB(c,'Start t₁ = '+t1.toFixed(1)+' s',398,388,'center',13);pm(c,300,388,'t1',-1);pm(c,496,388,'t1',1);
  if(aiWin(p))cheer(c,t,'Almost equal!')},
 assumption:'Straight road, constant acceleration, the car starts at the origin at t = 0. The picture repeats; the stopwatch lap is 10 s.'});

/* ======================= Chapter 6: two toy trolleys joined by a string, pulled by a child with a spring balance ======================= */
// a toy trolley standing on y=yb: coloured body with its label, two spinning wheels, hooks, and `slabs` steel slabs (1 kg each) stacked on top; returns the y of the top of the stack
const trolley=(c,x,w,yb,col,label,slabs,ang)=>{c.save();c.fillStyle='#0003';c.beginPath();c.ellipse(x+w/2,yb+2,w/2+6,5,0,0,TAU);c.fill();
  for(let i=0;i<slabs;i++){const y=yb-27-(i+1)*10;c.shadowColor='#0004';c.shadowBlur=4;c.shadowOffsetY=2;c.fillStyle='#8d9aa6';c.beginPath();c.roundRect(x+w*.14,y,w*.72,9,3);c.fill();c.shadowColor='transparent';c.fillStyle='#ffffff77';c.fillRect(x+w*.14+4,y+1.5,w*.72-8,2)}
  c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;const g=c.createLinearGradient(0,yb-27,0,yb-9);g.addColorStop(0,mix(col,'#ffffff',.3));g.addColorStop(1,col);c.fillStyle=g;c.beginPath();c.roundRect(x,yb-27,w,18,6);c.fill();c.restore();
  for(const wx of[x+w*.22,x+w*.78]){dot(c,wx,yb-9,9,'#2b2f36');dot(c,wx,yb-9,4.5,'#cfd6de');c.strokeStyle='#2b2f36';c.lineWidth=1.6;c.beginPath();for(let s=0;s<2;s++){c.moveTo(wx+4.5*Math.cos(ang+s*PI/2),yb-9+4.5*Math.sin(ang+s*PI/2));c.lineTo(wx-4.5*Math.cos(ang+s*PI/2),yb-9-4.5*Math.sin(ang+s*PI/2))}c.stroke()}
  dot(c,x-3,yb-18,3.5,'#495057');dot(c,x+w+3,yb-18,3.5,'#495057');PT(c,label,x+w/2,yb-17.5,'#fff',13,'center','800');return yb-27-slabs*10};
add({...E6,id:'c9-connected-blocks',title:'Two connected blocks',
 description:'Pull a pair of blocks joined by a string and find the shared acceleration.',
 formula:'a = F/(m₁+m₂); T = m₂a',
 observe:'The string tension only has to accelerate the block behind it.',
 tryText:'Swap which block the force is applied to.',
 controls:[R('m1','Front block',1,8,1,3,'kg'),R('m2','Rear block',1,8,1,2,'kg'),R('force','Applied force',5,60,1,20,'N')],
 handles:[{key:'force',axis:'x',dir:1,per:3.2},{key:'m1',axis:'y',dir:-1,per:12},{key:'m2',axis:'y',dir:-1,per:12}],
 kidGoal:{ask:'Make the trolleys speed up at exactly 5 m/s²! Change the pull or the loads.',win:'Yes! a = F ÷ (m₁ + m₂): the same pull on more mass gives less acceleration.',test:p=>Math.abs(p.force/(p.m1+p.m2)-5)<.05},
 metrics:p=>{const a=p.force/(p.m1+p.m2);return[N('Acceleration',a,'m/s²',2),N('String tension',p.m2*a,'N',2)]},
 draw:(c,p,t)=>{const {m1,m2,force:F}=p,a=F/(m1+m2),Tn=m2*a,K=20,gy=348,tau=Math.max(0,cycle(t,clamp(600/(a*K),1.2,4)+.5)-.5),dist=.5*a*tau*tau*K,vpx=a*tau*K,ang=dist/9;
  // classroom wall with a window, and a wooden floor whose joints slide past when the trolleys move
  const wg=c.createLinearGradient(0,12,0,gy);wg.addColorStop(0,'#cfe6f3');wg.addColorStop(1,'#f4f1e6');c.fillStyle=wg;c.fillRect(20,12,650,gy-12);
  c.save();c.shadowColor='#0003';c.shadowBlur=8;c.shadowOffsetY=3;const sk=c.createLinearGradient(0,118,0,214);sk.addColorStop(0,'#74b9f0');sk.addColorStop(1,'#d6ecf8');c.fillStyle=sk;c.fillRect(450,118,130,96);c.restore();
  c.fillStyle='#ffffffe0';for(const [dx,dy,r] of[[480,176,12],[496,170,15],[514,177,11]]){c.beginPath();c.arc(dx,dy,r,0,TAU);c.fill()}
  c.strokeStyle='#fff';c.lineWidth=7;c.strokeRect(450,118,130,96);ln(c,515,118,515,214,'#fff',5);ln(c,450,166,580,166,'#fff',5);box(c,440,212,150,9,'#e9e4d6','#cfc7b0',3);
  const fg=c.createLinearGradient(0,gy,0,492);fg.addColorStop(0,'#cf9a5e');fg.addColorStop(1,'#9a6a38');c.fillStyle=fg;c.fillRect(20,gy,650,492-gy);ln(c,20,gy,670,gy,'#7a4f26',3);
  for(let k=0;k<11;k++){const x=((k*70-dist)%770+770)%770-50;if(x>20&&x<670){ln(c,x,gy+5,x,gy+26,'#6b4220',2);ln(c,x+35>670?x:x+35,gy+30,x+35>670?x:x+35,gy+51,'#6b4220',2)}}
  // layout: the front trolley always ends at x3; the rear one is 96 px behind it so the tension gauge fits in the gap
  const S=1.25,M=(x,y)=>[20+S*(x-20),gy+S*(y-gy)];c.save();c.translate(20,gy);c.scale(S,S);c.translate(-20,-gy);
  const x3=340,w1=64+6*m1,w2=64+6*m2,x2=x3-w1,x1=x2-96,x0=x1-w2,hy=gy-18;
  if(vpx>60)for(let i=0;i<4;i++){c.globalAlpha=clamp(vpx/500,0,.6);ln(c,x0-18-i*22-(t*400%22),gy-30+i*7,x0-48-i*22-(t*400%22),gy-30+i*7,'#fff',3);c.globalAlpha=1}
  const top2=trolley(c,x0,w2,gy,'#f76707',m2+' kg',m2,ang),top1=trolley(c,x2,w1,gy,'#1c7ed6',m1+' kg',m1,ang);
  // string, tension gauge in the middle, and the spring balance the child pulls on
  ln(c,x1+3,hy,x1+28,hy,'#8a5a2b',3.5);ln(c,x2-28,hy,x2-3,hy,'#8a5a2b',3.5);
  c.save();c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,x1+28,hy-8,40,16,'#f1f3f5','#868e96',5);c.restore();c.strokeStyle='#868e96';c.lineWidth=1.6;c.beginPath();for(let i=0;i<8;i++)c.lineTo(x1+32+i*4.5,hy+(i%2?-4:4));c.stroke();c.fillStyle='#e03131';c.fillRect(x1+31+Tn/60*30,hy-8,4,16);
  ln(c,x3+3,hy,x3+10,hy,'#8a5a2b',3.5);c.save();c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;box(c,x3+10,hy-8,60,16,'#f1f3f5','#868e96',5);c.restore();
  const bp=x3+16+F/60*40;c.strokeStyle='#868e96';c.lineWidth=1.6;c.beginPath();for(let i=0;i<=10;i++)c.lineTo(x3+14+i*(bp-x3-14)/10,hy+(i%2?-4:4));c.stroke();c.fillStyle='#e03131';c.fillRect(bp,hy-8,4,16);ln(c,x3+70,hy,x3+76,hy,'#495057',3);dot(c,x3+82,hy,8,null,'#495057',3);
  // the child leans back and walks backwards while pulling; more force, more sweat
  const kx=x3+82+52;person(c,kx,gy,-1,{k:1,shirt:'#e64980',pants:'#364a7a',lean:Math.min(24,F*.4),step:Math.sin(dist/16)*clamp(vpx/150,0,1)*.9,hands:[[x3+82,hy]],mood:F>=45?0:1,sweat:F>=45,t});c.restore();
  window.PhysicaHandle(c,'force',...M(x3+82,hy),20);window.PhysicaHandle(c,'m1',...M(x2+w1/2,top1-8),24);window.PhysicaHandle(c,'m2',...M(x0+w2/2,top2-8),24);
  LB(c,'a = '+a.toFixed(1)+' m/s²',40,100,'left',13);LB(c,'T = '+Tn.toFixed(1)+' N',M((x1+x2)/2,0)[0],364,'center',13);
  LB(c,'Rear '+m2+' kg',100,388,'center',13);pm(c,44,388,'m2',-1);pm(c,164,388,'m2',1);LB(c,'Front '+m1+' kg',292,388,'center',13);pm(c,226,388,'m1',-1);pm(c,358,388,'m1',1);LB(c,'Pull '+F+' N',490,388,'center',13);pm(c,420,388,'force',-5);pm(c,560,388,'force',5);
  if(Math.abs(a-5)<.05)cheer(c,t,'5 m/s²!')},
 assumption:'Smooth floor (no friction), light string that does not stretch; the pull acts on the front trolley. Each slab is 1 kg.'});

/* ======================= Chapter 1: dimensional analysis of a pendulum (a real pendulum on a lab stand) ======================= */
// the worlds whose gravity the g-strip shows [g in m/s², name, colour]; a made-up value gets no name
const WORLDS=[[1.6,'Moon','#adb5bd'],[3.7,'Mars','#e8590c'],[9.8,'Earth','#339af0'],[24.8,'Jupiter','#f59f00']];
add({...E1,id:'c9-dimensional-analysis',title:'Dimensional analysis of a pendulum',
 description:'Test which quantities can set a pendulum’s period by matching dimensions on both sides.',
 formula:'T = k L^a g^b m^c → a = ½, b = −½, c = 0',
 observe:'Changing the bob’s mass leaves the period unchanged — exactly as dimensional analysis predicts.',
 tryText:'Make the bob five times heavier. Then quadruple the length instead.',
 controls:[R('L','String length L',.2,3,.05,1,'m',2),R('g','Gravitational field g',1.6,25,.1,9.8,'m/s²',1),R('m','Bob mass m',.1,5,.1,.5,'kg',1)],
 handles:[{key:'L',axis:'y',dir:1,per:76},{key:'m',axis:'y',dir:-1,per:16},{key:'g',axis:'x',dir:1,per:3.85}],
 kidGoal:{ask:'Build a pendulum that swings once every 3 seconds! Slide the length (or the gravity) until the stopwatch lap is 3 s.',win:'T = 2π√(L/g): only the length and gravity matter. The mass never appears in the formula.',test:p=>Math.abs(2*PI*Math.sqrt(p.L/p.g)-3)<.05},
 metrics:p=>[N('[T] =','[L]^½ [LT⁻²]^−½ = [T] ✓'),N('Period 2π√(L/g)',2*PI*Math.sqrt(p.L/p.g),'s',3),N('Mass exponent c','0 (mass cancels)'),N('Constant k','2π (found by experiment)')],
 draw:(c,p,t)=>{const {L,g,m}=p,T=2*PI*Math.sqrt(L/g),th=.32*Math.cos(TAU*t/T),Ls=76*L,px=235,py=116,bx=px+Ls*Math.sin(th),by=py+Ls*Math.cos(th),rb=8+6*Math.cbrt(m),ink='#1f3b57';
  // lab wall and wooden bench
  const wg=c.createLinearGradient(0,12,0,372);wg.addColorStop(0,'#dfe9f0');wg.addColorStop(1,'#f4f6f3');c.fillStyle=wg;c.fillRect(20,12,650,360);
  const bt=c.createLinearGradient(0,372,0,384);bt.addColorStop(0,'#e0b06a');bt.addColorStop(1,'#b8812f');c.fillStyle=bt;c.fillRect(20,372,650,12);const bf=c.createLinearGradient(0,384,0,492);bf.addColorStop(0,'#8d5d2f');bf.addColorStop(1,'#6b4423');c.fillStyle=bf;c.fillRect(20,384,650,108);
  // stand: steel rod, base plate, horizontal arm and a ring where the string hangs
  const sg=c.createLinearGradient(124,0,136,0);sg.addColorStop(0,'#e3e8ec');sg.addColorStop(1,'#7c8791');c.save();c.shadowColor='#0004';c.shadowBlur=8;c.shadowOffsetX=4;c.shadowOffsetY=3;c.fillStyle=sg;c.fillRect(124,104,12,268);c.fillRect(124,104,128,9);box(c,92,364,100,10,'#6a7279','#454c52',3);c.restore();dot(c,130,108,9,'#aab2ba','#6a7279',2);dot(c,px,111,4.5,null,'#495057',2.5);
  // metre stick beside the swing: its yellow knob is the handle that makes the string longer or shorter
  box(c,335,py,20,228,'#ffe066','#c9a227',3);for(let i=0;i<=6;i++){ln(c,335,py+i*38,i%2?345:355,py+i*38,'#7a5c00',1.6);}
  ln(c,px,py+Ls,345,py+Ls,'#ffffffcc',1.8,[5,5]);dot(c,345,py+Ls,11,'#ff922b','#fff',3);window.PhysicaHandle(c,'L',345,py+Ls,16);
  // swing path, soft shadow, string and the brass bob (bigger for a bigger mass)
  c.save();c.strokeStyle='#adb5bd';c.lineWidth=1.5;c.setLineDash([4,5]);c.beginPath();c.arc(px,py,Ls,PI/2-.32,PI/2+.32);c.stroke();c.restore();
  c.fillStyle='#0003';c.beginPath();c.ellipse(bx,374,rb*.9,3.5,0,0,TAU);c.fill();ln(c,px,py,bx,by,'#4a3b2a',2);
  const bg2=c.createRadialGradient(bx-rb*.35,by-rb*.35,rb*.1,bx,by,rb);bg2.addColorStop(0,'#fff3b0');bg2.addColorStop(.5,'#e0a526');bg2.addColorStop(1,'#8a5a10');c.save();c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;c.fillStyle=bg2;c.beginPath();c.arc(bx,by,rb,0,TAU);c.fill();c.restore();
  // a pile of brass discs (0.5 kg each): drag its top up and down, or tap − / +
  const nd=Math.ceil(m*2),dTop=372-8*nd;for(let i=0;i<nd;i++){c.save();c.shadowColor='#0004';c.shadowBlur=3;c.shadowOffsetY=1;c.fillStyle=i%2?'#d9a441':'#c48a2c';c.beginPath();c.roundRect(36,364-8*i,52,8,3);c.fill();c.restore()}
  window.PhysicaHandle(c,'m',62,dTop,26);LB(c,'m = '+m.toFixed(1)+' kg',28,dTop-20,'left',13);LB(c,'L = '+L.toFixed(2)+' m',28,100,'left',13);
  // gravity strip on the bench front: drag the knob from the Moon to Jupiter
  const GX=v=>255+(v-1.6)/23.4*90,w=WORLDS.find(q=>Math.abs(q[0]-g)<.35);ln(c,255,388,345,388,'#2a1a0c',12);for(const q of WORLDS)dot(c,GX(q[0]),388,5.5,q[2],'#fff',1.5);dot(c,GX(g),388,12,'#ffd43b','#fff',3);window.PhysicaHandle(c,'g',GX(g),388,15);
  LB(c,'g = '+g.toFixed(1)+(w?' '+w[1]:''),112,388,'left',13);pm(c,46,388,'m',-5);pm(c,88,388,'m',5);
  // the dimension card
  c.save();c.shadowColor='#0004';c.shadowBlur=10;c.shadowOffsetY=3;box(c,385,78,277,212,'#fffdf5','#d8cfae',10);c.restore();
  PT(c,'T = k · L^a · g^b · m^c',523,96,ink,14,'center','800');
  for(const [x,y,s,bgc,fc] of[[395,112,'[T] = s','#d0ebff','#1864ab'],[531,112,'[L] = m','#d3f9d8','#2b8a3e'],[395,142,'[g] = m s⁻²','#ffe8cc','#d9480f'],[531,142,'[m] = kg','#e5dbff','#6741d9']]){box(c,x,y,124,24,bgc,null,8);PT(c,s,x+62,y+12.5,fc,13,'center','800')}
  PT(c,'metres:   a + b = 0',399,192,'#2b8a3e',13.5,'left','800');PT(c,'seconds:   −2b = 1',399,218,'#1864ab',13.5,'left','800');PT(c,'kg:   c = 0   (mass drops out!)',399,244,'#6741d9',13.5,'left','800');PT(c,'a = ½, b = −½  →  T = k √(L/g)',523,272,ink,14,'center','800');
  // stopwatch: one lap of the hand = one swing, so its lap time is the period
  const sx=432,sy=342,sr=38,ag=-PI/2+TAU*cycle(t,T)/T;c.save();c.shadowColor='#0005';c.shadowBlur=9;c.shadowOffsetY=4;box(c,sx-6,sy-sr-13,12,10,'#aab2ba','#6a7279',3);dot(c,sx,sy,sr+5,'#c9d0d6');c.restore();dot(c,sx,sy,sr,'#fff');
  for(let i=0;i<12;i++){const a=i*TAU/12;ln(c,sx+Math.cos(a)*(sr-6),sy+Math.sin(a)*(sr-6),sx+Math.cos(a)*(sr-1),sy+Math.sin(a)*(sr-1),ink,2)}ln(c,sx,sy,sx+Math.cos(ag)*(sr-9),sy+Math.sin(ag)*(sr-9),'#d62828',3);dot(c,sx,sy,4,ink);
  LB(c,'One swing: '+T.toFixed(2)+' s',482,330,'left',13);LB(c,'k = '+(T/Math.sqrt(L/g)).toFixed(2)+' = 2π',482,362,'left',13);
  if(Math.abs(T-3)<.05)cheer(c,t,'3 seconds!')},
 assumption:'Small-angle simple pendulum; k = 2π cannot come from dimensions and is supplied by experiment or theory.'});

/* ======================= Chapter 10: Doppler effect (an ambulance with a siren, a boy ahead and a girl behind) ======================= */
// an ambulance facing right: centre x, wheels on y=yb; the roof lights flash red and blue with the time t (one place for every vehicle sim)
const ambulance=(c,x,yb,t)=>{c.save();c.fillStyle='#0004';c.beginPath();c.ellipse(x,yb+1,60,5,0,0,TAU);c.fill();
  c.shadowColor='#0005';c.shadowBlur=8;c.shadowOffsetY=3;const g=c.createLinearGradient(0,yb-58,0,yb-12);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d9e2ea');c.fillStyle=g;c.beginPath();c.roundRect(x-54,yb-58,80,46,8);c.fill();c.beginPath();c.roundRect(x+14,yb-46,40,34,[4,10,4,4]);c.fill();c.restore();
  c.fillStyle='#e03131';c.fillRect(x-54,yb-30,108,7);c.fillStyle='#a5d8ff';c.beginPath();c.moveTo(x+24,yb-42);c.lineTo(x+42,yb-42);c.lineTo(x+50,yb-30);c.lineTo(x+24,yb-30);c.closePath();c.fill();
  c.fillStyle='#e03131';c.fillRect(x-36,yb-52,6,18);c.fillRect(x-42,yb-46,18,6);
  const f=Math.sin(t*12)>0;c.fillStyle=f?'#ff4d4d':'#7a1f1f';c.fillRect(x-12,yb-66,13,8);c.fillStyle=f?'#1b3a6b':'#4dabf7';c.fillRect(x+1,yb-66,13,8);
  c.globalAlpha=.35;dot(c,x+(f?-5:8),yb-62,13,f?'#ff4d4d':'#4dabf7');c.globalAlpha=1;dot(c,x+53,yb-24,3.5,'#ffe066');
  for(const dx of[-32,32]){dot(c,x+dx,yb-10,10,'#2b2f36');dot(c,x+dx,yb-10,5,'#cfd6de')}c.restore()};
add({...E10,id:'c9-doppler',title:'Doppler effect',
 description:'Move a sound source and watch its wavefronts crowd together ahead.',
 formula:'fahead = f₀c/(c − vs)',
 observe:'A stationary observer ahead hears a higher frequency; one behind hears a lower frequency.',
 tryText:'Raise the source speed while keeping its emitted frequency fixed.',
 controls:[R('speed','Source speed',0,250,10,120,'m/s'),R('frequency','Wavefront frequency',2,6,1,4,'Hz')],
 handles:[{key:'speed',axis:'x',dir:1,per:.96}],
 kidGoal:{ask:'Make the boy ahead hear a note TWICE as high as the siren! Drive the ambulance faster.',win:'f′ = f·c/(c − v): at v = c/2 = 170 m/s the waves ahead are squeezed to half the spacing, so the pitch doubles.',test:p=>p.speed>=170},
 metrics:p=>[N('Frequency ahead',p.frequency*340/(340-p.speed),'Hz',2),N('Frequency behind',p.frequency*340/(340+p.speed),'Hz',2),N('Sound speed','340 m/s')],
 draw:(c,p,t)=>{const {speed:v,frequency:f}=p,tt=cycle(t,2.3),sc=.6,x0=150,xa=x0+v*tt*sc,fd=Math.min(1,tt/.25,(2.3-tt)/.25),cy=312,fa=f*340/(340-v),fb=f*340/(340+v),gy=310,persons=[[64,1,'#e64980'],[596,-1,'#2f9e44']];
  scene(c,t,282,'#79c257','#56983c');c.fillStyle='#cfd4d9';c.fillRect(20,296,650,20);ln(c,20,316,670,316,'#9aa3ab',3);
  const rg=c.createLinearGradient(0,316,0,356);rg.addColorStop(0,'#6a6f78');rg.addColorStop(1,'#464b53');c.fillStyle=rg;c.fillRect(20,316,650,40);ln(c,20,356,670,356,'#fff',2);for(let i=0;i<15;i++)ln(c,28+i*42,338,52+i*42,338,'#ffd43b',3);
  // sound rings: one is let go every 1/f seconds from where the ambulance was, and then grows at the speed of sound (scaled to the picture)
  c.save();c.beginPath();c.rect(20,76,650,296);c.clip();const pings=[];
  for(let e=0;e<=tt;e+=1/f){const R=340*(tt-e)*sc,cx=x0+v*e*sc,al=.85*(1-(tt-e)/2.3)*fd;if(R<1||al<=0)continue;c.globalAlpha=al*.45;c.strokeStyle='#1971c2';c.lineWidth=7;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();c.globalAlpha=al;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();
    for(const [ox] of persons){const d=Math.hypot(ox-cx,212-cy);if(Math.abs(R-d)<6)pings.push([ox,1-Math.abs(R-d)/6])}}
  c.restore();c.globalAlpha=1;
  // the boy ahead and the girl behind cup an ear; a gold flash at the ear each time a ring passes
  for(const [ox,dir,shirt] of persons)person(c,ox,gy,dir,{k:1,shirt,pants:'#364a7a',hands:[[ox-dir*9,gy-96]],t});
  for(const [ox,a] of pings){c.globalAlpha=a;dot(c,ox-(ox<300?-1:1)*8,212,13,'#ffd43b','#fff',3);c.globalAlpha=1}
  LBc(c,'Behind: '+fb.toFixed(1)+' Hz',30,176,'left','#1864ab');LBc(c,'Ahead: '+fa.toFixed(1)+' Hz',650,176,'right','#c92a2a');
  c.globalAlpha=fd;ambulance(c,xa,352,t);c.globalAlpha=1;
  // speed strip on the grass below the road: drag the knob to drive faster
  const kx=150+v*.96;ln(c,150,388,390,388,'#2a1a0c',12);const sg=c.createLinearGradient(150,0,390,0);sg.addColorStop(0,'#4aa3ff');sg.addColorStop(1,'#ff7a45');c.save();c.lineCap='round';c.strokeStyle=sg;c.lineWidth=7;c.beginPath();c.moveTo(150,388);c.lineTo(kx,388);c.stroke();c.restore();dot(c,kx,388,13,'#ffd43b','#fff',3);window.PhysicaHandle(c,'speed',kx,388,16);
  LB(c,'Speed '+v+' m/s',28,388,'left',13);LB(c,'Siren '+f+' Hz',520,388,'center',13);pm(c,452,388,'frequency',-1);pm(c,588,388,'frequency',1);
  if(v>=170)cheer(c,t,'Pitch doubled!')},
 assumption:'Subsonic source, stationary observers and still air. Source frequency is deliberately low for visible wavefronts; no sonic boom is modelled.'});

/* ======================= Chapter 6: apparent weight (a boy on a bathroom scale in a real lift) ======================= */
add({...E6,id:'c9-elevator-weight',title:'Apparent weight in an elevator',
 description:'Accelerate an elevator and see how the floor’s normal reaction changes a weighing-scale reading.',
 formula:'N − mg = ma',
 observe:'A scale measures the normal force. During ideal free fall it reads zero even though gravity still acts.',
 tryText:'Try the free-fall preset, then reveal the free-body diagram.',
 controls:[R('mass','Passenger mass',40,100,5,60,'kg'),R('acceleration','Elevator acceleration (up +)',-9.8,9.8,.1,2,'m/s²',1)],
 handles:[{key:'acceleration',axis:'y',dir:-1,per:6.12},{key:'mass',axis:'y',dir:-1,per:3}],
 kidGoal:{ask:'Make the boy feel 50% heavier! Move the lift lever until the scale reads 1½ times his real mass.',win:'N = m(g + a): with a = g/2 = 4.9 m/s² upward, the scale reads 1½ × his real mass.',test:p=>Math.abs(p.acceleration-4.9)<.06},
 metrics:p=>{const N_=p.mass*(9.8+p.acceleration);return[N('Scale force N',N_,'N',1),N('Scale reading (kg)',p.mass*(1+p.acceleration/9.8),'kg',1),N('True weight mg',p.mass*9.8,'N',1)]},
 draw:(c,p,t)=>{const {mass:m,acceleration:a}=p,Nf=m*(9.8+a),W=m*9.8,rd=m*(1+a/9.8),tau=cycle(t,3),dist=.5*a*tau*tau*10,k=.92+(m-40)/60*.16,float=Nf<.5,lift=float?8+3*Math.sin(t*3):0,yf=364,bx=315;
  // building: pale wall and a dark shaft whose concrete bands and guide rails slide past the car (a lift going up = the shaft moves down)
  const wg=c.createLinearGradient(0,12,0,492);wg.addColorStop(0,'#e4ebf1');wg.addColorStop(1,'#cdd7df');c.fillStyle=wg;c.fillRect(20,12,650,480);
  const sh=c.createLinearGradient(150,0,480,0);sh.addColorStop(0,'#2a3441');sh.addColorStop(.5,'#46566a');sh.addColorStop(1,'#2a3441');c.fillStyle=sh;c.fillRect(150,76,330,300);
  c.save();c.beginPath();c.rect(150,76,330,300);c.clip();for(let i=0;i<4;i++){const y=76+((i*110+dist)%440+440)%440-20;c.fillStyle='#6b7a8c';c.fillRect(150,y,330,10);c.fillStyle='#ffffff22';c.fillRect(150,y,330,2);for(const x of[162,468]){dot(c,x,y+5,3,'#aab4bf')}}
  for(const x of[160,470]){c.fillStyle='#9aa5b1';c.fillRect(x-3,76,6,300)}c.restore();
  // cables, roof frame and the car: cream panelled walls, steel handrail, ceiling light, dark floor
  ln(c,285,76,285,186,'#9aa5b1',3);ln(c,345,76,345,186,'#9aa5b1',3);
  c.save();c.shadowColor='#0007';c.shadowBlur=14;c.shadowOffsetY=4;const rf=c.createLinearGradient(0,184,0,204);rf.addColorStop(0,'#c9d0d6');rf.addColorStop(1,'#7c8791');c.fillStyle=rf;c.fillRect(189,184,256,20);c.fillStyle='#f3ead6';c.fillRect(195,204,240,168);c.restore();
  c.fillStyle='#e6d9b8';c.fillRect(195,300,240,64);c.strokeStyle='#d6c79f';c.lineWidth=2;for(let x=235;x<435;x+=40)ln(c,x,204,x,364,'#d6c79f',2);ln(c,195,300,435,300,'#b89a5c',3);
  box(c,265,206,100,7,'#fff6c8',null,3);c.fillStyle='#fff6c855';c.beginPath();c.moveTo(265,213);c.lineTo(365,213);c.lineTo(395,300);c.lineTo(235,300);c.closePath();c.fill();
  ln(c,205,268,425,268,'#c9d0d6',7);ln(c,205,266,425,266,'#fff',2);for(const x of[215,415])ln(c,x,268,x,276,'#7c8791',5);
  const fl=c.createLinearGradient(0,yf,0,yf+8);fl.addColorStop(0,'#5c6670');fl.addColorStop(1,'#3b434b');c.fillStyle=fl;c.fillRect(195,yf,240,8);c.fillStyle='#8d98a3';c.fillRect(195,204,8,168);c.fillRect(427,204,8,168);
  // bathroom scale with a little LCD that shows the reading in kg
  c.save();c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetY=2;box(c,bx-42,342,84,22,'#e9edf1','#8d98a3',5);c.restore();box(c,bx-31,345,62,16,'#14301f',null,3);PT(c,rd.toFixed(1)+' kg',bx,353.5,'#6bffa0',13,'center','800');
  // the boy: bigger for a bigger mass; strained when pressed down, floating with arms up when the scale reads zero
  person(c,bx,342-lift,1,{k,shirt:'#ff922b',pants:'#364a7a',hands:float?[[bx-20,342-lift-108*k],[bx+20,342-lift-108*k]]:[],mood:float||a<-3?-1:a>3?0:1,sweat:0,t});
  // forces: red weight mg pulls down at his belly, green scale force N pushes up at his feet (lengths drawn to the same scale)
  arrow(c,262,284,262,284+W*.07,'#e03131',5,13);if(Nf>.5)arrow(c,368,342,368,342-Math.min(Nf*.07,100),'#2f9e44',5,13);
  LBc(c,'mg = '+W.toFixed(0)+' N',205,224,'left','#c92a2a');LBc(c,'N = '+Nf.toFixed(0)+' N',425,224,'right','#2b8a3e');
  if(Math.abs(a)>.05)arrow(c,458,285,458,285-a*9,'#339af0',6,15);
  // control panel: the yellow lever slides up (lift speeds up going up) or down; − / + taps change it by 1 m/s²
  c.save();c.shadowColor='#0005';c.shadowBlur=10;c.shadowOffsetY=4;const pg=c.createLinearGradient(505,0,640,0);pg.addColorStop(0,'#d3d9de');pg.addColorStop(1,'#8d98a3');c.fillStyle=pg;c.beginPath();c.roundRect(505,100,135,262,14);c.fill();c.restore();
  ln(c,572,190,572,310,'#2b3138',14);ln(c,572,250,572,250,'#fff',2);ln(c,552,250,592,250,'#ffffff99',2);
  const kn=250-a*6.12;dot(c,572,kn,13,'#ffd43b','#fff',3);window.PhysicaHandle(c,'acceleration',572,kn,16);
  pm(c,572,130,'acceleration',10);pm(c,572,342,'acceleration',-10);window.PhysicaHandle(c,'mass',bx,288,36);
  LBc(c,'a = '+(a>0?'+':'')+a.toFixed(1)+' m/s²',572,376,'center','#1971c2');
  LB(c,'Boy '+m+' kg',130,388,'center',13);pm(c,46,388,'mass',-1);pm(c,214,388,'mass',1);
  if(Math.abs(a-4.9)<.06)cheer(c,t,'1½ times heavier!')},
 assumption:'Passenger stays in contact with the floor for a ≥ −g. The scale is calibrated in kg using g = 9.8 m/s². Elevator motion is enlarged and restarts.'});
/* ======================= Rebuilt Class 9 sims, batch 2: energy, gun recoil, standing waves, v-t graph (were flat diagrams) ======================= */
// Ball state kept between frames: it really rolls in a bowl h = k x² (energy is conserved by the model) and restarts from the rim when the start height changes.
const BW={x:0,v:0,H:-1,rot:0,ts:0,t0:0};
add({...E7,id:'c9-energy',title:'Conservation of energy',
 description:'Watch gravitational potential energy turn into kinetic energy on a frictionless track.',
 formula:'E = mgh + ½mv²',
 observe:'As the ball goes lower, potential energy falls and kinetic energy rises.',
 tryText:'Double the starting height. How does the maximum speed change?',
 controls:[R('height','Starting height',3,8,.5,6,'m',1),R('mass','Ball mass',1,10,1,3,'kg')],
 handles:[{key:'height',axis:'y',dir:-1,per:30},{key:'mass',axis:'y',dir:-1,per:10}],
 kidGoal:{ask:'Send the ball through the bottom at 12 m/s or faster! Slide the yellow knob up the pole to start it higher.',win:'v = √(2gh): at the bottom all the potential energy has become kinetic energy. A higher start gives a faster ball; the mass does not change the speed.',test:p=>Math.sqrt(19.6*p.height)>=12},
 metrics:p=>[N('Total energy',`${(p.mass*9.8*p.height).toFixed(0)} J`),N('Peak speed',`${Math.sqrt(2*9.8*p.height).toFixed(1)} m/s`)],
 draw:(c,p,t)=>{const S=30,k=.136,g=9.8,H=p.height,m=p.mass,cx=345,gy=360,now=performance.now(),rb=9+m,hh=x=>k*x*x,Y=x=>gy-Math.min(hh(x),8.3)*S;
  if(BW.H!==H){BW.H=H;BW.x=-Math.sqrt(H/k);BW.v=0;BW.t0=now;BW.ts=0}
  const dt=BW.ts?Math.min(.04,(now-BW.ts)/1000):0;BW.ts=now;
  // 10 small steps per frame: tangential acceleration on the curve, then the speed is reset to what energy conservation allows (stops numerical drift)
  if(now-BW.t0>700)for(let i=0;i<10;i++){const d=dt/10,s=2*k*BW.x;BW.v-=(g*s+s*2*k*BW.v*BW.v)/(1+s*s)*d;BW.x+=BW.v*d;const s2=2*k*BW.x,vv=Math.sqrt(Math.max(0,2*g*(H-hh(BW.x))/(1+s2*s2)));if(Math.abs(BW.v)>.05)BW.v=Math.sign(BW.v)*vv;BW.rot+=BW.v*d*Math.sqrt(1+s2*s2)*S/rb}
  const sy=-2*k*BW.x,q=Math.sqrt(1+sy*sy),h=hh(BW.x),vs=Math.sqrt(Math.max(0,2*g*(H-h))),E=m*g*H,PE=m*g*h,KE=Math.max(0,E-PE),ys=gy-H*S,xe=Math.sqrt(H/k)*S,win=Math.sqrt(2*g*H)>=12;
  scene(c,t,492,'#000','#000');
  // the skate bowl: brown earth with a grass edge, and the ground level line the ball starts from
  c.save();const dg=c.createLinearGradient(0,100,0,492);dg.addColorStop(0,'#b5803f');dg.addColorStop(1,'#7a4f27');c.fillStyle=dg;c.beginPath();c.moveTo(20,492);for(let x=20;x<=670;x+=5)c.lineTo(x,Y((x-cx)/S));c.lineTo(670,492);c.closePath();c.fill();
  c.lineJoin='round';c.beginPath();for(let x=20;x<=670;x+=5){const y=Y((x-cx)/S);x===20?c.moveTo(x,y):c.lineTo(x,y)}c.strokeStyle='#4aa23c';c.lineWidth=9;c.stroke();c.strokeStyle='#86d46f';c.lineWidth=3;c.stroke();c.restore();
  ln(c,cx-xe,ys,cx+xe,ys,'#ffffffcc',2,[6,6]);
  // measuring pole with a tick every metre; the yellow knob sets the start height
  c.save();c.shadowColor='#0004';c.shadowBlur=5;c.fillStyle='#c79a5b';c.fillRect(cx-4,gy-8.3*S,8,8.3*S);c.restore();for(let i=1;i<=8;i++)ln(c,cx-9,gy-i*S,cx+9,gy-i*S,'#5b3a16',2);
  dot(c,cx,ys,12,'#ffd43b','#fff',3);c.fillStyle='#3a2200';c.beginPath();c.moveTo(cx,ys-8);c.lineTo(cx-4,ys-3);c.lineTo(cx+4,ys-3);c.moveTo(cx,ys+8);c.lineTo(cx-4,ys+3);c.lineTo(cx+4,ys+3);c.fill();window.PhysicaHandle(c,'height',cx,ys,18);
  LB(c,'H = '+H.toFixed(1)+' m',cx+18,ys,'left',13);
  // the ball sits on the surface and spins as it rolls
  const bx=cx+BW.x*S+(rb+3)*sy/q,by=Y(BW.x)-(rb+3)/q;c.save();c.translate(bx,by);c.rotate(BW.rot);c.shadowColor='#0006';c.shadowBlur=8;c.shadowOffsetY=3;dot(c,0,0,rb,'#e8453c');c.shadowColor='transparent';c.fillStyle='#ffd43b';for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,rb,i*TAU/3,i*TAU/3+PI/3);c.fill()}dot(c,0,0,rb*.28,'#fff');dot(c,0,0,rb,null,'#8a1f17',1.5);c.restore();dot(c,bx-rb*.35,by-rb*.35,rb*.18,'#ffffff77');
  // energy panel: one bar of the total energy split into potential (blue) and kinetic (orange)
  box(c,28,244,148,144,'#fff8e6ee','#d8cfae',10);PT(c,'Energy',102,260,'#1f3b57',14,'center','800');const bh=100,pe=PE/E*bh;box(c,38,272,24,bh,'#0000001a',null,4);c.fillStyle='#3b82f6';c.fillRect(38,372-pe,24,pe);c.fillStyle='#ff922b';c.fillRect(38,272,24,bh-pe);c.strokeStyle='#1f3b57';c.lineWidth=1.5;c.strokeRect(38,272,24,bh);
  PT(c,'KE '+KE.toFixed(0)+' J',72,284,'#c2410c',14,'left','800');PT(c,'PE '+PE.toFixed(0)+' J',72,308,'#1d4ed8',14,'left','800');PT(c,'v = '+vs.toFixed(1)+' m/s',72,332,'#1f3b57',13);PT(c,'Total '+E.toFixed(0)+' J',72,356,'#1f3b57',14,'left','800');
  LB(c,'Ball mass '+m+' kg',cx,388,'center',13);pm(c,cx-86,388,'mass',-1);pm(c,cx+86,388,'mass',1);
  if(win)cheer(c,t,'Fast ball!')},
 assumption:'A frictionless bowl (height h = 0.136 x²) and a point-like ball: no air drag, and the spin energy is ignored, so mgh turns completely into ½mv² and back. The ball restarts from the rim when you change the height.'});

/* ======================= Chapter 6: a toy cannon on a cart recoils when it fires ======================= */
add({...E6,id:'c9-gun-recoil',title:'Recoil of a gun',
 description:'Fire a bullet from a gun on a frictionless cart. Momentum conservation fixes the recoil speed.',
 formula:'M V = m v  →  V = mv / M',
 observe:'Total momentum stays zero, yet the bullet carries far more kinetic energy than the gun.',
 tryText:'Make the gun heavier. How does the recoil speed and the energy split change?',
 controls:[R('m','Bullet mass',5,50,1,10,'g'),R('v','Muzzle speed',100,900,10,400,'m/s'),R('M','Gun mass',1,8,.1,3,'kg',1)],
 handles:[{key:'v',axis:'x',dir:1,per:.1875},{key:'M',axis:'x',dir:1,per:150/7},{key:'m',axis:'x',dir:1,per:150/45}],
 kidGoal:{ask:'Fire a fast bullet (500 m/s or more) but make the gun recoil slower than 1 m/s! Which knob helps?',win:'V = mv / M: the bullet and the gun get the same momentum, so a heavier gun recoils more slowly.',test:p=>p.v>=500&&p.m/1000*p.v/p.M<1},
 metrics:p=>{const m=p.m/1000,V=m*p.v/p.M;return[N('Recoil speed',V,'m/s'),N('Bullet momentum',m*p.v,'kg m/s'),N('Bullet KE',.5*m*p.v**2,'J',0),N('Gun KE',.5*p.M*V*V,'J',1)]},
 draw:(c,p,t)=>{const m=p.m/1000,V=m*p.v/p.M,T=4.4,tt=cycle(t,T),tau=Math.max(0,tt-.8),sp=220*V/(V+2),cxc=330-Math.min(195,sp*tau),vpx=100+p.v*.75,mx0=448,run=mx0+vpx*tau,xb=Math.min(592,run),al=clamp(tt/.3,0,1)*clamp((T-tt)/.4,0,1),nb=Math.ceil(p.M),win=p.v>=500&&V<1,ty=240;bg(c,'bench');
  // metal rail, and a target board on a stand at the end
  c.save();c.shadowColor='#0007';c.shadowBlur=10;c.shadowOffsetY=5;const rg=c.createLinearGradient(0,300,0,311);rg.addColorStop(0,'#dfe6ea');rg.addColorStop(1,'#8a979f');box(c,30,300,620,11,rg,'#5d6a72',3);c.restore();
  ln(c,618,270,606,300,'#3a2a18',5);ln(c,642,270,654,300,'#3a2a18',5);c.save();c.shadowColor='#0006';c.shadowBlur=8;c.shadowOffsetY=3;dot(c,630,ty,35,'#fff');c.restore();dot(c,630,ty,35,null,'#8a8f98',2);dot(c,630,ty,27,'#e03131');dot(c,630,ty,19,'#fff');dot(c,630,ty,11,'#e03131');dot(c,630,ty,4,'#ffd43b');
  c.save();c.globalAlpha=al;
  // iron weights stacked on the back of the cart (one block per kg), then the cart, wheels, mount and the barrel
  for(let i=0;i<nb;i++){const f=i===nb-1&&p.M%1>.001?p.M%1:1,hg=12*f,y=252-12*i-hg;box(c,cxc-92,y,64,hg-1,i%2?'#5b6f82':'#46586a',null,2);c.fillStyle='#ffffff55';c.fillRect(cxc-89,y+1,58,1.5)}
  c.save();c.shadowColor='#0007';c.shadowBlur=9;c.shadowOffsetY=4;const cg=c.createLinearGradient(0,252,0,288);cg.addColorStop(0,'#f1665f');cg.addColorStop(1,'#b8302f');box(c,cxc-95,252,190,36,cg,'#7a1f23',8);c.restore();
  for(const dx of[-60,60]){dot(c,cxc+dx,291,10,'#263238','#cfd8dc',2.5);const a=(cxc-330)/10;ln(c,cxc+dx-6*Math.cos(a),291-6*Math.sin(a),cxc+dx+6*Math.cos(a),291+6*Math.sin(a),'#cfd8dc',2)}
  box(c,cxc-8,244,40,10,'#6b4a26',null,3);const bgr=c.createLinearGradient(0,231,0,249);bgr.addColorStop(0,'#aeb9c1');bgr.addColorStop(.5,'#59656e');bgr.addColorStop(1,'#2b353c');box(c,cxc,231,118,18,bgr,'#1c2730',6);
  c.fillStyle='#ffc53d';c.fillRect(cxc+96,230,8,20);box(c,cxc+112,228,8,24,'#2b3a46','#10171c',3);ln(c,cxc+8,236,cxc+100,236,'#ffffff77',2);
  if(tau>0){LB(c,'Gun recoils V = '+V.toFixed(2)+' m/s',cxc+70,210,'center',13)}
  c.restore();
  // muzzle flash and smoke stay where the shot was fired; the bullet flies on and sticks in the target
  c.save();c.globalAlpha=al;if(tau>0&&tau<.12){c.fillStyle='#ffd43b';c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10,r=i%2?7:20;c.lineTo(mx0+8+Math.cos(a)*r,ty+Math.sin(a)*r)}c.closePath();c.fill()}
  if(tau>0&&tau<.7)for(let i=0;i<3;i++){c.globalAlpha=al*.5*(1-tau/.7);dot(c,mx0+10+tau*50+i*9,ty-6-tau*26+i*4,6+tau*22+i*3,'#e9edf0')}c.globalAlpha=al;
  if(tau>0){const r=3+p.m*.1;ln(c,xb-Math.min(70,vpx*.08),ty,xb,ty,'#ffd43b88',3);dot(c,xb,ty,r,'#ffc53d','#8a5a00',1.5);if(run>=592&&tau<(592-mx0)/vpx+.35){const a=tau-(592-mx0)/vpx;for(let i=0;i<8;i++){const an=i*TAU/8;ln(c,596+Math.cos(an)*8,ty+Math.sin(an)*8,596+Math.cos(an)*(14+a*60),ty+Math.sin(an)*(14+a*60),'#ffd43b',2.5)}}
   LB(c,'Bullet '+p.v+' m/s',clamp(xb,150,580),172,'center',13)}
  c.restore();
  LB(c,'Bullet: '+m.toFixed(3)+' kg × '+p.v+' m/s = '+(m*p.v).toFixed(2)+' kg m/s',34,92,'left',13);LB(c,'Gun: '+p.M.toFixed(1)+' kg × '+V.toFixed(2)+' m/s = '+(p.M*V).toFixed(2)+' kg m/s',34,118,'left',13);
  // three sliders on the bench: muzzle speed, gun mass, bullet mass
  trk(c,'v',70,220,p.v,100,900,352);trk(c,'M',270,420,p.M,1,8,352);trk(c,'m',470,620,p.m,5,50,352);
  LB(c,'Speed '+p.v+' m/s',145,380,'center',13);LB(c,'Gun '+p.M.toFixed(1)+' kg',345,380,'center',13);LB(c,'Bullet '+p.m+' g',545,380,'center',13);
  if(win)cheer(c,t,'Slow recoil!')},
 assumption:'Frictionless cart, gas momentum ignored, bullet leaves along the barrel axis. The recoil distance on the screen is shortened for very fast recoils so the cart stays on the rail.'});

/* ======================= Chapter 10: standing waves on a skipping rope ======================= */
add({...E10,id:'c9-standing-wave',title:'Standing waves on a string',
 description:'Form nodes and antinodes between two fixed ends.',
 formula:'fn = nv/(2L)',
 observe:'Nodes stay still because the two travelling waves cancel there.',
 tryText:'Compare the first three harmonics.',
 controls:[R('harmonic','Harmonic number',1,6,1,2),R('length','String length',1,5,.5,2,'m',1),R('speed','Wave speed',2,10,1,4,'m/s')],
 handles:[{key:'length',axis:'x',dir:1,per:50}],
 kidGoal:{ask:'Make the rope hum at 6 Hz or faster! More loops, a faster wave or a shorter rope all help.',win:'f = n v / 2L: more loops (bigger n), a faster wave or a shorter rope all raise the frequency.',test:p=>p.harmonic*p.speed/(2*p.length)>=6},
 metrics:p=>[N('Frequency',p.harmonic*p.speed/(2*p.length),'Hz',2),N('Wavelength',2*p.length/p.harmonic,'m',2)],
 draw:(c,p,t)=>{const n=p.harmonic,Lm=p.length,L=Lm*100,xl=360-L/2,xr=360+L/2,gy=312,y0=232,A=52,f=n*p.speed/(2*Lm),ph=Math.cos(TAU*(.4+.5*Math.log2(1+f))*t),yAt=(s,k)=>y0-k*A*Math.sin(n*PI*s),win=f>=6;
  scene(c,t,gy,'#79c257','#56983c');
  person(c,xl-26,gy,1,{shirt:'#e5484d',pants:'#364fc7',lean:6,hands:[[xl,y0]],t});person(c,xr+26,gy,-1,{shirt:'#2d7ff9',pants:'#2f4a7a',lean:-6,hands:[[xr,y0]],t});
  // the dashed envelope shows how far the rope can swing; the rope is a thick orange cord
  c.save();c.setLineDash([6,6]);c.strokeStyle='#ffffffaa';c.lineWidth=1.5;for(const sg of[1,-1]){c.beginPath();for(let i=0;i<=90;i++){const s=i/90;i?c.lineTo(xl+L*s,yAt(s,sg)):c.moveTo(xl,y0)}c.stroke()}c.setLineDash([]);c.lineCap='round';c.lineJoin='round';
  for(const [col,w] of[['#7a4a1c',8],['#f0a847',5]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=90;i++){const s=i/90;i?c.lineTo(xl+L*s,yAt(s,ph)):c.moveTo(xl,y0)}c.stroke()}c.restore();
  for(let k=0;k<n;k++){const s=(k+.5)/n;dot(c,xl+L*s,yAt(s,ph),6,'#ffd43b','#7a5a00',2)}
  for(let k=0;k<=n;k++)if(k<n)dot(c,xl+L*k/n,y0,7,'#e03131','#fff',2.5);
  grip(c,xr,y0,false);window.PhysicaHandle(c,'length',xr,y0,24);
  LB(c,'f = n v / 2L = '+n+' × '+p.speed+' / (2 × '+Lm.toFixed(1)+') = '+f.toFixed(1)+' Hz',34,92,'left',13);LB(c,'Wavelength λ = 2L / n = '+(2*Lm/n).toFixed(2)+' m',34,118,'left',13);
  LB(c,'Red dot: node (stays still)',650,92,'right',13);LB(c,'Yellow: antinode (swings most)',650,118,'right',13);
  const hx=xl+L/n;ln(c,xl,340,hx,340,'#1f3b57',2.5);ln(c,xl,333,xl,347,'#1f3b57',2.5);ln(c,hx,333,hx,347,'#1f3b57',2.5);LB(c,'half wave λ/2 = '+(Lm/n).toFixed(2)+' m',xl,362,'left',13);LB(c,'Slowed down on screen',650,362,'right',13);
  LB(c,'Harmonic '+n,115,388,'center',13);pm(c,45,388,'harmonic',-1);pm(c,185,388,'harmonic',1);LB(c,'Speed '+p.speed+' m/s',335,388,'center',13);pm(c,265,388,'speed',-1);pm(c,405,388,'speed',1);LB(c,'Length '+Lm.toFixed(1)+' m',545,388,'center',13);pm(c,475,388,'length',-1);pm(c,615,388,'length',1);
  if(win)cheer(c,t,'Humming rope!')},
 assumption:'An ideal rope fixed at both ends (the children keep their hands still). Each harmonic fits n half-wavelengths on the rope; the swinging is drawn slowed down so you can see it. Dragging the right hand changes the length; the rope stays centred.'});

/* ======================= Chapter 4: area under a velocity-time graph (a car on a road) ======================= */
add({...E4,id:'c9-vt-area',title:'Area under a v–t graph',
 description:'Read displacement as the area beneath a velocity–time graph.',
 formula:'displacement = area under v–t',
 observe:'A constant velocity gives a rectangle; steady acceleration adds a triangle.',
 tryText:'Set acceleration to zero and read the rectangular area.',
 controls:[R('u','Initial velocity',0,20,1,5,'m/s'),R('a','Acceleration',-3,4,.5,2,'m/s²',1),R('time','Duration',2,10,1,6,'s')],
 handles:[{key:'u',axis:'x',dir:1,per:7.5},{key:'a',axis:'x',dir:1,per:150/7},{key:'time',axis:'x',dir:1,per:18.75}],
 kidGoal:{ask:'Drive the car 100 m or more! The shaded area under the line is the distance.',win:'Displacement = area under the v–t graph: a bigger rectangle (u × t) and a bigger triangle (½ a t²) mean a longer drive.',test:p=>p.u*p.time+.5*p.a*p.time*p.time>=100},
 metrics:p=>{const s=p.u*p.time+.5*p.a*p.time*p.time;return[N('Displacement',s,'m',1),N('Final velocity',p.u+p.a*p.time,'m/s',1),N('Average velocity',s/p.time,'m/s',1)]},
 draw:(c,p,t)=>{const T=p.time,u=p.u,a=p.a,vT=u+a*T,sT=u*T+.5*a*T*T,tt=cycle(t,T+1.6),tn=Math.min(tt,T),vn=u+a*tn,rect=u*tn,tri=.5*a*tn*tn,sn=rect+tri,win=sT>=100;
  // the car's position may go backwards, so the road is scaled to the whole path
  let smin=0,smax=0;for(let i=1;i<=20;i++){const q=T*i/20,s=u*q+.5*a*q*q;smin=Math.min(smin,s);smax=Math.max(smax,s)}
  const sc=smax-smin>1?470/(smax-smin):1,XS=s=>90+(s-smin)*sc;scene(c,t,150,'#79c257','#56983c');
  c.fillStyle='#4a4f57';c.fillRect(20,152,650,28);ln(c,20,154,670,154,'#ffffffaa',2);ln(c,20,178,670,178,'#ffffffaa',2);
  for(const [s,col] of[[0,'#f8f9fa'],[sT,'#2f9e44']]){const x=XS(s);ln(c,x,118,x,180,'#6b6b6b',3);c.fillStyle=col;c.beginPath();c.moveTo(x,118);c.lineTo(x+22,126);c.lineTo(x,134);c.closePath();c.fill()}
  // red car with spinning wheels and speed lines behind it
  const cx=XS(sn),cy=174;if(Math.abs(vn)>.5)for(let i=0;i<3;i++){const d=Math.sign(vn);ln(c,cx-d*(38+i*9),cy-8-i*5,cx-d*(46+i*9+Math.min(20,Math.abs(vn))),cy-8-i*5,'#ffffffcc',2.5)}
  c.save();c.shadowColor='#0005';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle='#e5484d';c.beginPath();c.roundRect(cx-32,cy-19,64,15,6);c.fill();c.restore();c.fillStyle='#c92a2a';c.beginPath();c.moveTo(cx-16,cy-19);c.lineTo(cx-10,cy-31);c.lineTo(cx+12,cy-31);c.lineTo(cx+20,cy-19);c.closePath();c.fill();
  c.fillStyle='#cfe8ff';c.beginPath();c.moveTo(cx-12,cy-20);c.lineTo(cx-8,cy-29);c.lineTo(cx,cy-29);c.lineTo(cx,cy-20);c.moveTo(cx+4,cy-20);c.lineTo(cx+4,cy-29);c.lineTo(cx+11,cy-29);c.lineTo(cx+16,cy-20);c.fill();dot(c,cx+30,cy-12,3,'#ffd43b');
  for(const dx of[-18,18]){dot(c,cx+dx,cy-3,7,'#263238','#cfd8dc',2);const an=sn*1.6;ln(c,cx+dx-4*Math.cos(an),cy-3-4*Math.sin(an),cx+dx+4*Math.cos(an),cy-3+4*Math.sin(an),'#cfd8dc',1.5)}
  // stopwatch and live readings
  dot(c,50,100,17,'#f8f9fa','#495057',3);c.fillStyle='#495057';c.fillRect(47,78,6,6);const ha=tn/T*TAU-PI/2;ln(c,50,100,50+Math.cos(ha)*12,100+Math.sin(ha)*12,'#e03131',2.5);dot(c,50,100,2.5,'#495057');
  LB(c,'Time '+tn.toFixed(1)+' s · Speed '+vn.toFixed(1)+' m/s',76,100,'left',13);
  // the graph on squared paper
  box(c,28,186,634,150,'#fbf6e6f2','#d8cfae',10);const x0=96,w=516,yT=206,yB=308,vmax=Math.max(u,vT,1)*1.08,vmin=Math.min(0,u,vT)*1.08,X=q=>x0+q/T*w,Y=v=>yB-(v-vmin)/(vmax-vmin)*(yB-yT),y0=Y(0);
  c.strokeStyle='#00000014';c.lineWidth=1;for(let i=0;i<=T;i++){c.beginPath();c.moveTo(X(i),yT);c.lineTo(X(i),yB);c.stroke()}
  c.save();c.beginPath();c.rect(x0,yT-8,w+2,y0-yT+8);c.clip();c.fillStyle='#4dabf788';c.fillRect(X(0),Y(u),X(tn)-X(0),y0-Y(u));c.restore();
  c.save();c.beginPath();c.moveTo(X(0),Y(u));c.lineTo(X(tn),Y(u));c.lineTo(X(tn),Y(vn));c.closePath();c.fillStyle=a>=0?'#ffa94d99':'#fa525299';c.fill();c.restore();
  arrow(c,x0,yB+4,x0,yT-10,'#1f3b57',2,8);arrow(c,x0-4,y0,x0+w+14,y0,'#1f3b57',2,8);
  ln(c,X(0),Y(u),X(T),Y(vT),'#2f9e4466',2.5,[6,5]);ln(c,X(0),Y(u),X(tn),Y(vn),'#2f9e44',4);ln(c,X(tn),Y(vn),X(tn),y0,'#1f3b5799',1.5,[4,4]);dot(c,X(tn),Y(vn),6,'#ffd43b','#7a5a00',2);
  PT(c,'v (m/s)',x0+8,196,'#1f3b57',13);PT(c,u,x0-8,Y(u),'#1f3b57',13,'right');PT(c,vT.toFixed(0),x0+w+10,Y(vT),'#1f3b57',13);PT(c,'time '+T+' s',X(T),322,'#1f3b57',13,'right');
  LB(c,'Area so far = '+rect.toFixed(1)+(tri<0?' − ':' + ')+Math.abs(tri).toFixed(1)+' = '+sn.toFixed(1)+' m',270,322,'left',13);
  trk(c,'u',60,210,u,0,20,358);trk(c,'a',270,420,a,-3,4,358);trk(c,'time',480,630,T,2,10,358);
  LB(c,'Start speed '+u+' m/s',135,382,'center',13);LB(c,'Acceleration '+a.toFixed(1)+' m/s²',345,382,'center',13);LB(c,'Time '+T+' s',555,382,'center',13);
  if(win)cheer(c,t,'Long drive!')},
 assumption:'Straight road, constant acceleration. The blue rectangle is u × t, the orange triangle is ½ a t² (red when the car slows down); together they are the displacement. The road is scaled to fit the whole trip.'});

/* ======================= Chapter 10: resonance tube (a glass tube, a water jar on a stand, a tuning fork) ======================= */
{
const {lay}=window.PhysicaGradeKit,RTD=5,K=2.4,TY=125,TX=240,TB=TY+100*K,JX=440,PX=532;
// air column closed by water: resonance when L + e = (2n - 1) λ/4, end correction e = 0.3 d, v = 331 + 0.6 T
const rtModel=p=>{const v=331+.6*p.T,lam=v/p.f*100,e=.3*RTD,ph=TAU*(p.L+e)/lam,dl=.05,loud=dl/Math.sqrt(Math.cos(ph)**2+dl*dl);return{v,lam,e,ph,loud}};
add({...E10,id:'c9-resonance-tube',title:'Resonance tube: speed of sound',
 description:'Hold a vibrating tuning fork over a tube whose air column is set by a water level. Find the first and second resonance.',
 formula:'L₁ + e = λ/4,  L₂ + e = 3λ/4  ⇒  v = 2f (L₂ − L₁)',
 observe:'The sound becomes suddenly loud only at certain air-column lengths; the second resonance is about three times the first.',
 tryText:'Find the first resonance, then lower the water to find the second. Is L₂ ≈ 3L₁? Why not exactly?',
 controls:[S('f','Tuning fork',512,[[512,'512 Hz'],[480,'480 Hz'],[426.7,'426.7 Hz'],[384,'384 Hz'],[341.3,'341.3 Hz'],[320,'320 Hz'],[288,'288 Hz']]),R('L','Air column length L',3,95,.1,12,'cm',1),R('T','Room temperature',0,40,1,27,'°C',0)],
 presets:[['Near the first resonance (512 Hz)',{f:512,L:15}],['Near the second resonance (512 Hz)',{f:512,L:48}],['Low fork, long column',{f:288,L:30}]],
 handles:[{key:'L',axis:'y',dir:1,per:K}],
 kidGoal:{ask:'Find the loudest sound! Drag the water jar up or down until the loudness bar is full.',win:'Resonance! The air column is a quarter of a wavelength long (plus a small end correction), so the fork’s waves and their echoes from the water add up: v = f λ = 4f (L₁ + e).',test:p=>rtModel({...p,f:+p.f}).loud>=.9},
 metrics:p=>{const m=rtModel({...p,f:+p.f});return[N('Air column length',p.L,'cm',1),N('Loudness',m.loud*100,'%',0),N('Status',m.loud>=.9?'Loud — resonance!':m.loud>.35?'Getting louder…':'Faint')]},
 draw:(c,p,t)=>{const fr=+p.f,m=rtModel({...p,f:fr}),wy=TY+p.L*K,lv=clamp(m.loud,0,1),win=lv>=.9,jy=wy+20,L=lay(c,[]);
  // lab wall (white tiles) and a wooden bench
  let g=c.createLinearGradient(0,12,0,392);g.addColorStop(0,'#e8f5f9');g.addColorStop(1,'#c9e1ea');c.fillStyle=g;c.fillRect(20,12,650,380);
  c.strokeStyle='#ffffff99';c.lineWidth=1.5;c.beginPath();for(let x=20;x<670;x+=50){c.moveTo(x,12);c.lineTo(x,392)}for(let y=12;y<392;y+=50){c.moveTo(20,y);c.lineTo(670,y)}c.stroke();
  g=c.createLinearGradient(0,392,0,492);g.addColorStop(0,'#a8723f');g.addColorStop(1,'#6b4526');c.fillStyle=g;c.fillRect(20,392,650,100);ln(c,20,393,670,393,'#e6b97f',3);
  // retort stand (left): iron base, rod, and two clamps holding the tube
  c.save();c.shadowColor='#0006';c.shadowBlur=8;c.shadowOffsetY=3;g=c.createLinearGradient(0,380,0,396);g.addColorStop(0,'#6b7782');g.addColorStop(1,'#2d353c');box(c,40,382,120,12,g,'#1c2227',4);
  g=c.createLinearGradient(64,0,76,0);g.addColorStop(0,'#cfd6dc');g.addColorStop(1,'#7c8892');c.fillStyle=g;c.fillRect(64,150,12,236);
  for(const y of[175,320]){c.fillStyle='#8b979f';c.fillRect(70,y-4,TX-14-70,8);dot(c,70,y,8,'#4d5a63','#cfd6dc',2)}c.restore();
  // pole and sliding clamp that carries the water jar (right)
  c.save();c.shadowColor='#0006';c.shadowBlur=8;c.shadowOffsetY=3;g=c.createLinearGradient(0,380,0,396);g.addColorStop(0,'#6b7782');g.addColorStop(1,'#2d353c');box(c,PX-52,382,104,12,g,'#1c2227',4);
  g=c.createLinearGradient(PX-6,0,PX+6,0);g.addColorStop(0,'#cfd6dc');g.addColorStop(1,'#7c8892');c.fillStyle=g;c.fillRect(PX-6,100,12,286);c.fillStyle='#8b979f';c.fillRect(JX+30,wy-12,PX-JX-30,8);dot(c,PX,wy-8,8,'#4d5a63','#cfd6dc',2);c.restore();
  // metre scale beside the tube (0 at the mouth)
  box(c,178,TY,38,100*K,'#fff6d6','#b8a463',3);c.strokeStyle='#5a4a1e';c.lineWidth=1.4;c.beginPath();for(let cm=0;cm<=100;cm+=5){const y=TY+cm*K,l=cm%10?5:10;c.moveTo(178,y);c.lineTo(178+l,y)}c.stroke();
  c.font='700 13px system-ui,sans-serif';c.fillStyle='#3a2e0e';c.textAlign='right';c.textBaseline='middle';for(let cm=0;cm<=100;cm+=20)c.fillText(cm,213,Math.min(TB-4,TY+cm*K+(cm?0:5)));
  // glass tube with the water in it, a mouth ring and clamp rings
  c.save();c.shadowColor='#0004';c.shadowBlur=10;c.shadowOffsetX=4;c.shadowOffsetY=3;c.fillStyle='#e6f6fb';c.beginPath();c.moveTo(TX-15,TY);c.lineTo(TX-15,TB-10);c.quadraticCurveTo(TX-15,TB+6,TX,TB+6);c.quadraticCurveTo(TX+15,TB+6,TX+15,TB-10);c.lineTo(TX+15,TY);c.closePath();c.fill();c.restore();
  c.save();c.beginPath();c.moveTo(TX-14,TY);c.lineTo(TX-14,TB-10);c.quadraticCurveTo(TX-14,TB+5,TX,TB+5);c.quadraticCurveTo(TX+14,TB+5,TX+14,TB-10);c.lineTo(TX+14,TY);c.closePath();c.clip();
  g=c.createLinearGradient(TX-14,0,TX+14,0);g.addColorStop(0,'#2f8fe0');g.addColorStop(.5,'#5bb8ff');g.addColorStop(1,'#2a82cf');c.fillStyle=g;c.globalAlpha=.85;c.fillRect(TX-14,wy,28,TB+8-wy);c.globalAlpha=1;ln(c,TX-14,wy,TX+14,wy,'#d8f0ff',2.5);
  // sound in the air column: standing wave (node at the water, loudest swing near the mouth) and air specks that shake with it
  if(lv>.12){c.globalAlpha=Math.min(1,lv*1.2);const A=11*lv,pts=[],pts2=[];for(let i=0;i<=40;i++){const d=p.L*i/40,y=wy-d*K,sh=Math.sin(TAU*d/m.lam)*A;pts.push([TX+sh,y]);pts2.push([TX-sh,y])}
    for(const q of[pts,pts2]){c.strokeStyle='#ff9f1c';c.lineWidth=2.6;c.beginPath();q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}c.globalAlpha=1}
  {const n=clamp(Math.floor((wy-TY)/12),0,20),A=10*lv+1.2;c.fillStyle='#1c4f8f';for(let i=0;i<n;i++){const d=(i+.5)/n*p.L,y0=wy-d*K,xo=((i*37)%22)-11,dy=A*Math.sin(TAU*d/m.lam)*Math.cos(TAU*1.7*t)*.6;c.beginPath();c.arc(TX+xo,y0+dy,2.8,0,TAU);c.fill()}}
  c.restore();
  c.strokeStyle='#9cc6d6';c.lineWidth=2.5;c.beginPath();c.moveTo(TX-15,TY);c.lineTo(TX-15,TB-10);c.quadraticCurveTo(TX-15,TB+6,TX,TB+6);c.quadraticCurveTo(TX+15,TB+6,TX+15,TB-10);c.lineTo(TX+15,TY);c.stroke();
  ln(c,TX-9,TY+6,TX-9,TB-14,'#ffffffcc',2.2);c.save();c.strokeStyle='#c4dfe8';c.lineWidth=3;c.beginPath();c.ellipse(TX,TY,15,4,0,0,TAU);c.stroke();c.restore();
  for(const y of[175,320]){c.save();c.shadowColor='#0005';c.shadowBlur=4;g=c.createLinearGradient(0,y-5,0,y+5);g.addColorStop(0,'#c5ccd3');g.addColorStop(1,'#6a7279');c.fillStyle=g;c.fillRect(TX-18,y-5,36,10);c.restore()}
  // rubber hose from the tube bottom to the jar
  const hy=Math.min(jy,380);c.save();c.lineCap='round';for(const [col,w] of[['#7a3a12',9],['#e8812c',6],['#ffc27a',1.6]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(TX,TB+6);c.bezierCurveTo(TX+10,TB+34,JX-60,hy+34,JX-33,hy);c.stroke()}c.restore();
  // water jar: glass, water level always equal to the level in the tube
  c.save();c.shadowColor='#0005';c.shadowBlur=10;c.shadowOffsetY=4;c.fillStyle='#e6f6fb55';c.fillRect(JX-34,wy-26,68,64);c.restore();
  g=c.createLinearGradient(0,wy,0,wy+36);g.addColorStop(0,'#5bb8ff');g.addColorStop(1,'#2a82cf');c.fillStyle=g;c.globalAlpha=.85;c.fillRect(JX-32,wy,64,36);c.globalAlpha=1;ln(c,JX-32,wy,JX+32,wy,'#d8f0ff',2.5);
  c.strokeStyle='#9cc6d6';c.lineWidth=2.5;c.beginPath();c.moveTo(JX-34,wy-26);c.lineTo(JX-34,wy+38);c.lineTo(JX+34,wy+38);c.lineTo(JX+34,wy-26);c.stroke();ln(c,JX-28,wy-18,JX-28,wy+30,'#ffffffcc',2.2);
  // tuning fork above the mouth, prongs vibrating
  const vib=2.6*Math.sin(TAU*9*t);c.save();c.lineCap='round';c.strokeStyle='#8f9ba5';c.lineWidth=5;c.beginPath();c.moveTo(TX,TY-8);c.lineTo(TX,TY-28);c.stroke();c.strokeStyle='#dfe5ea';c.lineWidth=4.5;c.beginPath();c.moveTo(TX-7-vib,TY-60);c.lineTo(TX-7,TY-33);c.quadraticCurveTo(TX,TY-24,TX+7,TY-33);c.lineTo(TX+7+vib,TY-60);c.stroke();c.strokeStyle='#ffffffaa';c.lineWidth=1.3;c.beginPath();c.moveTo(TX-8-vib,TY-58);c.lineTo(TX-8,TY-34);c.stroke();c.restore();
  c.save();c.lineCap='round';for(let i=0;i<3;i++){const r=(t*38+i*14)%42+8;c.globalAlpha=Math.max(0,1-r/50)*.8;c.strokeStyle='#ff9f1c';c.lineWidth=2.4;c.beginPath();c.arc(TX,TY-40,r,PI*.22,PI*.78);c.stroke()}c.restore();
  // L: dimension arrow beside the tube, from the mouth down to the water
  if(wy-TY>14){arrow(c,270,TY+2,270,wy-1,'#0b7a53',2.4,8);arrow(c,270,wy-1,270,TY+2,'#0b7a53',2.4,8)}else ln(c,270,TY,270,wy,'#0b7a53',3);
  // loudness meter (right)
  c.save();c.shadowColor='#0004';c.shadowBlur=6;c.shadowOffsetY=2;box(c,602,170,30,160,'#f4f8fa','#9fb4c2',8);c.restore();
  g=c.createLinearGradient(0,326,0,174);g.addColorStop(0,'#74c25a');g.addColorStop(.6,'#ffd43b');g.addColorStop(1,'#f0623c');c.fillStyle=g;c.beginPath();c.roundRect(607,326-lv*148,20,Math.max(2,lv*148),5);c.fill();
  // handles
  grip(c,JX,wy+16,true);window.PhysicaHandle(c,'L',JX,wy+16,17);
  pm(c,568,372,'L',-10);pm(c,618,372,'L',10);
  // labels (placed so that none overlaps)
  L.block(JX-17,wy-1,34,34);L.block(JX-45,wy+16-17-12-11,90,22);L.block(TX-30,TY-64,60,70);L.block(553,357,80,32);
  L.add('L = '+p.L.toFixed(1)+' cm',280,(TY+wy)/2+(wy-TY<26?16:0),'#0b7a53','left',14);
  L.add(fr.toFixed(fr%1?1:0)+' Hz',TX+52,TY-42,'#9a4d00','left',14);
  L.add('Loudness',617,152,'#24364a','center',13.5);L.add(Math.round(lv*100)+' %',617,346,'#24364a','center',13.5);
  if(win){c.save();c.font='800 15px system-ui,sans-serif';const msg='Resonance!',w=c.measureText(msg).width+30;box(c,JX+40-w/2+30,84,w,28,'#2f9e44','#fff',14);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(msg,JX+70,98.5);c.restore();
    for(let i=0;i<5;i++){const a=t*1.4+i*1.25;PT(c,'★',350+i*52+Math.sin(a)*8,150+Math.sin(a*1.3)*16,'#ffc107',22+(i%3)*4,'center')}}},
 assumption:'Tube diameter 5 cm, end correction e = 0.3 d = 1.5 cm; v = 331 + 0.6 T m/s; loudness from a damped resonance model. The jar is raised or lowered so that the water in the tube and in the jar stay level.'});
}

// shared with real2d-11.js (the Class 11 2D redesigns): written once, used by both
Object.assign(window.PhysicaGradeKit,{cheer});
done();
})();
