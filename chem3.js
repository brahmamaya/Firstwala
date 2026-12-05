/* Chemistry pack 3 — more NCERT Class 11 experiments (chapters 1–9). */
(() => {
'use strict';
const {R,S,N,f,clamp,cycle,tag,chart,pack,PI,TAU,C}=window.PhysicaLab;
const P3=window.Physica3D,V=P3.vec,{atom,bond,beaker,hash,stick,glassBeaker,lobe,tint}=window.PhysicaChem,PC=window.PhysicaChem,{add,done}=pack();
const ch=(no,chapter,group)=>({grade:11,chapterNo:no,chapter,group,subject:'chemistry'});
const PH='PHYSICAL CHEMISTRY',IN='INORGANIC CHEMISTRY',OR='ORGANIC CHEMISTRY';
const bars=(s,list,sel,col,k,fmt)=>{list.forEach(([lab,v],i)=>{const h=Math.max(.05,v*k),x=-3+i*6/Math.max(1,list.length-1),on=i===sel;s.box([x,h/2,0],[.6,h,.6],on?'#ffd43b':col);s.label([x,-.3-(i%3)*.4,.3],lab,on?'#ffd43b':'#cfe6f5',on?12:11);if(on)s.callout([x,h,0],fmt(v),'#ffd43b',40,-50)})};

/* 1 Some Basic Concepts */
// 2D drawing helpers (copied from class10-new.js; packs are separate files): colour mix, line, ball, caption plaque with leader, dark stage
const Lmix=(a,b,k)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*clamp(k,0,1)).toString(16).padStart(2,'0')).join('')};
function Lln(c,x1,y1,x2,y2,col,w=2,dash=[]){c.save();c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore()}
function Lball(c,x,y,r,col){c.save();const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,Lmix(col,'#ffffff',.7));g.addColorStop(.5,col);g.addColorStop(1,Lmix(col,'#000000',.45));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore()}
function Lplaque(c,s,x,y,al='left',size=13,ink='#1f3b57'){c.save();c.font='700 '+size+'px system-ui,sans-serif';const tw=c.measureText(s).width,bx=al==='center'?x-tw/2:al==='right'?x-tw:x;c.fillStyle='#fffffff0';c.shadowColor='#0004';c.shadowBlur=5;c.shadowOffsetY=2;c.beginPath();c.roundRect(bx-7,y-size/2-5,tw+14,size+10,6);c.fill();c.shadowColor='transparent';c.fillStyle=ink;c.textBaseline='middle';c.fillText(s,bx,y+1);c.restore()}
// a caption plaque; with a target (tx, ty) a thin white leader with a dot joins it to the labelled thing
function Lnote(c,s,x,y,tx,ty,ink='#1f3b57',al='left',size=13){if(tx!=null){c.save();c.font='700 '+size+'px system-ui,sans-serif';const tw=c.measureText(s).width,bx=al==='center'?x-tw/2:al==='right'?x-tw:x,ox=al==='center'?x:tx<bx+tw/2?bx-7:bx+tw+7,oy=al==='center'?y+size/2+5:y;c.restore();Lln(c,ox,oy,tx,ty,'#0008',3);Lln(c,ox,oy,tx,ty,'#fff',1.3);c.save();c.fillStyle='#fff';c.strokeStyle='#0008';c.beginPath();c.arc(tx,ty,3,0,TAU);c.fill();c.stroke();c.restore()}Lplaque(c,s,x,y,al,size,ink)}
function Lstage(c){c.save();const g=c.createRadialGradient(345,230,40,345,250,380);g.addColorStop(0,'#1f4560');g.addColorStop(1,'#0a1b2a');c.fillStyle=g;c.fillRect(20,12,650,480);c.restore()}
// wooden lab table top (gradient + grain) over the stage area; shared by the circuit and chemistry sims
function Lbench(c,y0=12,y1=492,a='#7a5434',b='#5b3c22'){c.save();const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(20,y0,650,y1-y0);c.globalAlpha=.08;c.strokeStyle='#000';for(let y=y0+8;y<y1;y+=7){c.beginPath();c.moveTo(20,y);c.bezierCurveTo(200,y+3,420,y-3,670,y+1);c.stroke()}c.restore()}
// a metal bar: light-to-dark gradient across its thickness (vert = across x)
function Lbar(c,x,y,w,h,col,vert=true){const g=vert?c.createLinearGradient(x,0,x+w,0):c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,Lmix(col,'#ffffff',.45));g.addColorStop(.45,col);g.addColorStop(1,Lmix(col,'#000000',.45));c.save();c.fillStyle=g;c.fillRect(x,y,w,h);c.restore()}
// an insulated cable along a path of points: dark outline, coloured insulation, one highlight
function Lcable(c,pts,col,w=6){c.save();c.lineCap='round';c.lineJoin='round';for(const [lw,s] of [[w+2,'#000a'],[w,col],[w*.3,'#ffffff55']]){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineWidth=lw;c.strokeStyle=s;c.stroke()}c.restore()}
// a glass beaker: faint tinted glass, liquid with a meniscus, rim and highlights; returns the liquid surface y
function Lbeaker(c,x,y,w,h,liquid,level=.7){const ly=y+h*(1-level),L=liquid.slice(0,7),cr=8;c.save();
  const body=()=>{c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h-cr);c.quadraticCurveTo(x,y+h,x+cr,y+h);c.lineTo(x+w-cr,y+h);c.quadraticCurveTo(x+w,y+h,x+w,y+h-cr);c.lineTo(x+w,y)};
  c.shadowColor='#0005';c.shadowBlur=12;c.shadowOffsetX=4;c.shadowOffsetY=6;body();c.fillStyle='#e8f6f822';c.fill();c.shadowColor='transparent';
  c.save();body();c.clip();const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,Lmix(L,'#000000',.3)+'dd');g.addColorStop(.35,L+'cc');g.addColorStop(1,Lmix(L,'#000000',.2)+'dd');c.fillStyle=g;c.fillRect(x,ly,w,y+h-ly);
  c.fillStyle=Lmix(L,'#ffffff',.35)+'cc';c.beginPath();c.ellipse(x+w/2,ly,w/2,4,0,0,TAU);c.fill();c.restore();
  c.strokeStyle='#d6eef0cc';c.lineWidth=2.5;body();c.stroke();c.beginPath();c.ellipse(x+w/2,y,w/2,4.5,0,0,TAU);c.strokeStyle='#e9f8fbaa';c.lineWidth=2;c.stroke();
  c.globalAlpha=.4;c.fillStyle='#fff';c.fillRect(x+8,y+14,4,h-34);c.globalAlpha=.7;c.fillRect(x+w-12,y+20,2,h*.35);c.restore();return ly}
// rising bubbles (rate = how fast) between top and bot, spread over width w from x
function Lbubbles(c,x,top,bot,w,t,n,rate){c.save();c.strokeStyle='#ffffffcc';c.fillStyle='#ffffff40';c.lineWidth=1;for(let i=0;i<n;i++){const u=cycle(t*rate+i*.37,1),bx=x+((i*53)%100)/100*w+Math.sin(t*3+i)*2,by=bot-u*(bot-top);c.beginPath();c.arc(bx,by,1.8+i%3,0,TAU);c.fill();c.stroke()}c.restore()}
// the point a fraction u (0-1) along a 2D polyline
function Lalong(pts,u){const ls=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1]));let d=u*ls.reduce((a,b)=>a+b,0);for(let i=0;i<ls.length;i++){if(d<=ls[i]||i===ls.length-1){const q=ls[i]?Math.min(1,d/ls[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*q,pts[i][1]+(pts[i+1][1]-pts[i][1])*q]}d-=ls[i]}}
// 2D stand-in for a 3D scene: rotates points (yaw about y, pitch about x), queues shaded balls, cylinder sticks, orbital lobes and dashed lines with their depth, then paints back to front
function Lscene(c,{cx,cy,k,yaw=0,pitch=.3}){const cY=Math.cos(yaw),sY=Math.sin(yaw),cP=Math.cos(pitch),sP=Math.sin(pitch),q=[],add=(z,fn)=>q.push([z,fn]);
  const P=v=>{const z0=-v[0]*sY+v[2]*cY;return[cx+(v[0]*cY+v[2]*sY)*k,cy-(v[1]*cP-z0*sP)*k,v[1]*sP+z0*cP]};
  const drop=(x,y,ang,L,w,col,al,back)=>{const h=Math.round(al*255).toString(16).padStart(2,'0');c.save();c.translate(x,y);c.rotate(ang);const g=c.createRadialGradient(L*.55,-w*.35,w*.1,L*.55,0,L*.7);g.addColorStop(0,Lmix(col,'#ffffff',.6)+h);g.addColorStop(1,col+h);c.fillStyle=g;c.strokeStyle=Lmix(col,'#ffffff',.5)+'cc';c.lineWidth=1.2;
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(L*.2,-w,L*.95,-w*1.15,L,0);c.bezierCurveTo(L*.95,w*1.15,L*.2,w,0,0);c.fill();c.stroke();
    if(back){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-L*.08,-w*.5,-L*.2,-w*.4,-L*.22,0);c.bezierCurveTo(-L*.2,w*.4,-L*.08,w*.5,0,0);c.fillStyle=col+Math.round(al*150).toString(16).padStart(2,'0');c.fill()}c.restore()};
  return{P,
  ball(v,r,col){const [x,y,z]=P(v);add(z,()=>Lball(c,x,y,r*(1+.05*z),col))},
  stick(a,b,w,ca,cb,order=1){const A=P(a),B=P(b),L=Math.hypot(B[0]-A[0],B[1]-A[1])||1,ang=Math.atan2(B[1]-A[1],B[0]-A[0]),ww=order>1?w*.62:w;add((A[2]+B[2])/2-.01,()=>{c.save();c.translate(A[0],A[1]);c.rotate(ang);for(let o=0;o<order;o++){const off=(o-(order-1)/2)*w*.9;for(const [x0,x1,col] of [[0,L/2,ca],[L/2,L,cb]]){const g=c.createLinearGradient(0,off-ww/2,0,off+ww/2);g.addColorStop(0,Lmix(col,'#000000',.4));g.addColorStop(.35,Lmix(col,'#ffffff',.5));g.addColorStop(1,Lmix(col,'#000000',.5));c.fillStyle=g;c.fillRect(x0,off-ww/2,x1-x0+.5,ww)}}c.restore()})},
  lobe(v,u,len,wid,col,al=.55,back=true){const A=P(v),B=P([v[0]+u[0]*len,v[1]+u[1]*len,v[2]+u[2]*len]),w=wid*k*.7;add((A[2]+B[2])/2,()=>drop(A[0],A[1],Math.atan2(B[1]-A[1],B[0]-A[0]),Math.max(Math.hypot(B[0]-A[0],B[1]-A[1]),w*1.3),w,col,al,back))},
  dash(a,b,col,w=2){const A=P(a),B=P(b);add((A[2]+B[2])/2,()=>Lln(c,A[0],A[1],B[0],B[1],col,w,[5,4]))},
  run(){q.sort((a,b)=>a[0]-b[0]);for(const [,fn] of q)fn()}}}
// a glass dropper (rubber bulb, tube, tapered tip holding some liquid); (x, y) is the tip
function Ldropper(c,x,y,liquid){c.save();c.fillStyle='#e6f4f7bb';c.strokeStyle='#8fb4be';c.lineWidth=1.5;c.beginPath();c.moveTo(x-5,y-78);c.lineTo(x-5,y-8);c.lineTo(x-1.5,y);c.lineTo(x+1.5,y);c.lineTo(x+5,y-8);c.lineTo(x+5,y-78);c.closePath();c.fill();c.stroke();
  c.fillStyle=liquid;c.beginPath();c.moveTo(x-3.5,y-26);c.lineTo(x-3.5,y-8);c.lineTo(x-1,y-2);c.lineTo(x+1,y-2);c.lineTo(x+3.5,y-8);c.lineTo(x+3.5,y-26);c.fill();
  const g=c.createLinearGradient(x-9,0,x+9,0);g.addColorStop(0,'#e86b5a');g.addColorStop(.4,'#b5271b');g.addColorStop(1,'#6d120c');c.fillStyle=g;c.beginPath();c.roundRect(x-9,y-116,18,40,9);c.fill();c.fillStyle='#2a2a2a';c.fillRect(x-7,y-80,14,5);c.restore()}

add({...ch(1,'Some Basic Concepts of Chemistry',PH),id:'chem-dilution',title:'Molarity and dilution',
 description:'Dissolve a solute, then add water and see the molarity fall while the moles of solute stay the same.',
 formula:'M = n / V(L) ;  M₁V₁ = M₂V₂',
 observe:'Dilution changes the volume, not the amount of solute, so concentration falls in proportion.',
 tryText:'Make 100 mL of 1 M solution and dilute it to 250 mL. What is the new molarity?',
 controls:[R('n','Moles of NaCl',.01,.5,.01,.1,'mol',2),R('V1','Starting volume',50,250,5,100,'mL'),R('add','Water added',0,500,10,150,'mL')],
 metrics:p=>{const M1=p.n/(p.V1/1000),V2=p.V1+p.add;return[N('Initial molarity',M1,'M',3),N('Final volume',V2,'mL',0),N('Final molarity',p.n/(V2/1000),'M',3),N('Mass of NaCl',p.n*58.44,'g',2),N('Initial solution',M1>6.1?'Above NaCl solubility (~6.1 M): would not all dissolve':'Fully dissolved')]},
 draw:(c,p,t)=>{const V2=p.V1+p.add,s=P3.scene(c,{scale:50,cx:280,cy:272}),M=p.n/(V2/1000),fill=clamp(V2/750,.08,.95),tint=clamp(M/2,0,1);glassBeaker(s,[0,-1.9,0],1.3,3.2,tint>.5?'#4dabf7':tint>.2?'#74c0fc':'#d0ebff',fill,{alpha:.38});
  for(let i=0;i<Math.round(p.n*60);i++)s.ball([(hash(i)-.5)*2+.05*Math.sin(t*1.5+i),-1.8+hash(i+7)*(3.2*fill-.25)+.04*Math.cos(t*1.2+i),(hash(i+13)-.5)*1.6],i%2?.07:.09,i%2?'#9775fa':'#40c057',{spec:.7});
  s.callout([1.3,-1.9+3.2*fill,0],`${V2} mL, ${f(M,3)} M`,'#74c0fc',50,-40);s.callout([0,-1.2,.6],'Na⁺ (purple) and Cl⁻ (green) ions','#e9f6ff',-80,40);s.render();tag(c,`M₁V₁ = ${f(p.n/(p.V1/1000),3)} × ${p.V1} = M₂ × ${V2}`,44,98,C.gold,14)},
 assumption:'Volumes are taken as additive for dilute aqueous solutions.'});

const EF=[['C','#495057',12.01],['H','#f1f3f5',1.008],['O','#fa5252',16.00],['N','#4c6ef5',14.01]];
add({...ch(1,'Some Basic Concepts of Chemistry',PH),id:'chem-empirical-formula',title:'Empirical formula from percentage composition',
 description:'Enter the mass percentages of C, H, O and N and convert them to the simplest whole-number ratio.',
 formula:'moles = mass % / atomic mass ;  divide by the smallest ;  round to whole numbers',
 observe:'Glucose (40.0 % C, 6.7 % H, 53.3 % O) gives CH₂O; the molecular formula is a whole-number multiple.',
 tryText:'Try 52.2 % C, 13.0 % H, 34.8 % O. Which compound could it be?',
 controls:[R('C','Carbon',0,100,.1,40,'%',1),R('H','Hydrogen',0,20,.1,6.7,'%',1),R('N','Nitrogen',0,60,.1,0,'%',1)],
 metrics:p=>{const r=emp(p);return[N('Oxygen (by difference)',r.O,'%',1),N('Mole ratio C : H : O : N',r.ratio.map(x=>f(x,2)).join(' : ')),N('Empirical formula',r.formula)]},
 draw:(c,p,t)=>{const r=emp(p),s=P3.scene(c,{scale:56,cx:280,cy:290,pitch:.08,yaw:.1});r.whole.forEach((n,k)=>{const y=1.7-k*1.0;if(!n)return;s.label([-2.8,y,0],`${EF[k][0]} × ${n}`,C.muted,14);const w=Math.min(.8,4.2/Math.max(1,n));for(let j=0;j<n;j++)atom(s,[-1.6+j*w+.04*Math.sin(t*2+j+k),y+.04*Math.cos(t*1.7+j),0],EF[k][0],1.25)});s.render();
  tag(c,`Empirical formula: ${r.formula}`,44,98,C.gold,16)},
 assumption:'Oxygen is taken by difference; ratios within 0.1 of a half or third are scaled up before rounding.'});
function emp(p){const O=Math.max(0,100-p.C-p.H-p.N),pc=[p.C,p.H,O,p.N],mol=pc.map((v,i)=>v/EF[i][2]),pos=mol.filter(x=>x>1e-6),mn=Math.min(...pos),ratio=mol.map(x=>x/mn);let mult=1;for(const m of[1,2,3,4,5,6]){if(ratio.every(x=>Math.abs(x*m-Math.round(x*m))<.12)){mult=m;break}}const whole=ratio.map(x=>Math.round(x*mult)),sub=n=>n>1?String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join(''):'';return{O,ratio,whole,formula:whole.map((n,i)=>n?EF[i][0]+sub(n):'').join('')||'—'}}

/* 2 Structure of Atom */
const SER=[['Lyman',1,'ultraviolet'],['Balmer',2,'visible'],['Paschen',3,'infrared'],['Brackett',4,'infrared'],['Pfund',5,'infrared']];
const spec=nm=>nm<380?'#be4bdb':nm<450?'#7048e8':nm<495?'#1c7ed6':nm<570?'#2f9e44':nm<590?'#fab005':nm<620?'#f76707':nm<=750?'#e03131':'#c92a2a';
add({...ch(2,'Structure of Atom',PH),id:'chem-hydrogen-series',title:'Spectral series of hydrogen',
 description:'Choose a series and the upper level to see the wavelength of the emitted line.',
 formula:'1/λ = R_H (1/n₁² − 1/n₂²) ;  R_H = 109 677 cm⁻¹',
 observe:'Only the Balmer series falls in the visible region; Lyman lines are ultraviolet.',
 tryText:'Find the wavelength of the red Balmer line (n₂ = 3).',
 controls:[R('s','Series (n₁)',1,5,1,2),R('n2','Upper level n₂',2,8,1,3)],
 metrics:p=>{const n1=p.s,n2=Math.max(p.n2,n1+1),wn=109677*(1/n1**2-1/n2**2),lam=1e7/wn;return[N('Series',`${SER[n1-1][0]} (${SER[n1-1][2]})`),N('Transition',`n = ${n2} → ${n1}`),N('Wavenumber',wn,'cm⁻¹',0),N('Wavelength',lam,'nm',1)]},
 draw:(c,p,t)=>{const n1=p.s,n2=Math.max(p.n2,n1+1),lam=1e7/(109677*(1/n1**2-1/n2**2)),s=P3.scene(c,{scale:56,cx:260,pitch:.6});for(let n=1;n<=7;n++){const r=.25*n*n**.5;s.ring([0,0,0],[0,1,0],r,n===n1||n===n2?'#42d9ca':'#29475b',n===n1||n===n2?2:1);s.engrave([r+.12,0,0],`n=${n}`,'#8ca6b9',9,9e5)}
  atom(s,[0,0,0],'H',1.1);const q=cycle(t*.6,1),r2=.25*n2*n2**.5,r1=.25*n1*n1**.5,rr=r2+(r1-r2)*Math.min(1,q*2);s.ball([rr,0,0],.1,'#4dabf7',{glow:true});if(q>.5){const d=(q-.5)*2*2.5;s.curve(Array.from({length:30},(_,i)=>[r1+i/29*d,.15*Math.sin(i*1.4-t*8),0]),spec(lam),2.5)}s.callout([r1,0,0],`photon λ = ${f(lam,1)} nm`,spec(lam),40,-60);s.render();tag(c,`${SER[n1-1][0]} series: ${n2} → ${n1}`,44,98,C.gold,15)},
 assumption:'Bohr model of hydrogen; orbit radii drawn compressed (true radius ∝ n²).'});

/* 3 Periodicity */
const ISO=[['N³⁻',146],['O²⁻',140],['F⁻',133],['Na⁺',102],['Mg²⁺',72],['Al³⁺',53.5]];
add({...ch(3,'Classification of Elements and Periodicity in Properties',IN),id:'chem-isoelectronic',title:'Sizes of isoelectronic ions',
 description:'Compare ions that all have 10 electrons (the neon configuration) but different nuclear charges.',
 formula:'Same electrons, larger nuclear charge → stronger pull → smaller ion',
 observe:'N³⁻ is the largest and Al³⁺ the smallest, though all have 10 electrons.',
 tryText:'Which ion has the highest effective nuclear charge per electron?',
 controls:[R('i','Ion',1,6,1,4)],
 metrics:p=>{const [n,r]=ISO[p.i-1],Z=[7,8,9,11,12,13][p.i-1];return[N('Ion',n),N('Nuclear charge Z',Z,'',0),N('Electrons',10,'',0),N('Ionic radius',r,'pm',1)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:50,cx:300});ISO.forEach(([n,r],i)=>{const x=-3+i*1.2,on=i===p.i-1;s.ball([x,0,0],r/100*.55,on?'#ffd43b':i<3?'#ff8787':'#74c0fc',{spec:.6});s.engrave([x,-1.1,0],n,on?'#ffd43b':'#e9f6ff',11,9e5);s.engrave([x,-1.4,0],`${r} pm`,'#8ca6b9',9,9e5)});s.render();tag(c,'red: anions · blue: cations · all have 10 electrons',44,98,C.muted,13)},
 assumption:'Shannon effective ionic radii (coordination number 6; N³⁻ value for CN 4).'});

/* 4 Bonding */
const HYB={sp:['sp','C₂H₂ (ethyne)',180,50],sp2:['sp²','C₂H₄ (ethene)',120,33.3],sp3:['sp³','CH₄ (methane)',109.5,25]};
add({...ch(4,'Chemical Bonding and Molecular Structure',PH),id:'chem-hybridisation',title:'Hybridisation of carbon',
 description:'Switch between sp, sp² and sp³ carbon and see the hybrid orbitals, the bond angles and the molecule they make.',
 formula:'sp: 2 hybrids, 180° ;  sp²: 3 hybrids, 120° ;  sp³: 4 hybrids, 109.5°',
 observe:'More s-character makes the hybrid orbital shorter and the C–H bond stronger.',
 tryText:'Which hybrid has the greatest s-character?',
 controls:[S('h','Hybridisation','sp3',[['sp','sp'],['sp2','sp²'],['sp3','sp³']])],
 metrics:p=>{const d=HYB[p.h];return[N('Hybridisation',d[0]),N('Example',d[1]),N('Bond angle',`${d[2]}°`),N('s-character',d[3],'%',1),N('Unhybridised p orbitals',p.h==='sp'?2:p.h==='sp2'?1:0,'',0)]},
 draw:(c,p,t)=>{const sc=Lscene(c,{cx:330,cy:262,k:70,yaw:t*.3,pitch:.3}),dirs={sp:[[1,0,0],[-1,0,0]],sp2:[[1,0,0],[-.5,0,.866],[-.5,0,-.866]],sp3:[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]]}[p.h],CL={C:'#6b7480',H:'#f1f3f5'};Lstage(c);sc.ball([0,0,0],22,CL.C);
  dirs.forEach((u,i)=>{sc.lobe([0,0,0],u,1.2,.43,'#339af0',.75);const q=[u[0]*1.35,u[1]*1.35,u[2]*1.35],cc=p.h!=='sp3'&&i===0;sc.stick([0,0,0],q,9,CL.C,cc?CL.C:CL.H,cc?(p.h==='sp'?3:2):1);sc.ball(q,cc?18:11,cc?CL.C:CL.H)});
  const pz=p.h==='sp'?[[0,1,0],[0,0,1]]:p.h==='sp2'?[[0,1,0]]:[];for(const u of pz)for(const sg of[1,-1])sc.lobe([0,0,0],[u[0]*sg,u[1]*sg,u[2]*sg],.95,.3,sg>0?'#ff6b6b':'#ffa8a8',.55,false);
  const m=sc.P(dirs[0].map(v=>v*.7));Lnote(c,`${HYB[p.h][0]} hybrid orbital`,440,140,m[0],m[1],'#1864ab');if(p.h!=='sp3'){const q=sc.P([0,.8,0]);Lnote(c,'unhybridised p (forms π bond)',40,150,q[0],q[1],'#c92a2a')}sc.run();Lplaque(c,`${HYB[p.h][0]}: bond angle ${HYB[p.h][2]}°`,44,98,'left',14,'#7a5a00')},
 assumption:'Hybrid lobes drawn schematically; one carbon of ethyne (C≡C) or ethene (C=C) is shown with the other carbon at the first position; sp³ is methane.'});

const DIP=[['CO₂','linear',[['O',1],['O',-1]],0],['H₂O','bent',[['H',104.5]],1.85],['NH₃','pyramidal',[['H',107]],1.47],['NF₃','pyramidal',[['F',102]],.23],['BF₃','trigonal planar',[['F',120]],0],['CH₄','tetrahedral',[['H',109.5]],0],['CHCl₃','tetrahedral',[['Cl',109.5]],1.04]];
add({...ch(4,'Chemical Bonding and Molecular Structure',PH),id:'chem-dipole-moment',title:'Dipole moments of molecules',
 description:'See how individual bond dipoles add up (or cancel) to give the dipole moment of a molecule.',
 formula:'μ = q × d (debye, D) ;  molecular μ = vector sum of bond dipoles',
 observe:'Symmetric molecules such as CO₂, BF₃ and CH₄ have zero dipole moment; NH₃ has a larger dipole than NF₃ because the lone pair adds to the N–H dipoles.',
 tryText:'Why is the dipole of NF₃ so small?',
 controls:[R('i','Molecule',1,7,1,2)],
 metrics:p=>{const d=DIP[p.i-1];return[N('Molecule',d[0]),N('Shape',d[1]),N('Dipole moment',d[3],'D',2),N('Polar?',d[3]>0?'Yes':'No')]},
 draw:(c,p,t)=>{const d=DIP[p.i-1],s=P3.scene(c,{scale:66,cx:250,yaw:t*.25,pitch:.25}),cen={'CO₂':'C','H₂O':'O','NH₃':'N','NF₃':'N','BF₃':'B','CH₄':'C','CHCl₃':'C'}[d[0]];atom(s,[0,0,0],cen,1.1);
  const L=1.15,geo={'CO₂':[[1,0,0],[-1,0,0]],'H₂O':[[.79,-.61,0],[-.79,-.61,0]],'NH₃':[[.94,-.33,0],[-.47,-.33,.82],[-.47,-.33,-.82]],'NF₃':[[.94,-.33,0],[-.47,-.33,.82],[-.47,-.33,-.82]],'BF₃':[[1,0,0],[-.5,0,.866],[-.5,0,-.866]],'CH₄':[[0,1,0],[.94,-.33,0],[-.47,-.33,.82],[-.47,-.33,-.82]],'CHCl₃':[[0,1,0],[.94,-.33,0],[-.47,-.33,.82],[-.47,-.33,-.82]]}[d[0]];
  geo.forEach((u,i)=>{const el=d[0]==='CHCl₃'?(i===0?'H':'Cl'):d[0]==='CO₂'?'O':d[0]==='H₂O'||d[0]==='NH₃'||d[0]==='CH₄'?'H':'F';const q=V.mul(u,L);bond(s,[0,0,0],q,d[0]==='CO₂'?2:1);atom(s,q,el)});
  if(d[3]>0){const up=d[0]==='H₂O'||d[0]==='NH₃'||d[0]==='NF₃'?[0,1,0]:[0,-1,0];s.arrow(V.mul(up,-.4),V.mul(up,.4+d[3]*.5),'#ffd43b',4,10,`μ = ${d[3]} D`)}else s.callout([0,0,0],'bond dipoles cancel: μ = 0','#69db7c',60,-60);s.render();tag(c,`${d[0]}: ${d[1]}`,44,98,C.gold,15)},
 assumption:'Experimental gas-phase dipole moments; arrow drawn from the positive to the negative end of the molecule (chemist’s convention, length ∝ μ).'});

/* 5 Thermodynamics */
add({...ch(5,'Thermodynamics',PH),id:'chem-hess-law',title:'Hess’s law: two routes to CO₂',
 description:'Burn carbon to CO₂ directly, or in two steps through CO, and compare the enthalpy changes.',
 formula:'C + O₂ → CO₂ (ΔH = −393.5 kJ) = [C + ½O₂ → CO (−110.5)] + [CO + ½O₂ → CO₂ (−283.0)]',
 observe:'The total enthalpy change is the same whichever path is taken, because enthalpy is a state function.',
 tryText:'Use the two-step path. Add up the steps.',
 controls:[S('route','Route','two',[['one','Direct'],['two','Through CO']]),R('mol','Moles of carbon',.5,3,.5,1,'mol',1)],
 metrics:p=>[N('Step 1',p.route==='two'?`${f(-110.5*p.mol,1)} kJ (C → CO)`:`${f(-393.5*p.mol,1)} kJ (C → CO₂)`),N('Step 2',p.route==='two'?`${f(-283*p.mol,1)} kJ (CO → CO₂)`:'—'),N('Total ΔH',-393.5*p.mol,'kJ',1)],
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:40,cx:230,cy:235,pitch:.03}),k=4/393.5,y0=1.8,lev=(y,lab,x0=-2.4,x1=-.6)=>{s.box([(x0+x1)/2,y,0],[x1-x0,.08,.6],'#42d9ca');s.label([x1+.15,y,0],lab,C.white,12,'left')};
  lev(y0,'C + O₂');lev(y0-393.5*k,'CO₂');if(p.route==='two'){lev(y0-110.5*k,'CO + ½O₂',.6,2.4);s.arrow([.9,y0,0],[.9,y0-110.5*k,0],'#ffd43b',3,9,'−110.5 kJ');s.arrow([1.6,y0-110.5*k,0],[1.6,y0-393.5*k,0],'#ff8787',3,9,'−283.0 kJ')}s.arrow([-1.5,y0,0],[-1.5,y0-393.5*k,0],'#69db7c',4,10,'−393.5 kJ');s.render();tag(c,`ΔH (total) = ${f(-393.5*p.mol,1)} kJ for ${p.mol} mol C`,44,98,C.gold,15)},
 assumption:'Standard enthalpies at 298 K; per mole of carbon (graphite).'});

/* 6 Equilibrium */
add({...ch(6,'Equilibrium',PH),id:'chem-buffer',title:'Buffer solutions (Henderson equation)',
 description:'Mix acetic acid with sodium acetate and add a little strong acid or base; see how little the pH changes.',
 formula:'pH = pKₐ + log([A⁻]/[HA]) ;  pKₐ(acetic acid) = 4.76',
 observe:'A buffer resists pH change because added H⁺ is taken up by A⁻ and added OH⁻ by HA.',
 tryText:'Add 0.01 mol of HCl to the buffer and to pure water. Compare the pH changes.',
 controls:[R('ha','Acetic acid',.01,.2,.01,.1,'mol',2),R('a','Sodium acetate',.01,.2,.01,.1,'mol',2),R('add','Strong acid (+) / base (−) added',-.05,.05,.005,0,'mol',3)],
 metrics:p=>{const HA=p.ha+p.add,A=p.a-p.add,ok=HA>0&&A>0,pH=ok?4.76+Math.log10(A/HA):NaN,water=p.add>0?-Math.log10(p.add):p.add<0?14+Math.log10(-p.add):7;return[N('pH of buffer',ok?pH:'capacity exceeded','',2),N('pH if added to 1 L water',water,'',2),N('[A⁻]/[HA]',ok?A/HA:'—','',2)]},
 draw:(c,p,t)=>{const HA=Math.max(0,p.ha+p.add),A=Math.max(0,p.a-p.add),pH=4.76+Math.log10(Math.max(1e-6,A)/Math.max(1e-6,HA)),bx=245,by=215,bw=170,bh=170,bot=by+bh;Lbench(c);const ly=Lbeaker(c,bx,by,bw,bh,pH<4.5?'#ffa94d':pH<5?'#fab005':'#94d82d',.75);
  // acetic acid molecules HA (red) and acetate ions A⁻ (blue) drifting in the solution
  const ion=(i,s,cl,K)=>{const x=bx+bw/2+(hash(i+s)-.5)*(bw-40)+4*Math.sin(t*1.4+i*2.1),y=ly+16+hash(i+s+5)*(bot-ly-38)+4*Math.cos(t*1.2+i);if(!i)K.push([x,y]);Lball(c,x,y,5.5,cl);c.strokeStyle='#ffffffcc';c.lineWidth=1;c.beginPath();c.arc(x,y,5.5,0,TAU);c.stroke()},ka=[],kb=[];
  for(let i=0;i<Math.round(HA*80);i++)ion(i,0,'#ff6b6b',ka);for(let i=0;i<Math.round(A*80);i++)ion(i,70,'#4dabf7',kb);
  // dropper adding strong acid (red) or base (blue), one drop falling
  if(p.add){Ldropper(c,355,196,p.add>0?'#ff8787':'#74c0fc');const u=cycle(t*.8,1);c.save();c.fillStyle=p.add>0?'#ff8787':'#74c0fc';c.globalAlpha=1-u*.4;c.beginPath();c.arc(355,198+u*(ly-206),3,0,TAU);c.fill();c.restore()}
  Lnote(c,'HA (acetic acid)',432,268,(ka[0]||[bx+bw/2,ly+40])[0],(ka[0]||[0,ly+40])[1],'#c92a2a');Lnote(c,'A⁻ (acetate)',432,330,(kb[0]||[bx+bw/2,ly+60])[0],(kb[0]||[0,ly+60])[1],'#1864ab');Lplaque(c,`pH = 4.76 + log(${f(A,3)}/${f(HA,3)}) = ${f(pH,2)}`,44,98,'left',14,'#1f3b57')},
 assumption:'1 L of solution; added acid or base reacts completely with the conjugate base or acid.'});

add({...ch(6,'Equilibrium',PH),id:'chem-solubility-product',title:'Solubility product and common ion effect',
 description:'Dissolve AgCl in water or in NaCl solution and see how the common Cl⁻ ion lowers its solubility.',
 formula:'AgCl ⇌ Ag⁺ + Cl⁻ ;  K_sp = [Ag⁺][Cl⁻] = 1.8 × 10⁻¹⁰ (298 K)',
 observe:'Adding Cl⁻ from NaCl shifts the equilibrium left, so much less AgCl dissolves.',
 tryText:'Compare the solubility of AgCl in pure water and in 0.01 M NaCl.',
 controls:[R('lc','NaCl concentration (log₁₀ M)',-7,-1,.1,-7,'',1)],
 metrics:p=>{const c0=Math.pow(10,p.lc),sv=(-c0+Math.sqrt(c0*c0+4*1.8e-10))/2;return[N('[Cl⁻] from NaCl',c0,'M',3),N('Solubility of AgCl',sv,'mol/L',3),N('In pure water',Math.sqrt(1.8e-10),'mol/L',3)]},
 draw:(c,p,t)=>{const c0=Math.pow(10,p.lc),sv=(-c0+Math.sqrt(c0*c0+4*1.8e-10))/2,s=P3.scene(c,{scale:50,cx:240,cy:262,yaw:.15,pitch:.13}),y0=-1.9;glassBeaker(s,[0,y0,0],1.4,3.2,'#cfe8ff',.72,{alpha:.3});
  for(let i=0;i<9;i++){const a2=hash(i+70)*TAU,rr=hash(i+71)*.8,h2=.28*(1-rr/.9);s.mesh([Math.cos(a2)*rr,y0+.1+h2*.4,Math.sin(a2)*rr],[.22+hash(i+72)*.1,.14+h2,.22+hash(i+73)*.1],'#f1f3f5',{rings:6,segs:8,spec:.5})}
  const nAg=Math.round(clamp(sv/1.34e-5,0,1)*14),nCl=Math.round(clamp((p.lc+7)/6,0,1)*24);
  const mv=(i,k)=>{const u=t*(.5+hash(i+k)*.5)+i*2.1;return[.07*Math.sin(u),.06*Math.cos(u*1.2),.07*Math.sin(u*.8)]};
  const pos=(i,k)=>{const m=mv(i,k);return[(hash(i+k)-.5)*2.1+m[0],y0+.75+hash(i+k+5)*1.15+m[1],(hash(i+k+9)-.5)*1.7+m[2]]};
  for(let i=0;i<nAg;i++)s.ball(pos(i,0),.075,'#ced4da',{spec:.8});
  for(let i=0;i<nCl+nAg;i++)s.ball(pos(i,50),.11,'#51cf66',{spec:.5});
  for(let i=0;i<nCl;i++)s.ball(pos(i,100),.07,'#9775fa',{spec:.6});
  s.callout([.3,y0+.2,.6],'undissolved AgCl (white)','#f8f9fa',55,30);s.callout([-.9,y0+1.7,.6],'Ag⁺ (grey) · Cl⁻ (green)'+(nCl?' · Na⁺ (violet)':''),'#e9f6ff',-20,-60);s.render();tag(c,`solubility = ${f(sv,3)} mol/L`,44,98,C.gold,15)},
 assumption:'Ideal solution, activities equal to concentrations.'});

/* 7 Redox */
const OXN=[['KMnO₄','Mn',7],['K₂Cr₂O₇','Cr',6],['H₂SO₄','S',6],['HNO₃','N',5],['NH₃','N',-3],['H₂O₂','O',-1],['OF₂','O',2],['Na₂S₂O₃','S',2],['Fe₃O₄','Fe',8/3]];
add({...ch(7,'Redox Reactions',IN),id:'chem-oxidation-number',title:'Finding oxidation numbers',
 description:'Pick a compound and see how the oxidation number of the central element is found from the rules.',
 formula:'Sum of oxidation numbers = charge ;  H = +1, O = −2 (except peroxides and OF₂), alkali metals = +1, F = −1',
 observe:'Oxidation numbers can be fractional as averages (Fe₃O₄ gives +8/3); in H₂O₂ oxygen is −1 and in OF₂ it is +2.',
 tryText:'Work out the oxidation number of Cr in K₂Cr₂O₇ before checking.',
 controls:[R('i','Compound',1,9,1,1)],
 metrics:p=>{const [cmp,el,v]=OXN[p.i-1];return[N('Compound',cmp),N('Element',el),N('Oxidation number',cmp==='Na₂S₂O₃'?'+2 (average of the two S)':Number.isInteger(v)?(v>0?'+':'')+v:'+8/3 (average)')]},
 draw:(c,p,t)=>{const z0=292,u=20,d=9,bw=34;Lstage(c);
  // gridlines every unit, gold dashed zero line, glossy 3D bars (front, side, top faces)
  for(let v=-3;v<=8;v++){const y=z0-v*u;Lln(c,52,y,654,y,v?'#ffffff14':'#ffd43b',v?1:1.5,v?[]:[5,4])}Lplaque(c,'0',44,z0,'center',11,'#7a5a00');
  OXN.forEach(([cmp,el,v],i)=>{const x=75+i*64,on=i===p.i-1,col=on?'#ffd43b':'#b197fc',yt=Math.min(z0,z0-v*u),yb=Math.max(z0,z0-v*u),h=yb-yt;c.save();c.shadowColor='#0008';c.shadowBlur=8;c.shadowOffsetX=3;c.shadowOffsetY=4;
   let g=c.createLinearGradient(x,0,x+bw,0);g.addColorStop(0,Lmix(col,'#ffffff',.5));g.addColorStop(.4,col);g.addColorStop(1,Lmix(col,'#000000',.35));c.fillStyle=g;c.fillRect(x,yt,bw,h);c.shadowColor='transparent';
   c.fillStyle=Lmix(col,'#000000',.45);c.beginPath();c.moveTo(x+bw,yt);c.lineTo(x+bw+d,yt-d*.6);c.lineTo(x+bw+d,yb-d*.6);c.lineTo(x+bw,yb);c.fill();c.fillStyle=Lmix(col,'#ffffff',.55);c.beginPath();c.moveTo(x,yt);c.lineTo(x+d,yt-d*.6);c.lineTo(x+bw+d,yt-d*.6);c.lineTo(x+bw,yt);c.fill();c.restore();
   c.save();c.font=(on?'700 13px':'600 12px')+' system-ui,sans-serif';c.textAlign='center';c.fillStyle=on?'#ffd43b':'#cfe6f5';c.fillText(cmp,x+bw/2,382);c.restore();
   if(on){const px=clamp(x+bw/2,95,600);Lnote(c,`ox. no. ${f(v,2)}`,px,130,x+bw/2+d/2,yt-d*.3,'#1f3b57','center',13)}});
  Lplaque(c,'bar height = oxidation number (dashed line = zero)',44,98,'left',13,'#1f3b57')},
 assumption:'Standard IUPAC rules for assigning oxidation numbers.'});

/* 8 Organic basics */
const PENT=[['n-Pentane',36.1],['2-Methylbutane (isopentane)',27.7],['2,2-Dimethylpropane (neopentane)',9.5]];
const TORUS=Array.from({length:13},(_,i)=>{const a=TAU*i/12;return[1.1+.22*Math.cos(a),.12*Math.sin(a)]});
const PENTC={};
// Ball-and-stick pentane isomers with tetrahedral hydrogens (built once per isomer, not per frame).
function pentMol(i){if(PENTC[i])return PENTC[i];const {add,sub,mul,norm,cross}=V,D=.95,HL=.62,C0=[],cc=[],nb=[];
  const link=(a,b)=>{cc.push([a,b]);(nb[a]=nb[a]||[]).push(b);(nb[b]=nb[b]||[]).push(a)};
  const hd=u=>{const k=u.length;if(k===3)return[norm(mul(add(add(u[0],u[1]),u[2]),-1))];if(k===2){const m=norm(mul(add(u[0],u[1]),-1)),n=norm(cross(u[0],u[1]));return[add(mul(m,.577),mul(n,.816)),sub(mul(m,.577),mul(n,.816))]}
    const a=u[0],q=norm(cross(a,Math.abs(a[1])<.9?[0,1,0]:[1,0,0])),r=cross(a,q);return[0,1,2].map(j=>{const g=j*TAU/3;return add(mul(a,-.333),add(mul(q,.943*Math.cos(g)),mul(r,.943*Math.sin(g))))})};
  const zx=D*.83,zy=D*.55;
  if(i===1){for(let k=0;k<5;k++)C0.push([(k-2)*zx,(k%2?zy:0)-.25,0]);for(let k=0;k<4;k++)link(k,k+1)}
  else if(i===2){for(let k=0;k<4;k++)C0.push([(k-1.5)*zx,(k%2?zy:0)-.25,0]);for(let k=0;k<3;k++)link(k,k+1);
    const u=[sub(C0[0],C0[1]),sub(C0[2],C0[1])].map(norm);C0.push(add(C0[1],mul(hd(u)[0],D)));link(1,4)}
  else{C0.push([0,0,0]);const T=[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]];T.forEach((d,k)=>{C0.push(mul(d,D));link(0,k+1)})}
  const pos=C0.slice(),el=C0.map(()=>'C'),hh=[];
  C0.forEach((q,k)=>{const u=(nb[k]||[]).map(j=>norm(sub(C0[j],q)));if(u.length<4)hd(u).forEach(d=>{pos.push(add(q,mul(d,HL)));el.push('H');hh.push([k,pos.length-1])})});
  return PENTC[i]={pos,el,cc,hh,lab:i===3?0:1}}
add({...ch(8,'Organic Chemistry – Some Basic Principles and Techniques','ORGANIC CHEMISTRY'),id:'chem-chain-isomers',title:'Chain isomers of pentane (C₅H₁₂)',
 description:'Compare the three structural isomers of C₅H₁₂ and their boiling points.',
 formula:'Same molecular formula, different carbon skeleton',
 observe:'More branching gives a more compact molecule with less surface contact, so the boiling point falls.',
 tryText:'Which isomer is a gas just above room temperature?',
 controls:[R('i','Isomer',1,3,1,1)],
 metrics:p=>[N('Isomer',PENT[p.i-1][0]),N('Formula','C₅H₁₂'),N('Boiling point',PENT[p.i-1][1],'°C',1)],
 draw:(c,p,t)=>{const sc=Lscene(c,{cx:300,cy:262,k:70,yaw:.3+t*.25,pitch:.28}),m=pentMol(p.i),CL={C:'#6b7480',H:'#f1f3f5'};Lstage(c);
  m.hh.forEach(([a,b])=>sc.stick(m.pos[a],m.pos[b],6,CL[m.el[a]],CL[m.el[b]]));m.cc.forEach(([a,b])=>sc.stick(m.pos[a],m.pos[b],10,CL.C,CL.C));
  m.pos.forEach((q,i)=>sc.ball(q,m.el[i]==='H'?11:19.5,CL[m.el[i]]));sc.run();const l=sc.P(m.pos[m.lab]);
  Lnote(c,`${PENT[p.i-1][0]} — b.p. ${PENT[p.i-1][1]} °C`,666,140,l[0],l[1],'#7a5a00','right');Lplaque(c,'grey: carbon · white: hydrogen (C₅H₁₂)',44,98,'left',13,'#1f3b57')},
 assumption:'Boiling points at 1 atm.'});

/* 9 Hydrocarbons */
add({...ch(9,'Hydrocarbons','ORGANIC CHEMISTRY'),id:'chem-markovnikov',title:'Markovnikov and anti-Markovnikov addition',
 description:'Add HBr to propene with or without peroxide and see where the bromine ends up.',
 formula:'CH₃–CH=CH₂ + HBr → CH₃–CHBr–CH₃ (Markovnikov) ;  with peroxide → CH₃–CH₂–CH₂Br',
 observe:'Without peroxide H adds to the carbon that already has more H atoms (via the more stable 2° carbocation); peroxide reverses this by a free-radical path (Kharasch effect).',
 tryText:'Switch on peroxide. Which product forms now?',
 controls:[S('per','Conditions','no',[['no','HBr alone'],['yes','HBr + peroxide']]),R('prog','Progress',0,100,1,100,'%')],
 metrics:p=>[N('Major product',p.per==='no'?'2-Bromopropane':'1-Bromopropane'),N('Rule',p.per==='no'?'Markovnikov':'Anti-Markovnikov (peroxide effect)'),N('Intermediate',p.per==='no'?'2° carbocation':'2° free radical')],
 draw:(c,p,t)=>{const q=p.prog/100,s=P3.scene(c,{scale:62,cx:250,pitch:.3,yaw:.3}),C1=[-1.2,0,0],C2=[0,.4,0],C3=[1.2,0,0];bond(s,C1,C2);bond(s,C2,C3,q<.5?2:1);[C1,C2,C3].forEach(x=>atom(s,x,'C'));
  const brT=p.per==='no'?C2:C3,hT=p.per==='no'?C3:C2,br=V.add(V.mul([1.5,2.2,0],1-q),V.mul(V.add(brT,[0,.95,.3]),q)),h=V.add(V.mul([2.6,1.2,0],1-q),V.mul(V.add(hT,[0,-.9,.3]),q));atom(s,br,'Br');atom(s,h,'H');if(q>.9){bond(s,brT,br);bond(s,hT,h)}
  s.callout(br,'Br','#c2410c',40,-40);s.callout(C1,'CH₃','#e9f6ff',-50,-40);s.render();tag(c,q>.9?(p.per==='no'?'2-Bromopropane (Markovnikov)':'1-Bromopropane (anti-Markovnikov)'):'adding across the C=C bond',44,98,C.gold,15)},
 assumption:'Product shown is the major one; hydrogens on carbon omitted.'});

add({...ch(9,'Hydrocarbons','ORGANIC CHEMISTRY'),id:'chem-benzene-resonance',title:'Benzene: resonance and equal bonds',
 description:'Flip between the two Kekulé structures and the resonance hybrid of benzene.',
 formula:'C–C (single) 154 pm, C=C (double) 134 pm, benzene C–C 139 pm',
 observe:'All six C–C bonds in benzene are equal (139 pm): the π electrons are delocalised over the ring.',
 tryText:'Compare the bond lengths in a Kekulé structure with the hybrid.',
 controls:[S('v','View','hybrid',[['k1','Kekulé structure I'],['k2','Kekulé structure II'],['hybrid','Resonance hybrid']])],
 metrics:p=>[N('C–C bond length',p.v==='hybrid'?'139 pm (all six)':'154 / 134 pm alternating (hypothetical)'),N('π electrons','6, delocalised'),N('Resonance energy','≈ 150 kJ/mol')],
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:68,cx:250,cy:235,pitch:.5,yaw:t*.2}),R0=1.1,ring=Array.from({length:6},(_,i)=>{const a=TAU*i/6;return[R0*Math.cos(a),0,R0*Math.sin(a)]}),hyb=p.v==='hybrid';
  if(hyb)for(const y of[.4,-.4])s.lathe([0,y,0],TORUS,'#ffd43b',{alpha:.26,segs:28,spec:.6,shine:25});
  ring.forEach((q,i)=>{const nx=ring[(i+1)%6],dbl=hyb?1:((i+(p.v==='k2'?1:0))%2===0)?2:1,h=V.mul(q,1.78);PC.stick(s,q,nx,dbl,{ca:'C',cb:'C',r:.07,gap:.15,side:[0,1,0].map((_,k)=>k===1?0:V.mul(q,1)[k]/R0)});PC.stick(s,q,h,1,{ca:'C',cb:'H',r:.05});atom(s,q,'C');atom(s,h,'H',.95)});
  if(hyb)s.callout([R0*.7,.5,R0*.7],'delocalised π cloud','#ffd43b',60,-60);s.render();tag(c,hyb?'Resonance hybrid: six equal bonds':'Kekulé structure (one contributor)',44,98,C.gold,15)},
 assumption:'Bond lengths from X-ray and electron-diffraction data.'});

done();
})();
