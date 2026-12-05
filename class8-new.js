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
  if(kind==='bench'){g=c.createLinearGradient(0,0,0,505);g.addColorStop(0,'#7a5434');g.addColorStop(1,'#573a21');c.fillStyle=g;c.fillRect(20,12,650,480);c.globalAlpha=.08;c.strokeStyle='#000';for(let y=22;y<490;y+=12){c.beginPath();c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1);c.stroke()}}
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
function thermometer(c,x,y,h,v,lo,hi,step,unit='°C'){c.save();const bulb=y+h+14,top=y,k=(v-lo)/(hi-lo);
  box(c,x-7,top-6,14,h+10,'#f4f8fa','#9fb4c2',7);dot(c,x,bulb,13,'#f4f8fa','#9fb4c2');
  c.fillStyle='#d62828';c.fillRect(x-3,y+h*(1-clamp(k,0,1)),6,h*clamp(k,0,1)+8);dot(c,x,bulb,9,'#d62828');
  c.font='600 11px system-ui,sans-serif';c.textAlign='right';c.textBaseline='middle';c.fillStyle='#fbf6e6';
  for(let u=lo;u<=hi;u+=step){const yy=y+h*(1-(u-lo)/(hi-lo));ln(c,x-9,yy,x-15,yy,'#fbf6e6',1.5);c.fillText(u,x-19,yy)}
  c.restore()}
// a hot plate / heater block whose glow follows `heat` (0..1)
function plate(c,x,y,w,heat){c.save();c.shadowColor='#0006';c.shadowBlur=10;c.shadowOffsetY=4;const g=c.createLinearGradient(0,y,0,y+34);g.addColorStop(0,'#b8c1c8');g.addColorStop(1,'#59646d');box(c,x,y,w,34,g,'#3c444b',6);c.shadowColor='transparent';
  const gl=c.createLinearGradient(0,y,0,y+8);gl.addColorStop(0,mix('#7a8791','#ff6a2b',heat));gl.addColorStop(1,'#59646d');c.fillStyle=gl;c.fillRect(x+6,y+2,w-12,7);dot(c,x+w-16,y+22,4,mix('#445','#ff3b30',heat));c.restore()}
window.PhysicaGradeKit={ln,arrow,dot,box,mix,PT,LB,bg,beaker,thermometer,plate,ch};

/* ======================= Chapter 4: heating effect of current ======================= */
add({...E4,id:'c8-heating-effect',title:'Heating effect of electric current',
 description:'Pass a current through a resistance coil dipped in 100 g of water and see how the heat produced warms the water.',
 formula:'H = I² R t  (joule heating)',
 observe:'Doubling the current makes four times as much heat; doubling the resistance or the time only doubles it.',
 tryText:'Keep the coil the same and double the current. How many times hotter does the water get?',
 controls:[R('i','Current I',.5,5,.1,2,'A',1),R('r','Resistance of the coil R',1,10,.5,5,'Ω',1),R('t','Time the current flows',10,300,10,120,'s')],
 metrics:p=>{const P=p.i*p.i*p.r,H=P*p.t,dT=H/(.1*4186),T=Math.min(100,25+dT);return[N('Power P = I²R',P,'W',1),N('Heat produced H',H,'J',0),N('Rise in water temperature',Math.min(dT,75),'°C',1),N('Water temperature',T,'°C',1),N('Supply voltage V = IR',p.i*p.r,'V',1),N('Water is',T>=100?'Boiling':T>60?'Hot':'Warm')]},
 draw:(c,p,t)=>{const P=p.i*p.i*p.r,H=P*p.t,T=Math.min(100,25+H/(.1*4186)),heat=clamp(P/250,0,1);bg(c,'bench');
  // supply box with two terminals
  c.save();c.shadowColor='#0006';c.shadowBlur=12;c.shadowOffsetY=5;const sg=c.createLinearGradient(0,335,0,400);sg.addColorStop(0,'#3d4a56');sg.addColorStop(1,'#222b33');box(c,40,335,120,62,sg,'#171d22',8);c.restore();
  dot(c,70,337,7,'#c0392b','#600');dot(c,120,337,7,'#222','#000');PT(c,'+',70,358,'#ffb4ac',16,'center');PT(c,'−',120,358,'#bbb',16,'center');PT(c,(p.i*p.r).toFixed(1)+' V',100,382,'#e9f6ff',14,'center');
  // wires: red to the right end of the coil, black to the left end (insulated, copper ends)
  c.save();c.lineJoin='round';for(const [col,pts] of [['#c0392b',[[70,337],[70,115],[425,115],[425,275]]],['#2b2b2b',[[120,337],[120,140],[345,140],[345,275]]]]){c.strokeStyle=col;c.lineWidth=5;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.strokeStyle='#ffffff30';c.lineWidth=1.5;c.stroke()}c.restore();
  plate(c,285,368,200,heat);beaker(c,300,185,170,185,'#8fd0f0cc',.72);
  const wy=185+185*.28;c.save();c.beginPath();c.rect(302,wy,166,185*.72-4);c.clip();
  c.strokeStyle=mix('#b87333','#ff6a2b',heat);c.lineWidth=4;c.lineJoin='round';c.beginPath();c.moveTo(345,275);c.lineTo(345,285);for(let k=0;k<6;k++){c.lineTo(354+k*13,k%2?303:330)}c.lineTo(425,290);c.lineTo(425,275);c.stroke();
  if(heat>.05){c.shadowColor='#ff6a2b';c.shadowBlur=14*heat;c.stroke()}c.shadowColor='transparent';
  const nb=Math.round(2+heat*8+(T>=100?8:0));for(let k=0;k<nb;k++){const ph=cycle(t*(.5+heat)+k*.37,1);dot(c,350+(k*47)%68+Math.sin(t*3+k)*3,345-ph*85,2+k%3,'#ffffffaa')}c.restore();
  beaker(c,300,185,170,185,null);
  if(T>=100)for(let k=0;k<5;k++){const ph=cycle(t*.6+k*.2,1);c.globalAlpha=.5*(1-ph);dot(c,330+k*28,wy-ph*40,6+ph*8,'#fff');c.globalAlpha=1}
  PT(c,'Water 100 g',385,wy+14,'#0d3b66',12,'center');
  LB(c,'Coil  R = '+p.r.toFixed(1)+' Ω',478,300,'left');LB(c,'I = '+p.i.toFixed(1)+' A',250,92,'left');
  thermometer(c,640,110,215,T,20,100,20);LB(c,T.toFixed(1)+' °C',640,94,'center');
  const L=[220,355,160];for(let k=0;k<6;k++){let d=cycle(t*p.i*.25+k/6,1)*(L[0]+L[1]+L[2]),x,y;if(d<L[0]){x=70;y=337-d}else if(d<L[0]+L[1]){x=70+d-L[0];y=115}else{x=425;y=115+d-L[0]-L[1]}dot(c,x,y,3.5,'#ffd166')}},
 assumption:'All the electrical energy becomes heat in the water (no loss to the beaker or air); 100 g of water at 25 °C, specific heat 4186 J/kg·°C; the rise is shown up to 100 °C.'});

/* ======================= Chapter 6: winds ======================= */
add({...E6,id:'c8-sea-breeze',title:'Why does the wind blow? Sea and land breeze',
 description:'Land and sea warm at different rates. Warm air rises, cool air sinks and wind blows from high to low pressure.',
 formula:'Warm air: lower density, lower pressure.  Wind: high pressure → low pressure',
 observe:'The bigger the temperature difference between land and sea, the faster the wind. If land is cooler (night), the wind reverses.',
 tryText:'Set the land cooler than the sea. In which direction does the wind blow now?',
 controls:[R('land','Land temperature',15,45,1,35,'°C'),R('sea','Sea temperature',15,30,1,25,'°C')],
 metrics:p=>{const rho=T=>101325/(287*(T+273.15)),dT=p.land-p.sea,Tm=(p.land+p.sea)/2+273.15,dP=1.18*9.81*1000*Math.abs(dT)/Tm,v=Math.sign(dT)*.25*Math.sqrt(2*dP/1.18);return[N('Air density over land',rho(p.land),'kg/m³',3),N('Air density over sea',rho(p.sea),'kg/m³',3),N('Surface pressure difference',dP,'Pa',0),N('Wind speed',Math.abs(v),'m/s',1),N('Wind',Math.abs(dT)<.5?'Calm':dT>0?'Sea breeze (sea → land)':'Land breeze (land → sea)')]},
 draw:(c,p,t)=>{const dT=p.land-p.sea,Tm=(p.land+p.sea)/2+273.15,dP=1.18*9.81*1000*Math.abs(dT)/Tm,v=.25*Math.sqrt(2*dP/1.18),dir=dT>=0?1:-1,calm=Math.abs(dT)<.5,G=330;bg(c,'sky');
  const sun=c.createRadialGradient(600,95,6,600,95,60);sun.addColorStop(0,'#fff8d0');sun.addColorStop(.3,'#ffd54a');sun.addColorStop(1,'#ffd54a00');c.fillStyle=sun;c.fillRect(540,40,130,120);
  c.save();for(let k=0;k<3;k++){c.globalAlpha=.7;c.fillStyle='#fff';c.beginPath();c.ellipse(130+k*150,105+(k%2)*22,46,14,0,0,TAU);c.fill()}c.restore();
  const sg=c.createLinearGradient(0,G,0,492);sg.addColorStop(0,'#2d86c4');sg.addColorStop(1,'#14527f');c.fillStyle=sg;c.fillRect(20,G,330,162);
  c.strokeStyle='#ffffff77';c.lineWidth=2;for(let r=0;r<3;r++){c.beginPath();for(let x=20;x<=350;x+=6){const y=G+14+r*22+Math.sin(x*.05+t*1.5+r)*3;x===20?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
  const lg=c.createLinearGradient(0,G,0,492);lg.addColorStop(0,mix('#c9b27a','#d9a05a',(p.land-15)/30));lg.addColorStop(1,'#7a5a34');c.fillStyle=lg;c.beginPath();c.moveTo(340,G);c.lineTo(670,G);c.lineTo(670,492);c.lineTo(350,492);c.closePath();c.fill();
  c.fillStyle='#3f9a4a';c.fillRect(420,G-8,250,10);for(let k=0;k<4;k++){ln(c,455+k*55,G-8,455+k*55,G-22,'#5b3a1c',4);dot(c,455+k*55,G-30,13,'#2f7d3a')}
  const pts=[[140,300],[520,300],[520,140],[140,140]],per=[380,160,380,160],tot=1080;
  if(!calm){c.save();c.lineWidth=2;c.setLineDash([6,8]);c.strokeStyle='#ffffffaa';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke();c.restore();
    for(let k=0;k<16;k++){let d=cycle(dir*t*(v*9)+k*tot/16,tot),i=0;while(d>per[i]){d-=per[i];i++}const a=pts[i],b=pts[(i+1)%4],x=a[0]+(b[0]-a[0])*d/per[i],y=a[1]+(b[1]-a[1])*d/per[i];
      const warm=dir>0?(x>330?1:0):(x<330?1:0);dot(c,x,y,4.5,mix('#3b82f6','#ff5a36',warm*.9+.05),'#ffffffaa',1)}
    const ax=dir>0?190:470;arrow(c,ax,266,ax+dir*Math.min(150,30+v*16),266,'#ffffff',4,12)}
  const hotX=dir>=0?520:140,coldX=dir>=0?140:520;
  if(!calm)for(let k=0;k<3;k++){const ph=cycle(t*.5+k/3,1);c.globalAlpha=Math.sin(ph*PI);arrow(c,hotX-30+k*30,285-ph*90,hotX-30+k*30,255-ph*90,'#ff5a36',3,8);arrow(c,coldX-30+k*30,170+ph*90,coldX-30+k*30,200+ph*90,'#3b82f6',3,8);c.globalAlpha=1}
  LB(c,dir>=0?'Sea: cooler, higher pressure':'Sea: warmer, lower pressure',30,356,'left');LB(c,dir>=0?'Land: warmer, lower pressure':'Land: cooler, higher pressure',660,356,'right');
  LB(c,'Sea '+p.sea+' °C',30,388,'left');LB(c,'Land '+p.land+' °C',660,388,'right');
  if(calm)LB(c,'No temperature difference: calm air',345,200,'center')},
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
 draw:(c,p,t)=>{bg(c,'bench');const m=molecules(p),cx=400,cy=250,Rr=150;
  c.save();c.shadowColor='#0006';c.shadowBlur=12;c.shadowOffsetY=5;c.fillStyle=p.kind==='compound'?'#a9dcf3cc':'#e8f4f833';c.strokeStyle='#d5efe6';c.lineWidth=3;c.beginPath();c.roundRect(60,240,80,110,[8,8,12,12]);c.fill();c.stroke();c.restore();
  box(c,67,228,66,16,'#8a6a3d','#4b3920',4);PT(c,p.kind==='compound'?'Water':p.kind==='element'?'Oxygen':'Air-like gas',100,372,'#fbf6e6',13,'center');
  ln(c,140,270,cx-Rr+18,cy-40,'#ffffff55',1.5,[5,5]);ln(c,140,340,cx-Rr+18,cy+50,'#ffffff55',1.5,[5,5]);
  c.save();c.shadowColor='#0008';c.shadowBlur=14;c.shadowOffsetY=5;const lg=c.createRadialGradient(cx,cy,20,cx,cy,Rr);lg.addColorStop(0,'#e8f6ff');lg.addColorStop(1,'#bcd9ec');dot(c,cx,cy,Rr,lg,'#8a6a3d',9);c.restore();
  c.save();c.beginPath();c.arc(cx,cy,Rr-5,0,TAU);c.clip();
  m.forEach((s,i)=>{const gx=i%5,gy=Math.floor(i/5),bx=cx-96+gx*48+((gy%2)*14)+Math.sin(i*7.1)*5,by=cy-84+gy*56+Math.cos(i*3.7)*5,x=bx+Math.sin(t*1.2+i*2.1)*7,y=by+Math.cos(t*1.0+i*1.7)*7,rot=t*.5+i,bond=15;
    if(s==='H2O'){const a=104.5/2*PI/180,l=23;for(const sg of[-1,1]){const hx=x+sg*Math.sin(a)*l,hy=y+Math.cos(a)*l;ln(c,x,y,hx,hy,'#444',3);dot(c,hx,hy,6,'#f7f7f7','#8896a3')}dot(c,x,y,10.5,'#e5484d','#7a1f22');dot(c,x-3,y-3,2.5,'#ffffff88')}
    else{const col=s==='O2'?'#e5484d':'#3b6fd8';ln(c,x-bond/2*Math.cos(rot),y-bond/2*Math.sin(rot),x+bond/2*Math.cos(rot),y+bond/2*Math.sin(rot),'#444',3);
      for(const sg of[-1,1]){const ax=x+sg*bond/2*Math.cos(rot),ay=y+sg*bond/2*Math.sin(rot);dot(c,ax,ay,9.5,col,'#0006');dot(c,ax-3,ay-3,2.5,'#ffffff88')}}});
  c.restore();
  LB(c,KIND[p.kind],cx,98,'center',13);
  const key=p.kind==='compound'?[['#e5484d','Oxygen atom'],['#f7f7f7','Hydrogen atom']]:p.kind==='element'?[['#e5484d','Oxygen atom']]:[['#e5484d','Oxygen atom'],['#3b6fd8','Nitrogen atom']];
  key.forEach(([col,name],i)=>{dot(c,56,128+i*24,7,col,'#0006');PT(c,name,69,128+i*24,'#fbf6e6',12.5)})},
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
 draw:(c,p,t)=>{const o=SOL[p.s],sol=solub(p.s,p.T),dis=Math.min(p.m,sol),un=p.m-dis,heat=p.T/100;bg(c,'bench');
  plate(c,45,342,200,heat);const bx=60,by=170,bw=170,bh=170,lvl=.75,tint=p.s==='cuso4'?mix('#bfe3f5','#2f7fd8',dis/130):mix('#bfe3f5','#d2e9f5',dis/60);beaker(c,bx,by,bw,bh,tint,lvl);
  const nd=Math.round(dis/200*70);c.save();c.beginPath();c.rect(bx+3,by+bh*(1-lvl)+3,bw-6,bh*lvl-8);c.clip();for(let k=0;k<nd;k++){const x=bx+14+((k*53)%(bw-28))+Math.sin(t*(.6+heat)+k)*6,y=by+bh*(1-lvl)+12+((k*89)%(bh*lvl-30))+Math.cos(t*(.5+heat)+k*1.3)*6;dot(c,x,y,2.2,p.s==='cuso4'?'#1c5fb0':'#ffffffaa')}
  const nc=Math.round(un/200*60);for(let k=0;k<nc;k++){const x=bx+8+((k*37)%(bw-24)),yy=by+bh-10-(k%4)*5-Math.floor(k/14)*5;c.fillStyle=o.col;c.strokeStyle='#ffffffaa';c.lineWidth=1;c.beginPath();c.moveTo(x,yy);c.lineTo(x+8,yy-3);c.lineTo(x+13,yy+2);c.lineTo(x+4,yy+6);c.closePath();c.fill();c.stroke()}c.restore();
  beaker(c,bx,by,bw,bh,null);thermometer(c,285,112,200,p.T,0,100,20);
  LB(c,o.n,145,100,'center');LB(c,'100 g water + '+p.m+' g solute',145,148,'center');LB(c,p.T+' °C',285,92,'center');
  box(c,335,88,325,320,'#0d1f33','#2b4a66',10);
  window.PhysicaLab.chart(c,355,120,285,260,{xmin:0,xmax:100,ymin:0,ymax:Math.ceil(Math.max(...o.v)/50)*50,series:[{fn:T=>solub(p.s,T),col:'#42d9ca'}],marker:[p.T,sol],title:'Solubility curve',xl:'Temperature (°C)',yl:'g per 100 g water'})},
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
 draw:(c,p,t)=>{const th=TAU*p.d/SYN;bg(c,'space');const ex=330,ey=255,R0=108;
  const sg=c.createRadialGradient(20,ey,10,20,ey,110);sg.addColorStop(0,'#fff4b0');sg.addColorStop(.45,'#ffcf4a');sg.addColorStop(1,'#ffcf4a00');c.fillStyle=sg;c.fillRect(20,ey-110,120,220);
  for(const dy of[-70,-35,0,35,70])arrow(c,110,ey+dy,170,ey+dy,'#ffd36677',2.5,8);PT(c,'Sunlight',70,ey-100,'#ffe28a',13,'center');
  c.save();c.setLineDash([4,6]);c.strokeStyle='#5d7aa6';c.lineWidth=1.5;c.beginPath();c.arc(ex,ey,R0,0,TAU);c.stroke();c.restore();
  const eg=c.createRadialGradient(ex-8,ey-8,3,ex,ey,22);eg.addColorStop(0,'#6cc1ff');eg.addColorStop(1,'#1c5aa8');dot(c,ex,ey,21,eg);c.save();c.beginPath();c.arc(ex,ey,21,0,TAU);c.clip();c.fillStyle='#0a1a3080';c.fillRect(ex,ey-30,32,60);c.restore();
  const mx=ex-R0*Math.cos(th),my=ey+R0*Math.sin(th);ln(c,ex,ey,mx,my,'#ffffff44',1.5,[3,5]);dot(c,mx,my,13,'#1d2433');c.save();c.beginPath();c.arc(mx,my,13,0,TAU);c.clip();c.fillStyle='#e8e1c0';c.fillRect(mx-13,my-13,13,26);c.restore();c.strokeStyle='#ffffff55';c.lineWidth=1.2;c.beginPath();c.arc(mx,my,13,0,TAU);c.stroke();
  PT(c,'Earth',ex,ey+36,'#cfe3ff',12.5,'center');PT(c,"Moon's orbit (not to scale)",ex,ey-R0-18,'#8ea8cc',12,'center');
  box(c,490,92,170,225,'#0b1426','#2b4a66',12);PT(c,'As seen from Earth',575,112,'#cfe3ff',12.5,'center');moonDisc(c,575,185,58,th);PT(c,phaseName(p.d),575,270,'#ffe28a',14,'center');PT(c,'Day '+p.d.toFixed(1),575,292,'#8ea8cc',12.5,'center')},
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
 draw:(c,p,t)=>{const Ts=teq(p.d,p.a)-273.15+p.g,X=d=>110+(d-.4)/1.6*540,k=Math.sqrt(S0*(1-p.a)/(4*SIGMA)),lo=k/Math.pow(373.15-p.g,2),hi=k/Math.pow(273.15-p.g,2);bg(c,'space');
  const zx0=X(clamp(lo,.4,2)),zx1=X(clamp(hi,.4,2));if(zx1>zx0){const zg=c.createLinearGradient(zx0,0,zx1,0);zg.addColorStop(0,'#3ddc9722');zg.addColorStop(.5,'#3ddc9744');zg.addColorStop(1,'#3ddc9722');c.fillStyle=zg;c.fillRect(zx0,100,zx1-zx0,250)}
  const sg=c.createRadialGradient(20,225,20,20,225,120);sg.addColorStop(0,'#fff4b0');sg.addColorStop(.5,'#ffbf3a');sg.addColorStop(1,'#ffbf3a00');c.fillStyle=sg;c.fillRect(20,105,130,240);
  const px=X(p.d),py=225,pc=Ts<0?'#e8f3fa':Ts>100?'#c98a4a':'#2b78c8';
  for(const dy of[-30,0,30])arrow(c,110,py+dy,px-44,py+dy*.6,'#ffd36655',2,8);
  const pg=c.createRadialGradient(px-12,py-12,4,px,py,38);pg.addColorStop(0,mix(pc,'#ffffff',.35));pg.addColorStop(1,mix(pc,'#000000',.45));
  if(p.g>3){const ag=c.createRadialGradient(px,py,34,px,py,34+6+p.g/6);ag.addColorStop(0,Ts>100?'#ffb36a99':'#8cc8ff66');ag.addColorStop(1,'#00000000');c.fillStyle=ag;c.beginPath();c.arc(px,py,34+6+p.g/6,0,TAU);c.fill()}
  dot(c,px,py,34,pg);if(Ts>=0&&Ts<=100){c.save();c.beginPath();c.arc(px,py,34,0,TAU);c.clip();for(const [dx,dy,r] of[[-12,-6,10],[12,12,12],[4,-18,7]])dot(c,px+dx,py+dy,r,'#3fa35a');c.restore()}
  c.save();c.beginPath();c.arc(px,py,34,0,TAU);c.clip();c.fillStyle='#02081666';c.fillRect(px+8,py-40,40,80);c.restore();
  LB(c,Ts.toFixed(0)+' °C at the surface',clamp(px,110,590),py-66,'center');
  ln(c,110,370,650,370,'#5d7aa6',2);for(const [d,n] of[[.72,'Venus'],[1,'Earth'],[1.52,'Mars']]){dot(c,X(d),370,4,'#cfe3ff');PT(c,n,X(d),388,'#cfe3ff',12,'center')}
  dot(c,px,370,7,'#ffe28a');PT(c,p.d.toFixed(2)+' AU',px,352,'#ffe28a',12,'center');
  if(zx1>zx0)PT(c,'Liquid water zone',(zx0+zx1)/2,114,'#8ef0b4',13,'center')},
 assumption:'Planet as a rotating sphere in radiative balance (S₀ = 1361 W/m² at 1 AU); the greenhouse warming is set by hand (Earth ≈ 33 °C). Real planets are more complicated.'});

done();
})();
