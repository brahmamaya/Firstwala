/* Competitive mode · PYQ slide export. Makes 16:9 black slides (one question per slide, room left for the solution) and saves them
   as a PDF (slides as pages) or as an editable PowerPoint (real text boxes). Built in the browser: no library, no server,
   nothing leaves the device. Loaded only when a student presses Download. */
(() => {
'use strict';
const W=1920,H=1080,PX=6350,FONT0='system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';let FONT=FONT0;
/* two looks for the slides: black (default) and white. The teacher chooses when downloading; make() sets it. */
const PAL={dark:{name:'dark',bg:'#000000',logo:'#ffffff',logoA:.55,fig:'#ffffff',tx:'#ffffff',dim:'#9aa6bb',acc:'#7cc0ff',ok:'#6be3a8',line:'#2a3550',qn:['#0c3a28','#3ddc97','#3ddc97'],yr:['#262006','#ffd54a','#ffd54a'],dk1:'000000',lt1:'FFFFFF'},
  light:{name:'light',bg:'#ffffff',logo:'#0b1220',logoA:.8,fig:'#0b1220',tx:'#0b1220',dim:'#5b6b82',acc:'#1a56c4',ok:'#0b7a45',line:'#c7d1df',qn:['#e1f6ea','#16a05f','#0b7a45'],yr:['#fff4d6','#c98a00','#8a5d00'],dk1:'FFFFFF',lt1:'000000'}};
PAL.paper={name:'paper',bg:'#ffffff',logo:'#000000',logoA:1,fig:'#000000',tx:'#000000',dim:'#222222',acc:'#000000',ok:'#000000',line:'#000000',qn:['#fff','#000','#000'],yr:['#fff','#000','#000'],dk1:'FFFFFF',lt1:'000000'};   /* printed papers: plain black on white */
let P=PAL.dark,C=PAL.dark;
const setPalette=n=>{P=PAL[n]||PAL.dark;C=P};
const PAD=80,LOGO={w:250,h:72,x:W-PAD-250,y:36};
const BAND=LOGO.y+LOGO.h+18;   /* the question starts below the logo band, so the logo never covers text */
const parse=t=>window.PhysicaRankMath.parse(t);
let cx=null;const F=(fs,b)=>`${b?'700 ':''}${Math.round(fs*10)/10}px ${FONT}`;

/* ---------- canvas typesetter: text, powers, fractions, radicals ---------- */
function mNodes(ns,fs,b){let w=0,a=fs*.78,d=fs*.22;for(const x of ns){const m=mNode(x,fs,b);w+=m.w;a=Math.max(a,m.a);d=Math.max(d,m.d)}return{w,a,d}}
/* Vector arrows: letter + combining arrow (U+20D7) shows as an empty box in fonts that lack the mark, so the slide draws the letter and a small arrow over it itself */
const VEC=/([^\s\u20d7]\u20d7)/,vparts=t=>t.includes('\u20d7')?t.split(VEC).filter(Boolean):[t];
function mNode(x,fs,b){
  if(x.k==='t'){cx.font=F(fs,b);return{w:vparts(x.s).reduce((w,p)=>w+cx.measureText(p.length===2&&p[1]==='\u20d7'?p[0]:p).width,0),a:fs*.78,d:fs*.22}}
  if(x.k==='sup'){const m=mNodes(x.c,fs*.68,b);return{w:m.w,a:m.a+fs*.36,d:Math.max(0,m.d-fs*.36)}}
  if(x.k==='fr'){const n=mNodes(x.n,fs*.86,b),d=mNodes(x.d,fs*.86,b);return{w:Math.max(n.w,d.w)+fs*.3,a:fs*.4+n.d+n.a,d:Math.max(0,d.a+d.d+fs*.1-fs*.3)}}
  const c=mNodes(x.c,fs,b);return{w:fs*.6+c.w+fs*.1,a:c.a+fs*.2,d:c.d}}
function dNodes(ns,fs,x,y,col,b){for(const n of ns){const m=mNode(n,fs,b);
    if(n.k==='t'){cx.font=F(fs,b);cx.fillStyle=col;cx.textBaseline='alphabetic';let px=x;for(const p of vparts(n.s)){const v=p.length===2&&p[1]==='\u20d7',tx=v?p[0]:p,w=cx.measureText(tx).width;cx.fillText(tx,px,y);
      if(v){const ay=y-fs*.86,x0=px+w*.1,x1=px+w*.9,h=fs*.07;cx.strokeStyle=col;cx.lineWidth=Math.max(1.2,fs*.05);cx.beginPath();cx.moveTo(x0,ay);cx.lineTo(x1,ay);cx.moveTo(x1-h*1.6,ay-h);cx.lineTo(x1,ay);cx.lineTo(x1-h*1.6,ay+h);cx.stroke()}px+=w}}
    else if(n.k==='sup')dNodes(n.c,fs*.68,x,y-fs*.36,col,b);
    else if(n.k==='fr'){const nn=mNodes(n.n,fs*.86,b),dd=mNodes(n.d,fs*.86,b),ax=fs*.3,g=fs*.1;
      dNodes(n.n,fs*.86,x+(m.w-nn.w)/2,y-ax-g-nn.d,col,b);dNodes(n.d,fs*.86,x+(m.w-dd.w)/2,y-ax+g+dd.a,col,b);
      cx.strokeStyle=col;cx.lineWidth=Math.max(1.5,fs*.045);cx.beginPath();cx.moveTo(x+fs*.06,y-ax);cx.lineTo(x+m.w-fs*.06,y-ax);cx.stroke()}
    else{const c=mNodes(n.c,fs,b),sw=fs*.6,top=y-m.a+fs*.04;cx.strokeStyle=col;cx.lineWidth=Math.max(1.5,fs*.05);cx.lineJoin='round';cx.beginPath();
      cx.moveTo(x+sw*.02,y-fs*.32);cx.lineTo(x+sw*.22,y-fs*.38);cx.lineTo(x+sw*.5,y+c.d+fs*.02);cx.lineTo(x+sw*.9,top);cx.lineTo(x+m.w,top);cx.stroke();dNodes(n.c,fs,x+sw,y,col,b)}
    x+=m.w}return x}
const words=ns=>{const ws=[];let cur=[];for(const n of ns){if(n.k==='t'){for(const p of n.s.split(/(\s+)/)){if(!p)continue;if(/^\s+$/.test(p)){if(cur.length){ws.push(cur);cur=[]}}else cur.push({k:'t',s:p})}}else cur.push(n)}if(cur.length)ws.push(cur);return ws};
/* lay a paragraph out in maxW; text may hold several lines (\n) */
function layout(text,fs,maxW,b){cx.font=F(fs,b);const sp=cx.measureText(' ').width,lines=[],lead=fs*.3;
  for(const raw of String(text).split('\n')){let ln={ws:[],w:0,a:fs*.78,d:fs*.22};
    for(const wd of words(parse(raw))){const m=mNodes(wd,fs,b);if(ln.ws.length&&ln.w+sp+m.w>maxW){lines.push(ln);ln={ws:[],w:0,a:fs*.78,d:fs*.22}}ln.w+=(ln.ws.length?sp:0)+m.w;ln.ws.push({wd,m});ln.a=Math.max(ln.a,m.a);ln.d=Math.max(ln.d,m.d)}
    lines.push(ln)}
  let h=0;lines.forEach((l,i)=>{h+=l.a+l.d+(i?lead:0)});return{lines,h,sp,lead,fs,b,maxLine:Math.max(...lines.map(l=>l.w))}}
function drawLay(L,x,y,w,col,al){let by=y;L.lines.forEach((l,i)=>{by+=(i?L.lead:0)+l.a;let px=al==='r'?x+w-l.w:al==='c'?x+(w-l.w)/2:x;for(const {wd,m} of l.ws){dNodes(wd,L.fs,px,by,col,L.b);px+=m.w+L.sp}by+=l.d})}

/* ---------- logo (white, see-through), drawn the same way as the site's brand mark ---------- */
async function logoCanvas(){try{await document.fonts.load('800 40px Orbitron')}catch{}
  const k=6,c=document.createElement('canvas');c.width=LOGO.w*k;c.height=LOGO.h*k;const g=c.getContext('2d');g.scale(k,k);g.globalAlpha=P.logoA;g.fillStyle=P.logo;g.textAlign='right';g.textBaseline='middle';
  let fs=34;g.font=`800 ${fs}px Orbitron,${FONT}`;while(fs>14&&g.measureText('physica.in').width>LOGO.w-4){fs--;g.font=`800 ${fs}px Orbitron,${FONT}`}
  g.fillText('physica.in',LOGO.w-2,LOGO.h/2+2);return c}

/* ---------- slide specs: one list of elements, drawn on canvas (PDF) and written as shapes (PPT) ---------- */
const letters=(q)=>[].concat(q.c??[]).map(i=>'abcde'[i]);
const answerText=q=>q.o?letters(q).join(', '):q.n!=null?String(q.n):String(q.a||'').replace(/\s{2,}/g,'   ');
const txt=(x,y,w,paras)=>({t:'text',x,y,w,paras,h:0});
function fit(make,from,to,maxH){for(let fs=from;fs>=to;fs-=2){const r=make(fs);if(r.h<=maxH||fs-2<to)return r}}
function optBlock(opts,fs,w){const fo=fs*.94,lw=fo*2.2,gap=fo*.6;
  for(const cols of [2,1]){const cw=cols===2?(w-gap*2)/2:w,ls=opts.map(o=>layout(o,fo,cw-lw));
    if(cols===2&&(ls.some(l=>l.lines.length>1)||opts.length%2))continue; /* two columns only when every option is one short line: it saves height for the teacher's working */
    const cells=[];let y=0;for(let i=0;i<opts.length;i+=cols){const row=ls.slice(i,i+cols),rh=Math.max(...row.map(l=>l.h));row.forEach((l,j)=>cells.push({i:i+j,x:j*(cw+gap*2),y,w:cw,l}));y+=rh+fo*.45}
    return{cells,h:y-fo*.45,fo,lw,cols}}}
const figCanvas=q=>figSpecCanvas(q.fig);
async function figSpecCanvas(spec){if(!spec||!window.PhysicaFig)return null;try{const g=window.PhysicaFig(spec);if(!g)return null;g.setAttribute('style','color:'+P.fig);g.setAttribute('font-family','Arial,Helvetica,sans-serif');const vb=g.viewBox.baseVal,w=vb.width||240,h=vb.height||140;g.setAttribute('width',w);g.setAttribute('height',h);g.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(g));await img.decode();const k=3,c=document.createElement('canvas');c.width=w*k;c.height=h*k;c.getContext('2d').drawImage(img,0,0,w*k,h*k);return{c,ar:w/h}}catch{return null}}
const rect=(x,y,w,h,fill)=>({t:'rect',x,y,w,h,fill});
function frame(meta,n,N){return[rect(0,0,W,H,P.bg),{t:'img',k:'logo',...LOGO},txt(PAD,H-58,500,[{s:n+' / '+N,fs:24,c:C.dim}])]}
/* one question laid out in a box: the whole slide (half=null) or its left / right half (two questions on one slide) */
async function questionEls(q,i,withSol,half){const els=[],fig=await figCanvas(q),X0=half==='R'?W/2+PAD/2:PAD,CW=half?W/2-PAD*1.5:W-PAD*2;
  /* header: question number (green) and exam + year (yellow), both as bold pills at the top left of the box */
  const hy=LOGO.y+8,hh=56;cx.font=F(30,1);const qn='Q'+(i+1),qw=cx.measureText(qn).width+40;
  els.push({t:'pill',x:X0,y:hy,w:qw,h:hh,fill:P.qn[0],stroke:P.qn[1],text:qn,color:P.qn[2],fs:30});
  const yr=String(q.y),avail=(half==='R'?W-PAD-LOGO.w-30-X0:half?CW:W-PAD-LOGO.w-30-X0)-qw-14;let yf=26;cx.font=F(yf,1);while(yf>18&&cx.measureText(yr).width+40>avail){yf-=2;cx.font=F(yf,1)}
  const yw=cx.measureText(yr).width+40;
  els.push({t:'pill',x:X0+qw+14,y:hy,w:Math.min(yw,avail),h:hh,fill:P.yr[0],stroke:P.yr[1],text:yr,color:P.yr[2],fs:yf});
  /* the question stays in the upper part of the slide with a smaller type size: the rest of the slide is the teacher's working space (questions-only deck) or the solution */
  const top=BAND+20,bottom=withSol?560:520;
  const areaH=bottom-top,figW=fig?Math.min(half?340:560,Math.round(areaH*.95*fig.ar)):0,qW=CW-(fig?figW+(half?30:50):0);
  const blk=fit(fs=>{const ql=layout(q.q,fs,qW),ob=q.o?optBlock(q.o,fs,fig?qW:CW):null,left=ql.h+(ob?fs*.8+ob.h:0);return{fs,ql,ob,h:fig?Math.max(left,figW/fig.ar):left}},34,18,areaH);
  const qEl=txt(X0,top,qW,[{s:q.q,fs:blk.fs,c:C.tx}]);qEl.h=blk.ql.h;els.push(qEl);
  if(fig)els.push({t:'img',k:'fig'+i,x:X0+CW-figW,y:top,w:figW,h:figW/fig.ar,canvas:fig.c,spec:q.fig});
  let y=top+blk.ql.h;
  if(blk.ob){y+=blk.fs*.8;for(const c of blk.ob.cells){const e=txt(X0+c.x,y+c.y,c.w,[{s:q.o[c.i],fs:blk.ob.fo,c:C.tx,label:'('+'abcde'[c.i]+')',lw:blk.ob.lw}]);e.h=c.l.h;els.push(e)}y+=blk.ob.h}if(fig)y=Math.max(y,top+figW/fig.ar);
  if(withSol){const lines=['Answer: '+(q.o?letters(q).map(l=>'('+l+')').join(' ')+'  '+[].concat(q.c).map(k=>q.o[k]).join(';  '):answerText(q)),...String(q.s||'').split('\n').filter(Boolean)],sy=Math.max(y+36,bottom+30),room=H-80-sy;
    els.push(rect(X0,bottom+6,CW,2,C.line));
    const r=fit(fs=>{const ls=lines.map((s2,j)=>layout(s2,fs,CW,j===0));return{fs,ls,h:ls.reduce((a2,l)=>a2+l.h,0)+fs*.55*(ls.length-1)}},34,half?14:16,room);
    const e=txt(X0,sy,CW,lines.map((s2,j)=>({s:s2,fs:r.fs,c:j?C.tx:C.ok,b:j===0,gap:r.fs*.55})));e.h=r.h;els.push(e)}
  else{const aw=Math.min(760,CW),e=txt(X0+CW-aw,H-76,aw,[{s:'Ans: '+answerText(q),fs:half?30:36,c:C.acc,b:1,al:'r'}]);e.h=52;els.push(e)}
  return els}
async function questionSlide(q,i,N,withSol,meta,topic){return[...frame(meta,i+1,N),...await questionEls(q,i,withSol,null)]}
/* two questions on one slide: the first on the left half, the second on the right half, a faint dotted line (30% strength) between them */
const mixHex=(a,b,t)=>{const h=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16)),x=h(a),y=h(b);return'#'+x.map((v,k)=>Math.round(v*t+y[k]*(1-t)).toString(16).padStart(2,'0')).join('')};
async function pairSlide(q1,i,q2,N,withSol,meta){const els=frame(meta,(i+1)+'–'+(i+2),N),col=mixHex(P.tx,P.bg,.3);
  els.push(...await questionEls(q1,i,withSol,'L'),...await questionEls(q2,i+1,withSol,'R'));
  for(let y=BAND+14;y<H-96;y+=28)els.push(rect(W/2-2,y,4,14,col));return els}
/* ---------- cover slide: centred bold chapter and exam, faint chapter-themed art behind (edges only), one light line ---------- */
const JOKE=[[/^Units/,'Because “5” is not an answer. “5 metres” is.'],[/Kinematics/,'Every journey is just a graph, and every graph is just a journey.'],[/Laws of Motion/,'Newton gave us physics and a good reason to blame friction.'],[/Work, Energy/,'Studying hard is not “work” in physics unless something moves. Sorry!'],[/Rotational/,'Everything goes in circles here, including your doubts until they are solved.'],[/Gravitation/,'What goes up must come down. Your marks should not.'],[/Solids and Liquids/,'Solids hold their shape, liquids go with the flow. Be a bit of both.'],[/Thermodynamics/,'Entropy always increases, just like the mess on your study table.'],[/Kinetic/,'Billions of tiny molecules, and not one of them has ever asked for notes.'],[/Oscillations/,'Up, down, repeat, just like a Monday morning.'],[/Electrostatics/,'Opposites attract, likes repel. Your classroom knew this already.'],[/Current Elec/,'Stay positive and keep the current flowing.'],[/Magnetic Eff/,'Magnets know the secret of attraction. We only know the formulas.'],[/Induction/,'Change is the only constant, and Faraday would nod.'],[/Electromagnetic Waves/,'Light, radio, X-rays: one family, very different party manners.'],[/^Optics/,'Let us see things clearly, at least in the exam.'],[/Dual Nature/,'Is it a wave or a particle? Yes.'],[/Atoms and Nuclei/,'Small things, big energy, just like you before an exam.'],[/Electronic Devices/,'Diodes: the only ones who truly believe in one-way traffic.'],[/Experimental/,'Least count: the smallest thing that can cost you a mark.'],
  [/^Sets/,'Every element has its place. Find yours.'],[/Trigonometric Functions/,'Triangles are simple, until someone asks for sin 75°.'],[/Binomial/,'Expand your mind, and the bracket too.'],[/Complex Numbers/,'Imaginary numbers, very real marks.'],[/Permutations/,'Order matters here. Unlike in your school bag.'],[/Sequences/,'Terms and conditions apply to every term.'],[/Straight Lines/,'The shortest path between two points is a straight line, and a straight answer.'],[/Conic/,'Cut a cone, get a parabola. Cut the syllabus, get peace.'],[/Limits/,'Getting closer and closer without ever getting there, like the weekend.'],[/Statistics/,'Nine out of ten students prefer questions that come with answers.'],[/Logarithm/,'Making big numbers feel small since 1614.'],[/^Relations and Functions/,'Every input has exactly one output, unlike your plans for Sunday.'],[/Inverse Trig/,'Undoing sin, one angle at a time.'],[/Matrices/,'Rows and columns: organising numbers better than your desk.'],[/Continuity/,'Smooth curves only. Sharp corners are not allowed.'],[/Application of Derivatives/,'Maximise marks, minimise worry.'],[/^Integrals/,'Adding up infinitely many tiny pieces: patience, with symbols.'],[/Application of Integrals/,'Finding the area under the curve, because every curve deserves its due.'],[/Differential/,'Solve the change and the rest will follow.'],[/Vector/,'Direction matters. So does magnitude.'],[/Three Dim/,'One more dimension, one more reason to draw a neat diagram.'],[/Probability/,'Chance of passing: very high, if you practise.']];
const jokeFor=ch=>(JOKE.find(([r])=>r.test(ch))||[0,'Practise a little every day and the marks will take notice.'])[1];
const ART=[[/^Sets|^Relations/,'venn grid'],[/Trigonometric/,'sine circ'],[/Binomial/,'pascal grid'],[/Complex/,'circ nums:i'],[/Permutations/,'dots nums:pc'],[/Sequences/,'bars nums:seq'],[/Straight|Conic|Three Dim|Vector/,'grid conic'],[/Limits|Continuity|Derivatives|Integrals|Differential/,'curve grid'],[/Statistics|Probability/,'bell bars'],[/Logarithm/,'curve nums:log'],[/Matrices/,'matrix grid'],[/Units|Experimental/,'ruler dots'],[/Kinematics|Laws|Work|Rotational/,'arc orbit'],[/Gravitation|Atoms|Dual/,'orbit dots'],[/Solids|Thermo|Kinetic/,'dots curve'],[/Oscillations|Waves/,'sine sine'],[/Electrostatics|Current|Devices/,'field dots'],[/Magnetic|Induction/,'loops sine'],[/Optics/,'rays circ']];
function chapterArt(meta){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const pr=(ART.find(([r])=>r.test(meta.chapter))||[0,meta.subject==='Maths'?'grid arc':'sine orbit'])[1].split(' ');
  const anchors=[[60,70,1.25],[W-430,60,1.25],[50,H-430,1.2],[W-400,H-420,1.2],[30,H/2-200,.9],[W-300,H/2-200,.9]];
  g.lineWidth=4;g.lineCap='round';g.font=F(46,1);g.textBaseline='middle';
  const col=(a,k)=>{g.strokeStyle=g.fillStyle=(k?C.tx:C.acc);g.globalAlpha=a};
  const draw=(nm,x,y,s)=>{const R=s*170;g.save();g.translate(x,y);col(.7);
    if(nm==='grid'){for(let k=0;k<=5;k++){g.beginPath();g.moveTo(k*R/5,0);g.lineTo(k*R/5,R);g.moveTo(0,k*R/5);g.lineTo(R,k*R/5);g.stroke()}}
    else if(nm==='sine'||nm==='curve'){g.beginPath();for(let k=0;k<=60;k++){const t=k/60,X=t*R*2.2,Y=nm==='sine'?R/2+Math.sin(t*Math.PI*4)*R*.38:R-(t*t*1.7+t*.2)*R*.9;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke();if(nm==='curve'){col(.3,1);g.beginPath();g.moveTo(R*.5,R*.9);g.lineTo(R*1.5,R*.2);g.stroke()}}
    else if(nm==='arc'){g.beginPath();g.moveTo(0,R);g.quadraticCurveTo(R*.9,-R*.4,R*1.8,R);g.stroke();for(let k=0;k<5;k++){const t=(k+.5)/5,X=t*R*1.8,Y=R-4*R*.7*t*(1-t)*1.0;g.beginPath();g.arc(X,Y,7,0,7);g.fill()}}
    else if(nm==='circ'||nm==='orbit'||nm==='loops'){const n=nm==='loops'?3:1;for(let k=1;k<=n;k++){g.beginPath();g.ellipse(R/2,R/2,R/2*k/n,nm==='orbit'?R*.22*k/n:R/2*k/n,nm==='orbit'?-.5:0,0,7);g.stroke()}
      if(nm==='circ'){g.beginPath();g.moveTo(0,R/2);g.lineTo(R,R/2);g.moveTo(R/2,0);g.lineTo(R/2,R);g.stroke();g.beginPath();g.moveTo(R/2,R/2);g.lineTo(R*.85,R*.2);g.stroke()}
      else{g.beginPath();g.arc(R/2,R/2,10,0,7);g.fill()}}
    else if(nm==='venn'){for(const [dx,dy] of [[.3,.3],[.62,.3],[.46,.6]]){g.beginPath();g.arc(dx*R*1.2,dy*R*1.2,R*.3,0,7);g.stroke()}}
    else if(nm==='bars'||nm==='bell'){if(nm==='bars'){for(let k=0;k<6;k++){g.fillRect(k*R/5,R-R*(.15+k*.14),R/8,R*(.15+k*.14))}}else{g.beginPath();for(let k=0;k<=40;k++){const t=k/40*2-1,X=(t+1)*R,Y=R-Math.exp(-t*t*4)*R*.9;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.stroke()}}
    else if(nm==='dots'){for(let a=0;a<4;a++)for(let b2=0;b2<4;b2++){g.beginPath();g.arc(a*R/4+10,b2*R/4+10,(a+b2)%3?6:11,0,7);g.fill()}}
    else if(nm==='rays'){g.beginPath();g.ellipse(R*.7,R/2,R*.1,R*.45,0,0,7);g.stroke();for(const dy of [.15,.4,.65,.9]){g.beginPath();g.moveTo(0,dy*R);g.lineTo(R*.7,R/2);g.lineTo(R*1.6,R*(1-dy)*.9+R*.05);g.stroke()}}
    else if(nm==='conic'){g.beginPath();g.ellipse(R*.5,R/2,R*.5,R*.28,.4,0,7);g.stroke();g.beginPath();g.moveTo(R*1.1,R*.1);g.quadraticCurveTo(R*1.5,R*.5,R*1.1,R*.95);g.stroke()}
    else if(nm==='field'){for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(0,R/2);g.quadraticCurveTo(R*.6,R/2+k*R*.45,R*1.2,R/2);g.stroke()}g.beginPath();g.arc(0,R/2,10,0,7);g.fill();g.beginPath();g.arc(R*1.2,R/2,10,0,7);g.stroke()}
    else if(nm==='ruler'){g.beginPath();g.moveTo(0,R*.5);g.lineTo(R*1.8,R*.5);g.stroke();for(let k=0;k<=18;k++){g.beginPath();g.moveTo(k*R/10,R*.5);g.lineTo(k*R/10,R*.5-(k%5?14:30));g.stroke()}}
    else if(nm==='matrix'){g.font=F(46,1);for(let a=0;a<3;a++)for(let b2=0;b2<3;b2++)g.fillText(String((a*3+b2*2+1)%9+1),b2*R*.3+30,a*R*.3+30);g.beginPath();g.moveTo(10,0);g.lineTo(0,0);g.lineTo(0,R*.9);g.lineTo(10,R*.9);g.stroke()}
    else if(nm==='pascal'){g.font=F(44,1);for(let a=0;a<5;a++){let v=1;for(let b2=0;b2<=a;b2++){g.fillText(String(v),R*.5+(b2-a/2)*R*.34,a*R*.28+20);v=v*(a-b2)/(b2+1)}}}
    else if(nm.startsWith('nums')){const T={i:'i² = −1  ·  z = x + iy  ·  |z|',pc:'n!  ·  ⁿPᵣ  ·  ⁿCᵣ',seq:'a, a+d, a+2d  ·  Σ  ·  ar',log:'log  ·  ln  ·  eˣ'}[nm.slice(5)]||'';g.font=F(38,1);g.fillText(T,0,R/2)}
    g.restore()};
  const list=pr.flatMap(n=>[n,n,n]);anchors.forEach((a,k)=>{const nm=list[k%list.length];if(nm.startsWith('nums')&&k<6)return;draw(nm,a[0],a[1],a[2])});
  /* keep the middle (the title) clear: erase the centre softly so nothing overlaps the text */
  g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.save();g.translate(W/2,H/2);g.scale(1.9,1);const gr=g.createRadialGradient(0,0,300,0,0,640);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.8)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(-W,-H,W*2,H*2);g.restore();
  g.globalCompositeOperation='source-over';
  /* overall faintness (the art is a background, not a picture): redraw at low opacity */
  const out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d');o.globalAlpha=P.name==='light'?.5:.45;o.drawImage(cv,0,0);return out}
function titleSlide(meta,N,withSol){const els=[rect(0,0,W,H,P.bg),{t:'img',k:'art',x:0,y:0,w:W,h:H,canvas:chapterArt(meta)},{t:'img',k:'logo',...LOGO}];
  const ch=fit(fs=>{const l=layout(meta.chapter,fs,W-PAD*2-160,1);return{fs,h:l.h}},100,56,230);
  const subj=meta.exam+'  ·  '+meta.subject+'  ·  '+meta.cls,joke='“'+jokeFor(meta.chapter)+'”';
  const hs=layout(subj,44,W-PAD*2,1).h,hj=layout(joke,30,W-PAD*2-300,0).h,gap=22;let y=118;
  els.push(txt(PAD,y,W-PAD*2,[{s:'PREVIOUS YEAR QUESTIONS',fs:28,c:C.acc,b:1,al:'c'}]));y+=34+gap;
  const e=txt(PAD+80,y,W-PAD*2-160,[{s:meta.chapter,fs:ch.fs,c:C.tx,b:1,al:'c'}]);e.h=ch.h;els.push(e);y+=ch.h+gap;
  els.push(rect(W/2-90,y,180,4,C.acc));y+=4+gap;
  els.push(txt(PAD,y,W-PAD*2,[{s:subj,fs:44,c:C.tx,b:1,al:'c'}]));y+=hs+gap*.6;
  els.push(txt(PAD+150,y,W-PAD*2-300,[{s:joke,fs:30,c:C.dim,al:'c'}]));y+=hj+gap*1.4;
  /* topics on the same page: the largest text that fits the space left */
  const TW=1300,TX=(W-TW)/2,room=H-100-y,pp=meta.papers.length?{s:'Papers: '+meta.papers.join('  ·  '),c:C.dim}:null;
  const build=full=>[...(pp?[pp]:[]),...meta.topics.flatMap(t=>full?[{s:t.name+'  ('+t.n+')',b:1,c:C.tx},{s:t.subs.map(s=>s[0]+' ('+s[1]+')').join('   ·   '),c:C.dim}]:[{s:t.name+'  ('+t.n+')',b:1,c:C.tx}])];
  const size=ps=>fit(fs=>{const ls=ps.map(p=>layout(p.s,fs,TW,p.b));return{fs,h:ls.reduce((a,l)=>a+l.h,0)+fs*.3*(ls.length-1)}},28,15,room);
  let ps=build(true),r=size(ps);if(r.h>room){ps=build(false);r=size(ps)}
  const te=txt(TX,y,TW,ps.map(p=>({...p,fs:r.fs,gap:r.fs*.3,al:'c'})));te.h=r.h;els.push(te);
  els.push(txt(PAD,H-70,1200,[{s:N+' questions  ·  '+(withSol?'questions with solutions':'questions only'),fs:26,c:C.dim}]));
  return els}

/* ---------- canvas drawing (for the PDF) ---------- */
const SS=1; /* page scale: 1 = 1920x1080 (fast); 2 was too slow to download */
let slideCv=null;
function drawSlide(els,logo,vec){let cv=null;if(vec)cx=vec;else{cv=slideCv||(slideCv=document.createElement('canvas'));if(cv.width!==W*SS){cv.width=W*SS;cv.height=H*SS}cx=cv.getContext('2d');cx.setTransform(SS,0,0,SS,0,0);cx.clearRect(0,0,W,H)}cx.lineCap='round';
  for(const e of els){
    if(e.t==='rect'){cx.fillStyle=e.fill;cx.fillRect(e.x,e.y,e.w,e.h)}
    else if(e.t==='pill'){const r=e.h/2;cx.beginPath();cx.moveTo(e.x+r,e.y);cx.arcTo(e.x+e.w,e.y,e.x+e.w,e.y+e.h,r);cx.arcTo(e.x+e.w,e.y+e.h,e.x,e.y+e.h,r);cx.arcTo(e.x,e.y+e.h,e.x,e.y,r);cx.arcTo(e.x,e.y,e.x+e.w,e.y,r);cx.closePath();cx.fillStyle=e.fill;cx.fill();cx.lineWidth=2.5;cx.strokeStyle=e.stroke;cx.stroke();
      cx.font=F(e.fs,1);cx.fillStyle=e.color;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(e.text,e.x+e.w/2,e.y+e.h/2+1);cx.textAlign='left';cx.textBaseline='alphabetic'}
    else if(e.t==='img'){if(vec&&e.spec)cx.drawFig(e.spec,e.x,e.y,e.w,P.fig);else cx.drawImage(e.k==='logo'?logo:e.canvas,e.x,e.y,e.w,e.h)}
    else{let y=e.y;for(const p of e.paras){const lw=p.lw||0,L=layout(p.s,p.fs,e.w-lw,p.b);
      if(p.label){cx.font=F(p.fs,1);cx.fillStyle=C.acc;cx.textBaseline='alphabetic';cx.fillText(p.label,e.x,y+L.lines[0].a)}
      drawLay(L,e.x+lw,y,e.w-lw,p.c,p.al);y+=L.h+(p.gap||0)}}}
  return cv}

/* ---------- PDF: one JPEG page per slide ---------- */
function makePDF(pages,pw=960,ph=540,iw=W,ih=H){const enc=new TextEncoder(),parts=[],off=[];let len=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
  const N=pages.length;put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));
  const obj=(n,fn)=>{off[n]=len;put(n+' 0 obj\n');fn();put('\nendobj\n')};
  obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2,()=>put('<< /Type /Pages /Count '+N+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>'));
  pages.forEach((p,i)=>{const pg=3+i*3;
    obj(pg,()=>put('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw+' '+ph+'] /Contents '+(pg+1)+' 0 R /Resources << /XObject << /I '+(pg+2)+' 0 R >> >> >>'));
    const cs='q '+pw+' 0 0 '+ph+' 0 0 cm /I Do Q';obj(pg+1,()=>{put('<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream')});
    obj(pg+2,()=>{put('<< /Type /XObject /Subtype /Image /Width '+iw+' /Height '+ih+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.length+' >>\nstream\n');put(p);put('\nendstream')})});
  const total=3+N*3,xr=len;put('xref\n0 '+total+'\n0000000000 65535 f \n');for(let n=1;n<total;n++)put(String(off[n]).padStart(10,'0')+' 00000 n \n');
  put('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'})}

/* ---------- ZIP (stored) + PPTX ---------- */
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=-1;for(let i=0;i<u.length;i++)c=CRC[(c^u[i])&255]^(c>>>8);return(c^-1)>>>0};
function zip(files,type){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  for(const f of files){const name=enc.encode(f.name),data=typeof f.data==='string'?enc.encode(f.data):f.data,crc=crc32(data);
    const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(10,0,true);lh.setUint16(12,0x21,true);lh.setUint32(14,crc,true);lh.setUint32(18,data.length,true);lh.setUint32(22,data.length,true);lh.setUint16(26,name.length,true);
    parts.push(new Uint8Array(lh.buffer),name,data);
    const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(14,0x21,true);ch.setUint32(16,crc,true);ch.setUint32(20,data.length,true);ch.setUint32(24,data.length,true);ch.setUint16(28,name.length,true);ch.setUint32(42,off,true);
    cen.push(new Uint8Array(ch.buffer),name);off+=30+name.length+data.length}
  let cl=0;for(const c of cen)cl+=c.length;const end=new DataView(new ArrayBuffer(22));end.setUint32(0,0x06054b50,true);end.setUint16(8,files.length,true);end.setUint16(10,files.length,true);end.setUint32(12,cl,true);end.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(end.buffer)],{type:type||'application/vnd.openxmlformats-officedocument.presentationml.presentation'})}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const SUPM={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻','−':'⁻','+':'⁺','(':'⁽',')':'⁾','n':'ⁿ'};
const flat=ns=>ns.map(x=>x.k==='t'?x.s:x.k==='sup'?[...flat(x.c)].map(c=>SUPM[c]||c).join(''):x.k==='fr'?par(flat(x.n))+'/'+par(flat(x.d)):'√'+par(flat(x.c))).join('');
const par=s=>/^[\wα-ωΔ₀-₉⁰-⁹²³′.]+$/.test(s)?s:'('+s+')';
const runs=ns=>ns.flatMap(x=>x.k==='sup'?[{s:flat(x.c),sup:1}]:x.k==='t'?(window.PhysicaMath?.has(x.s)?window.PhysicaMath.parse(x.s).map(g=>({s:g.t,sup:g.k==='p'?1:0,sub:g.k==='b'?1:0})):[{s:x.s}]):[{s:flat([x])}]);   /* k_B and 10^3 become real subscripts and superscripts */
const hex=c=>c.replace('#','').toUpperCase(),emu=v=>Math.round(v*PX);
const run=(s,fs,col,b,sup,sub)=>'<a:r><a:rPr lang="en-US" sz="'+Math.round(fs*50)+'" b="'+(b?1:0)+'"'+(sup?' baseline="30000"':sub?' baseline="-25000"':'')+' dirty="0"><a:solidFill><a:srgbClr val="'+hex(col)+'"/></a:solidFill><a:latin typeface="Arial"/><a:cs typeface="Arial"/></a:rPr><a:t>'+esc(s)+'</a:t></a:r>';
function shape(e,id,rel){const xf='<a:xfrm><a:off x="'+emu(e.x)+'" y="'+emu(e.y)+'"/><a:ext cx="'+emu(e.w)+'" cy="'+emu(e.h)+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>';
  if(e.t==='pill')return'<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Tag '+id+'"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+emu(e.x)+'" y="'+emu(e.y)+'"/><a:ext cx="'+emu(e.w)+'" cy="'+emu(e.h)+'"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 50000"/></a:avLst></a:prstGeom><a:solidFill><a:srgbClr val="'+hex(e.fill)+'"/></a:solidFill><a:ln w="31750"><a:solidFill><a:srgbClr val="'+hex(e.stroke)+'"/></a:solidFill></a:ln></p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" anchor="ctr"><a:noAutofit/></a:bodyPr><a:lstStyle/><a:p><a:pPr algn="ctr"/>'+run(e.text,e.fs,e.color,1,0)+'</a:p></p:txBody></p:sp>';
  if(e.t==='rect')return'<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Panel '+id+'"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>'+xf+'<a:solidFill><a:srgbClr val="'+hex(e.fill)+'"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>';
  if(e.t==='img')return'<p:pic><p:nvPicPr><p:cNvPr id="'+id+'" name="'+(e.k==='logo'?'Physica logo':'Diagram')+'"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="'+rel+'"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>'+xf+'</p:spPr></p:pic>';
  const ps=e.paras.map(p=>{const rs=[];if(p.label)rs.push(run(p.label+'  ',p.fs,C.acc,1));for(const r of runs(parse(p.s)))rs.push(run(r.s,p.fs,p.c,p.b,r.sup,r.sub));
    return'<a:p><a:pPr algn="'+(p.al==='r'?'r':p.al==='c'?'ctr':'l')+'"><a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="'+Math.round((p.gap||0)*50)+'"/></a:spcAft></a:pPr>'+rs.join('')+'</a:p>'});
  return'<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Text '+id+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+emu(e.x)+'" y="'+emu(e.y)+'"/><a:ext cx="'+emu(e.w)+'" cy="'+emu(Math.max(e.h*1.12,e.paras[0].fs*1.5))+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>'+ps.join('')+'</p:txBody></p:sp>'}
const NS='xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"',XH='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships/',GRP='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
const THEME=XH+'<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Physica"><a:themeElements><a:clrScheme name="Physica"><a:dk1><a:srgbClr val="000000"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="0B1220"/></a:dk2><a:lt2><a:srgbClr val="9AA6BB"/></a:lt2><a:accent1><a:srgbClr val="7CC0FF"/></a:accent1><a:accent2><a:srgbClr val="6BE3A8"/></a:accent2><a:accent3><a:srgbClr val="FFB347"/></a:accent3><a:accent4><a:srgbClr val="FF9D9D"/></a:accent4><a:accent5><a:srgbClr val="2B6CFF"/></a:accent5><a:accent6><a:srgbClr val="9AA6BB"/></a:accent6><a:hlink><a:srgbClr val="7CC0FF"/></a:hlink><a:folHlink><a:srgbClr val="9AA6BB"/></a:folHlink></a:clrScheme><a:fontScheme name="Physica"><a:majorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Physica"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="9525"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="28575"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>';
const bgXml=()=>'<p:bg><p:bgPr><a:solidFill><a:srgbClr val="'+hex(P.bg)+'"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>',clrMap=()=>P.name==='light'?'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2"':'bg1="dk1" tx1="lt1" bg2="dk2" tx2="lt2"';
async function makePPTX(slides,logo){const files=[],N=slides.length,png=async c=>new Uint8Array(await new Promise(r=>c.toBlob(r,'image/png')).then(b=>b.arrayBuffer()));
  files.push({name:'media/logo.png',data:await png(logo)});const slideXml=[],slideRels=[];let figN=0;
  for(let s=0;s<N;s++){let id=2,sp='';const rels=['<Relationship Id="rId1" Type="'+REL+'slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'];
    for(const e of slides[s]){let rel='';if(e.t==='img'){if(e.k==='logo')rel='rId2';else{const nm='fig'+(++figN)+'.png';files.push({name:'media/'+nm,data:await png(e.canvas)});rel='rId'+(10+figN);rels.push('<Relationship Id="'+rel+'" Type="'+REL+'image" Target="../media/'+nm+'"/>')}}
      if(e.t==='rect'&&e.w===W&&e.h===H)continue;sp+=shape(e,id++,rel)}
    rels.push('<Relationship Id="rId2" Type="'+REL+'image" Target="../media/logo.png"/>');
    slideXml.push(XH+'<p:sld '+NS+'><p:cSld>'+bgXml()+'<p:spTree>'+GRP+sp+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>');slideRels.push(XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+rels.join('')+'</Relationships>')}
  const out=[{name:'[Content_Types].xml',data:XH+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'+slides.map((_,i)=>'<Override PartName="/ppt/slides/slide'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('')+'</Types>'},
    {name:'_rels/.rels',data:XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+REL+'officeDocument" Target="ppt/presentation.xml"/></Relationships>'},
    {name:'ppt/presentation.xml',data:XH+'<p:presentation '+NS+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>'+slides.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(3+i)+'"/>').join('')+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>'},
    {name:'ppt/_rels/presentation.xml.rels',data:XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+REL+'slideMaster" Target="slideMasters/slideMaster1.xml"/><Relationship Id="rId2" Type="'+REL+'theme" Target="theme/theme1.xml"/>'+slides.map((_,i)=>'<Relationship Id="rId'+(3+i)+'" Type="'+REL+'slide" Target="slides/slide'+(i+1)+'.xml"/>').join('')+'</Relationships>'},
    {name:'ppt/theme/theme1.xml',data:THEME},
    {name:'ppt/slideMasters/slideMaster1.xml',data:XH+'<p:sldMaster '+NS+'><p:cSld>'+bgXml()+'<p:spTree>'+GRP+'</p:spTree></p:cSld><p:clrMap '+clrMap()+' accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>'},
    {name:'ppt/slideMasters/_rels/slideMaster1.xml.rels',data:XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+REL+'slideLayout" Target="../slideLayouts/slideLayout1.xml"/><Relationship Id="rId2" Type="'+REL+'theme" Target="../theme/theme1.xml"/></Relationships>'},
    {name:'ppt/slideLayouts/slideLayout1.xml',data:XH+'<p:sldLayout '+NS+' type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>'+GRP+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'},
    {name:'ppt/slideLayouts/_rels/slideLayout1.xml.rels',data:XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+REL+'slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>'}];
  slideXml.forEach((x,i)=>{out.push({name:'ppt/slides/slide'+(i+1)+'.xml',data:x},{name:'ppt/slides/_rels/slide'+(i+1)+'.xml.rels',data:slideRels[i]})});
  return zip([...out,...files.map(f=>({name:'ppt/'+f.name,data:f.data}))])}

/* ---------- public: build the file ---------- */
const yld=()=>self.scheduler?.yield?scheduler.yield():new Promise(r=>setTimeout(r)),toJpg=(cv,q)=>new Promise(r=>cv.toBlob(r,'image/jpeg',q)).then(b=>b.arrayBuffer()).then(a=>new Uint8Array(a));
/* JPEG encoding runs in a small pool of workers (enc-worker.js) so pages are encoded at the same time and the page stays free; without worker support it falls back to toBlob on the page */
let POOL=null,rr=0,jid=0;
const getPool=()=>{if(POOL!==null)return POOL;try{if(!window.OffscreenCanvas||!window.Worker||!window.createImageBitmap)throw 0;const n=Math.max(2,Math.min(4,(navigator.hardwareConcurrency||4)-1));POOL=Array.from({length:n},()=>{const w=new Worker('__ENC_URL__');w.p=new Map();w.onmessage=e=>{const r=w.p.get(e.data.id);w.p.delete(e.data.id);e.data.err?r.no():r.ok(new Uint8Array(e.data.buf))};w.onerror=()=>{for(const r of w.p.values())r.no();w.p.clear()};return w})}catch{POOL=false}return POOL};
const fromBmp=(bmp,q)=>{const c=document.createElement('canvas');c.width=bmp.width;c.height=bmp.height;c.getContext('2d').drawImage(bmp,0,0);return toJpg(c,q)};
const encJpg=(cv,q=.93)=>{const P=getPool();if(!P)return toJpg(cv,q);
  return createImageBitmap(cv).then(bmp=>new Promise((ok,no)=>{const w=P[rr++%P.length],id=++jid;w.p.set(id,{ok,no});w.postMessage({id,bmp,q})}).catch(()=>fromBmp(bmp,q)).finally(()=>bmp.close?.()),()=>toJpg(cv,q))};

const ARIAL='Arial,"Liberation Sans",Helvetica,sans-serif';
async function make(o){const V=o.format==='ppt'?null:await vecStart({pageW:960,pageH:540,unitW:W}),f0=FONT;if(V)FONT=ARIAL;try{return await makeCore(o,V)}finally{FONT=f0}}   /* slides as a PDF are vector too (real, copyable text) */
async function makeCore({items,withSol,blank,format,meta,theme,perSlide=1,noLogo=false,onProgress,cancelled},V){
  setPalette(theme);
  const c0=document.createElement('canvas');c0.width=W;c0.height=H;cx=V?V.meter():c0.getContext('2d');
  const logo=await logoCanvas(),N=items.length,specs=[titleSlide(meta,N,withSol)];
  for(let i=0;i<N;i++){if(cancelled?.())throw new Error('cancelled');const two=perSlide===2&&i+1<N;specs.push(two?await pairSlide(items[i].q,i,items[i+1].q,N,withSol,meta):await questionSlide(items[i].q,i,N,withSol,meta,items[i].topic));if(blank)specs.push([rect(0,0,W,H,P.bg),{t:'img',k:'logo',...LOGO}]);if(two)i++;onProgress?.(i+1,N+1);if(i%4===3)await yld()}
  for(const sp of specs)for(const e of sp)if(e.t==='text')e.h=e.paras.reduce((a,p)=>a+layout(p.s,p.fs,e.w-(p.lw||0),p.b).h+(p.gap||0),0);
  if(noLogo)for(let i=0;i<specs.length;i++)specs[i]=specs[i].filter(x=>x.k!=='logo');
  if(format==='ppt')return makePPTX(specs,logo);
  if(V){for(let i=0;i<specs.length;i++){if(cancelled?.())throw new Error('cancelled');drawSlide(specs[i],logo,V.page());onProgress?.(N+1,N+1,i+1,specs.length);if(i%6===5)await yld()}return V.finish('Physica '+meta.chapter+' PYQs')}
  const jp=[];for(let i=0;i<specs.length;i++){if(cancelled?.())throw new Error('cancelled');jp.push(encJpg(drawSlide(specs[i],logo))); /* toBlob keeps a copy of the page, so the same canvas is redrawn at once while the encoding runs off the main thread */
    onProgress?.(N+1,N+1,i+1,specs.length);await yld()}
  return makePDF(await Promise.all(jp),960,540,W*SS,H*SS)}
/* the Rank diagrams are drawn for a dark page; swap their colours for white paper (one pass, so no colour is replaced twice) */
const PAPER={'#e6f1ff':'#0b1220','#7f8ca3':'#5b6b82','#ffb347':'#c26200','#6fa8f5':'#1a56c4','#ff8a8a':'#c62828','#7ee0a1':'#0b7a45','#17314f':'#dbe7f7','#0b1220':'#ffffff','#4a5876':'#8ea0bd','#2b5d93':'#9fc2ee'};
async function sheetFigs(key){const out=[];for(const k of String(key||'').split(',').slice(0,2)){try{const g=window.PhysicaRankFigs?.[k]?.();if(!g)continue;const vb=g.viewBox.baseVal,w=vb.width||300,h=vb.height||200;g.setAttribute('width',w);g.setAttribute('height',h);g.setAttribute('xmlns','http://www.w3.org/2000/svg');
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(g).replace(/#[0-9a-fA-F]{6}/g,m=>PAPER[m.toLowerCase()]||m));await img.decode();
  const q=4,c=document.createElement('canvas');c.width=w*q;c.height=h*q;c.getContext('2d').drawImage(img,0,0,w*q,h*q);out.push({c,ar:w/h})}catch{}}return out}
const points=t=>String(t||'').split(/(?<=[.;])\s+/).map(x=>x.trim().replace(/[.;]$/,'')).filter(Boolean).slice(0,4);
/* ---------- formula sheet: every formula of a chapter with its diagram, short use-points and an example, on A4 pages (PDF, printable, light) ---------- */
async function makeSheet({formulas,chapter,exam,onProgress,cancelled}){
  setPalette('light');const SC=1.5,AW=1240,AH=1754,M=60,GAP=30,CW=(AW-M*2-GAP)/2,TOP=240,BOT=AH-80,IN=12;
  const c0=document.createElement('canvas');c0.width=AW;c0.height=AH;cx=c0.getContext('2d');const logo=await logoCanvas();
  const figs=[];for(const f of formulas){figs.push(await sheetFigs(f.fig));if(cancelled?.())throw new Error('cancelled')}
  const blocks=fs=>formulas.map((f,i)=>{const W=CW-IN*2,nm=layout(f.n,fs*.92,W,1),eq=layout(f.f.split(' · ').join('\n'),fs,W,0),pt=points(f.how).map(t=>layout('• '+t,fs*.8,W-6,0)),ex=f.ex?layout('Eg. '+f.ex,fs*.8,W,0):null,g=figs[i];
    const fw=g.length?Math.min(W,g.length>1?W/2-6:W):0,fh=g.length?Math.min(Math.max(...g.map(x=>fw/x.ar)),fs*11):0,gp=fs*.35;
    const h=IN+nm.h+gp+eq.h+(pt.length?gp+pt.reduce((a,l)=>a+l.h+2,0):0)+(g.length?gp+fh:0)+(ex?gp+ex.h:0)+IN;return{nm,eq,pt,ex,g,fw,fh,gp,h}});
  let fs=20,pages,best;
  for(;fs>=14;fs-=1){const bl=blocks(fs);pages=[[[],[]]];let col=0,y=TOP,pg=0;
    for(const b of bl){if(y+b.h>BOT){if(col===0){col=1;y=TOP}else{pages.push([[],[]]);pg++;col=0;y=TOP}}pages[pg][col].push({b,y});y+=b.h+10}
    if(pages.length<=5)break}
  fs=Math.max(fs,14);
  const out=[];
  for(let i=0;i<pages.length;i++){if(cancelled?.())throw new Error('cancelled');
    const cv=document.createElement('canvas');cv.width=AW*SC;cv.height=AH*SC;cx=cv.getContext('2d');cx.scale(SC,SC);cx.fillStyle='#fff';cx.fillRect(0,0,AW,AH);
    cx.drawImage(logo,AW-M-LOGO.w*.8,30,LOGO.w*.8,LOGO.h*.8);
    cx.fillStyle=P.acc;cx.font=F(22,1);cx.textBaseline='alphabetic';cx.fillText('FORMULA SHEET · '+exam.toUpperCase(),M,140);
    const t=layout(chapter,50,AW-M*2,1);drawLay(t,M,152,AW-M*2,P.tx);cx.fillStyle=P.line;cx.fillRect(M,TOP-20,AW-M*2,2);
    pages[i].forEach((colList,c)=>{const x=M+c*(CW+GAP);for(const {b,y} of colList){
      cx.fillStyle='#f3f7fd';cx.strokeStyle=P.line;cx.lineWidth=1.5;cx.beginPath();cx.roundRect(x,y,CW,b.h,10);cx.fill();cx.stroke();
      let yy=y+IN;drawLay(b.nm,x+IN,yy,CW-IN*2,P.acc);yy+=b.nm.h+b.gp;drawLay(b.eq,x+IN,yy,CW-IN*2,P.tx);yy+=b.eq.h;
      if(b.pt.length){yy+=b.gp;for(const l of b.pt){drawLay(l,x+IN+6,yy,CW-IN*2-6,P.dim);yy+=l.h+2}}
      if(b.g.length){yy+=b.gp;const n=b.g.length,w=n>1?CW/2-IN-6:CW-IN*2;b.g.forEach((fg,k)=>{const h=Math.min(b.fh,w/fg.ar),ww=h*fg.ar;cx.drawImage(fg.c,x+IN+k*(w+12)+(w-ww)/2,yy+(b.fh-h)/2,ww,h)});yy+=b.fh}
      if(b.ex){yy+=b.gp;drawLay(b.ex,x+IN,yy,CW-IN*2,P.ok)}}});
    cx.fillStyle=P.dim;cx.font=F(18);cx.fillText('physica.in  ·  page '+(i+1)+' of '+pages.length,M,AH-36);
    out.push(new Uint8Array(await new Promise(r=>cv.toBlob(r,'image/jpeg',.92)).then(b=>b.arrayBuffer())));onProgress?.(i+1,pages.length);await yld()}
  return makePDF(out,595,842,AW*SC,AH*SC)}

/* ---------- a whole past-year paper: A4, plain black on white, in the paper's own order and in Arial (the printed papers' font); the year and the logo on top of every page ---------- */
/* vector mode: real text with embedded fonts (ttf.js + pdf-vec.js); null when the fonts cannot be loaded (the caller then draws raster pages) */
let FONTS=null;
const paperFonts=()=>JSON.parse(__PAPER_FONTS__);   // replaced at build by a string literal of the JSON {sans:'./fonts/pp-sans.ttf?v=..',...}
async function vecStart(opt){
  try{if(!window.PhysicaPdf||!window.PhysicaTTF)return null;
    if(!FONTS){const U=paperFonts();FONTS=Object.fromEntries(await Promise.all(Object.entries(U).map(async([k,u])=>{const r=await fetch(u);if(!r.ok)throw new Error(u);return[k,window.PhysicaTTF.parseTTF(new Uint8Array(await r.arrayBuffer()))]})))}
    return new window.PhysicaPdf.PdfDoc(FONTS,opt)}catch{FONTS=null;return null}}
const nm=y=>({'2026r':'Re-NEET 2026','2022r':'Re-NEET 2022','2016':'AIPMT 2016 (1 May)','2016b':'AIPMT 2016 (24 Jul)'})[y]||'NEET '+y;   /* title of a paper: the Re-NEET 2026 re-exam has its own year code */
/* title/cols/pageNum make it a general question paper: any title, 1 or 2 columns (left and right) and page numbers on or off; the NEET year papers keep the defaults */
/* logoCv: undefined = the Physica logo (default), false = no logo, a canvas = the teacher's own logo (made in the browser, never uploaded) */
async function makePaper({items,year,withSol,onProgress,cancelled,raster,title,cols=1,pageNum=true,logoCv}){
  FONT='Arial,"Liberation Sans",Helvetica,sans-serif';setPalette('paper');
  try{
    const V=raster?null:await vecStart(),SC=1,AW=1240,AH=1754,M=90,TOP=170,BOT=AH-110,GUT=60,colW=(AW-M*2-(cols-1)*GUT)/cols,NW=cols>1?46:64,CW=colW-NW,TT=title||nm(year),c0=document.createElement('canvas');c0.width=AW;c0.height=AH;cx=V?V.meter():c0.getContext('2d');   /* the vector fonts measure the text, so lines break exactly where the PDF draws them */
    try{await document.fonts.load('800 40px Orbitron')}catch{}
    const logo=logoCv===false?null:logoCv||await logoCanvas(),own=!!logoCv,QF=23,OF=22,SF=20,flat=[];
    const list=[...items].sort((a,b)=>(a.pn||0)-(b.pn||0));
    const fig1=async sp=>V?(sp?{spec:sp,ar:(sp.w||240)/(sp.h||140),w:sp.w||240}:null):figSpecCanvas(sp),drawFg=(g,x,y,w,h)=>g.spec?cx.drawFig(g.spec,x,y,w):cx.drawImage(g.c,x,y,w,h);   /* vector: the figure spec is drawn as PDF lines and text */
    const figs=await Promise.all(list.map(q=>Promise.all([fig1(q.fig),withSol?fig1(q.sfig):null])));   /* all pictures decode at the same time */
    for(let i=0;i<list.length;i++){if(cancelled?.())throw new Error('cancelled');const q=list[i],n=q.pn||i+1;
      const ql=layout(q.q,QF,CW,0),fg=figs[i][0],fw=fg?Math.min(CW*.7,fg.w??fg.c.width/3):0,fh=fg?fw/fg.ar:0,gap=14;
      const ops=(q.o||[]).map((o,k)=>'('+(title?'abcdefgh'[k]:k+1)+') '+o),half=(CW-40)/2,one=ops.map(o=>layout(o,OF,half,0)),two=ops.length>0&&one.every(l=>l.lines.length===1);
      let opl=null;if(ops.length){opl=two?one:ops.map(o=>layout(o,OF,CW,0))}
      const oh=!opl?0:two?Math.ceil(ops.length/2)*(Math.max(...opl.map(l=>l.h))+8):opl.reduce((a,l)=>a+l.h+8,0);
      let sol=null,sh=0;if(withSol){const cs=[].concat(q.c??[]),at=q.o&&cs.length?'Answer: '+cs.map(k=>'('+(title?'abcdefgh'[k]:k+1)+') '+q.o[k]).join('; '):'Answer: '+(q.n!=null?q.n:q.a||''),al=layout(at,OF,CW,1),sl=String(q.s||'').split('\n').filter(Boolean).map(l=>layout(l,SF,CW,0)),sg=figs[i][1],sfw=sg?Math.min(CW*.7,sg.w??sg.c.width/3):0,sfh=sg?sfw/sg.ar:0;
        sol={al,sl,sg,sfw,sfh};sh=14+al.h+6+sl.reduce((a,l)=>a+l.h+6,0)+(sg?sfh+10:0)}
      /* a question is cut into pieces (stem lines, figure, option rows, solution lines) so a column fills to the bottom and the next question starts right there; keep marks pieces that must stay with the next one (first stem line, last stem line + figure). The NEET year papers (no title) keep each question whole. */
      const pcs=[],lead=ql.lead,sn=ql.lines.length;
      ql.lines.forEach((l,li)=>pcs.push({h:l.a+l.d+(li?lead:0),keep:(li===0&&sn>1)||(li===sn-1&&!!(fg||opl)),draw:(x,y)=>{if(li===0){cx.fillStyle='#000';cx.font=F(QF,1);cx.fillText(n+'.',x,y+QF*.8)}drawLay({...ql,lines:[l]},x+NW,y+(li?lead:0),CW,'#000')}}));
      if(fg)pcs.push({h:gap+fh,keep:!!opl,draw:(x,y)=>drawFg(fg,x+NW,y+gap,fw,fh)});
      if(opl){if(two){const rh=Math.max(...opl.map(l=>l.h))+8;for(let r=0;r<Math.ceil(opl.length/2);r++)pcs.push({h:(r?0:gap)+rh,keep:false,draw:(x,y)=>{const yy=y+(r?0:gap);[2*r,2*r+1].forEach(k=>opl[k]&&drawLay(opl[k],x+NW+(k%2)*(half+40),yy,half,'#000'))}})}
        else opl.forEach((l,k)=>pcs.push({h:(k?0:gap)+l.h+8,keep:false,draw:(x,y)=>drawLay(l,x+NW,y+(k?0:gap),CW,'#000')}))}
      if(sol){pcs.push({h:14+sol.al.h+6,keep:false,draw:(x,y)=>drawLay(sol.al,x+NW,y+14,CW,'#000')});sol.sl.forEach(l=>pcs.push({h:l.h+6,keep:false,draw:(x,y)=>drawLay(l,x+NW,y,CW,'#222')}));if(sol.sg)pcs.push({h:sol.sfh+10,keep:false,draw:(x,y)=>drawFg(sol.sg,x+NW,y+4,sol.sfw,sol.sfh)})}
      if(!title)pcs.forEach((p,k)=>{p.keep=k<pcs.length-1});
      pcs[pcs.length-1].keep=false;pcs[pcs.length-1].after=44;flat.push(...pcs);
      onProgress?.(i+1,list.length*2);if(i%8===7)await yld()}
    const pages=[[]];let y=TOP,col=0;for(let i=0;i<flat.length;){let j=i,H=flat[i].h;while(flat[j].keep&&j+1<flat.length){j++;H+=flat[j].h}if(y+H>BOT&&y>TOP){if(col+1<cols)col++;else{pages.push([]);col=0}y=TOP}for(let k=i;k<=j;k++){pages[pages.length-1].push({p:flat[k],y,col});y+=flat[k].h+(flat[k].after||0)}i=j+1}
    const jp=[],cv=V?null:document.createElement('canvas');if(cv){cv.width=AW*SC;cv.height=AH*SC}   /* one page canvas for every page: toBlob keeps a copy, so it can be redrawn at once */
    for(let pi=0;pi<pages.length;pi++){if(cancelled?.())throw new Error('cancelled');
      if(V)cx=V.page();else{cx=cv.getContext('2d');cx.setTransform(SC,0,0,SC,0,0);cx.fillStyle='#fff';cx.fillRect(0,0,AW,AH)}cx.textBaseline='alphabetic';cx.textAlign='left';
      cx.fillStyle='#000';cx.font=F(TT.length>34?32:40,1);cx.fillText(TT,M,96);cx.font=F(20,0);cx.fillText(withSol?'Questions and solutions':'Questions',M,126);
      if(logo){const k=own?Math.min(260/logo.width,70/logo.height):.8*LOGO.w/logo.width,lw=logo.width*k,lh=logo.height*k;cx.drawImage(logo,AW-M-lw,own?40+(70-lh)/2:40,lw,lh)}cx.fillStyle='#000';cx.fillRect(M,146,AW-M*2,2);for(let k=1;k<cols;k++)cx.fillRect(M+k*colW+(k-1)*GUT+GUT/2-1,TOP-10,2,BOT-TOP+10);
      for(const {p,y:by,col:bc} of pages[pi]){p.draw(M+bc*(colW+GUT),by)}
      cx.fillStyle='#000';cx.font=F(18,0);cx.textAlign='center';cx.fillText('physica.in'+(title?'':'  ·  '+nm(year))+(pageNum?'  ·  page '+(pi+1)+' of '+pages.length:''),AW/2,AH-50);
      if(!V)jp.push(encJpg(cv,.72));onProgress?.(list.length+pi+1,list.length+pages.length);await yld()}
    return V?await V.finish(TT+(withSol?' questions and solutions':' questions')):makePDF(await Promise.all(jp),595,842,AW*SC,AH*SC)}
  finally{FONT=FONT0}}
const oh2=b=>Math.ceil(b.opl.length/2)*(Math.max(...b.opl.map(l=>l.h))+8);

/* ---------- the same past-year paper as a Word file (.docx): editable text in Arial, figures as pictures, year and logo in the page header ---------- */
async function makeDocx({items,year,withSol,onProgress,cancelled,title,cols=1,pageNum=true,logoCv}){
  setPalette('paper');
  try{
    const XH='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),png=async c=>new Uint8Array(await new Promise(r=>c.toBlob(r,'image/png')).then(b=>b.arrayBuffer()));
    const rp=(sz,b,va)=>'<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>'+(b?'<w:b/>':'')+'<w:sz w:val="'+sz+'"/>'+(va?'<w:vertAlign w:val="'+va+'"/>':'')+'</w:rPr>';
    const run=(t,sz,b,va)=>t?'<w:r>'+rp(sz,b,va)+'<w:t xml:space="preserve">'+esc(t)+'</w:t></w:r>':'';
    /* the site writes fractions as {a;b}: in Word they become a/b (or (a)/(b) when a part has several terms) */
    const fx=t=>{let u=String(t);for(let i=0;i<4;i++)u=u.replace(/\{([^{}]*);([^{}]*)\}/g,(m,n,d)=>(/^[\w.′]+$/.test(n)?n:'('+n+')')+'/'+(/^[\w.′]+$/.test(d)?d:'('+d+')'));return u.replace(/｛/g,'{').replace(/｝/g,'}')};
    const runs=(t,sz,b)=>{const s=fx(t),re=/(?<!_)([_^])(?!_)(\(([^()]*)\)|[A-Za-z0-9′'+\-−]+)/g;let out='',i=0,m;while((m=re.exec(s))){out+=run(s.slice(i,m.index),sz,b)+run(m[3]!=null?m[3]:m[2],sz,b,m[1]==='_'?'subscript':'superscript');i=re.lastIndex}return out+run(s.slice(i),sz,b)};
    const para=(inner,ppr)=>'<w:p><w:pPr>'+(ppr||'')+'</w:pPr>'+inner+'</w:p>';
    const imgs=[];let did=0;
    const pic=(rid,w,h)=>{const cx=Math.round(w*9525),cy=Math.round(h*9525),id=++did;return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="'+id+'" name="Picture '+id+'"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+id+'" name="figure'+id+'.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'};
    const figPara=async spec=>{const g=await figSpecCanvas(spec);if(!g)return '';const w=Math.min(cols>1?250:330,g.c.width/3),h=w/g.ar,rid='rIdI'+(imgs.length+1);imgs.push({name:'media/figure'+(imgs.length+1)+'.png',rid,data:await png(g.c)});return para(pic(rid,w,h),'<w:keepNext/><w:ind w:left="567"/><w:spacing w:before="80" w:after="80"/>')};
    try{await document.fonts.load('800 40px Orbitron')}catch{}
    const c0=document.createElement('canvas');c0.width=300;c0.height=100;cx=c0.getContext('2d');
    const lg=logoCv===false?null:logoCv||await logoCanvas(),logoPng=lg?await png(lg):null,list=[...items].sort((a,b)=>(a.pn||0)-(b.pn||0));let body='';
    for(let i=0;i<list.length;i++){if(cancelled?.())throw new Error('cancelled');const q=list[i],n=q.pn||i+1;
      body+=para('<w:r>'+rp(22,1)+'<w:t>'+n+'.</w:t></w:r><w:r>'+rp(22)+'<w:tab/></w:r>'+runs(q.q,22),'<w:keepNext/><w:tabs><w:tab w:val="left" w:pos="567"/></w:tabs><w:spacing w:before="260" w:after="80"/><w:ind w:left="567" w:hanging="567"/>');
      body+=await figPara(q.fig);
      (q.o||[]).forEach((o,k)=>{body+=para(runs('('+(title?'abcdefgh'[k]:k+1)+') '+o,22),(k<q.o.length-1?'<w:keepNext/>':'')+'<w:ind w:left="567"/><w:spacing w:after="30"/>')});
      if(withSol){const cs=[].concat(q.c??[]),at=q.o&&cs.length?'Answer: '+cs.map(k=>'('+(title?'abcdefgh'[k]:k+1)+') '+q.o[k]).join('; '):'Answer: '+(q.n!=null?q.n:q.a||'');
        body+=para(runs(at,22,1),'<w:ind w:left="567"/><w:spacing w:before="100" w:after="40"/>');
        for(const l of String(q.s||'').split('\n').filter(Boolean))body+=para(runs(l,20),'<w:ind w:left="567"/><w:spacing w:after="30"/>');
        body+=await figPara(q.sfig)}
      onProgress?.(i+1,list.length);if(i%10===9)await yld()}
    const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
    const doc=XH+'<w:document '+NS+'><w:body>'+body+'<w:sectPr><w:headerReference w:type="default" r:id="rIdH"/>'+(pageNum?'<w:footerReference w:type="default" r:id="rIdF"/>':'')+'<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1700" w:right="1000" w:bottom="1000" w:left="1000" w:header="500" w:footer="500" w:gutter="0"/>'+(cols>1?'<w:cols w:num="2" w:space="500" w:sep="1"/>':'')+'</w:sectPr></w:body></w:document>';
    const kk=lg?(logoCv?Math.min(150/lg.width,44/lg.height):.6*LOGO.w/lg.width):0,lw=lg?lg.width*kk:0,lh=lg?lg.height*kk:0,TT=title||nm(year),hdr=XH+'<w:hdr '+NS+'>'+para('<w:r>'+rp(TT.length>34?30:40,1)+'<w:t>'+esc(TT)+'</w:t></w:r><w:r>'+rp(20)+'<w:t xml:space="preserve">   '+(withSol?'Questions and solutions':'Questions')+'</w:t></w:r>'+(lg?'<w:r><w:tab/></w:r>'+pic('rIdL',lw,lh):''),'<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="000000"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="9906"/></w:tabs>')+'</w:hdr>';
    const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
    return zip([
      {name:'[Content_Types].xml',data:XH+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>'},
      {name:'_rels/.rels',data:XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'officeDocument" Target="word/document.xml"/></Relationships>'},
      {name:'word/document.xml',data:doc},{name:'word/header1.xml',data:hdr},
      {name:'word/_rels/document.xml.rels',data:XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdH" Type="'+R+'header" Target="header1.xml"/><Relationship Id="rIdF" Type="'+R+'footer" Target="footer1.xml"/>'+imgs.map(m=>'<Relationship Id="'+m.rid+'" Type="'+R+'image" Target="'+m.name+'"/>').join('')+'</Relationships>'},
      {name:'word/footer1.xml',data:XH+'<w:ftr '+NS+'>'+para('<w:r>'+rp(18)+'<w:t xml:space="preserve">physica.in  ·  page </w:t></w:r><w:r>'+rp(18)+'<w:fldChar w:fldCharType="begin"/></w:r><w:r>'+rp(18)+'<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r>'+rp(18)+'<w:fldChar w:fldCharType="separate"/></w:r><w:r>'+rp(18)+'<w:t>1</w:t></w:r><w:r>'+rp(18)+'<w:fldChar w:fldCharType="end"/></w:r>','<w:jc w:val="center"/>')+'</w:ftr>'},
      ...(lg?[{name:'word/_rels/header1.xml.rels',data:XH+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdL" Type="'+R+'image" Target="media/logo.png"/></Relationships>'},{name:'word/media/logo.png',data:logoPng}]:[]),...imgs.map(m=>({name:'word/'+m.name,data:m.data}))],'application/vnd.openxmlformats-officedocument.wordprocessingml.document')}
  finally{FONT=FONT0}}
/* the logo-free slide code is checked by its SHA-256 only (the code itself is not in the site files) */
async function codeOk(v){try{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('physica-logo-v1:'+v.trim().toLowerCase().replace(/\s+/g,' ')));return[...new Uint8Array(d)].map(b=>b.toString(16).padStart(2,'0')).join('')==='6a19e5c3a51406aaf6c19e22ba122bb1eece81836b6d8acdc83bdedc18e77162'}catch{return false}}
window.PhysicaRankExport={codeOk,make,makeSheet,makePaper,makeDocx};
})();
