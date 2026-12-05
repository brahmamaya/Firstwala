/* Chemistry pack 2 — NCERT Class 12 (rationalised), chapters 1–10. */
(() => {
'use strict';
const {R,S,N,f,clamp,cycle,tag,chart,pack,PI,TAU,C}=window.PhysicaLab;
const P3=window.Physica3D,V=P3.vec,{atom,bond,beaker,hash,glassBeaker,stick}=window.PhysicaChem,{add,done}=pack();
const ch=(no,chapter,group)=>({grade:12,chapterNo:no,chapter,group,subject:'chemistry'});
const PH='PHYSICAL CHEMISTRY',IN='INORGANIC CHEMISTRY',OR='ORGANIC CHEMISTRY';
const particles=(s,n,box,col,r=.07,seed=0,t=0)=>{for(let i=0;i<n;i++)s.ball([box[0]+(hash(i+seed)-.5)*box[3]+.05*Math.sin(t*2+i),box[1]+(hash(i+seed+31)-.5)*box[4],box[2]+(hash(i+seed+67)-.5)*box[5]],r,col,{flat:true})};

// shaded, softly drifting particles (lit spheres, no per-frame allocation beyond scene calls)
const orbs=(s,n,box,col,r=.09,seed=0,t=0)=>{for(let i=0;i<n;i++)s.ball([box[0]+(hash(i+seed)-.5)*box[3]+.07*Math.sin(t*1.6+i*1.7),box[1]+(hash(i+seed+31)-.5)*box[4]+.05*Math.cos(t*1.3+i),box[2]+(hash(i+seed+67)-.5)*box[5]],r,col,{spec:.7})};
// point at fraction u (0..1) along a polyline
const along=(pts,u)=>{let L=0;const ls=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);ls.push(l);L+=l}let d=u*L;for(let i=0;i<ls.length;i++){if(d<=ls[i]||i===ls.length-1){const k=Math.min(1,d/ls[i]),a=pts[i],b=pts[i+1];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}d-=ls[i]}};
/* ---------- 1 Solutions ---------- */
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

add({...ch(1,'Solutions',PH),id:'chem-raoult',title:'Raoult’s law: vapour pressure of a mixture',
 description:'Mix benzene and toluene and see how the total and partial vapour pressures depend on the mole fraction.',
 formula:'p_A = x_A p°_A ;  p_total = x_A p°_A + x_B p°_B',
 observe:'For an ideal solution the total vapour pressure varies linearly between the two pure liquids.',
 tryText:'What is the total vapour pressure of an equimolar mixture?',
 controls:[R('x','Mole fraction of benzene',0,1,.01,.5,'',2)],
 metrics:p=>{const pb=p.x*95.1,pt=(1-p.x)*28.4;return[N('p (benzene)',pb,'mm Hg',1),N('p (toluene)',pt,'mm Hg',1),N('Total vapour pressure',pb+pt,'mm Hg',1),N('Benzene in vapour',pb/(pb+pt)*100,'%',1)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:56,cx:230,cy:290}),pb=p.x*95.1,pt=(1-p.x)*28.4,Y=-1.8;
  s.lathe([0,Y,0],[[.001,0],[1.1,0],[1.2,.2],[1.3,1.2],[.6,2.4],[.28,2.7],[.28,3.2],[.34,3.26]],'#dff3ff',{alpha:.13,segs:20,spec:.7,shine:30});
  s.lathe([0,Y,0],[[.001,.02],[1.08,.02],[1.18,.2],[1.26,.9],[1.22,.95],[.001,.9]],'#ffe8a3',{alpha:.5,segs:20,spec:.5});s.ring([0,Y+.92,0],[0,1,0],1.2,'#ffffff55',1,[],24);
  const nb=Math.round(pb/6),nt=Math.round(pt/6),vap=(n,col,seed)=>{for(let i=0;i<n;i++){const y=-.55+hash(i+seed+31)*1.15+.05*Math.sin(t*1.3+i),r=1.3-.583*(y+.6)-.22,a=hash(i+seed)*TAU+t*.3*(i%2?1:-1),d=Math.sqrt(hash(i+seed+67))*r;s.ball([d*Math.cos(a),y,d*Math.sin(a)*.6],.085,col,{spec:.7})}};
  vap(nb,'#ffd43b',0);vap(nt,'#ff8787',90);s.callout([.9,-1.3,0],'liquid mixture','#fff3bf',50,40);s.callout([.5,.4,0],'vapour above liquid','#e9f6ff',60,-50);s.render();
  chart(c,420,96,236,170,{title:'Vapour pressure (mm Hg) vs x(benzene)',xl:'x',xmin:0,xmax:1,ymin:0,ymax:100,series:[{fn:x=>x*95.1+(1-x)*28.4,col:C.gold},{fn:x=>x*95.1,col:'#ffd43b',dash:[4,4]},{fn:x=>(1-x)*28.4,col:'#ff8787',dash:[4,4]}],marker:[p.x,pb+pt]});tag(c,'yellow: benzene · red: toluene molecules in the vapour',44,98,C.muted,13)},
 assumption:'Ideal solution; pure-liquid vapour pressures at 298 K: benzene 95.1, toluene 28.4 mm Hg.'});

const SOL={glucose:['Glucose',1,180],urea:['Urea',1,60],NaCl:['Sodium chloride',2,58.5],CaCl2:['Calcium chloride',3,111]};
add({...ch(1,'Solutions',PH),id:'chem-colligative',title:'Colligative properties: boiling and freezing point',
 description:'Dissolve a solute in 1 kg of water and see the boiling point rise and the freezing point fall.',
 formula:'ΔT_b = i K_b m ;  ΔT_f = i K_f m ;  water: K_b = 0.52, K_f = 1.86 K kg mol⁻¹',
 observe:'The change depends on the number of solute particles, not on their kind — NaCl gives about twice the effect of glucose.',
 tryText:'Dissolve 0.5 mol of NaCl and of glucose. Compare the freezing points.',
 controls:[S('sol','Solute','NaCl',Object.keys(SOL).map(k=>[k,SOL[k][0]])),R('m','Molality',0,2,.05,.5,'mol/kg',2)],
 metrics:p=>{const i=SOL[p.sol][1],tb=.52*i*p.m,tf=1.86*i*p.m;return[N('van ’t Hoff factor i',i,'',0),N('Boiling point',100+tb,'°C',2),N('Freezing point',-tf,'°C',2),N('Mass of solute (1 kg water)',p.m*SOL[p.sol][2],'g',1)]},
 draw:(c,p,t)=>{const i=SOL[p.sol][1],s=P3.scene(c,{scale:48,cx:225,cy:262}),dT=clamp(.52*i*p.m,0,4);glassBeaker(s,[0,-1.8,0],1.4,3,'#74c0fc',.7,{alpha:.38,ticks:false});
  const n=Math.round(p.m*10),mv=(k,sd)=>[(hash(k+sd)-.5)*2.1+.06*Math.sin(t*1.5+k),-1.65+hash(k+sd+11)*1.7+.05*Math.cos(t*1.2+k),(hash(k+sd+23)-.5)*1.2];
  for(let k=0;k<n;k++){if(i===1)s.ball(mv(k,0),.11,'#ffd43b',{spec:.7});else{s.ball(mv(k,0),i===3?.1:.09,'#9775fa',{spec:.7});for(let j=1;j<i;j++)s.ball(mv(k,j*40),.13,'#40c057',{spec:.7})}}
  s.cyl([.9,.1,.55],[0,1,0],.07,3.4,'#e9f6ff',{alpha:.4});s.ball([.9,-1.55,.55],.14,'#fa5252',{spec:.7});s.cyl([.9,-.6+dT*.18,.55],[0,1,0],.035,dT*.36+1.9,'#fa5252');s.callout([.9,1.6,.55],`b.p. ${f(100+dT,2)} °C`,'#ff8787',30,-40);
  s.callout([-.8,-1,.6],i===1?`${SOL[p.sol][0]} molecules (i = 1)`:`ions: i = ${i}`,'#e9f6ff',-60,-40);s.render();tag(c,`f.p. ${f(-1.86*i*p.m,2)} °C   ·   b.p. ${f(100+.52*i*p.m,2)} °C`,44,98,C.gold,15)},
 assumption:'Dilute ideal solutions with complete dissociation of electrolytes (ideal i).'});

/* ---------- 2 Electrochemistry ---------- */
add({...ch(2,'Electrochemistry',PH),id:'chem-daniell-cell',title:'Daniell cell and the Nernst equation',
 description:'Change the concentrations of Zn²⁺ and Cu²⁺ and read the cell voltage.',
 formula:'E_cell = E°_cell − (0.0591/2) log([Zn²⁺]/[Cu²⁺]) ;  E°_cell = 1.10 V',
 observe:'Electrons flow from zinc (anode, oxidation) to copper (cathode, reduction); the salt bridge keeps the solutions neutral.',
 tryText:'Make [Cu²⁺] 100 times smaller than [Zn²⁺]. By how much does the voltage fall?',
 controls:[R('zn','[Zn²⁺]',.001,2,.001,1,'M',3),R('cu','[Cu²⁺]',.001,2,.001,1,'M',3)],
 metrics:p=>{const E=1.10-.0591/2*Math.log10(p.zn/p.cu);return[N('E°cell',1.10,'V',2),N('E cell',E,'V',3),N('ΔG = −nFE',-2*96485*E/1000,'kJ/mol',1),N('Anode / cathode','Zn (−) / Cu (+)')]},
 draw:(c,p,t)=>{const E=1.10-.0591/2*Math.log10(p.zn/p.cu),s=P3.scene(c,{scale:50,cx:300,cy:300}),q=cycle(t*.35,1);
  glassBeaker(s,[-1.9,-2,0],1.05,2.4,'#e9ecef',.7,{alpha:.22});glassBeaker(s,[1.9,-2,0],1.05,2.4,'#339af0',.7,{alpha:clamp(.22+.2*Math.log10(p.cu*1000)/3.3,.2,.45)});
  s.box([-1.9,-.75,0],[.5,1.9,.06],'#adb5bd');s.box([1.9,-.75,0],[.5,1.9,.06],'#d9844a');
  // salt bridge: glass U-tube filled with KCl gel, cotton plugs at the ends
  const sb=[[-1.4,-1.4,.4],[-1.4,-.1,.4]];for(let i=1;i<=10;i++){const a=PI-PI*i/10;sb.push([1.4*Math.cos(a),-.1+.7*Math.sin(a),.4])}sb.push([1.4,-1.4,.4]);
  s.tube(sb,.15,'#e9f6ff',{alpha:.28,segs:8});s.tube(sb,.1,'#f3ecc8',{alpha:.85,segs:6});s.ball([-1.4,-1.4,.4],.12,'#fff',{flat:true});s.ball([1.4,-1.4,.4],.12,'#fff',{flat:true});
  // external circuit: wires to a voltmeter (Zn terminal black/−, Cu terminal red/+)
  const wl=[[-1.9,.2,0],[-1.9,1.5,0],[-.55,1.5,0]],wr=[[1.9,.2,0],[1.9,1.5,0],[.55,1.5,0]];s.tube(wl,.03,'#212529',{segs:5});s.tube(wr,.03,'#e03131',{segs:5});
  s.box([-1.9,.25,0],[.16,.2,.12],'#212529');s.box([1.9,.25,0],[.16,.2,.12],'#e03131');
  s.box([0,1.5,0],[1.1,.7,.4],'#343a40');s.box([0,1.55,.21],[.9,.36,.02],'#0b3d2e');s.engrave([0,1.55,.24],`${f(E,3)} V`,'#69db7c',11,9e5);
  for(let k=0;k<4;k++){const u=(q+k/4)%1,pt=along([wl[0],wl[1],wl[2]],u);s.ball(pt,.06,'#ffd43b',{flat:true,glow:true});const pr=along([wr[2],wr[1],wr[0]],u);s.ball(pr,.06,'#ffd43b',{flat:true,glow:true})}
  // ions: Zn²⁺ leave the zinc plate; Cu²⁺ drift to the copper plate; anions toward the anode, K⁺ toward the cathode
  for(let k=0;k<5;k++){const u=(q+k/5)%1;s.ball([-1.9-.35-u*.45,-1.4+hash(k)*1.2,(hash(k+3)-.5)*.5],.08*(1-u*.4),'#ced4da',{flat:true});s.ball([2.9-u*.7,-1.4+hash(k+9)*1.2,(hash(k+13)-.5)*.5],.08,'#4dabf7',{flat:true,glow:true});
    const w=along(sb.slice(1,12),u);s.ball(V.add(w,[0,0,0]),.045,'#9775fa',{flat:true});s.ball(along(sb.slice(1,12),1-((u+.5)%1)),.045,'#69db7c',{flat:true})}
  s.arrow([-1.2,2.15,0],[1.2,2.15,0],'#ffd43b',2.5,8,'e⁻ flow');s.callout([-1.9,-1.1,.05],'Zn anode (−): Zn → Zn²⁺ + 2e⁻','#ced4da',-30,95);s.callout([1.9,-.2,.05],'Cu cathode (+): Cu²⁺ + 2e⁻ → Cu','#e8590c',50,-45);s.callout([0,.6,.4],'salt bridge (KCl)','#fff3bf',0,-45);s.render()},
 assumption:'298 K, activities taken equal to molar concentrations.'});

const MET={Cu:['Copper',63.5,2],Ag:['Silver',107.9,1],Al:['Aluminium',27.0,3]};
add({...ch(2,'Electrochemistry',PH),id:'chem-faraday-electrolysis',title:'Electrolysis and Faraday’s laws',
 description:'Pass a current through a solution and calculate the mass of metal deposited at the cathode.',
 formula:'m = M I t / (n F) ;  F = 96 485 C mol⁻¹',
 observe:'The mass deposited is proportional to the charge passed; for the same charge, metals deposit in the ratio of their M/n.',
 tryText:'Pass 2 A for 30 minutes through CuSO₄. How much copper is deposited?',
 controls:[S('met','Metal ion','Cu',Object.keys(MET).map(k=>[k,MET[k][0]+(k==='Al'?' (from molten Al₂O₃, not aqueous)':'')])),R('I','Current',.1,5,.1,2,'A',1),R('t','Time',1,120,1,30,'min')],
 metrics:p=>{const [n0,M,n]=MET[p.met],Q=p.I*p.t*60;return[N('Charge passed',Q,'C',0),N('Moles of electrons',Q/96485,'mol',4),N('Mass deposited',M*Q/(n*96485),'g',3)]},
 draw:(c,p,t)=>{const [n0,M,n]=MET[p.met],m=M*p.I*p.t*60/(n*96485),cu=p.met==='Cu',mc=cu?'#d9844a':p.met==='Ag'?'#dee2e6':'#ced4da',col=cu?'#339af0':p.met==='Al'?'#ffd8a8':'#e9ecef',bx=200,by=205,bw=230,bh=160,ax=255,kx=375,eb=345,sp=.12+.1*p.I;Lbench(c);
  // DC supply with a red (+) and black (−) terminal
  c.save();c.shadowColor='#0007';c.shadowBlur=10;c.shadowOffsetY=5;let g=c.createLinearGradient(0,112,0,165);g.addColorStop(0,'#59626b');g.addColorStop(1,'#2a3036');c.fillStyle=g;c.beginPath();c.roundRect(40,112,130,53,7);c.fill();c.restore();
  Lball(c,70,160,7,'#e03131');Lball(c,140,160,7,'#2b2f33');c.save();c.font='700 15px system-ui,sans-serif';c.textAlign='center';c.fillStyle='#ff8787';c.fillText('+',70,145);c.fillStyle='#e9ecef';c.fillText('−',140,145);c.restore();
  const wa=[[70,164],[70,182],[ax,182],[ax,198]],wc=[[140,164],[140,170],[kx+8,170],[kx+8,198]];Lcable(c,wa,'#e03131',5);Lcable(c,wc,'#343a40',5);
  const ly=Lbeaker(c,bx,by,bw,bh,col,.72);
  // graphite anode (+) and steel cathode (−) coated by the deposit
  Lbar(c,ax-6,192,12,eb-192,'#3b4048');Lbar(c,kx,192,16,eb-192,'#adb5bd');const th=clamp(m*2.8,0,18)+1,gd=c.createLinearGradient(kx-th,0,kx+16+th,0);gd.addColorStop(0,Lmix(mc,'#ffffff',.35));gd.addColorStop(.5,mc);gd.addColorStop(1,Lmix(mc,'#000000',.4));c.save();c.fillStyle=gd;c.fillRect(kx-th,ly+2,16+2*th,eb-ly-2);c.restore();
  // O₂ bubbles at the anode; cations drift to the cathode, anions to the anode
  Lbubbles(c,ax-9,ly+4,eb-6,18,t,7,.4);for(let k=0;k<8;k++){const u=cycle(t*.35+k/8,1),y=ly+14+hash(k)*(eb-ly-34);Lball(c,ax+14+u*(kx-ax-28),y,4.5,'#ffa94d');Lball(c,kx-10-cycle(t*.35+k/8+.3,1)*(kx-ax-28),ly+14+hash(k+20)*(eb-ly-34),4.5,'#69db7c')}
  // electrons (gold) leave the anode through the + wire and return through the − wire; speed follows the current
  for(let k=0;k<4;k++){for(const [w,rev] of [[wa,1],[wc,0]]){const u=(t*sp+k/4)%1,[x,y]=Lalong(w,rev?1-u:u);Lball(c,x,y,3.4,'#ffd43b')}}
  Lnote(c,'anode (+)',40,300,ax-6,300,'#c92a2a');Lnote(c,`cathode (−): ${f(m,3)} g ${n0.toLowerCase()} deposited`,658,126,kx+8,196,'#1f3b57','right');Lplaque(c,`${p.met}${['','⁺','²⁺','³⁺'][n]} ions move to the cathode`,315,394,'center',13,'#a64b00');Lplaque(c,`m = ${M} × ${p.I} × ${p.t*60} / (${n} × 96485) = ${f(m,3)} g`,44,92,'left',13,'#7a5a00')},
 assumption:'100 % current efficiency; only metal deposition occurs at the cathode. Aluminium is never deposited from aqueous solution (water is reduced instead); it is made by electrolysis of molten Al₂O₃ in cryolite.'});

/* ---------- 3 Chemical Kinetics ---------- */
const conc=(o,k,A0,t)=>o===0?Math.max(0,A0-k*t):o===1?A0*Math.exp(-k*t):1/(1/A0+k*t);
add({...ch(3,'Chemical Kinetics',PH),id:'chem-reaction-order',title:'Order of reaction and half-life',
 description:'Compare how the concentration of a reactant falls for zero-, first- and second-order reactions.',
 formula:'zero: [A] = [A]₀ − kt ;  first: [A] = [A]₀e^(−kt), t½ = 0.693/k ;  second: 1/[A] = 1/[A]₀ + kt',
 observe:'Only for a first-order reaction is the half-life independent of the starting concentration.',
 tryText:'Double [A]₀ for each order and see what happens to t½.',
 controls:[R('o','Order',0,2,1,1),R('k','Rate constant k',.01,.5,.01,.1,'',2),R('A0','[A]₀',.2,2,.1,1,'M',1),R('tt','Time',0,60,1,10,'s')],
 metrics:p=>{const A=conc(p.o,p.k,p.A0,p.tt),half=p.o===0?p.A0/(2*p.k):p.o===1?.693/p.k:1/(p.k*p.A0);return[N('[A] now',A,'M',3),N('Half-life t½',half,'s',2),N('Units of k',['mol L⁻¹ s⁻¹','s⁻¹','L mol⁻¹ s⁻¹'][p.o])]},
 draw:(c,p,t)=>{const A=conc(p.o,p.k,p.A0,p.tt),s=P3.scene(c,{scale:60,cx:220,cy:285});s.box([0,0,0],[3,2.4,1.8],'#e9f6ff',{alpha:.07});const nA=Math.round(A/2*40),nP=Math.round((p.A0-A)/2*40);orbs(s,nA,[0,0,0,2.7,2.1,1.5],'#4dabf7',.11,0,t);orbs(s,nP,[0,0,0,2.7,2.1,1.5],'#ffa94d',.11,200,t);s.callout([1.5,1.2,0],`[A] = ${f(A,3)} M`,'#4dabf7',30,-40);s.render();
  chart(c,420,96,236,170,{title:'[A] vs time',xl:'t (s)',xmin:0,xmax:60,ymin:0,ymax:2.05,series:[{fn:x=>conc(p.o,p.k,p.A0,x),col:C.gold}],marker:[p.tt,A]});tag(c,'blue: reactant A · orange: product',44,98,C.muted,13)},
 assumption:'Single reactant A → products at constant temperature.'});

add({...ch(3,'Chemical Kinetics',PH),id:'chem-arrhenius',title:'Arrhenius equation and activation energy',
 description:'Change the temperature and activation energy and see how many molecules have enough energy to react.',
 formula:'k = A e^(−Eₐ/RT) ;  log(k₂/k₁) = Eₐ/(2.303R) · (1/T₁ − 1/T₂)',
 observe:'A 10 K rise near room temperature roughly doubles the rate for Eₐ ≈ 50 kJ/mol, because many more molecules cross the barrier.',
 tryText:'Set Eₐ = 50 kJ/mol and compare 298 K with 308 K.',
 controls:[R('Ea','Activation energy Eₐ',10,150,1,50,'kJ/mol'),R('T','Temperature',250,500,1,298,'K')],
 metrics:p=>{const fr=Math.exp(-p.Ea*1000/(8.314*p.T)),r10=Math.exp(p.Ea*1000/8.314*(1/p.T-1/(p.T+10)));return[N('Fraction with E ≥ Eₐ',fr,'',3),N('Rate rise for +10 K',r10,'×',2)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:56,cx:240,cy:262,pitch:.05}),h=clamp(p.Ea/150*2.6,.3,2.6),path=Array.from({length:41},(_,i)=>{const x=-2.4+4.8*i/40;return[x,-1.4+h*Math.exp(-x*x*1.4)-.4*(x>0?Math.min(1,x):0),0]});s.tube(path,.08,'#ced4da',{segs:10,spec:.7});
  const fr=Math.exp(-p.Ea*1000/(8.314*p.T)),n=12;for(let i=0;i<n;i++){const hot=hash(i)<Math.min(1,fr*1e3**(p.Ea>60?0:0))||i<Math.round(clamp(Math.log10(fr*1e12)/12,0,1)*n*.6),u=hot?cycle(t*.3+i/n,1):.08+.1*Math.sin(t*3+i),q=path[clamp(Math.round(u*40),0,40)];s.ball(V.add(q,[0,.17,(hash(i+5)-.5)*.6]),.12,hot?'#ff6b6b':'#4dabf7',{spec:.7})}
  s.arrow([0,-1.4,0],[0,-1.4+h,0],'#ffd43b',2.5,8,`Eₐ = ${p.Ea} kJ/mol`);s.callout(path[4],'reactants','#e9f6ff',-20,-60);s.callout(path[38],'products','#e9f6ff',20,50);s.render();
  chart(c,420,96,236,170,{title:'ln k vs 1/T (×1000)',xl:'1000/T',xmin:2,xmax:4,ymin:-60,ymax:0,series:[{fn:x=>-p.Ea*x/8.314,col:C.gold}],marker:[1000/p.T,-p.Ea*1000/(8.314*p.T)]})},
 assumption:'Arrhenius behaviour with temperature-independent A and Eₐ; red molecules are those shown crossing the barrier (illustrative count).'});

/* ---------- 4 The d- and f-Block Elements ---------- */
const ION={'Sc3+':[0,'#f8f9fa','colourless'],'Ti3+':[1,'#9c36b5','purple'],'V3+':[2,'#2f9e44','green'],'Cr3+':[3,'#7048e8','violet'],'Mn2+':[5,'#ffdeeb','pale pink'],'Fe2+':[6,'#c0eb75','pale green'],'Fe3+':[5,'#fab005','yellow'],'Co2+':[7,'#f06595','pink'],'Ni2+':[8,'#40c057','green'],'Cu2+':[9,'#1c7ed6','blue'],'Zn2+':[10,'#f8f9fa','colourless']};
add({...ch(4,'The d- and f-Block Elements',IN),id:'chem-transition-ions',title:'Colour and magnetism of 3d ions',
 description:'Choose a 3d transition-metal ion and see its colour in water, its d-electron count and spin-only magnetic moment.',
 formula:'μ = √(n(n + 2)) BM  (n = number of unpaired electrons)',
 observe:'Ions with partly filled d orbitals are coloured and paramagnetic; d⁰ and d¹⁰ ions (Sc³⁺, Zn²⁺) are colourless and diamagnetic.',
 tryText:'Which ion has the largest magnetic moment?',
 controls:[S('ion','Ion','Cu2+',Object.keys(ION).map(k=>[k,k.replace('2+','²⁺').replace('3+','³⁺')]))],
 metrics:p=>{const [d,,col]=ION[p.ion],n=d<=5?d:10-d;return[N('d electrons',`3d${'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]||'¹⁰'}`),N('Unpaired electrons',n,'',0),N('Spin-only μ',Math.sqrt(n*(n+2)),'BM',2),N('Colour in water',col)]},
 draw:(c,p,t)=>{const [d,col]=ION[p.ion],n=d<=5?d:10-d,s=P3.scene(c,{scale:54,cx:240,cy:268,pitch:.06});glassBeaker(s,[-1.4,-1.9,0],1.1,2.7,col,.75,{alpha:.4,ticks:false});atom(s,[-1.4,-.8,0],'X',1.4,{glow:true});for(let k=0;k<6;k++){const u=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]][k],q=V.add([-1.4,-.8,0],V.mul(u,.6));stick(s,[-1.4,-.8,0],q,1,{ca:'X',cb:'O',r:.05});atom(s,q,'O',.75)}
  for(let b=0;b<5;b++){const x=.8+b*.55;s.box([x,.6,0],[.48,.4,.1],'#29475b',{stroke:'#42d9ca66'});const e=b<Math.min(d,5)?1:0,e2=b<Math.max(0,d-5)?1:0;if(e)s.arrow([x-.1,.45,.08],[x-.1,.75,.08],'#ffd43b',2.5,6);if(e2)s.arrow([x+.1,.75,.08],[x+.1,.45,.08],'#74c0fc',2.5,6)}
  s.callout([.8,.85,0],'3d orbitals','#e9f6ff',-20,-50);s.callout([-1.4,-.8,.5],`[M(H₂O)₆]ⁿ⁺ — ${ION[p.ion][2]}`,col==='#f8f9fa'?'#e9f6ff':col,-60,60);s.render();tag(c,n?`${n} unpaired → paramagnetic`:'all paired → diamagnetic',44,98,n?C.gold:C.mint,15)},
 assumption:'High-spin aqua ions; colours as listed in NCERT for aqueous solutions.'});

/* ---------- 5 Coordination Compounds ---------- */
add({...ch(5,'Coordination Compounds',IN),id:'chem-crystal-field',title:'Crystal field splitting in octahedral complexes',
 description:'Set the d-electron count and the splitting Δₒ compared with the pairing energy P to get high- or low-spin complexes.',
 formula:'CFSE = (−0.4 n(t₂g) + 0.6 n(e_g)) Δₒ ;  absorbed λ (nm) ≈ 10⁷ / Δₒ (cm⁻¹)',
 observe:'Strong-field ligands (Δₒ > P) give low-spin complexes; weak-field ligands (Δₒ < P) give high-spin complexes.',
 tryText:'For d⁶, compare Δₒ < P with Δₒ > P. How many unpaired electrons in each?',
 controls:[R('d','d electrons',1,10,1,6),R('D','Δₒ',10000,35000,500,20300,'cm⁻¹'),R('P','Pairing energy P',10000,30000,500,19000,'cm⁻¹')],
 metrics:p=>{const r=cf(p);return[N('Spin state',p.d>=4&&p.d<=7?(r.low?'Low spin':'High spin'):'(only one arrangement)'),N('Configuration',`t₂g${'⁰¹²³⁴⁵⁶'[r.t]} e_g${'⁰¹²³⁴'[r.e]}`),N('Unpaired electrons',r.u,'',0),N('CFSE',(-.4*r.t+.6*r.e),'Δₒ',1),N('Light absorbed',1e7/p.D,'nm',0)]},
 draw:(c,p,t)=>{const r=cf(p),s=P3.scene(c,{scale:54,cx:260,cy:280,yaw:t*.2});atom(s,[-1.6,0,0],'X',1.3);for(const u of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const q=V.add([-1.6,0,0],V.mul(u,1));stick(s,[-1.6,0,0],q,1,{ca:'X',cb:'N',r:.06});atom(s,q,'N',.9)}
  const gap=clamp(p.D/35000*2.4,.4,2.4),yt=-.4*gap,ye=.6*gap;const box=(x,y,k,dn)=>{s.box([x,y,0],[.45,.06,.25],'#42d9ca');if(k)s.arrow([x-.08,y-.22,.1],[x-.08,y+.22,.1],'#ffd43b',2.5,6);if(dn)s.arrow([x+.08,y+.22,.1],[x+.08,y-.22,.1],'#74c0fc',2.5,6)};
  const up=(n,cap)=>Math.min(n,cap),dn=(n,cap)=>Math.max(0,n-cap);for(let b=0;b<3;b++)box(.9+b*.6,yt,b<up(r.t,3),b<dn(r.t,3));for(let b=0;b<2;b++)box(1.2+b*.6,ye,b<up(r.e,2),b<dn(r.e,2));
  s.label([.3,yt,0],'t₂g',C.mint,13);s.label([.6,ye,0],'e_g',C.mint,13);s.arrow([2.9,yt,0],[2.9,ye,0],'#ff8787',2,7,'Δₒ');s.callout([-1.6,1,0],'ligand','#91a7ff',-40,-40);s.render();tag(c,`d${p.d}: ${r.low?'low':'high'}-spin, ${r.u} unpaired`,44,98,C.gold,15)},
 assumption:'Octahedral complexes; spin state decided by comparing Δₒ with a single pairing energy P.'});
function cf(p){const d=p.d,low=p.D>p.P;let t,e;if(low){t=Math.min(6,d);e=d-t}else{if(d<=3){t=d;e=0}else if(d<=5){t=3;e=d-3}else if(d<=8){t=d-2;e=2}else{t=6;e=d-6}}const u=(t<=3?t:6-t)+(e<=2?e:4-e);return{t,e,u,low:low&&d>=4&&d<=7}}

/* ---------- 6 Haloalkanes and Haloarenes ---------- */
const SUBST={methyl:['CH₃Br (methyl)',30,0],primary:['CH₃CH₂Br (1°)',1,.0001],secondary:['(CH₃)₂CHBr (2°)',.02,.01],tertiary:['(CH₃)₃CBr (3°)',.0001,1]};
add({...ch(6,'Haloalkanes and Haloarenes',OR),id:'chem-sn1-sn2',title:'SN2 and SN1 substitution',
 description:'Watch OH⁻ attack a bromoalkane from the back (SN2) and compare relative rates for methyl to tertiary substrates.',
 formula:'SN2: rate = k[RX][Nu⁻] (one step, inversion) ;  SN1: rate = k[RX] (carbocation, racemisation)',
 observe:'SN2 slows from methyl to tertiary because of crowding; SN1 speeds up because tertiary carbocations are most stable.',
 tryText:'Choose the tertiary bromide. Which mechanism wins?',
 controls:[S('sub','Substrate','methyl',Object.keys(SUBST).map(k=>[k,SUBST[k][0]])),R('prog','Reaction progress',0,100,1,50,'%')],
 metrics:p=>{const [n,s2,s1]=SUBST[p.sub];return[N('Relative SN2 rate',s2,'',4),N('Relative SN1 rate',s1,'',4),N('Main mechanism',s2>s1?'SN2 (inversion)':'SN1 (racemisation)')]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:56,cx:250,yaw:.12,pitch:.14}),q=p.prog/100,umb=1-2*q,C0=[0,0,0],sub=p.sub,Rn=['methyl','primary','secondary','tertiary'].indexOf(sub);
  const dash=(a,b,col)=>{for(let k=0;k<5;k++){const u0=k/5+.03,u1=k/5+.13;s.tube([V.add(a,V.mul(V.sub(b,a),u0)),V.add(a,V.mul(V.sub(b,a),u1))],.04,col,{segs:6})}};
  const br=[.95+q*1.5,0,0],nu=[-2.6+q*1.65,0,0],oc=q<.5?'O':'O';
  atom(s,C0,'C',1.05);
  for(let i=0;i<3;i++){const a=TAU*i/3+.5,pos=[-.38*umb,.95*Math.cos(a),.95*Math.sin(a)];stick(s,C0,pos,1,{ca:'C',cb:i<Rn?'C':'H'});atom(s,pos,i<Rn?'C':'H',i<Rn?.9:1);
   if(i<Rn){const o=V.norm(V.sub(pos,[0,0,0]));for(let k=0;k<3;k++){const b2=a+k*TAU/3;stick(s,pos,V.add(pos,[.32*(o[0]+.3*umb),.38*Math.cos(b2)+.3*o[1],.38*Math.sin(b2)+.3*o[2]]),1,{ca:'C',cb:'H',r:.045})}}}
  const bro=q<.5;if(bro)stick(s,C0,br,1,{ca:'C',cb:'Br'});else dash(C0,br,'#f4a261');
  if(q<.5)dash(nu,C0,'#ffa8a8');else stick(s,nu,C0,1,{ca:'O',cb:'C'});
  atom(s,br,'Br',q>.6?1.1:1,{glow:q>.7});atom(s,nu,'O',1);stick(s,nu,V.add(nu,[-.5,.34,0]),1,{ca:'O',cb:'H'});atom(s,V.add(nu,[-.5,.34,0]),'H',.9);
  const arc=(a,b,h,col)=>{let pr=a;for(let k=1;k<=8;k++){const u=k/8,pt=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+h*Math.sin(Math.PI*u),a[2]];if(k<8)s.seg(pr,pt,col,2.2);else s.arrow(pr,pt,col,2.2,9);pr=pt}};
  if(q<.5){arc(V.add(nu,[.2,.3,0]),[-.2,.35,0],.55,'#ffa8a8')}else{arc([1.3,.15,0],V.add(br,[-.15,.45,0]),.6,'#f4a261')}
  s.callout(nu,q<.5?'OH⁻ attacks from the back':q<.95?'O–C bond forming':'C–O bond formed','#ff8787',-30,-55);s.callout(br,q>.6?'Br⁻ leaves':'C–Br bond breaking','#f4a261',30,-55);s.callout([-.38*umb,-.95,0],q>.5?'umbrella flipped (inversion)':'groups flatten at the transition state','#e9f6ff',-20,60);s.render();tag(c,`${SUBST[sub][0]}: SN2 rel. ${SUBST[sub][1]} · SN1 rel. ${SUBST[sub][2]}${SUBST[sub][2]>SUBST[sub][1]?' · SN1 dominates; animation shows SN2':''}`,44,98,C.gold,14)},
 assumption:'Relative rates are approximate orders of magnitude for teaching; the animation shows the SN2 pathway.'});

/* ---------- 7 Alcohols, Phenols and Ethers ---------- */
const BP=[['Methanol',64.7,'Ethane',-89],['Ethanol',78.3,'Propane',-42],['Propan-1-ol',97.2,'Butane',-0.5],['Butan-1-ol',117.7,'Pentane',36.1]];
add({...ch(7,'Alcohols, Phenols and Ethers',OR),id:'chem-alcohol-hbond',title:'Hydrogen bonding and boiling points of alcohols',
 description:'Compare the boiling points of alcohols with alkanes of similar molecular mass and see the hydrogen bonds.',
 formula:'O–H···O hydrogen bonds hold alcohol molecules together',
 observe:'Alcohols boil much higher than alkanes of similar mass; the boiling point also rises with chain length.',
 tryText:'How many carbons give an alcohol boiling above 100 °C?',
 controls:[R('n','Carbon atoms in the alcohol',1,4,1,2)],
 metrics:p=>{const [a,ba,k,bk]=BP[p.n-1];return[N(a,ba,'°C',1),N(`${k} (similar mass)`,bk,'°C',1),N('Difference',ba-bk,'°C',1)]},
 draw:(c,p,t)=>{const sc=Lscene(c,{cx:270,cy:285,k:58,yaw:t*.15,pitch:.25}),CL={H:'#f1f3f5',C:'#6b7480',O:'#fa5252'},mol=(o,ang)=>{const cs=[];for(let i=0;i<p.n;i++){const q=[o[0]+Math.cos(ang)*i*.6,o[1]+.25*(i%2),o[2]+Math.sin(ang)*i*.6];cs.push(q);sc.ball(q,12.5,CL.C);if(i)sc.stick(cs[i-1],q,7,CL.C,CL.C)}const O=[cs[0][0]-.45*Math.cos(ang),cs[0][1]-.35,cs[0][2]-.45*Math.sin(ang)];sc.stick(cs[0],O,7,CL.C,CL.O);sc.ball(O,13.6,CL.O);const H=[O[0]-.3,O[1]-.25,O[2]];sc.stick(O,H,5.8,CL.O,CL.H);sc.ball(H,8.4,CL.H);return{O,H}};
  Lstage(c);const ms=[mol([-1.6,.6,0],0),mol([.3,-1.0,.4],1.2),mol([1.6,.9,-.6],2.6),mol([-1.2,-1.4,-.8],-.8)];for(let i=0;i<ms.length;i++)sc.dash(ms[i].H,ms[(i+1)%ms.length].O,'#69db7c',2.5);sc.run();
  const a=ms[0].H,b=ms[1].O,m=sc.P([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]);Lnote(c,'hydrogen bond O–H···O',485,150,m[0],m[1],'#1d6b3a');Lplaque(c,`${BP[p.n-1][0]} boils at ${BP[p.n-1][1]} °C`,44,98,'left',14,'#7a5a00')},
 assumption:'Boiling points at 1 atm from standard tables.'});

/* ---------- 8 Aldehydes, Ketones and Carboxylic Acids ---------- */
const ACID=[['HCOOH','Formic acid',3.75],['CH₃COOH','Acetic acid',4.76],['FCH₂COOH','Fluoroacetic acid',2.59],['ClCH₂COOH','Chloroacetic acid',2.86],['Cl₂CHCOOH','Dichloroacetic acid',1.29],['Cl₃CCOOH','Trichloroacetic acid',.65],['C₆H₅COOH','Benzoic acid',4.19]];
add({...ch(8,'Aldehydes, Ketones and Carboxylic Acids',OR),id:'chem-acid-strength',title:'Strength of carboxylic acids',
 description:'Compare the pKₐ of carboxylic acids and see how electron-withdrawing groups make them stronger.',
 formula:'pKₐ = −log Kₐ ;  smaller pKₐ = stronger acid',
 observe:'Each electron-withdrawing Cl stabilises the carboxylate ion, so Cl₃CCOOH is far stronger than CH₃COOH.',
 tryText:'Put the chloroacetic acids in order of strength.',
 controls:[R('i','Acid',1,7,1,2)],
 metrics:p=>{const [fm,n,pk]=ACID[p.i-1];return[N('Acid',`${n} (${fm})`),N('pKₐ',pk,'',2),N('Kₐ',Math.pow(10,-pk),'',3),N('Strength vs acetic acid',Math.pow(10,4.76-pk),'×',1)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:42,cx:270,cy:285,pitch:.22,yaw:-.12}),X0=-3.6;ACID.forEach(([fm,n,pk],i)=>{const h=(5-pk)*.8,x=X0+i*1.2,on=i===p.i-1;s.box([x,h/2,0],[.8,h,.8],on?'#ffd43b':'#ff8787',{spec:.5});s.engrave([x,h+.2+(i%2)*.32,.42],fm,on?'#ffd43b':'#e9f6ff',9,9e5)});s.callout([X0+(p.i-1)*1.2,(5-ACID[p.i-1][2])*.4,.42],`pKₐ ${ACID[p.i-1][2]}`,'#ffd43b',-40,50);s.render();tag(c,'taller bar = stronger acid (bar height ∝ 5 − pKₐ)',44,98,C.muted,13)},
 assumption:'pKₐ values in water at 298 K (NCERT table).'});

/* ---------- 9 Amines ---------- */
const AM=[['NH₃','Ammonia',4.75],['CH₃NH₂','Methanamine',3.38],['(CH₃)₂NH','N-Methylmethanamine',3.27],['(CH₃)₃N','N,N-Dimethylmethanamine',4.22],['C₂H₅NH₂','Ethanamine',3.29],['(C₂H₅)₂NH','N-Ethylethanamine',3.00],['(C₂H₅)₃N','N,N-Diethylethanamine',3.25],['C₆H₅NH₂','Aniline',9.38]];
add({...ch(9,'Amines',OR),id:'chem-amine-basicity',title:'Basic strength of amines',
 description:'Compare the pK_b of ammonia, aliphatic amines and aniline in water.',
 formula:'pK_b = −log K_b ;  smaller pK_b = stronger base',
 observe:'Alkyl groups push electrons to N, making aliphatic amines stronger bases than ammonia; in water, solvation makes 2° amines strongest. Aniline is much weaker because its lone pair is delocalised into the ring.',
 tryText:'Why is (CH₃)₃N weaker than (CH₃)₂NH in water?',
 controls:[R('i','Amine',1,8,1,3)],
 metrics:p=>{const [fm,n,pk]=AM[p.i-1];return[N('Amine',`${n} (${fm})`),N('pK_b',pk,'',2),N('K_b',Math.pow(10,-pk),'',3)]},
 draw:(c,p,t)=>{const s=P3.scene(c,{scale:34,cx:270,cy:292,pitch:.22,yaw:-.12}),X0=-3.6;AM.forEach(([fm,n,pk],i)=>{const h=(10-pk)*.45,x=X0+i*1.2,on=i===p.i-1;s.box([x,h/2,0],[.8,h,.8],on?'#ffd43b':'#4dabf7',{spec:.5});s.engrave([x,h+.2+(i%2)*.32,.42],fm,on?'#ffd43b':'#e9f6ff',9,9e5)});s.callout([X0+(p.i-1)*1.2,(10-AM[p.i-1][2])*.22,.42],`pK_b ${AM[p.i-1][2]}`,'#ffd43b',-40,50);s.render();tag(c,'taller bar = stronger base (bar height ∝ 10 − pK_b)',44,98,C.muted,13)},
 assumption:'pK_b values in aqueous solution (NCERT Table 9.3).'});

/* ---------- 10 Biomolecules ---------- */
add({...ch(10,'Biomolecules','BIOMOLECULES'),id:'chem-glucose-mutarotation',title:'Glucose: ring forms and mutarotation',
 description:'Dissolve pure α- or β-D-glucose and watch the optical rotation change until the two forms reach equilibrium.',
 formula:'[α]_D: α-glucose +112°, β-glucose +18.7°, equilibrium mixture +52.7°',
 observe:'Both anomers interconvert through the open-chain form until about 36 % α and 64 % β are present.',
 tryText:'Start from β-glucose. Does the rotation rise or fall?',
 controls:[S('start','Dissolve','alpha',[['alpha','α-D-glucose'],['beta','β-D-glucose']]),R('min','Time after dissolving',0,240,1,30,'min')],
 metrics:p=>{const r=mut(p);return[N('α-anomer',r.a*100,'%',1),N('β-anomer',(1-r.a)*100,'%',1),N('Specific rotation',r.rot,'°',1)]},
 draw:(c,p,t)=>{const r=mut(p),s=P3.scene(c,{scale:62,cx:230,cy:280,yaw:t*.2,pitch:.35}),ring=[];for(let i=0;i<6;i++){const a=TAU*i/6,q=[.9*Math.cos(a),.18*(i%2?1:-1),.9*Math.sin(a)];ring.push(q)}
  const E=i=>i===0?'O':'C';ring.forEach((q,i)=>{stick(s,q,ring[(i+1)%6],1,{ca:E(i),cb:E((i+1)%6),r:.07});atom(s,q,E(i),.85)});const anomeric=ring[1],isA=r.a>=.5;const oh=V.add(anomeric,[.35,isA?-.6:.6,.2]);stick(s,anomeric,oh,1,{ca:'C',cb:'O',r:.06});atom(s,oh,'O',.8);const hh=V.add(oh,[.25,isA?-.2:.2,0]);stick(s,oh,hh,1,{ca:'O',cb:'H',r:.05});atom(s,hh,'H',.7);
  for(let i=2;i<5;i++){const q=V.add(ring[i],[V.norm(ring[i])[0]*.45,i%2?.5:-.5,V.norm(ring[i])[2]*.45]);stick(s,ring[i],q,1,{ca:'C',cb:'O',r:.06});atom(s,q,'O',.7)}const c6=V.add(ring[5],[.3,.8,-.2]);stick(s,ring[5],c6,1,{ca:'C',cb:'C',r:.06});atom(s,c6,'C',.8);
  s.callout(anomeric,`C1 (anomeric): OH ${isA?'down = α':'up = β'}`,'#ffd43b',60,-60);s.callout(ring[0],'ring O','#ff8787',-60,-40);s.render();
  chart(c,420,96,236,170,{title:'Specific rotation vs time',xl:'min',xmin:0,xmax:240,ymin:0,ymax:120,series:[{fn:m=>mut({...p,min:m}).rot,col:C.gold},{fn:()=>52.7,col:'#8ca6b9',dash:[4,4]}],marker:[p.min,r.rot]})},
 assumption:'First-order approach to equilibrium (36 % α, 64 % β) with a half-time of about 40 min at room temperature (illustrative).'});
function mut(p){const eq=.36,a0=p.start==='alpha'?1:0,a=eq+(a0-eq)*Math.exp(-p.min*.693/40);return{a,rot:112*a+18.7*(1-a)}}

done();
})();
