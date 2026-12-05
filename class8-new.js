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

// ---- kid-style helpers (Class 8): handle buttons, a drag grip and the winning stars
// a round yellow tap button (+ or -) that is also a handle: one tap changes control `key` by d x its step
function tapBtn(c,key,x,y,d){c.save();c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;c.fillStyle='#ffd43b';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,15,0,TAU);c.fill();c.stroke();c.restore();c.fillStyle='#3a2200';c.fillRect(x-7,y-1.5,14,3);if(d>0)c.fillRect(x-1.5,y-7,3,14);window.PhysicaHandle(c,key,x,y,15,d)}
// a yellow round grip with two small arrows (up-down when vert, else left-right): shows what can be dragged
function grip(c,x,y,vert){c.save();c.shadowColor='#0005';c.shadowBlur=5;c.shadowOffsetY=2;dot(c,x,y,10,'#ffd43b','#fff',2.5);c.restore();c.fillStyle='#3a2200';c.beginPath();for(const s of[-1,1]){if(vert){c.moveTo(x,y+s*7);c.lineTo(x-4,y+s*2);c.lineTo(x+4,y+s*2)}else{c.moveTo(x+s*7,y);c.lineTo(x+s*2,y-4);c.lineTo(x+s*2,y+4)}}c.fill()}
// stars that circle a spot while the challenge is won
function cheer(c,t,x,y,r){for(let i=0;i<6;i++){const a=t*1.4+i*1.05;PT(c,'★',x+Math.cos(a)*(r+i*8),y+Math.sin(a*1.3)*(r*.5+i*4),'#ffc107',22+(i%3)*4,'center')}}
// water temperature after the heater has run (shared by the drawing and the challenge)
const hT=p=>Math.min(100,25+p.i*p.i*p.r*p.t/418.6);
const HAB=p=>Math.pow(1361/(p.d*p.d)*(1-p.a)/(4*5.670374e-8),.25)-273.15+p.g;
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
add({...E4,id:'c8-heating-effect',title:'Heating effect of electric current',
 description:'Pass a current through a resistance coil dipped in 100 g of water and see how the heat produced warms the water.',
 formula:'H = I² R t  (joule heating)',
 observe:'Doubling the current makes four times as much heat; doubling the resistance or the time only doubles it.',
 tryText:'Keep the coil the same and double the current. How many times hotter does the water get?',
 controls:[R('i','Current I',.5,5,.1,2,'A',1),R('r','Resistance of the coil R',1,10,.5,5,'Ω',1),R('t','Time the current flows',10,300,10,120,'s')],
 metrics:p=>{const P=p.i*p.i*p.r,H=P*p.t,dT=H/(.1*4186),T=Math.min(100,25+dT);return[N('Power P = I²R',P,'W',1),N('Heat produced H',H,'J',0),N('Rise in water temperature',Math.min(dT,75),'°C',1),N('Water temperature',T,'°C',1),N('Supply voltage V = IR',p.i*p.r,'V',1),N('Water is',T>=100?'Boiling':T>60?'Hot':'Warm')]},
 handles:[{key:'i',axis:'x',dir:1,per:19.5},{key:'t',axis:'x',dir:1,per:1.2},{key:'r',axis:'y',dir:1,per:9}],
 kidGoal:{ask:'Make the water BOIL (100 °C)! Turn the current knob, add coil wire, or let the clock run longer.',win:'Boiling! H = I²Rt: the current counts most, because it is squared.',test:p=>hT(p)>=99.99},
 draw:(c,p,t)=>{const P=p.i*p.i*p.r,T=hT(p),heat=clamp(P/250,0,1),win=T>=99.99;bg(c,'bench');
  // supply box: two terminals, the voltage read-out and a sliding current knob
  c.save();c.shadowColor='#0006';c.shadowBlur=12;c.shadowOffsetY=5;const sg=c.createLinearGradient(0,322,0,398);sg.addColorStop(0,'#3d4a56');sg.addColorStop(1,'#222b33');box(c,40,322,120,76,sg,'#171d22',8);c.restore();
  dot(c,70,337,7,'#c0392b','#600');dot(c,120,337,7,'#222','#000');PT(c,'+',70,350,'#ffb4ac',16,'center');PT(c,'−',120,350,'#bbb',16,'center');PT(c,(p.i*p.r).toFixed(1)+' V',100,366,'#e9f6ff',14,'center');
  const kx=56+(p.i-.5)*19.5;ln(c,56,383,144,383,'#0b0f12',6);ln(c,56,383,kx,383,'#ffb74d',3);grip(c,kx,383,false);window.PhysicaHandle(c,'i',kx,383,18);
  c.save();c.lineJoin='round';for(const [col,pts] of [['#c0392b',[[70,337],[70,115],[425,115],[425,275]]],['#2b2b2b',[[120,337],[120,140],[345,140],[345,275]]]]){c.strokeStyle=col;c.lineWidth=5;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.strokeStyle='#ffffff30';c.lineWidth=1.5;c.stroke()}c.restore();
  const tint=mix('#8fd0f0','#ff9a6a',(T-25)/75),wy=185+185*.28;plate(c,285,368,200,heat);beaker(c,300,185,170,185,tint+'cc',.72);
  // the coil: more turns and a thinner wire = more resistance (drag the grip under it)
  const nt=Math.round(3+p.r),lw=clamp(6.5-p.r*.5,1.8,6);c.save();c.beginPath();c.rect(302,wy,166,185*.72-4);c.clip();
  c.strokeStyle=mix('#b87333','#ff6a2b',heat);c.lineWidth=lw;c.lineJoin='round';c.beginPath();c.moveTo(345,275);c.lineTo(345,285);for(let k=0;k<nt;k++)c.lineTo(354+k*62/(nt-1),k%2?303:330);c.lineTo(425,290);c.lineTo(425,275);c.stroke();
  if(heat>.05){c.shadowColor='#ff6a2b';c.shadowBlur=14*heat;c.stroke()}c.shadowColor='transparent';
  const nb=Math.round(2+heat*8+(T>=100?8:0));for(let k=0;k<nb;k++){const ph=cycle(t*(.5+heat)+k*.37,1);dot(c,350+(k*47)%68+Math.sin(t*3+k)*3,345-ph*85,2+k%3,'#ffffffaa')}c.restore();
  duck(c,385,wy-8,T,t);c.fillStyle=tint+'66';c.fillRect(352,wy+2,66,9);
  beaker(c,300,185,170,185,null);
  if(T>=100)for(let k=0;k<5;k++){const ph=cycle(t*.6+k*.2,1);c.globalAlpha=.5*(1-ph);dot(c,330+k*28,wy-ph*40,6+ph*8,'#fff');c.globalAlpha=1}
  PT(c,'Water 100 g',385,wy+24,'#0d3b66',12,'center');grip(c,385,352,true);window.PhysicaHandle(c,'r',385,352,18);
  LB(c,'Coil  R = '+p.r.toFixed(1)+' Ω',478,300,'left');LB(c,'I = '+p.i.toFixed(1)+' A',250,92,'left');
  // stopwatch: drag it sideways or tap − / + to change how long the current flows
  const sx=232,sy=262;c.save();c.shadowColor='#0006';c.shadowBlur=9;c.shadowOffsetY=4;box(c,sx-6,sy-48,12,10,'#90a4ae');dot(c,sx,sy,36,'#eef3f6','#78909c',4);c.restore();
  for(let k=0;k<12;k++){const a=k*TAU/12;ln(c,sx+Math.cos(a)*29,sy+Math.sin(a)*29,sx+Math.cos(a)*33,sy+Math.sin(a)*33,'#78909c',1.5)}
  const ha=-PI/2+TAU*p.t/300;ln(c,sx,sy,sx+Math.cos(ha)*26,sy+Math.sin(ha)*26,'#d62828',3);dot(c,sx,sy,3,'#d62828');PT(c,p.t+' s',sx,sy+17,'#1f3b57',13,'center');PT(c,'Time',sx,sy-60,'#fbf6e6',13,'center');
  window.PhysicaHandle(c,'t',sx,sy,36);tapBtn(c,'t',sx-30,330,-1);tapBtn(c,'t',sx+30,330,1);
  thermometer(c,640,110,215,T,20,100,20);LB(c,T.toFixed(1)+' °C',640,94,'center');
  const L=[220,355,160];for(let k=0;k<6;k++){let d=cycle(t*p.i*.25+k/6,1)*(L[0]+L[1]+L[2]),x,y;if(d<L[0]){x=70;y=337-d}else if(d<L[0]+L[1]){x=70+d-L[0];y=115}else{x=425;y=115+d-L[0]-L[1]}dot(c,x,y,3.5,'#ffd166')}
  if(win)cheer(c,t,200,190,60)},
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
  const hs=225+110*(1-(p.sea-15)/15),hl=245+90*(1-(p.land-15)/30);thermometer(c,50,225,110,p.sea,15,30,5);thermometer(c,640,245,90,p.land,15,45,10);
  window.PhysicaHandle(c,'land',sx,sy,30);grip(c,50,hs,true);window.PhysicaHandle(c,'sea',50,hs,16);grip(c,640,hl,true);window.PhysicaHandle(c,'land',640,hl,16);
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
  box(c,67,203,66,16,'#8a6a3d','#4b3920',4);PT(c,p.kind==='compound'?'Water':p.kind==='element'?'Oxygen':'Air-like gas',100,342,'#fbf6e6',13,'center');
  ln(c,140,225,cx-Rr+14,cy-50,'#ffffff55',1.5,[5,5]);ln(c,140,315,cx-Rr+14,cy+50,'#ffffff55',1.5,[5,5]);
  ln(c,cx+Rr*.71,cy+Rr*.71,cx+Rr*.71+34,cy+Rr*.71+30,'#6b4a2a',11);
  c.save();c.shadowColor='#0008';c.shadowBlur=14;c.shadowOffsetY=5;const lg=c.createRadialGradient(cx,cy,20,cx,cy,Rr);lg.addColorStop(0,'#e8f6ff');lg.addColorStop(1,'#bcd9ec');dot(c,cx,cy,Rr,lg,'#8a6a3d',9);c.restore();
  c.save();c.beginPath();c.arc(cx,cy,Rr-5,0,TAU);c.clip();
  m.forEach((s,i)=>{const sl=ord[i],gx=sl%5,gy=Math.floor(sl/5),bx=cx-96+gx*48+((gy%2)*14)+Math.sin(i*7.1)*5,by=cy-84+gy*56+Math.cos(i*3.7)*5,x=bx+Math.sin(t*1.2+i*2.1)*8,y=by+Math.cos(t*1.0+i*1.7)*8,rot=t*.5+i,bond=15;
    if(s==='H2O'){const a=104.5/2*PI/180,l=23;for(const sg of[-1,1]){const hx=x+sg*Math.sin(a)*l,hy=y+Math.cos(a)*l;ln(c,x,y,hx,hy,'#444',3);dot(c,hx,hy,6,'#f7f7f7','#8896a3')}dot(c,x,y,10.5,'#e5484d','#7a1f22');dot(c,x-3,y-3,2.5,'#ffffff88')}
    else{const col=s==='O2'?'#e5484d':'#3b6fd8';ln(c,x-bond/2*Math.cos(rot),y-bond/2*Math.sin(rot),x+bond/2*Math.cos(rot),y+bond/2*Math.sin(rot),'#444',3);
      for(const sg of[-1,1]){const ax=x+sg*bond/2*Math.cos(rot),ay=y+sg*bond/2*Math.sin(rot);dot(c,ax,ay,9.5,col,'#0006');dot(c,ax-3,ay-3,2.5,'#ffffff88')}}});
  c.restore();
  LB(c,KIND[p.kind],cx,90,'center',13);PT(c,'Molecules  '+p.n,100,356,'#fbf6e6',13,'center');tapBtn(c,'n',72,380,-1);tapBtn(c,'n',128,380,1);
  const key=p.kind==='compound'?[['#e5484d','Oxygen atom'],['#f7f7f7','Hydrogen atom']]:p.kind==='element'?[['#e5484d','Oxygen atom']]:[['#e5484d','Oxygen atom'],['#3b6fd8','Nitrogen atom']];
  key.forEach(([col,name],i)=>{dot(c,56,118+i*24,7,col,'#0006');PT(c,name,69,118+i*24,'#fbf6e6',12.5)});
  // the composition bar: in a mixture you may slide the line to any ratio; in a compound it is locked
  const bx0=590,bw=56,y0=120,hh=250,mixk=p.kind==='mixture',fr=mixk?p.o2/100:p.kind==='element'?1:1/3,top=y0+hh*(1-fr);PT(c,'Share of the sample',618,104,'#fbf6e6',11,'center');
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
 handles:[{key:'d',axis:'ang',cx:330,cy:255,dir:-1,per:TAU/SYN}],
 kidGoal:{ask:'Make a FULL MOON! Drag the Moon around the Earth until the whole lit face looks at us.',win:'Full Moon! The Moon is on the far side of Earth from the Sun, so the lit half faces us.',test:p=>p.d>=14&&p.d<=15.5},
 draw:(c,p,t)=>{const th=TAU*p.d/SYN,ex=330,ey=255,R0=108,mx=ex-R0*Math.cos(th),my=ey+R0*Math.sin(th),win=p.d>=14&&p.d<=15.5;bg(c,'space');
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
  tapBtn(c,'d',530,338,-1);tapBtn(c,'d',620,338,1);PT(c,'Tap: half a day',575,362,'#8ea8cc',12,'center');
  // the eight phases along the month: the one you are at is ringed
  const cur=Math.round(th/(TAU/8))%8;for(let i=0;i<8;i++){const x=70+i*60;moonDisc(c,x,388,12,i*TAU/8);if(i===cur){c.strokeStyle='#ffd43b';c.lineWidth=2.5;c.beginPath();c.arc(x,388,16,0,TAU);c.stroke()}}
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
  const zx0=X(clamp(lo,.4,2)),zx1=X(clamp(hi,.4,2));if(zx1>zx0){const zg=c.createLinearGradient(zx0,0,zx1,0);zg.addColorStop(0,'#3ddc9722');zg.addColorStop(.5,'#3ddc9744');zg.addColorStop(1,'#3ddc9722');c.fillStyle=zg;c.fillRect(zx0,100,zx1-zx0,250)}
  const sg=c.createRadialGradient(20,225,20,20,225,120);sg.addColorStop(0,'#fff4b0');sg.addColorStop(.5,'#ffbf3a');sg.addColorStop(1,'#ffbf3a00');c.fillStyle=sg;c.fillRect(20,105,130,240);
  const px=X(p.d),py=225,pc=Ts<0?'#cfe6f5':Ts>100?'#c98a4a':'#2b78c8',Ra=40+p.g*.5,mood=Ts<0?0:Ts>100?2:1;
  // sunlight in (yellow) and the part reflected by clouds (white, goes back)
  if(px>190)for(const dy of[-30,0,30]){arrow(c,110,py+dy,px-44,py+dy*.6,'#ffd36655',2,8);if(p.a>.12)arrow(c,px-46,py+dy*.6+9,px-46-p.a*190,py+dy*.6+9,'#ffffffaa',2,7)}
  if(p.g>1){const ag=c.createRadialGradient(px,py,34,px,py,Ra);ag.addColorStop(0,Ts>100?'#ffb36a99':'#8cc8ff66');ag.addColorStop(1,'#00000000');c.fillStyle=ag;c.beginPath();c.arc(px,py,Ra,0,TAU);c.fill()}
  const pg=c.createRadialGradient(px-12,py-12,4,px,py,38);pg.addColorStop(0,mix(pc,'#ffffff',.35));pg.addColorStop(1,mix(pc,'#000000',.45));dot(c,px,py,34,pg);
  c.save();c.beginPath();c.arc(px,py,34,0,TAU);c.clip();
  if(Ts>=0&&Ts<=100)for(const [dx,dy,r] of[[-17,-12,9],[17,14,11],[4,-24,6],[-20,18,6]])dot(c,px+dx,py+dy,r,'#3fa35a');
  if(Ts<0){c.fillStyle='#f4fbff';c.beginPath();c.ellipse(px,py-34,26,12,0,0,TAU);c.fill();c.beginPath();c.ellipse(px,py+34,26,12,0,0,TAU);c.fill()}
  c.fillStyle='#ffffffcc';for(let i=0,n=1+Math.round((p.a-.1)*10);i<n;i++){const a=t*.25+i*2.4,cx=px+Math.cos(a)*22,cy=py+Math.sin(a*1.7)*24;dot(c,cx,cy,7,'#ffffffcc');dot(c,cx+7,cy+2,5,'#ffffffcc')}
  c.fillStyle='#02081666';c.fillRect(px+8,py-40,40,80);c.restore();
  // the planet's face shows how it feels
  const sh=mood===0?Math.sin(t*40)*1:0;for(const s of[-1,1]){dot(c,px+s*10+sh,py-3,5,'#fff','#1f3b57',1);dot(c,px+s*10-1.2+sh,py-3,2.2,'#222')}
  c.save();c.strokeStyle='#1f3b57';c.lineWidth=2.5;c.lineCap='round';c.beginPath();if(mood===1)c.arc(px,py+5,9,.2,PI-.2);else if(mood===0){c.moveTo(px-9+sh,py+13);for(let i=1;i<=4;i++)c.lineTo(px-9+i*4.5+sh,py+13+(i%2?-3:0))}else{c.fillStyle='#7a1f22';c.ellipse(px,py+13,6,5,0,0,TAU);c.fill()}c.stroke();
  if(mood===2){dot(c,px-19,py+4,5,'#ff6b6b88');dot(c,px+19,py+4,5,'#ff6b6b88');const ph=cycle(t*1.5,1);c.globalAlpha=1-ph;dot(c,px+27,py-16+ph*14,3,'#bfe9ff');c.globalAlpha=1}c.restore();
  window.PhysicaHandle(c,'d',px,py,26);
  // atmosphere grip (drag up for a thicker greenhouse blanket) and cloud slider (drag right for more clouds)
  const al=px>500?'right':'left';grip(c,px,py-Ra,true);window.PhysicaHandle(c,'g',px,py-Ra,16);PT(c,'Air',px+(px>500?-14:14),py-Ra,'#cfe3ff',11,al);
  const cb=Math.min(px,600)-50,cgx=cb+(p.a-.1)*200;ln(c,cb,py+68,cb+100,py+68,'#5d7aa6',4);dot(c,cgx-6,py+66,6,'#fff');dot(c,cgx+3,py+64,8,'#fff');dot(c,cgx+11,py+67,5,'#fff');grip(c,cgx,py+68,false);window.PhysicaHandle(c,'a',cgx,py+68,16);PT(c,'Clouds',cb+50,py+88,'#cfe3ff',11,'center');
  LB(c,Ts.toFixed(0)+' °C at the surface',clamp(px,110,590),138,'center');
  ln(c,110,362,650,362,'#5d7aa6',2);for(const [d,n] of[[.72,'Venus'],[1,'Earth'],[1.52,'Mars']]){dot(c,X(d),362,4,'#cfe3ff');PT(c,n,X(d),378,'#cfe3ff',12,'center')}
  dot(c,px,362,7,'#ffe28a');PT(c,p.d.toFixed(2)+' AU',px,344,'#ffe28a',12,'center');
  if(zx1>zx0)PT(c,'Liquid water zone',(zx0+zx1)/2,114,'#8ef0b4',13,'center');if(win)cheer(c,t,330,190,150)},
 assumption:'Planet as a rotating sphere in radiative balance (S₀ = 1361 W/m² at 1 AU); the greenhouse warming is set by hand (Earth ≈ 33 °C). Real planets are more complicated.'});

done();
})();
