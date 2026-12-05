/* Class 9 (new NCERT Science "Exploration") experiments that the existing library does not already cover, in the
   realistic style of docs/REALISTIC-SIMS.md. Every number shown is computed from the model. Uses the drawing kit
   that class8-new.js publishes (class8-new.js loads first). */
(() => {
'use strict';
const {R,S,N,clamp,cycle,pack,PI,TAU}=window.PhysicaLab;
const {ln,arrow,dot,box,mix,PT,LB,bg,beaker,thermometer}=window.PhysicaGradeKit;
const {add,done}=pack();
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
 controls:[S('mix','Mixture (40 mL + 60 mL water)','eth',[['eth','Ethanol + water'],['ace','Acetone + water']]),R('q','Heat supplied',0,200,2,50,'kJ')],
 metrics:p=>{const d=distil(p.mix,p.q);return[N('Flask temperature',d.T,'°C',1),N('Boiling point of '+d.name.toLowerCase(),d.bp,'°C',1),N('Distillate collected',d.v1+d.v2,'mL',1),N(d.name+' collected',d.v1,'mL',1),N('Water collected',d.v2,'mL',1),N('Now boiling',d.boiling||'Nothing yet / heating up')]},
 draw:(c,p,t)=>{const d=distil(p.mix,p.q),on=p.q>0&&p.q<d.total,flow=d.boiling?1:0;bg(c,'bench');
  const fx=130,fy=268,fr=46,res=1-(d.v1+d.v2)/100;
  // burner and flame
  c.save();const bgd=c.createLinearGradient(100,0,160,0);bgd.addColorStop(0,'#7b848c');bgd.addColorStop(.5,'#d3d9de');bgd.addColorStop(1,'#6a7279');c.fillStyle=bgd;c.fillRect(120,360,20,34);box(c,98,392,64,10,'#4b535a','#2c3237',3);c.restore();
  if(on){const h=22+Math.sin(t*14)*3+6*(flow);const fg=c.createLinearGradient(0,360-h,0,360);fg.addColorStop(0,'#ffcf5a00');fg.addColorStop(.4,'#ffb43a');fg.addColorStop(1,'#3a7bff');c.fillStyle=fg;c.beginPath();c.moveTo(122,360);c.quadraticCurveTo(130+Math.sin(t*9)*3,360-h*1.4,138,360);c.fill()}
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
  LB(c,d.T.toFixed(1)+' °C',fx,98,'center');LB(c,'Flask',30,318,'left');LB(c,'Condenser',330,180,'center');LB(c,'Distillate '+vol.toFixed(0)+' mL',rx,372,'center');
  if(d.boiling)LB(c,d.boiling+' boiling',200,392,'left')},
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
  const nb=Math.ceil(p.w/10),bx=70,by=372;for(let i=0;i<nb;i++){const hf=i===nb-1&&p.w%10?.5:1,y=by-16*(i+1)+(hf<1?8:0);c.save();c.shadowColor='#0004';c.shadowBlur=4;c.shadowOffsetY=2;c.fillStyle=i%2?'#5b6f82':'#46586a';c.beginPath();c.roundRect(bx-30,y,60,14*hf+(hf<1?0:0),4);c.fill();c.restore();c.fillStyle='#ffffffaa';c.fillRect(bx-26,y+2,52,2)}
  window.PhysicaHandle(c,'w',bx,by-8*nb,30);LB(c,'Load blocks',bx,by-16*nb-14,'center',12);
  for(const [dx,d,g] of[[-30,-1,'−'],[30,1,'+']]){const x=bx+dx*.9,y=394;c.fillStyle='#ffd43b';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,15,0,TAU);c.fill();c.stroke();c.fillStyle='#3a2200';c.fillRect(x-7,y-1.5,14,3);if(d>0)c.fillRect(x-1.5,y-7,3,14);window.PhysicaHandle(c,'w',x,y,15,d*5/5)}
  if(win)for(let i=0;i<6;i++){const a=t*1.4+i*1.05,x=fx+Math.cos(a)*(120+i*14),y=190+Math.sin(a*1.3)*50;PT(c,'★',x,y,'#ffc107',22+(i%3)*4,'center')}
  // distances under the plank
  ln(c,fx-p.la*s,368,fx,368,'#fff',2);ln(c,fx,368,fx+p.le*s,368,'#fff',2);for(const x of[fx-p.la*s,fx,fx+p.le*s])ln(c,x,362,x,374,'#fff',2);
  LB(c,'load arm '+p.la.toFixed(2)+' m',fx-p.la*s/2,392,'center',12);LB(c,'effort arm '+p.le.toFixed(2)+' m',fx+p.le*s/2,392,'center',12)},
 assumption:'Ideal first-class lever: the plank is light and there is no friction at the fulcrum; effort and load act vertically. The plank tilts toward the larger moment (force × arm) and stops when it touches the ground.'});

/* ======================= Chapter 8: building atoms ======================= */
const EL=['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca'],NM=['Hydrogen','Helium','Lithium','Beryllium','Boron','Carbon','Nitrogen','Oxygen','Fluorine','Neon','Sodium','Magnesium','Aluminium','Silicon','Phosphorus','Sulphur','Chlorine','Argon','Potassium','Calcium'];
// electrons in shells K, L, M, N (capacities 2, 8, 8, 2 up to calcium)
const shells=e=>{const cap=[2,8,8,8],o=[];let r=e;for(const k of cap){const n=Math.min(k,r);if(n>0)o.push(n);r-=n}return o};
add({...E8,id:'c9-atom-builder',title:'Build an atom',
 description:'Add protons, neutrons and electrons. The number of protons decides the element; electrons fill the shells K, L, M, N in order (2, 8, 8, 2).',
 formula:'Mass number A = protons + neutrons;  charge = protons − electrons',
 observe:'Changing the neutrons makes an isotope of the same element. Changing the electrons makes an ion, not a new element.',
 tryText:'Build sodium (11 protons). Remove one electron. What charge does the ion have, and what is its electron arrangement?',
 controls:[R('z','Protons (atomic number Z)',1,20,1,11),R('n','Neutrons',0,24,1,12),R('e','Electrons',0,20,1,11)],
 metrics:p=>{const sh=shells(p.e),A=p.z+p.n,q=p.z-p.e,val=sh.length?sh[sh.length-1]:0,v=q===0?(val===0||val===8||(sh.length===1&&val===2)?0:val<=4?val:8-val):null;return[N('Element',NM[p.z-1]+' ('+EL[p.z-1]+')'),N('Mass number A',A,'',0),N('Charge',q===0?'0 (neutral atom)':(q>0?'+':'')+q+' (ion)'),N('Electron arrangement',sh.join(', ')||'none'),N('Isotope',NM[p.z-1]+'-'+A),N('Valency (neutral atom)',v===null?'—':v,'',0)]},
 draw:(c,p,t)=>{const cx=250,cy=250,A=p.z+p.n,q=p.z-p.e,sh=shells(p.e),RR=[48,82,114,144];bg(c,'space');
  for(let i=0;i<4;i++){c.strokeStyle='#5d7aa655';c.lineWidth=1.3;c.beginPath();c.arc(cx,cy,RR[i],0,TAU);c.stroke();PT(c,'KLMN'[i],cx+RR[i]*.71+8,cy-RR[i]*.71-6,'#8ea8cc',11,'center')}
  // nucleus: protons and neutrons packed on a sunflower spiral
  const ng=c.createRadialGradient(cx,cy,2,cx,cy,34);ng.addColorStop(0,'#ff6a5a55');ng.addColorStop(1,'#ff6a5a00');c.fillStyle=ng;c.beginPath();c.arc(cx,cy,34,0,TAU);c.fill();
  const tot=p.z+p.n,rr=tot>20?4.6:5.6;for(let k=0;k<tot;k++){const r=rr*1.45*Math.sqrt(k+.5),a=k*2.39996,isP=(k*7)%tot<p.z;dot(c,cx+r*Math.cos(a),cy+r*Math.sin(a),rr,isP?'#e5484d':'#9aa3ad','#0006',1)}
  // electrons orbit; inner shells are faster
  let id=0;sh.forEach((n,i)=>{for(let k=0;k<n;k++){const a=t*(1.6-i*.3)+k*TAU/n+i;const x=cx+RR[i]*Math.cos(a),y=cy+RR[i]*Math.sin(a);dot(c,x,y,5,'#5aa8ff','#cfe6ff',1)}id+=n});
  // element tile like the periodic table
  box(c,470,110,170,190,'#0b1426','#2b4a66',12);PT(c,'Mass number '+A,485,132,'#cfe3ff',12.5);PT(c,'Atomic number '+p.z,485,152,'#cfe3ff',12.5);
  c.save();c.font='800 62px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=q===0?'#8ef0b4':'#ffe28a';c.fillText(EL[p.z-1]+(q?'':''),555,214,150);c.restore();
  PT(c,NM[p.z-1],555,258,'#e9f6ff',15,'center');PT(c,q===0?'neutral atom':'ion '+(q>0?'+':'')+q,555,282,q===0?'#8ef0b4':'#ffe28a',13,'center');
  const key=[['#e5484d','Proton (+)'],['#9aa3ad','Neutron (0)'],['#5aa8ff','Electron (−)']];key.forEach(([col,n],i)=>{dot(c,480,326+i*22,6,col,'#0006');PT(c,n,494,326+i*22,'#cfe3ff',12.5)})},
 assumption:'Bohr-type shell model for the first 20 elements (shell capacities 2, 8, 8, 2); the nucleus is drawn schematically and is not to scale.'});

/* ======================= Chapter 10: echo ======================= */
add({...E10,id:'c9-echo',title:'Echo: sound reflected from a wall',
 description:'Clap near a tall wall or cliff. The sound travels to the wall and comes back. You hear a separate echo only if it returns at least 0.1 s after the clap.',
 formula:'Echo time t = 2d / v,   v ≈ 331 + 0.6 T (m/s)',
 observe:'The echo arrives later when the wall is farther. If it returns in less than 0.1 s it merges with the clap and you cannot tell them apart.',
 tryText:'Reduce the distance until the echo time falls below 0.1 s. What is the shortest distance for a clear echo at 20 °C?',
 controls:[R('d','Distance to the wall',5,150,5,60,'m'),R('T','Air temperature',0,40,1,20,'°C')],
 metrics:p=>{const v=331+.6*p.T,t=2*p.d/v;return[N('Speed of sound in air',v,'m/s',1),N('Path there and back',2*p.d,'m',0),N('Echo returns after',t,'s',3),N('Shortest distance for an echo',v*.1/2,'m',1),N('You hear',t>=.1?'A separate echo':'No clear echo (merges with the clap)')]},
 draw:(c,p,t)=>{const v=331+.6*p.T,te=2*p.d/v,X=d=>110+d/150*430,wx=X(p.d),gy=330;bg(c,'sky');
  c.fillStyle='#7aa35a';c.fillRect(20,gy,650,160);
  // cliff wall: stone blocks
  const wg=c.createLinearGradient(wx,0,wx+120,0);wg.addColorStop(0,'#9a8f80');wg.addColorStop(1,'#6e6558');c.fillStyle=wg;c.fillRect(wx,110,Math.min(660,wx+130)-wx,gy-110+30);c.strokeStyle='#5a5246';c.lineWidth=1.5;for(let y=125;y<gy+30;y+=22){ln(c,wx,y,Math.min(660,wx+130),y,'#5a5246',1.2);for(let x=wx+((y/22|0)%2)*30;x<wx+130;x+=60)if(x>wx&&x<660)ln(c,x,y,x,y+22,'#5a5246',1.2)}
  // person clapping
  const px=110;c.fillStyle='#e0ac7c';dot(c,px,gy-58,10,'#e0ac7c','#5a3a1a');c.fillStyle='#2a6fbd';c.fillRect(px-9,gy-48,18,30);ln(c,px-5,gy-18,px-5,gy,'#243447',5);ln(c,px+5,gy-18,px+5,gy,'#243447',5);
  const clap=cycle(t,5)<.4?1:0;ln(c,px-9,gy-42,px-4+clap*8,gy-62,'#e0ac7c',4);ln(c,px+9,gy-42,px+4-clap*8,gy-62,'#e0ac7c',4);
  // the pulse, slowed down: out and back in 2 s each (the real time is in the readouts)
  const u=cycle(t,5),f=clamp(u/2,0,1),b=clamp((u-2)/2,0,1),show=u<4;
  if(show){const x=b>0?wx-(wx-px)*b:px+(wx-px)*f,col=b>0?'#ff7a45':'#2b6cb0';c.save();c.strokeStyle=col;c.lineWidth=3;for(let k=0;k<3;k++){const r=14+k*10;c.globalAlpha=1-k*.28;c.beginPath();c.arc(x,gy-58,r,b>0?PI*.66:-PI*.34,b>0?PI*1.34:PI*.34,false);c.stroke()}c.restore()}
  if(u>=4)PT(c,'wait…',px+30,gy-90,'#1f3b57',12);
  PT(c,'Slow-motion: sound goes out (blue) and comes back (orange)',345,100,'#103a5f',12.5,'center');
  // timeline of the echo against the 0.1 s limit
  const tx0=60,tx1=620,tl=Math.max(.6,te*1.2),TX=s=>tx0+s/tl*(tx1-tx0);ln(c,tx0,372,tx1,372,'#2b2b2b',3);
  ln(c,TX(.1),362,TX(.1),382,'#2f9e44',3);PT(c,'0.1 s limit',TX(.1),352,'#1b6b2f',12,'center');dot(c,TX(te),372,7,te>=.1?'#ff7a45':'#c0392b','#fff',2);LB(c,'echo at '+te.toFixed(2)+' s',clamp(TX(te),110,590),398,'center',12)},
 assumption:'Speed of sound v = 331 + 0.6 T m/s in dry air; the sound is assumed to reflect from a flat wall without loss; the ear keeps a sound for about 0.1 s.'});

/* ======================= Chapter 13: the water cycle ======================= */
add({...E13,id:'c9-water-cycle',title:'The water cycle and energy from the Sun',
 description:'Sunlight evaporates sea water. The vapour rises, cools into clouds, falls as rain on land and rivers carry the water back to the sea.',
 formula:'Evaporation = absorbed energy ÷ latent heat of vaporisation (2.45 MJ/kg)',
 observe:'More sunlight means more evaporation, more clouds and more rain. In a steady state, the water in the rivers equals the rain on land.',
 tryText:'Double the sunlight. By how much does the rainfall on land change? Where does the energy go?',
 controls:[R('i','Sunlight absorbed by the sea',100,400,10,200,'W/m²'),R('f','Share of vapour carried over land',10,60,5,30,'%')],
 metrics:p=>{const ev=.6*p.i*86400/2.45e6;return[N('Evaporation from the sea',ev,'mm/day',2),N('Vapour carried over land',ev*p.f/100,'mm/day',2),N('Rain on land (per m² of sea)',ev*p.f/100,'mm/day',2),N('River flow back to the sea',ev*p.f/100,'mm/day',2),N('Energy carried by vapour',.6*p.i,'W/m²',0)]},
 draw:(c,p,t)=>{const ev=.6*p.i*86400/2.45e6,rain=ev*p.f/100;bg(c,'sky');
  const sun=c.createRadialGradient(90,125,6,90,125,70);sun.addColorStop(0,'#fff8d0');sun.addColorStop(.3,'#ffd54a');sun.addColorStop(1,'#ffd54a00');c.fillStyle=sun;c.fillRect(20,50,160,150);
  // sea, land, mountain
  const sg=c.createLinearGradient(0,300,0,492);sg.addColorStop(0,'#2d86c4');sg.addColorStop(1,'#14527f');c.fillStyle=sg;c.fillRect(20,300,290,192);
  c.strokeStyle='#ffffff77';c.lineWidth=2;for(let r=0;r<3;r++){c.beginPath();for(let x=20;x<=310;x+=6){const y=316+r*20+Math.sin(x*.05+t*1.5+r)*3;x===20?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
  const mg=c.createLinearGradient(0,150,0,420);mg.addColorStop(0,'#8a8f94');mg.addColorStop(.35,'#7a8a5a');mg.addColorStop(1,'#4b7a3a');c.fillStyle=mg;c.beginPath();c.moveTo(300,330);c.lineTo(300,310);c.lineTo(420,200);c.lineTo(470,235);c.lineTo(560,150);c.lineTo(670,260);c.lineTo(670,492);c.lineTo(300,492);c.closePath();c.fill();
  c.fillStyle='#f4f8fb';c.beginPath();c.moveTo(560,150);c.lineTo(530,182);c.lineTo(552,176);c.lineTo(570,190);c.lineTo(592,176);c.lineTo(612,196);c.closePath();c.fill();
  // river from the mountain to the sea; width from the model
  c.save();c.strokeStyle='#58b4e8';c.lineWidth=2+clamp(rain,0,3)*2;c.lineCap='round';c.beginPath();c.moveTo(520,235);c.bezierCurveTo(500,290,420,310,340,330);c.lineTo(300,332);c.stroke();c.restore();
  // vapour rising from the sea (count follows evaporation), cloud, rain (follows rain)
  const nv=Math.round(ev*3);for(let k=0;k<nv;k++){const ph=cycle(t*.35+k/nv,1),x=60+(k*43)%200+Math.sin(ph*9+k)*5;c.globalAlpha=Math.sin(ph*PI)*.9;dot(c,x,300-ph*150,3.2,'#fff');c.globalAlpha=1}
  for(let k=0;k<4;k++){c.globalAlpha=.92;c.fillStyle='#f6f9fc';c.beginPath();c.ellipse(430+k*26,130+(k%2)*8,40,20,0,0,TAU);c.fill();c.globalAlpha=1}
  c.fillStyle='#dfe7ee';c.beginPath();c.ellipse(500,145,48,16,0,0,TAU);c.fill();
  const nr=Math.round(rain*14);c.strokeStyle='#2b6cb0';c.lineWidth=2;for(let k=0;k<nr;k++){const ph=cycle(t*.9+k*.173,1),x=420+(k*37)%120,y=155+ph*(205-(x-420)*.3);ln(c,x,y,x-2,y+8,'#2b6cb0',2)}
  arrow(c,230,170,380,140,'#ffffffaa',3,10);
  LB(c,'Evaporation '+ev.toFixed(1)+' mm/day',30,282,'left',12);LB(c,'Cloud: vapour cools and condenses',390,100,'left',12);LB(c,'Rain '+rain.toFixed(1)+' mm/day',590,335,'right',12);LB(c,'River back to the sea',305,372,'left',12)},
 assumption:'Steady state: 60% of the absorbed sunlight goes into evaporation (the rest heats the air and water); latent heat 2.45 MJ/kg; all the vapour that goes over land falls as rain and flows back by rivers.'});

done();
})();
