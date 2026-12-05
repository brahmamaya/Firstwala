/* Chemistry pack 1 — NCERT Class 11 (rationalised), chapters 1–9, plus a small molecule kit.
   Data: IUPAC/NCERT values; CPK colours for atoms. */
(() => {
'use strict';
const {R,S,N,f,clamp,cycle,tag,chart,pack,PI,TAU,C}=window.PhysicaLab;
const P3=window.Physica3D,V=P3.vec,{add,done}=pack();
const ch=(no,chapter,group)=>({grade:11,chapterNo:no,chapter,group,subject:'chemistry'});
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
// ---- Molecule kit (CPK colours, radii in scene units) ----
const CPK={H:['#f1f3f5',.17],C:['#495057',.27],N:['#4c6ef5',.26],O:['#fa5252',.26],F:['#94d82d',.24],Cl:['#40c057',.3],Br:['#a5432a',.32],S:['#fcc419',.31],P:['#fd7e14',.3],B:['#ffa8a8',.25],Be:['#c0eb75',.25],Xe:['#4dabf7',.34],Na:['#9775fa',.3],Cu:['#d9844a',.3],Co:['#f090a0',.3],Zn:['#adb5bd',.3],I:['#7048e8',.34],X:['#e9ecef',.26]};
const atom=(s,p,el,k=1,opt={})=>{const [col,r]=CPK[el]||CPK.X;s.ball(p,r*k,col,{spec:.6,...opt});return s};
const bond=(s,a,b,order=1,col='#ced4da',r=.06)=>{const d=V.sub(b,a),n=V.norm(d),side=V.norm(Math.abs(n[1])<.9?V.cross(n,[0,1,0]):V.cross(n,[1,0,0]));if(order===1)s.tube([a,b],r,col,{segs:8});else for(let i=0;i<order;i++){const o=V.mul(side,(i-(order-1)/2)*.13);s.tube([V.add(a,o),V.add(b,o)],r*.75,col,{segs:6})}return s};
const beaker=(s,p,r,h,liq,fill=.7)=>{s.cyl(V.add(p,[0,h/2,0]),[0,1,0],r,h,'#e9f6ff',{alpha:.12,caps:false});s.cyl(V.add(p,[0,h*fill/2,0]),[0,1,0],r*.97,h*fill,liq,{alpha:.45});return s};
// ---- Richer shapes composed from the engine primitives (shared by chem1-4) ----
const tint=(hex,k)=>{const n=parseInt(hex.slice(1,7),16),m=v=>Math.round(v+(255-v)*k).toString(16).padStart(2,'0');return'#'+m(n>>16)+m((n>>8)&255)+m(n&255)};
// Ball-and-stick bond: two tapered halves coloured by the atoms they join; order 2 = parallel sticks, order 3 = three sticks in a triangle.
const stick=(s,a,b,order=1,o={})=>{const d=V.sub(b,a),n=V.norm(d),m=V.add(a,V.mul(d,.5)),r=(o.r||.065)*(order>1?.72:1),ca=tint((CPK[o.ca]||CPK.X)[0],.3),cb=tint((CPK[o.cb]||CPK.X)[0],.3);
  const sd=V.norm(o.side||(Math.abs(n[1])<.9?V.cross(n,[0,1,0]):V.cross(n,[1,0,0]))),w=V.cross(n,sd),g=o.gap||.13,tA=u=>r*(1-.22*u),tB=u=>r*(.78+.22*u);
  for(let i=0;i<order;i++){let off=[0,0,0];if(order===2)off=V.mul(sd,(i-.5)*g);else if(order===3){const q=PI/2+i*TAU/3;off=V.add(V.mul(sd,Math.cos(q)*g*.8),V.mul(w,Math.sin(q)*g*.8))}
    s.tube([V.add(a,off),V.add(m,off)],tA,ca,{segs:8});s.tube([V.add(m,off),V.add(b,off)],tB,cb,{segs:8})}return s};
// Orbital / electron-pair lobe: a translucent teardrop whose narrow end sits at p and points along unit vector u.
const lobe=(s,p,u,len,w,col,alpha=.4,o={})=>{const th=Math.acos(clamp(u[1],-1,1)),ps=Math.atan2(u[0],u[2]);
  s.mesh(V.add(p,V.mul(u,len/2)),[w,len/2,w],col,{alpha,rings:o.rings||8,segs:o.segs||12,rot:[th,ps,0],spec:.5,shape:uu=>{const q=(Math.sin(uu)+1)/2;return .2+1.05*Math.pow(q,.8)}})};
// Lab beaker: thin glass shell with rim, spout-free graduations, liquid with a concave meniscus and a lit surface. liq is #rrggbb.
const glassBeaker=(s,p,r,h,liq,fill=.7,o={})=>{const lh=h*fill,[x,y,z]=p,rr=r*.95,la=o.alpha??.5;
  s.lathe(p,[[.001,.0],[r*.88,0],[r,.07],[r,h],[r*1.05,h+.04]],'#dff3ff',{alpha:.14,segs:o.segs||18,spec:.7,shine:30});
  s.lathe(p,[[.001,0],[rr*.9,0],[rr,.09],[rr,lh-.02],[rr*.99,lh+.05],[rr*.82,lh+.008],[.001,lh]],liq,{alpha:la,segs:o.segs||18,spec:.5,shine:20});
  s.ring([x,y+h+.04,z],[0,1,0],r*1.05,'#ffffffaa',1.4,[],24);s.ring([x,y+lh+.01,z],[0,1,0],rr*.82,'#ffffff44',1,[],24);
  if(o.ticks!==false)for(let i=1;i<=4;i++){const yy=y+h*i*.2,a=1.05,b=a+(i%2?.2:.3);s.seg([x+r*Math.cos(a),yy,z+r*Math.sin(a)],[x+r*Math.cos(b),yy,z+r*Math.sin(b)],'#ffffffcc',1.2)}return s};
window.PhysicaChem={CPK,atom,bond,beaker,hash,tint,stick,lobe,glassBeaker};

/* ---------- 1 Some Basic Concepts of Chemistry ---------- */
const MOL={H2O:['Water',18.02,[['O',0,0,0],['H',.6,.45,0],['H',-.6,.45,0]]],CO2:['Carbon dioxide',44.01,[['C',0,0,0],['O',.75,0,0],['O',-.75,0,0]]],NH3:['Ammonia',17.03,[['N',0,0,0],['H',.55,-.3,.3],['H',-.55,-.3,.3],['H',0,-.3,-.6]]],NaCl:['Sodium chloride',58.44,[['Na',-.4,0,0],['Cl',.4,0,0]]],C6H12O6:['Glucose',180.16,null]};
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

add({...ch(1,'Some Basic Concepts of Chemistry','PHYSICAL CHEMISTRY'),id:'chem-mole-concept',title:'Mole concept: mass, moles and particles',
 description:'Weigh out a substance and convert its mass into moles and into the number of molecules.',
 formula:'n = m / M ;  N = n × Nₐ  (Nₐ = 6.022 × 10²³ mol⁻¹)',
 observe:'Equal numbers of moles contain equal numbers of particles, whatever their masses.',
 tryText:'Take 18 g of water and then 44 g of CO₂. How many molecules does each contain?',
 controls:[S('sub','Substance','H2O',Object.keys(MOL).map(k=>[k,MOL[k][0]+' ('+k.replace(/(\d+)/g,m=>m.split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[d]).join(''))+')'])),R('m','Mass taken',1,200,1,18,'g')],
 metrics:p=>{const M=MOL[p.sub][1],n=p.m/M;return[N('Molar mass',M,'g/mol',2),N('Moles',n,'mol',3),N('Molecules / formula units',n*6.022e23,'',3)]},
 draw:(c,p,t)=>{const M=MOL[p.sub][1],n=p.m/M,s=P3.scene(c,{scale:62,cy:250,cx:290});
  s.box([-1.3,-1.55,0],[2.7,.3,1.9],'#2b3036');s.lathe([-1.3,-1.4,0],[[.001,0],[1.05,0],[1.1,.06],[.95,.16],[.001,.16]],'#ced4da',{spec:.7,shine:30});
  const heap=Math.min(1.0,.3+Math.cbrt(p.m)*.17),hc=p.sub==='NaCl'?'#f8f9fa':p.sub==='C6H12O6'?'#fff3bf':p.sub==='CO2'?'#e9ecef':'#74c0fc';
  s.lathe([-1.3,-1.24,0],[[heap,0],[heap*.8,heap*.28],[heap*.45,heap*.55],[.001,heap*.72]],hc,{alpha:p.sub==='H2O'?.65:undefined,spec:.6,segs:24});
  const geo=MOL[p.sub][2],q=[1.3,.3,0],K=1.7;if(geo){const c0=geo[0];for(const [el,x,y,z] of geo){if(el!==c0[0]||x||y||z)stick(s,q,V.add(q,[x*K,y*K,z*K]),p.sub==='CO2'?2:1,{ca:c0[0],cb:el,side:[0,0,1]})}for(const [el,x,y,z] of geo)atom(s,V.add(q,[x*K,y*K,z*K]),el,1.5)}
  else{const R6=.8,pt=i=>{const a=TAU*i/6;return V.add(q,[R6*Math.cos(a),.18*Math.sin(2*a),R6*Math.sin(a)])},E=i=>i===5?'O':'C';for(let i=0;i<6;i++){stick(s,pt(i),pt(i+1),1,{ca:E(i),cb:E(i+1)});atom(s,pt(i),E(i),1.15)}}
  s.callout([-1.3,-.55,0],`${p.m} g on the balance`,'#e9f6ff',-50,-60);s.callout(V.add(q,[0,1.1,0]),`1 ${p.sub==='NaCl'?'formula unit':'molecule'} (M = ${M} g/mol)`,'#e9f6ff',20,-50);s.render();
  tag(c,`${p.m} g ÷ ${M} g/mol = ${f(n,3)} mol  →  ${f(n*6.022e23,3)} particles`,44,98,C.gold,15)},
 assumption:'Molar masses from IUPAC atomic masses; for NaCl the count is formula units, not molecules.'});

add({...ch(1,'Some Basic Concepts of Chemistry','PHYSICAL CHEMISTRY'),id:'chem-limiting-reagent',title:'Limiting reagent: making water',
 description:'Mix hydrogen and oxygen gas and find which runs out first in 2H₂ + O₂ → 2H₂O.',
 formula:'2 H₂ + O₂ → 2 H₂O ;  n(H₂O) = min(n(H₂), 2 n(O₂))',
 observe:'The reactant that is used up first limits the amount of product; the other is left over in excess.',
 tryText:'Use 4 g H₂ and 16 g O₂. Which one is limiting?',
 controls:[R('h','Hydrogen taken',.5,10,.5,4,'g',1),R('o','Oxygen taken',4,80,1,16,'g'),R('prog','Reaction progress',0,100,1,100,'%')],
 metrics:p=>{const nh=p.h/2.016,no=p.o/32,nw=Math.min(nh,2*no),lim=nh<2*no?'Hydrogen (H₂)':nh>2*no?'Oxygen (O₂)':'Neither (exact ratio)';return[N('Moles H₂',nh,'mol',3),N('Moles O₂',no,'mol',3),N('Limiting reagent',lim),N('Water formed',nw*18.02,'g',2),N('Left over',nh>2*no?`${f((nh-2*no)*2.016,2)} g H₂`:`${f((no-nh/2)*32,2)} g O₂`)]},
 draw:(c,p,t)=>{const nh=p.h/2.016,no=p.o/32,x=Math.min(nh,2*no)*p.prog/100,k=12/Math.max(nh+no,.1),H=Math.round((nh-x)*k),O=Math.round((no-x/2)*k),W=Math.round(x*k),s=P3.scene(c,{scale:74,cx:290,cy:270});s.box([0,0,0],[4,2.6,2],'#e9f6ff',{alpha:.06});
  const bx=[[-2,-1.3,-1],[2,-1.3,-1],[2,1.3,-1],[-2,1.3,-1],[-2,-1.3,1],[2,-1.3,1],[2,1.3,1],[-2,1.3,1]];for(const [i,j] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])s.seg(bx[i],bx[j],'#ffffff44',1);
  let i=0;const spot=()=>{const j=i++;return[-1.6+hash(j)*3.2+.08*Math.sin(t*2+j),-1+hash(j+50)*2,-.7+hash(j+90)*1.4]};
  const di=(q,el,d)=>{const a=V.add(q,[-d,0,0]),b=V.add(q,[d,0,0]);stick(s,a,b,el==='O'?2:1,{ca:el,cb:el,r:.05,gap:.09,side:[0,0,1]});atom(s,a,el,el==='H'?.9:.8);atom(s,b,el,el==='H'?.9:.8)};
  for(let j=0;j<H;j++)di(spot(),'H',.17);for(let j=0;j<O;j++)di(spot(),'O',.23);
  for(let j=0;j<W;j++){const q=spot(),a=V.add(q,[.26,.2,0]),b=V.add(q,[-.26,.2,0]);stick(s,q,a,1,{ca:'O',cb:'H',r:.05});stick(s,q,b,1,{ca:'O',cb:'H',r:.05});atom(s,q,'O',.85);atom(s,a,'H',.8);atom(s,b,'H',.8)}s.render();
  tag(c,'white pairs: H₂   red pairs: O₂   red + 2 white: H₂O  (particles drawn ∝ moles)',44,98,C.muted,13)},
 assumption:'Molar masses H₂ = 2.016 and O₂ = 32.00 g/mol; the reaction is assumed to go to completion.'});

/* ---------- 2 Structure of Atom ---------- */
const ORB={s:[0,'s',()=>1],px:[1,'pₓ',(x,y,z)=>x],py:[1,'p_y',(x,y,z)=>z],pz:[1,'p_z',(x,y,z)=>y],dxy:[2,'d_xy',(x,y,z)=>x*z],dyz:[2,'d_yz',(x,y,z)=>z*y],dxz:[2,'d_xz',(x,y,z)=>x*y],dx2y2:[2,'d_x²−y²',(x,y,z)=>x*x-z*z],dz2:[2,'d_z²',(x,y,z)=>3*y*y-1]};
add({...ch(2,'Structure of Atom','PHYSICAL CHEMISTRY'),id:'chem-orbitals',title:'Shapes of atomic orbitals',
 description:'Pick an orbital and the principal quantum number to see its 3D shape, lobes and nodes.',
 formula:'radial nodes = n − l − 1 ;  angular nodes = l ;  total nodes = n − 1',
 observe:'p orbitals have one nodal plane through the nucleus and d orbitals have two; the two colours show opposite signs of the wave function.',
 tryText:'Compare 2p and 3p: do they have the same shape? How many radial nodes does 3p have?',
 controls:[S('o','Orbital','pz',Object.keys(ORB).map(k=>[k,ORB[k][1]])),R('n','Principal quantum number n',1,4,1,2)],
 metrics:p=>{const l=ORB[p.o][0],ok=p.n>l;return ok?[N('Orbital',`${p.n}${ORB[p.o][1]}`),N('Quantum numbers',`n = ${p.n}, l = ${l}`),N('Radial nodes',p.n-l-1,'',0),N('Angular nodes',l,'',0)]:[N('Orbital','Not allowed'),N('Reason',`l = ${l} needs n ≥ ${l+1}`)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:58,yaw:t*.25,pitch:.3,cy:290}),[l,,fn]=ORB[p.o],ok=p.n>l;s.axes(1.9,[0,0,0]);s.label([2.15,0,0],'x',C.red,12);
  if(ok){const g=(u,v)=>{const x=Math.cos(u)*Math.cos(v),y=Math.sin(u),z=Math.cos(u)*Math.sin(v);return fn(x,y,z)},R0=.7+p.n*.25;
   s.mesh([0,0,0],R0*1.6,(a,b)=>g(-PI/2+PI*a,TAU*b)>=0?'#4dabf7':'#ff6b6b',{rings:34,segs:44,alpha:.62,spec:.6,shine:24,shape:(u,v)=>Math.max(.02,Math.abs(g(u,v)))**(l?1:1)*(l===2&&p.o==='dz2'?.55:1)});
   for(let k=1;k<=p.n-l-1;k++)s.ring([0,0,0],[0,1,0],R0*1.6*k/(p.n-l)*.55,'#ffd43b',1.5,[4,4]);s.ball([0,0,0],.06,'#e9f6ff',{flat:true,lift:5});s.callout([0,0,0],'nucleus','#e9f6ff',-70,0);
   if(p.n-l-1>0)s.callout([R0*1.6/(p.n-l)*.55,0,0],`${p.n-l-1} radial node${p.n-l-1>1?'s':''} (dashed)`,'#ffd43b',60,50);s.render();tag(c,`${p.n}${ORB[p.o][1]}: blue (+) and red (−) lobes`,44,98,C.gold,15)}
  else{s.render();tag(c,`${p.n}${ORB[p.o][1]} does not exist: l must be less than n`,44,98,C.red,15)}},
 assumption:'Angular shapes are drawn from the real spherical harmonics; radial nodes are shown as dashed spheres (rings) for counting only.'});

const SUBS=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6]];
const SYM='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
function config(Z){let e=Z;const out=SUBS.map(([n,c])=>{const k=Math.min(c,e);e-=k;return[n,k]});if(Z===24){out[5][1]=1;out[6][1]=5}if(Z===29){out[5][1]=1;out[6][1]=10}return out.filter(x=>x[1]>0)}
const unpaired=cfg=>cfg.reduce((u,[n,k])=>{const box=n.endsWith('s')?1:n.endsWith('p')?3:5;return u+(k<=box?k:2*box-k)},0);
add({...ch(2,'Structure of Atom','PHYSICAL CHEMISTRY'),id:'chem-electron-configuration',title:'Electronic configuration (Aufbau, Pauli, Hund)',
 description:'Fill electrons into orbitals for elements 1–36 and see unpaired electrons, including the exceptions Cr and Cu.',
 formula:'Order: 1s < 2s < 2p < 3s < 3p < 4s < 3d < 4p  (n + l rule)',
 observe:'Cr (3d⁵4s¹) and Cu (3d¹⁰4s¹) break the simple order because half-filled and completely filled d subshells are extra stable.',
 tryText:'Compare Cr (24) with Mn (25) and Cu (29) with Zn (30).',
 controls:[R('Z','Atomic number Z',1,36,1,24)],
 metrics:p=>{const cfg=config(p.Z),sup=k=>String(k).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');return[N('Element',`${SYM[p.Z-1]} (Z = ${p.Z})`),N('Configuration',cfg.map(([n,k])=>n+sup(k)).join(' ')),N('Unpaired electrons',unpaired(cfg),'',0),N('Magnetic',unpaired(cfg)?'Paramagnetic':'Diamagnetic')]},
 draw:(c,p,t)=>{const cfg=config(p.Z),E={'1s':0,'2s':1,'2p':1.6,'3s':2.5,'3p':3.1,'4s':3.8,'3d':4.3,'4p':5.0},Y=n=>385-E[n]*47,ink='#e9f6ff';Lstage(c);
  // energy axis, one glass box per orbital with spin arrows (yellow up, blue down)
  Lln(c,46,398,46,128,'#7fa6c2',2);c.save();c.fillStyle='#7fa6c2';c.beginPath();c.moveTo(46,120);c.lineTo(40,132);c.lineTo(52,132);c.fill();c.restore();
  SUBS.forEach(([n,cap])=>{const box=cap/2,y=Y(n),have=(cfg.find(x=>x[0]===n)||[0,0])[1];c.save();c.font='700 13px system-ui,sans-serif';c.fillStyle=have?ink:'#6f8ea6';c.fillText(n,60,y+4.5);
   for(let b=0;b<box;b++){const x=100+b*36,g=c.createLinearGradient(0,y-10,0,y+10);g.addColorStop(0,have?'#3b6a8a':'#1e3a50');g.addColorStop(1,have?'#1f4560':'#12293a');c.shadowColor='#0008';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle=g;c.beginPath();c.roundRect(x,y-10,30,20,4);c.fill();c.shadowColor='transparent';c.strokeStyle=have?'#5fd6cc':'#2c4a60';c.lineWidth=1.5;c.stroke();c.fillStyle='#ffffff22';c.fillRect(x+3,y-8,24,3);
    const ups=Math.min(have,box),downs=Math.max(0,have-box);c.lineCap='round';c.lineWidth=3;
    if(b<ups){c.strokeStyle=c.fillStyle='#ffd43b';c.shadowColor='#ffd43b';c.shadowBlur=6;c.beginPath();c.moveTo(x+9,y+7);c.lineTo(x+9,y-6);c.stroke();c.beginPath();c.moveTo(x+9,y-9);c.lineTo(x+4.5,y-3);c.lineTo(x+13.5,y-3);c.fill()}
    if(b<downs){c.strokeStyle=c.fillStyle='#74c0fc';c.shadowColor='#74c0fc';c.shadowBlur=6;c.beginPath();c.moveTo(x+21,y-7);c.lineTo(x+21,y+6);c.stroke();c.beginPath();c.moveTo(x+21,y+9);c.lineTo(x+16.5,y+3);c.lineTo(x+25.5,y+3);c.fill()}}c.restore()});
  // the same electrons as a shell model: nucleus and rings 1-4, electrons orbit slowly
  const ne=[0,0,0,0,0];cfg.forEach(([n,k])=>ne[+n[0]]+=k);for(let n=1;n<=4;n++){const R0=22+n*20;c.save();c.strokeStyle='#7fa6c288';c.lineWidth=1.2;c.beginPath();c.arc(520,262,R0,0,TAU);c.stroke();c.restore();
   for(let i=0;i<ne[n];i++){const a=i*TAU/ne[n]+t*1.1/n+n;Lball(c,520+R0*Math.cos(a),262+R0*Math.sin(a),4.5,'#ffd43b')}}
  Lball(c,520,262,15,'#ff8f6b');c.save();c.font='700 12px system-ui,sans-serif';c.textAlign='center';c.fillStyle='#3b1405';c.fillText(SYM[p.Z-1],520,266);c.restore();
  Lnote(c,'3d fills after 4s',305,168,278,Y('3d'),'#1f3b57');Lplaque(c,`${SYM[p.Z-1]}: yellow ↑ spin-up · blue ↓ spin-down (Hund: singles first)`,44,98,'left',13,'#7a5a00')},
 assumption:'Ground-state configurations of neutral atoms; boxes are energy-ordered for filling, not to scale.'});

/* ---------- 3 Classification of Elements and Periodicity ---------- */
const PT={IE:[1312,2372,520,899,801,1086,1402,1314,1681,2081,496,738,578,787,1012,1000,1251,1521,419,590,633,659,651,653,717,762,760,737,745,906,579,762,947,941,1140,1351],
  R:[31,28,128,96,84,76,71,66,57,58,166,141,121,111,107,105,102,106,203,176,170,160,153,139,139,132,126,124,132,122,122,120,119,120,120,116],
  EN:[2.20,0,.98,1.57,2.04,2.55,3.04,3.44,3.98,0,.93,1.31,1.61,1.90,2.19,2.58,3.16,0,.82,1.00,1.36,1.54,1.63,1.66,1.55,1.83,1.88,1.91,1.90,1.65,1.81,2.01,2.18,2.55,2.96,3.00]};
const pos=Z=>{if(Z<=2)return[1,Z===1?1:18];if(Z<=10)return[2,Z<=4?Z-2:Z+8];if(Z<=18)return[3,Z<=12?Z-10:Z];return[4,Z-18]};
add({...ch(3,'Classification of Elements and Periodicity in Properties','INORGANIC CHEMISTRY'),id:'chem-periodic-trends',title:'Periodic trends',
 description:'Raise the first 36 elements as bars to compare atomic radius, ionisation enthalpy or electronegativity across periods and down groups.',
 formula:'Across a period: radius ↓, ionisation enthalpy ↑, electronegativity ↑ ;  down a group: the reverse',
 observe:'Noble gases have the highest ionisation enthalpies; alkali metals the lowest. Radius shrinks across a period as nuclear charge rises.',
 tryText:'Why is the ionisation enthalpy of N higher than that of O?',
 controls:[S('prop','Property','IE',[['IE','First ionisation enthalpy'],['R','Covalent radius'],['EN','Electronegativity (Pauling)']]),R('Z','Highlight element Z',1,36,1,7)],
 metrics:p=>{const v=PT[p.prop][p.Z-1],u={IE:'kJ/mol',R:'pm',EN:''}[p.prop],[per,gr]=pos(p.Z);return[N('Element',`${SYM[p.Z-1]} (Z = ${p.Z})`),N('Period, group',`${per}, ${gr}`),N({IE:'Ionisation enthalpy',R:'Covalent radius',EN:'Electronegativity'}[p.prop],p.prop==='EN'&&!v?'not defined':`${v} ${u}`)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:40,pitch:.38,yaw:-.22,cx:290,cy:290}),mx={IE:2400,R:210,EN:4}[p.prop],cols={IE:'#ffa94d',R:'#4dabf7',EN:'#69db7c'}[p.prop];
  for(let Z=1;Z<=36;Z++){const [per,gr]=pos(Z),x=-4.25+(gr-1)*.5,z=-1.4+(per-1)*1.0,v=PT[p.prop][Z-1],h=Math.max(.04,v/mx*3),on=Z===p.Z;s.box([x,h/2,z],[.4,h,.5],on?'#ffd43b':cols,{stroke:'#00000033',spec:.5});s.engrave([x,h+.06,z+.27],SYM[Z-1],on?'#ffd43b':'#e9f6ff',9,9e5)}
  const [per,gr]=pos(p.Z),v=PT[p.prop][p.Z-1];s.callout([-4.25+(gr-1)*.5,Math.max(.04,v/mx*3),-1.4+(per-1)*1.0],`${SYM[p.Z-1]}: ${p.prop==='EN'&&!v?'—':v+' '+({IE:'kJ/mol',R:'pm',EN:''}[p.prop])}`,'#ffd43b',40,-60);
  s.box([0,-.04,.1],[9.4,.06,4.2],'#1c3040',{alpha:.5});s.label([-4.4,0,-1.9],'group 1',C.muted,11);s.label([4.25,0,-1.9],'18',C.muted,11);s.render();tag(c,'bar height = property value · rows = periods 1–4',44,98,C.muted,13)},
 assumption:'Ionisation enthalpies (kJ/mol) and Pauling electronegativities from standard tables; covalent radii from Cordero et al. (2008). Pauling electronegativities are not defined for He, Ne and Ar (shown as 0); Kr is given as 3.00.'});

/* ---------- 4 Chemical Bonding and Molecular Structure ---------- */
const VS={'2,0':['Linear','BeCl₂',180],'3,0':['Trigonal planar','BF₃',120],'2,1':['Bent (V-shape)','SO₂',119.5],'4,0':['Tetrahedral','CH₄',109.5],'3,1':['Trigonal pyramidal','NH₃',107],'2,2':['Bent (V-shape)','H₂O',104.5],'5,0':['Trigonal bipyramidal','PCl₅','90, 120'],'4,1':['See-saw','SF₄','~102, ~173'],'3,2':['T-shape','ClF₃','~87.5'],'2,3':['Linear','XeF₂',180],'6,0':['Octahedral','SF₆',90],'5,1':['Square pyramidal','BrF₅','~84.8'],'4,2':['Square planar','XeF₄',90]};
const VSEL={'2,0':['Be','Cl'],'3,0':['B','F'],'2,1':['S','O'],'4,0':['C','H'],'3,1':['N','H'],'2,2':['O','H'],'5,0':['P','Cl'],'4,1':['S','F'],'3,2':['Cl','F'],'2,3':['Xe','F'],'6,0':['S','F'],'5,1':['Br','F'],'4,2':['Xe','F']};
const DIRS={2:[[1,0,0],[-1,0,0]],3:[[1,0,0],[-.5,0,.866],[-.5,0,-.866]],4:[[0,1,0],[.943,-.333,0],[-.471,-.333,.816],[-.471,-.333,-.816]],5:[[0,1,0],[0,-1,0],[1,0,0],[-.5,0,.866],[-.5,0,-.866]],6:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]};
// Which electron-pair directions hold lone pairs (equatorial first in trigonal bipyramid; trans in octahedron).
const LPS={'2,1':[2],'3,1':[0],'2,2':[0,1],'4,1':[2],'3,2':[3,4],'2,3':[2,3,4],'5,1':[3],'4,2':[2,3]};
add({...ch(4,'Chemical Bonding and Molecular Structure','PHYSICAL CHEMISTRY'),id:'chem-vsepr',title:'VSEPR: shapes of molecules',
 description:'Choose the numbers of bond pairs and lone pairs around the central atom and see the molecular shape.',
 formula:'Repulsion: lone pair–lone pair > lone pair–bond pair > bond pair–bond pair',
 observe:'Lone pairs take up more room, squeezing bond angles: CH₄ 109.5°, NH₃ 107°, H₂O 104.5°.',
 tryText:'Keep four electron pairs and change lone pairs from 0 to 2.',
 controls:[R('bp','Bond pairs',2,6,1,4),R('lp','Lone pairs',0,3,1,0)],
 metrics:p=>{const d=VS[`${p.bp},${p.lp}`];return d?[N('Electron pairs',p.bp+p.lp,'',0),N('Shape',d[0]),N('Example',d[1]),N('Bond angle',`${d[2]}°`)]:[N('Combination','Not a common VSEPR case'),N('Try',`total pairs 2–6 (now ${p.bp+p.lp})`)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:70,yaw:t*.3,pitch:.25}),key=`${p.bp},${p.lp}`,d=VS[key],tot=p.bp+p.lp,el=VSEL[key]||['X','F'],L=el[1]==='H'?1.05:1.3;atom(s,[0,0,0],el[0],el[0]==='C'||el[0]==='N'||el[0]==='O'||el[0]==='B'||el[0]==='Be'?1.5:1.2,{});
  if(d){const dirs=DIRS[tot],lp=LPS[key]||[];dirs.forEach((u,i)=>{if(lp.includes(i)){lobe(s,[0,0,0],u,1,.37,'#b197fc',.45,{rings:7,segs:12});const sd=V.norm(V.cross(u,[.3,.7,.2]));s.ball(V.add(V.mul(u,.72),V.mul(sd,.1)),.05,'#f8f0ff',{flat:true});s.ball(V.sub(V.mul(u,.72),V.mul(sd,.1)),.05,'#f8f0ff',{flat:true})}
    else{const q=V.mul(u,L);stick(s,[0,0,0],q,1,{ca:el[0],cb:el[1]});atom(s,q,el[1],el[1]==='H'?1.15:1.05)}});
   if(lp.length)s.callout(V.mul(dirs[lp[0]],.7),'lone pair','#b197fc',60,-50);s.callout([0,0,0],`central ${el[0]}`,'#e9ecef',70,-55);s.render();tag(c,`${d[0]} — e.g. ${d[1]}, angle ${d[2]}°`,44,98,C.gold,15)}
  else{s.render();tag(c,'Choose 2–6 electron pairs (bond + lone)',44,98,C.red,15)}},
 assumption:'Ideal electron-pair geometries; real angles for lone-pair molecules from NCERT.'});

const MO={H2:2,He2:4,Li2:6,Be2:8,B2:10,C2:12,N2:14,O2:16,F2:18,Ne2:20};
function moFill(nel,heavy){const order=heavy?[['σ1s',2],['σ*1s',2],['σ2s',2],['σ*2s',2],['σ2p',2],['π2p',4],['π*2p',4],['σ*2p',2]]:[['σ1s',2],['σ*1s',2],['σ2s',2],['σ*2s',2],['π2p',4],['σ2p',2],['π*2p',4],['σ*2p',2]];let e=nel;return order.map(([n,cp])=>{const k=Math.min(cp,e);e-=k;return[n,cp,k]})}
add({...ch(4,'Chemical Bonding and Molecular Structure','PHYSICAL CHEMISTRY'),id:'chem-mo-diagram',title:'Molecular orbitals: bond order and magnetism',
 description:'Fill electrons into the molecular orbitals of homonuclear diatomic molecules from H₂ to Ne₂.',
 formula:'Bond order = ½ (N_b − N_a)',
 observe:'O₂ has two unpaired electrons in π* orbitals and is paramagnetic, which Lewis structures cannot explain.',
 tryText:'Which molecules have a bond order of zero and therefore do not exist?',
 controls:[S('m','Molecule','O2',Object.keys(MO).map(k=>[k,k.replace('2','₂')]))],
 metrics:p=>{const heavy=['O2','F2','Ne2'].includes(p.m),fl=moFill(MO[p.m],heavy),nb=fl.filter(x=>!x[0].includes('*')).reduce((a,x)=>a+x[2],0),na=fl.filter(x=>x[0].includes('*')).reduce((a,x)=>a+x[2],0),bo=(nb-na)/2,unp=fl.reduce((u,[n,cp,k])=>u+(cp===4?(k<=2?k:4-k):k===1?1:0),0);
  return[N('Electrons',MO[p.m],'',0),N('Bond order',bo,'',1),N('Unpaired electrons',unp,'',0),N('Magnetic',unp?'Paramagnetic':'Diamagnetic'),N('Exists?',bo>0?'Yes':'No (bond order 0)')]},
 draw:(c,p,t)=>{const heavy=['O2','F2','Ne2'].includes(p.m),fl=moFill(MO[p.m],heavy),s=P3.scene(c,{scale:44,pitch:.04,cx:270,cy:272});
  fl.forEach(([n,cp,k],i)=>{const y=-2.5+i*.72,anti=n.includes('*'),boxes=cp/2;s.label([-(boxes-1)*.45-.55,y,0],n,anti?'#ff8787':'#69db7c',13,'right');for(let b=0;b<boxes;b++){const x=(b-(boxes-1)/2)*.9;s.box([x,y,0],[.8,.1,.1],anti?'#e03131':'#2f9e44',{spec:.5});const inBox=cp===4?(k<=2?(b<k?1:0):(b<k-2?2:1)):k;
   if(inBox>=1)s.arrow([x-.13,y-.25,.1],[x-.13,y+.25,.1],'#ffd43b',2.5,6);if(inBox>=2)s.arrow([x+.13,y+.25,.1],[x+.13,y-.25,.1],'#74c0fc',2.5,6)}});
  s.callout([.9,-2.5+5*.72,0],heavy?'σ2p below π2p (O₂, F₂, Ne₂)':'π2p below σ2p (up to N₂)','#e9f6ff',60,-20);s.render();tag(c,'green: bonding · red: antibonding (*)',44,98,C.muted,13)},
 assumption:'Standard NCERT MO energy orders: s–p mixing puts π2p below σ2p up to N₂.'});

/* ---------- 5 Thermodynamics ---------- */
add({...ch(5,'Thermodynamics','PHYSICAL CHEMISTRY'),id:'chem-gibbs',title:'Gibbs energy and spontaneity',
 description:'Set ΔH and ΔS for a reaction and change the temperature to see when it becomes spontaneous.',
 formula:'ΔG = ΔH − TΔS ;  spontaneous if ΔG < 0 ;  crossover T = ΔH/ΔS',
 observe:'When ΔH and ΔS have the same sign, temperature decides spontaneity.',
 tryText:'Melting of ice: ΔH = +6.0 kJ/mol, ΔS = +22 J/(K·mol). Where is the crossover temperature?',
 controls:[R('H','ΔH',-100,100,1,6,'kJ/mol'),R('S','ΔS',-200,200,1,22,'J/(K·mol)'),R('T','Temperature',100,600,1,298,'K')],
 metrics:p=>{const G=p.H-p.T*p.S/1000,Tc=p.S!==0?p.H*1000/p.S:NaN;return[N('ΔG',G,'kJ/mol',2),N('Spontaneous?',G<0?'Yes':G>0?'No':'At equilibrium'),N('Crossover temperature',Number.isFinite(Tc)&&Tc>0?`${f(Tc,1)} K`:'none (same at all T)')]},
 draw:(c,p,t)=>{const G=p.H-p.T*p.S/1000,s=P3.scene(c,{scale:62,cx:250,cy:285,pitch:.05}),hR=clamp(G/40,-1.8,1.8);s.box([0,-1.75,0],[5,.1,1],'#29475b');
  const path=Array.from({length:41},(_,i)=>{const x=-2.2+4.4*i/40,u=Math.max(0,x/2.2);return[x,-.6+.5*Math.exp(-((x)**2)*6)+hR*u*u*(3-2*u),0]});s.tube(path,.08,'#ced4da',{segs:10,spec:.7});
  const q=G<0?cycle(t*.25,1):0,ball=path[Math.min(40,Math.round(q*40))];s.ball(V.add(ball,[0,.25,0]),.22,G<0?'#69db7c':'#ff6b6b',{glow:G<0});s.callout(path[0],'reactants','#e9f6ff',-30,-60);s.callout(path[40],`products (ΔG = ${f(G,1)} kJ/mol)`,G<0?'#69db7c':'#ff8787',-10,G<0?62:-60);s.render();
  chart(c,420,96,236,170,{title:'ΔG vs T',xl:'T (K)',xmin:100,xmax:600,ymin:-120,ymax:120,series:[{fn:T=>p.H-T*p.S/1000,col:C.gold},{fn:()=>0,col:'#8ca6b9',dash:[4,4]}],marker:[p.T,G]})},
 assumption:'ΔH and ΔS are taken as independent of temperature over this range.'});

/* ---------- 6 Equilibrium ---------- */
add({...ch(6,'Equilibrium','PHYSICAL CHEMISTRY'),id:'chem-le-chatelier',title:'Le Chatelier’s principle (Haber process)',
 description:'Disturb N₂ + 3H₂ ⇌ 2NH₃ by changing pressure, temperature or adding reactant and watch the equilibrium shift.',
 formula:'N₂ + 3H₂ ⇌ 2NH₃ ;  ΔH = −92.4 kJ/mol',
 observe:'Higher pressure and lower temperature favour ammonia; adding N₂ also shifts the equilibrium to the right.',
 tryText:'Raise the temperature from 500 K to 800 K. Does the yield of NH₃ rise or fall?',
 controls:[R('P','Pressure',50,300,10,200,'atm'),R('T','Temperature',500,900,10,700,'K'),R('n2','Extra N₂ added',0,2,.1,0,'×')],
 metrics:p=>{const r=haber(p);return[N('NH₃ in mixture',r.y*100,'%',1),N('NH₃ formed per 1 N₂ + 3 H₂ fed',2*r.x,'mol',3),N('Shift (vs 200 atm, 700 K, no extra N₂)',r.dir),N('Effect of temperature','Exothermic: heat lowers K')]},
 draw:(c,p,t)=>{const r=haber(p),s=P3.scene(c,{scale:52,cx:250,cy:250,yaw:.5+.12*Math.sin(t*.2),pitch:.07}),H=2.4*Math.cbrt(200/p.P),R0=1.4,hot=clamp((p.T-500)/400,0,1),y0=-1.9;
  s.cyl([0,y0-.1,0],[0,1,0],R0*1.12,.2,'#495057',{spec:.5});s.cyl([0,y0+.02,0],[0,1,0],R0*1.02,.04,`#ff${Math.round(150-110*hot).toString(16).padStart(2,'0')}${Math.round(80-60*hot).toString(16).padStart(2,'0')}`,{alpha:.25+.6*hot,flat:true});
  s.lathe([0,y0,0],[[R0,.0],[R0,H+.12]],'#dff3ff',{alpha:.12+.08*hot,segs:20,spec:.8,shine:30});
  s.cyl([0,y0+H+.05,0],[0,1,0],R0*.98,.14,'#868e96',{spec:.8});s.cyl([0,y0+H+.7,0],[0,1,0],.1,1.2,'#adb5bd',{spec:.7});s.cyl([0,y0+H+1.35,0],[0,1,0],.42,.16,'#868e96',{spec:.6});
  s.ring([0,y0+H+.12,0],[0,1,0],R0,'#ffffffaa',1.2,[],24);
  const tot=34,nA=Math.round(r.y*tot),nN=Math.round((1-r.y)*tot*(.25+.1*p.n2)/(1+.1*p.n2)),nH=tot-nA-nN,sp=.5+.7*hot;let i=0;
  const spot=()=>{const j=i++,a=hash(j*5+2)*TAU+t*sp*(hash(j+9)-.5)*1.2,rr=Math.sqrt(hash(j*3+71))*(R0-.35);return[rr*Math.cos(a)+.1*Math.sin(t*2.6*sp+j),y0+.3+(H-.5)*hash(j+140)+.12*Math.sin(t*2.2*sp+j*1.7),rr*Math.sin(a)]},
   rot=(j,u,v)=>{const a=t*.8*sp*(hash(j+3)>.5?1:-1)+j;return[u*Math.cos(a),v,u*Math.sin(a)]};
  for(let j=0;j<nN;j++){const q=spot(),a=V.add(q,rot(j,-.13,0)),b=V.add(q,rot(j,.13,0));s.ball(a,.17,'#4c6ef5',{spec:.6});s.ball(b,.17,'#4c6ef5',{spec:.6});stick(s,a,b,3,{r:.045,gap:.07,ca:'N',cb:'N'})}
  for(let j=0;j<nH;j++){const q=spot(),a=V.add(q,rot(j,-.1,0)),b=V.add(q,rot(j,.1,0));s.ball(a,.11,'#f1f3f5',{spec:.6});s.ball(b,.11,'#f1f3f5',{spec:.6});s.tube([a,b],.04,'#dee2e6',{segs:6})}
  for(let j=0;j<nA;j++){const q=spot();atom(s,q,'N',.72);for(let k=0;k<3;k++){const a=TAU*k/3+t*.7+j,h=V.add(q,[.2*Math.cos(a),-.12,.2*Math.sin(a)]);s.tube([q,h],.035,'#ced4da',{segs:5});s.ball(h,.1,'#f1f3f5',{spec:.6})}}
  s.callout([R0,y0+H*.6,0],`${p.P} atm, ${p.T} K`,'#e9f6ff',40,-50);s.render();tag(c,'blue pairs: N₂ · white pairs: H₂ · blue + 3 white: NH₃',44,98,C.muted,13)},
 assumption:'Equilibrium yield from Kp(T) = exp(−ΔG°/RT) with ΔH° = −92.4 kJ/mol and ΔS° = −198 J/(K·mol); ideal gases, stoichiometric feed.'});
function haber(p){const Kp=Math.exp(-(-92400-p.T*(-198.3))/(8.314*p.T)),solve=P=>{let lo=0,hi=.999;for(let k=0;k<60;k++){const x=(lo+hi)/2,n=4-2*x,yN=(1+p.n2-x)/(n+p.n2),yH=(3-3*x)/(n+p.n2),yA=2*x/(n+p.n2),Q=yA*yA/(yN*yH**3*P*P);if(Q<Kp)lo=x;else hi=x}const x=(lo+hi)/2;X=x;return 2*x/(4-2*x+p.n2)};let X=0;const y=solve(p.P),y0=(()=>{const q={...p,P:200,T:700,n2:0};const K0=Math.exp(-(-92400-700*(-198.3))/(8.314*700));let lo=0,hi=.999;for(let k=0;k<60;k++){const x=(lo+hi)/2,n=4-2*x,Q=(2*x/n)**2/((1-x)/n*((3-3*x)/n)**3*40000);if(Q<K0)lo=x;else hi=x}return(lo+hi)/2})();return{y,x:X,dir:X>y0+.003?'Towards NH₃ (right)':X<y0-.003?'Towards N₂ + H₂ (left)':'No change'}}

add({...ch(6,'Equilibrium','PHYSICAL CHEMISTRY'),id:'chem-ph',title:'pH of acids and bases',
 description:'Choose an acid or base and its concentration; see the pH, the indicator colour and the ions in solution.',
 formula:'pH = −log[H₃O⁺] ;  weak acid: [H₃O⁺] ≈ √(K_a c) ;  pH + pOH = 14 (298 K)',
 observe:'A tenfold dilution of a strong acid raises pH by one unit; a weak acid at the same concentration has a higher pH.',
 tryText:'Compare 0.1 M HCl with 0.1 M acetic acid.',
 controls:[S('k','Solute','HCl',[['HCl','Hydrochloric acid (strong)'],['AcOH','Acetic acid (weak, Kₐ 1.8×10⁻⁵)'],['NaOH','Sodium hydroxide (strong base)'],['NH3','Ammonia (weak base, K_b 1.8×10⁻⁵)']]),R('lc','Concentration (log₁₀ M)',-6,0,.1,-1,'',1)],
 metrics:p=>{const r=ph(p);return[N('Concentration',Math.pow(10,p.lc),'M',4),N('[H₃O⁺]',r.h,'M',3),N('pH',r.pH,'',2),N('Nature',r.pH<6.99?'Acidic':r.pH>7.01?'Basic':'Neutral')]},
 draw:(c,p,t)=>{const r=ph(p),IND=['#e03131','#f76707','#fab005','#94d82d','#2f9e44','#1c7ed6','#5f3dc4'],col=IND[Math.min(6,Math.floor(clamp(r.pH,0,14)/14*7))],bx=215,by=165,bw=170,bh=200,bot=by+bh;Lbench(c);const ly2=Lbeaker(c,bx,by,bw,bh,col,.75);
  // H3O+ (red) and OH- (blue) ions, count follows log concentration, drifting slowly
  const nH=Math.round(clamp(8+Math.log10(r.h)*1.5,0,14)),nOH=Math.round(clamp(8+Math.log10(1e-14/r.h)*1.5,0,14)),ion=(i,s,cl)=>{const x=bx+bw/2+(hash(i+s)-.5)*(bw-40)+4*Math.sin(t*1.3+i*2.1),y=ly2+18+hash(i+s+9)*(bot-ly2-40)+4*Math.cos(t*1.1+i);Lball(c,x,y,5.5,cl);c.strokeStyle='#ffffffcc';c.lineWidth=1;c.beginPath();c.arc(x,y,5.5,0,TAU);c.stroke()};
  for(let i=0;i<nH;i++)ion(i,0,'#ff6b6b');for(let i=0;i<nOH;i++)ion(i,40,'#4dabf7');
  // glass pH electrode in the liquid, cable draped over to a meter showing the same pH
  const px=335,gx=c.createLinearGradient(px-5,0,px+5,0);gx.addColorStop(0,'#cfe9ee99');gx.addColorStop(.4,'#ffffffcc');gx.addColorStop(1,'#9fc4cc99');c.save();c.fillStyle=gx;c.strokeStyle='#7ea6af';c.beginPath();c.roundRect(px-5,128,10,by+bh-52-128,4);c.fill();c.stroke();c.fillStyle='#2b2f33';c.beginPath();c.roundRect(px-7,122,14,24,3);c.fill();c.beginPath();c.ellipse(px,by+bh-50,8,11,0,0,TAU);c.fillStyle='#e9f6f8cc';c.fill();c.stroke();c.restore();
  const bz=u=>{const m=1-u;return[m*m*m*335+3*m*m*u*335+3*m*u*u*110+u*u*u*110,m*m*m*124+3*m*m*u*88+3*m*u*u*150+u*u*u*292]};Lcable(c,Array.from({length:21},(_,i)=>bz(i/20)),'#2b2f33',4);
  c.save();c.shadowColor='#0007';c.shadowBlur=10;c.shadowOffsetY=5;let g=c.createLinearGradient(0,290,0,372);g.addColorStop(0,'#5a6168');g.addColorStop(1,'#2b3036');c.fillStyle=g;c.beginPath();c.roundRect(48,290,124,82,8);c.fill();c.shadowColor='transparent';g=c.createLinearGradient(0,300,0,334);g.addColorStop(0,'#0b3d2e');g.addColorStop(1,'#146348');c.fillStyle=g;c.beginPath();c.roundRect(58,300,104,36,4);c.fill();c.strokeStyle='#111';c.stroke();c.font='700 20px ui-monospace,monospace';c.textAlign='center';c.fillStyle='#69db7c';c.fillText(`pH ${f(r.pH,2)}`,110,325);for(let i=0;i<3;i++)Lball(c,72+i*38,354,6,'#8d949b');c.restore();
  // universal-indicator scale (pH 0 at the bottom) with a pointer
  for(let i=0;i<=14;i++){const y=372-16*i-8,k=IND[Math.max(0,Math.min(6,Math.floor(i/14*7-1e-9)))],g=c.createLinearGradient(520,0,548,0);g.addColorStop(0,Lmix(k,'#ffffff',.35));g.addColorStop(1,Lmix(k,'#000000',.25));c.fillStyle=g;c.fillRect(520,y,28,16)}
  c.save();c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(520,148,28,232);c.fillStyle='#fff';const ay=372-16*clamp(r.pH,0,14);c.beginPath();c.moveTo(517,ay);c.lineTo(504,ay-7);c.lineTo(504,ay+7);c.fill();c.restore();
  Lplaque(c,`pH ${f(r.pH,2)}`,498,ay,'right',13,'#1f3b57');for(const v of[0,7,14])Lplaque(c,String(v),560,380-16*v-8+1,'left',11,'#1f3b57');
  Lplaque(c,'universal indicator colour',534,122,'center',12,Lmix(col,'#000000',.35));Lplaque(c,'red: H₃O⁺ · blue: OH⁻ (number ∝ log concentration)',44,98,'left',13,'#1f3b57')},
 assumption:'25 °C, K_w = 1.0 × 10⁻¹⁴; water’s own ions included so very dilute solutions approach pH 7.'});
function ph(p){const c0=Math.pow(10,p.lc),Kw=1e-14,K=1.8e-5,wat=x=>(x+Math.sqrt(x*x+4*Kw))/2,weak=c=>(-K+Math.sqrt(K*K+4*K*c))/2;let h;if(p.k==='HCl')h=wat(c0);else if(p.k==='AcOH')h=wat(weak(c0));else h=Kw/wat(p.k==='NaOH'?c0:weak(c0));return{h,pH:-Math.log10(h)}}

/* ---------- 7 Redox Reactions ---------- */
add({...ch(7,'Redox Reactions','INORGANIC CHEMISTRY'),id:'chem-redox-displacement',title:'Redox: zinc in copper sulphate',
 description:'Dip a metal strip into a solution of another metal’s ions and see whether a displacement (redox) reaction happens.',
 formula:'Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)',
 observe:'Zinc is oxidised (0 → +2) and copper ions are reduced (+2 → 0); the blue colour of Cu²⁺ fades and copper deposits on zinc.',
 tryText:'Put a copper strip in zinc sulphate. Does anything happen?',
 controls:[S('pair','Strip in solution','Zn-Cu',[['Zn-Cu','Zinc strip in CuSO₄'],['Cu-Zn','Copper strip in ZnSO₄'],['Cu-Ag','Copper wire in AgNO₃']]),R('time','Time',0,60,1,20,'min')],
 metrics:p=>{const d={'Zn-Cu':['Yes','Zn: 0 → +2 (oxidised)','Cu²⁺: +2 → 0 (reduced)'],'Cu-Zn':['No','Zn is more reactive than Cu','—'],'Cu-Ag':['Yes','Cu: 0 → +2 (oxidised)','Ag⁺: +1 → 0 (reduced)']}[p.pair];return[N('Reaction?',d[0]),N('Oxidation',d[1]),N('Reduction',d[2]),N('Extent',d[0]==='Yes'?`${Math.round(100*(1-Math.exp(-p.time/20)))} %`:'0 %')]},
 draw:(c,p,t)=>{const go=p.pair!=='Cu-Zn',x=go?1-Math.exp(-p.time/20):0,liq=p.pair==='Zn-Cu'?(x<.5?'#4dabf7':x<.85?'#a5d8ff':'#e7f5ff'):p.pair==='Cu-Ag'?(x>.3?'#a5d8ff':'#f1f3f5'):'#f1f3f5',bx=240,by=175,bw=190,bh=200,mx=bx+bw/2,sx=mx-17,sw=34,sb=338,strip=p.pair==='Zn-Cu'?'#adb5bd':'#d9844a';Lbench(c);
  // retort stand with a clamp holding the metal strip
  c.save();c.shadowColor='#0007';c.shadowBlur=8;c.shadowOffsetY=4;const gb=c.createLinearGradient(0,372,0,386);gb.addColorStop(0,'#8d949b');gb.addColorStop(1,'#3d4348');c.fillStyle=gb;c.beginPath();c.roundRect(60,372,120,14,3);c.fill();c.restore();Lbar(c,96,118,9,256,'#868e96');Lbar(c,96,119,mx-96-4,8,'#868e96',false);Lbar(c,sx-3,114,sw+6,22,'#343a40',false);
  const ly=Lbeaker(c,bx,by,bw,bh,liq,.75);
  // the strip (lower part seen through the liquid) and the deposit growing on it
  Lbar(c,sx,127,sw,sb-127,strip);c.save();c.fillStyle=liq+'66';c.fillRect(sx,ly,sw,sb-ly);c.restore();
  if(go){c.save();const cu=p.pair==='Zn-Cu';for(let i=0;i<Math.round(x*46);i++){const dx=sx+2+hash(i+5)*(sw-4),dy=ly+8+hash(i)*(sb-ly-14);c.fillStyle=cu?'#c2410c':'#f1f3f5';c.strokeStyle=cu?'#7c2d12':'#868e96';c.lineWidth=.8;c.beginPath();c.arc(dx,dy,1.8+hash(i+9)*1.6,0,TAU);c.fill();c.stroke();if(!cu){c.beginPath();c.moveTo(dx,dy);c.lineTo(dx+(i%2?5:-5),dy-5);c.stroke()}}c.restore()}
  c.save();c.strokeStyle='#e9f8fbaa';c.lineWidth=2;c.beginPath();c.ellipse(mx,by,bw/2,4.5,0,0,TAU);c.stroke();c.restore();
  Lnote(c,p.pair==='Zn-Cu'?'zinc strip':'copper strip',445,138,sx+sw,150,'#1f3b57');if(go&&x>.05)Lnote(c,p.pair==='Zn-Cu'?'copper deposit':'silver crystals',445,250,mx,ly+50,p.pair==='Zn-Cu'?'#9a3412':'#495057');
  Lnote(c,p.pair==='Zn-Cu'?'Cu²⁺ (blue) fades':p.pair==='Cu-Ag'?'solution turns blue (Cu²⁺)':'no change',445,340,bx+bw-24,330,'#1f3b57');Lplaque(c,go?'Electrons flow from the more reactive metal to the ions':'No reaction: copper cannot reduce Zn²⁺',44,98,'left',13,go?'#1b7a3a':'#b02a2a')},
 assumption:'Extent follows a simple exponential approach for illustration; the direction follows the reactivity (electrochemical) series.'});

/* ---------- 8 Organic Chemistry: Basic Principles and Techniques ---------- */
const PIG=[['β-carotene','#fab005',.95],['Xanthophyll','#ffd43b',.71],['Chlorophyll a','#2b8a3e',.65],['Chlorophyll b','#94d82d',.45]];
add({...ch(8,'Organic Chemistry – Some Basic Principles and Techniques','ORGANIC CHEMISTRY'),id:'chem-chromatography',title:'Paper chromatography and Rf',
 description:'Run a spot of leaf pigment extract up a strip of paper and measure each component’s retardation factor.',
 formula:'R_f = distance moved by the substance / distance moved by the solvent front',
 observe:'Components that are less strongly held by the paper (stationary phase) travel further and have higher R_f.',
 tryText:'Stop the run when the solvent has moved 6 cm and calculate R_f of chlorophyll a.',
 controls:[R('run','Solvent front distance',0,10,.1,8,'cm',1)],
 metrics:p=>PIG.map(([n,,rf])=>N(n,`${f(rf*p.run,2)} cm (R_f ≈ ${rf})`)),
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:52,cx:260,cy:300,pitch:.1}),k=.36;s.box([0,0,0],[1.4,4.2,.03],'#f8f9fa');glassBeaker(s,[0,-2.3,0],1,1.2,'#dee2e6',.45,{alpha:.4,ticks:false});s.box([0,-1.6+p.run*k/2,.02],[1.4,p.run*k,.01],'#e7f5ff',{alpha:.6});s.seg([-.7,-1.6+p.run*k,.04],[.7,-1.6+p.run*k,.04],'#4dabf7',2,[4,3]);s.seg([-.7,-1.6,.04],[.7,-1.6,.04],'#868e96',1.5);
  for(const [n,col,rf] of PIG)s.mesh([0,-1.6+rf*p.run*k,.04],[.18,.07,.02],col);s.callout([.7,-1.6+p.run*k,0],'solvent front','#4dabf7',40,-30);s.callout([.7,-1.6,0],'base line (spot)','#ced4da',40,30);PIG.forEach(([n,col,rf],i)=>s.callout([.18,-1.6+rf*p.run*k,.04],n,col,-80-20*(i%2),i*8-10));s.render();tag(c,'paper = stationary phase · solvent = mobile phase',44,98,C.muted,13)},
 assumption:'R_f values are typical for a petroleum ether–acetone solvent; they vary with solvent and paper.'});

/* ---------- 9 Hydrocarbons ---------- */
add({...ch(9,'Hydrocarbons','ORGANIC CHEMISTRY'),id:'chem-ethane-conformations',title:'Conformations of ethane',
 description:'Rotate one carbon of ethane about the C–C bond and follow the torsional energy between staggered and eclipsed forms.',
 formula:'E(φ) ≈ ½ E₀ (1 + cos 3φ) ;  E₀ ≈ 12.5 kJ/mol',
 observe:'The staggered form (φ = 60°) is the most stable; the eclipsed form (φ = 0°) is 12.5 kJ/mol higher, but rotation is still rapid at room temperature.',
 tryText:'Find all angles at which ethane is eclipsed.',
 controls:[R('phi','Dihedral angle φ',0,360,1,60,'°')],
 metrics:p=>{const E=6.25*(1+Math.cos(3*p.phi*PI/180));return[N('Torsional energy',E,'kJ/mol',2),N('Conformation',E<.5?'Staggered':E>12?'Eclipsed':'Skew')]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:66,cx:240,yaw:.6,pitch:.25}),a=[-.77,0,0],b=[.77,0,0];stick(s,a,b,1,{ca:'C',cb:'C',r:.07});atom(s,a,'C');atom(s,b,'C');
  for(let i=0;i<3;i++){const q1=TAU*i/3,q2=q1+p.phi*PI/180,h1=V.add(a,[-.36,1.03*Math.cos(q1),1.03*Math.sin(q1)]),h2=V.add(b,[.36,1.03*Math.cos(q2),1.03*Math.sin(q2)]);stick(s,a,h1,1,{ca:'C',cb:'H',r:.06});atom(s,h1,'H');stick(s,b,h2,1,{ca:'C',cb:'H',r:.06});atom(s,h2,'H')}
  s.callout(a,'front carbon','#e9f6ff',-60,-60);s.callout(b,'rear carbon rotates','#e9f6ff',40,60);s.render();
  chart(c,420,96,236,170,{title:'Torsional energy (kJ/mol) vs φ',xl:'φ (°)',xmin:0,xmax:360,ymin:0,ymax:14,series:[{fn:x=>6.25*(1+Math.cos(3*x*PI/180)),col:C.gold}],marker:[p.phi,6.25*(1+Math.cos(3*p.phi*PI/180))]})},
 assumption:'Simple cosine torsional potential with the experimental barrier of about 12.5 kJ/mol.'});

done();
})();
