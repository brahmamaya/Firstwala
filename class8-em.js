/* Class 8 (NCERT Science "Curiosity", chapter 4) kid-style electromagnetism simulations: the magnet inside a coil
   (c8-solenoid) and the push on a wire in a magnet (c8-force-on-wire). They used to be aliases of the Class 10/12
   simulations; here every label is plain language, the numbers are drawn on the picture and the challenge shows a
   clear success state. Uses the drawing kit that class8-new.js publishes (class8-new.js loads first). */
(() => {
'use strict';
const {R,N,clamp,cycle,pack,PI,TAU}=window.PhysicaLab;
const {ln,arrow,dot,box,mix,PT,LB,bg,ch,grip,knob}=window.PhysicaGradeKit;
const {add,done}=pack();
const E4=ch(4,'Electricity: Magnetic and Heating Effects','physics','EFFECTS OF CURRENT');
// a yellow round -/+ tap button that changes control `key` by d steps (registered as a handle); one place for every sim here
const pm=(c,x,y,key,d)=>{c.fillStyle='#ffd43b';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(x,y,15,0,TAU);c.fill();c.stroke();c.fillStyle='#3a2200';c.fillRect(x-7,y-1.5,14,3);if(d>0)c.fillRect(x-1.5,y-7,3,14);window.PhysicaHandle(c,key,x,y,15,d)};
// one control row on the picture: a - button, a draggable track and a + button, with a plain label card below it; returns nothing
const zone=(c,key,x0,w,y,v,lo,hi,label)=>{pm(c,x0+12,y,key,-1);trk(c,key,x0+40,x0+w-46,v,lo,hi,y);pm(c,x0+w-12,y,key,1);LB(c,label,x0,y+34,'left',13)};
// green success pill at the top of the stage plus a big tick and a few stars: drawn only while the kid challenge is solved
const win=(c,t,msg,tx,ty)=>{c.save();c.font='800 14px system-ui,sans-serif';const w=c.measureText(msg).width+30;box(c,345-w/2,78,w,28,'#2f9e44','#fff',14);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(msg,345,92);
  dot(c,tx,ty,22,'#2f9e44','#fff',3);c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(tx-10,ty);c.lineTo(tx-3,ty+8);c.lineTo(tx+11,ty-8);c.stroke();c.restore();
};
// the top line of the stage: a friendly caption card and a "try this" line (replaced by the success pill when the challenge is won)
const head=(c,cap,tryLine)=>{LB(c,cap,34,86,'left',14);PT(c,tryLine,36,108,'#fbf6e6',13.5)};
// points along a polyline at distance d (pts [[x,y,visible]...]; the flag belongs to the segment that ENDS at that point); returns [x,y,visible]
const along=(pts,len,d)=>{for(let i=1;i<pts.length;i++){if(d<=len[i]){const k=(d-len[i-1])/(len[i]-len[i-1]||1);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k,pts[i][2]]}}return[pts.at(-1)[0],pts.at(-1)[1],true]};
const cum=pts=>{const l=[0];for(let i=1;i<pts.length;i++)l.push(l[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));return l};

/* ======================= Solenoid: a coil of wire is a magnet ======================= */
const MU0=4*PI*1e-7,SAY=238,SRR=42;
const solB=p=>MU0*p.turns/p.length*p.current*1000;
// unit direction of the field outside a coil (a bar magnet with a north pole at xe and a south pole at xs) at (x,y); used by the iron filings and the compasses
const poleDir=(x,y,xs,xe)=>{const a=x-xe,b=y-SAY,d=x-xs,r1=Math.hypot(a,b)**3,r2=Math.hypot(d,b)**3,fx=a/r1-d/r2,fy=b/r1-b/r2,m=Math.hypot(fx,fy)||1;return[fx/m,fy/m]};
// iron-filings grid (positions outside the coil) for one coil length; cached because it only depends on the length
const filings=(()=>{const memo=new Map();return len=>{const key=len;if(memo.has(key))return memo.get(key);const W=160+260*len,xs=345-W/2,xe=345+W/2,out=[];
  for(let y=184;y<=290;y+=14)for(let x=34;x<=660;x+=14){const X=x+((x*7+y*3)%5)-2,Y=y+((x*3+y*5)%5)-2;
    if(X>xs-8&&X<xe+8&&Y>SAY-SRR-8&&Y<SAY+SRR+8)continue;if(Math.hypot(X-(xs-40),Y-SAY)<32||Math.hypot(X-(xe+40),Y-SAY)<32)continue;
    const [dx,dy]=poleDir(X,Y,xs,xe);out.push([X,Y,dx*4.5,dy*4.5])}
  memo.set(key,out);return out}})();
// the filings drawn once into a 2x offscreen picture per coil length (about 400 short lines are slow to redraw every frame on a phone); blitted with an alpha that follows the field strength
const layers=new Map(),filingLayer=len=>{let l=layers.get(len);if(!l){l=document.createElement('canvas');l.width=1300;l.height=248;const g=l.getContext('2d');g.scale(2,2);g.translate(-20,-176);g.strokeStyle='#e9e4d6';g.lineWidth=1.6;g.lineCap='round';g.beginPath();for(const [x,y,dx,dy] of filings(len)){g.moveTo(x-dx,y-dy);g.lineTo(x+dx,y+dy)}g.stroke();layers.set(len,l)}return l};
// a small compass whose needle points along the coil's field mixed with the Earth's field (which points up the page): a weak coil field only nudges it
function compass(c,x,y,dx,dy,mag){c.save();c.shadowColor='#0006';c.shadowBlur=6;c.shadowOffsetY=2;dot(c,x,y,19,'#fbf6e6','#8a6a3a',3);c.restore();
  const a=Math.atan2(dy*mag-1,dx*mag);c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#e03131';c.beginPath();c.moveTo(15,0);c.lineTo(-2,-5);c.lineTo(-2,5);c.fill();c.fillStyle='#5b6770';c.beginPath();c.moveTo(-15,0);c.lineTo(-2,-5);c.lineTo(-2,5);c.fill();c.restore();dot(c,x,y,2.5,'#222')}
add({...E4,id:'c8-solenoid',title:'Magnetic field inside a solenoid',
 description:'Change the coil density and current to control the internal magnetic field.',
 formula:'B ≈ μ₀NI/L',
 observe:'More turns per unit length produce a stronger field for the same current.',
 tryText:'Step 1: look at the magnet strength. Step 2: drag the yellow dot on the coil to add loops. Step 3: drag the dot at the end of the length line to make the coil shorter. Step 4: drag the battery dot to send more electricity. What happens to the strength each time?',
 controls:[R('turns','How many loops of wire (number of turns N)',200,1000,100,600),R('length','How long the coil is (length L)',.2,1,.1,.6,'m',1),R('current','How much electricity flows (current I)',.5,5,.5,2,'A',1)],
 metrics:p=>[N('Internal field',`${solB(p).toFixed(2)} mT`),N('Turns per metre',`${(p.turns/p.length).toFixed(0)} m⁻¹`)],
 handles:[{key:'current',axis:'x',dir:1,per:154/4.5},{key:'length',axis:'x',dir:1,per:130},{key:'turns',axis:'x',dir:1,per:124/800}],
 kidGoal:{ask:'Make the magnet inside the coil STRONGER than 8 mT! Add loops, make the coil shorter, or send more electricity.',win:'B = μ₀ × (turns per metre) × current: more loops packed into each metre, or more current, make a stronger magnet.',test:p=>solB(p)>=8},
 draw:(c,p,t)=>{const mT=solB(p),s=clamp(mT/31.5,0,1),ok=mT>=8,W=160+260*p.length,xs=345-W/2,xe=345+W/2,ay=SAY,rr=SRR,nl=Math.round(5+p.turns/100),pitch=(W-8)/nl;bg(c,'bench');
  if(ok)win(c,t,'A strong magnet! More loops or more current = stronger.',625,126);else head(c,'A coil of wire becomes a magnet when electricity flows through it!','Try this: add loops, send more electricity, or squeeze the coil shorter.');
  LB(c,'Magnet strength inside: '+mT.toFixed(2)+' mT',345,ok?138:134,'center',15);
  // controls first (the first handle gets the 'Drag me!' hint): electricity (drag) and loops (drag), labels in plain words
  // iron filings: they line up with the field (more visible when the magnet is stronger)
  c.save();c.globalAlpha=.2+.6*s;c.drawImage(filingLayer(p.length),20,176,650,124);c.restore();
  // battery and the wire path (red = from +, dark = back to -)
  c.save();c.shadowColor='#0006';c.shadowBlur=8;c.shadowOffsetY=3;const bgd=c.createLinearGradient(0,322,0,384);bgd.addColorStop(0,'#3d4a56');bgd.addColorStop(1,'#222b33');box(c,36,322,114,62,bgd,'#171d22',8);c.restore();
  dot(c,60,324,7,'#c0392b','#600');dot(c,126,324,7,'#222','#000');PT(c,'+',60,342,'#ffb4ac',17,'center');PT(c,'−',126,342,'#ccc',17,'center');
  c.save();c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#c0392b';c.beginPath();c.moveTo(60,324);c.lineTo(60,296);c.lineTo(xs+4,296);c.lineTo(xs+4,ay+rr);c.stroke();c.strokeStyle='#2b2b2b';c.beginPath();c.moveTo(xe-4,ay+rr);c.lineTo(xe-4,306);c.lineTo(126,306);c.lineTo(126,324);c.stroke();c.restore();
  // the coil: back strands, glass core, front strands (copper, hotter colour with more current)
  const cop=mix('#c77b3c','#ff9a3c',p.current/5);c.save();c.strokeStyle='#7a4a22';c.lineWidth=3;c.beginPath();for(let k=0;k<nl;k++){const x=xs+4+k*pitch;c.moveTo(x,ay+rr);c.lineTo(x+pitch/2,ay-rr)}c.stroke();c.restore();
  c.save();const cg=c.createLinearGradient(0,ay-rr,0,ay+rr);cg.addColorStop(0,'#e8eef2dd');cg.addColorStop(.5,'#b9c6cecc');cg.addColorStop(1,'#8796a0dd');box(c,xs,ay-rr,W,2*rr,cg,'#5d6a72',10);c.restore();
  c.save();c.lineCap='round';c.lineWidth=5;c.strokeStyle=cop;if(ok)c.strokeStyle='#ffb300';c.beginPath();for(let k=0;k<nl;k++){const x=xs+4+k*pitch;c.moveTo(x+pitch/2,ay-rr);c.lineTo(x+pitch,ay+rr)}c.stroke();c.restore();
  // field arrows inside the coil flow towards the north end; faster and thicker when the magnet is stronger
  c.save();c.beginPath();c.rect(xs+32,ay-rr+6,W-64,2*rr-12);c.clip();const ph=cycle(t*(14+70*s),34);for(const dy of[-17,0,17])for(let x=xs+20-34+ph;x<xe;x+=34)arrow(c,x-11,ay+dy,x+11,ay+dy,'#1c7ed6',1.8+3*s,7);c.restore();
  for(const [x,l,col] of[[xs+17,'S','#1c7ed6'],[xe-17,'N','#e03131']]){dot(c,x,ay,12,col,'#fff',2.5);PT(c,l,x,ay+.5,'#fff',15,'center','800')}
  // compasses beside both ends
  for(const x of[xs-40,xe+40]){const [dx,dy]=poleDir(x,ay,xs,xe);compass(c,x,ay,dx,dy,mT*1.2);PT(c,'Compass',x,ay+34,'#fbf6e6',13,'center')}
  // length line with a drag handle at the right end, and - / + buttons
  ln(c,xs,164,xe,164,'#fbf6e6',2.5);ln(c,xs,156,xs,172,'#fbf6e6',2.5);ln(c,xe,156,xe,172,'#fbf6e6',2.5);LB(c,'Coil length L = '+p.length.toFixed(1)+' m',345,164,'center',13);
  knob(c,'length',xe,164,'');PT(c,'drag to change length',xe,188,'#fbf6e6',12,'right');
  // moving charges along the wire; they go faster with more current. The coil strands: back strands hidden
  const pts=[[60,324,1],[60,296,1],[xs+4,296,1],[xs+4,ay+rr,1]];for(let k=0;k<nl;k++){const x=xs+4+k*pitch;pts.push([x+pitch/2,ay-rr,0],[x+pitch,ay+rr,1])}pts.push([xe-4,306,1],[126,306,1],[126,324,1]);
  const len=cum(pts),tot=len.at(-1),spd=40+55*p.current;for(let i=0;i<14;i++){const [x,y,v]=along(pts,len,cycle(t*spd+i*tot/14,tot));if(v)dot(c,x,y,3.8,'#ffd43b','#7a5c00',1)}
  // drag dots on the objects themselves: the battery gives the electricity, the coil gives the loops
  knob(c,'current',93,350,'Battery: '+p.current.toFixed(1)+' A flows');knob(c,'turns',345,336,'Loops of wire: '+p.turns);
  // the rule that explains the picture, in plain words
  box(c,404,318,256,78,'#fbf6e6ee','#d8cfae',8);PT(c,'Right-hand rule',414,333,'#1f3b57',13);PT(c,'Curl your fingers the way the electricity',414,351,'#1f3b57',12,'left','600');PT(c,'goes round the coil: your thumb points',414,367,'#1f3b57',12,'left','600');PT(c,'to the N end.',414,383,'#1f3b57',12,'left','600');
}
 ,assumption:'Long air-core solenoid approximation (end effects neglected): B = μ₀NI/L. The picture shows representative loops, not one drawn loop per physical turn; the compass needle mixes the coil field with the Earth\'s field.'});

/* ======================= Force on a current-carrying wire ======================= */
const forceOf=p=>p.field*Math.abs(p.current)*p.length;
// pushes to the right only when the current runs downwards (field into the page, current up gives a push to the left: Fleming's left-hand rule)
add({...E4,id:'c8-force-on-wire',title:'Force on a current-carrying wire',
 description:'Pass a current through a wire in a field and measure the force.',
 formula:'F = BIL',
 observe:'The force is largest when the wire is perpendicular to the field.',
 tryText:'Step 1: watch the wire swing. Step 2: press the Reverse button. Step 3: make the magnet stronger. Step 4: drag the top rail up to make the wire longer. Does the push get bigger?',
 controls:[R('field','Strength of the magnet (magnetic field B)',.1,2,.1,.5,'T',1),R('current','How much electricity flows (current I; minus = the other way)',-10,10,1,5,'A'),R('length','How long the wire is in the magnet (length L)',.1,1,.1,.4,'m',1)],
 metrics:p=>[N('Force',`${forceOf(p).toFixed(2)} N`),N('Force direction',p.current>0?'Left':p.current<0?'Right':'None')],
 handles:[{key:'current',axis:'x',dir:1,per:104/20},{key:'field',axis:'x',dir:1,per:104/1.9},{key:'length',axis:'y',dir:-1,per:50}],
 kidGoal:{ask:'Push the wire to the RIGHT with a force of at least 1.5 N! Press Reverse, then make the push bigger (stronger magnet, more current or a longer wire).',win:'Fleming’s left-hand rule: reverse the current and the push reverses too. F = B × I × L, so a stronger magnet, more current or a longer wire pushes harder.',test:p=>p.current<0&&forceOf(p)>=1.5},
 draw:(c,p,t)=>{const B=p.field,I=p.current,L=p.length,F=forceOf(p),sg=I>0?-1:I<0?1:0,ok=I<0&&F>=1.5,yc=232,wl=52+100*L,yt=yc-wl/2,yb=yc+wl/2,
   wx=250+sg*95*(1-Math.exp(-F/2.2))+(sg?Math.sin(t*22)*1.3*Math.min(1,F/2):0),dirTxt=sg<0?'left':sg>0?'right':'none';bg(c,'bench');
  if(!ok)head(c,'A wire carrying electricity in a magnet gets pushed sideways!',I<0?'Make the push bigger: stronger magnet, more current, longer wire.':'Press Reverse and watch the wire swing the other way.');
  // the magnet's field: crosses mean "into the page"; closer crosses = stronger magnet
  c.save();c.shadowColor='#0006';c.shadowBlur=10;c.shadowOffsetY=4;const fg=c.createLinearGradient(0,148,0,314);fg.addColorStop(0,ok?'#d9f5dc':'#e3f2ff');fg.addColorStop(1,ok?'#b7e6bd':'#bcdcf5');box(c,60,148,380,166,fg,ok?'#2f9e44':'#6aa5d6',12);c.restore();
  const sp=60-26*(B-.1)/1.9;c.save();c.strokeStyle='#1c6dbd';c.globalAlpha=.55;c.lineWidth=2;c.beginPath();for(let y=148+sp/2;y<312;y+=sp)for(let x=60+sp/2;x<440;x+=sp){c.moveTo(x-5,y-5);c.lineTo(x+5,y+5);c.moveTo(x+5,y-5);c.lineTo(x-5,y+5)}c.stroke();c.restore();
  PT(c,'× = magnet\'s field goes into the page',430,163,'#1f5a99',12.5,'right','700');
  // supply box: terminals swap when the current is reversed
  c.save();c.shadowColor='#0006';c.shadowBlur=8;c.shadowOffsetY=3;const sgd=c.createLinearGradient(0,136,0,204);sgd.addColorStop(0,'#3d4a56');sgd.addColorStop(1,'#222b33');box(c,476,136,174,68,sgd,'#171d22',8);c.restore();
  const topPlus=I<0;for(const [y,plus] of[[160,topPlus],[188,!topPlus]]){dot(c,478,y,6.5,plus?'#c0392b':'#222','#000');PT(c,plus?'+':'−',494,y,plus?'#ffb4ac':'#ccc',17,'center')}PT(c,'Battery',536,174,'#e9f6ff',14,'center');
  // wires from the battery to the rails
  c.save();c.lineJoin='round';c.lineWidth=5;c.strokeStyle=topPlus?'#c0392b':'#2b2b2b';c.beginPath();c.moveTo(478,160);c.lineTo(448,160);c.lineTo(448,yt);c.stroke();c.strokeStyle=topPlus?'#2b2b2b':'#c0392b';c.beginPath();c.moveTo(478,188);c.lineTo(466,188);c.lineTo(466,yb);c.stroke();c.restore();
  // rails and the wire that can swing (slide) between them
  for(const [y,x1] of[[yt,448],[yb,466]]){ln(c,76,y,x1,y,'#9b5f2a',9);ln(c,76,y-2,x1,y-2,'#f0b27a',2.5)}
  c.save();if(F>.5){c.shadowColor='#ffb03a';c.shadowBlur=6+Math.min(10,F)}ln(c,wx,yt,wx,yb,'#e8590c',8);c.restore();ln(c,wx-2,yt,wx-2,yb,'#ffb27a',2);
  // moving charges: faster with more current, they follow the circuit (up the wire when I > 0)
  if(I){const pts=[[478,188,1],[466,188,1],[466,yb,1],[wx,yb,1],[wx,yt,1],[448,yt,1],[448,160,1],[478,160,1]],len=cum(pts),tot=len.at(-1),spd=30+16*Math.abs(I);for(let i=0;i<12;i++){let d=cycle(t*spd+i*tot/12,tot);if(I<0)d=tot-d;const [x,y]=along(pts,len,d);dot(c,x,y,3.8,'#ffd43b','#7a5c00',1)}}
  // the push: an arrow from the wire whose length follows B x I x L
  if(sg){const room=sg>0?436-wx-10:wx-10-84,al=Math.min(16+24*F,room),x0=wx+sg*10;arrow(c,x0,yc,x0+sg*al,yc,'#e03131',7,15)}
  grip(c,88,yt,true);window.PhysicaHandle(c,'length',88,yt,16);
  // Reverse button (a handle that flips the sign of the current) with its label
  c.save();c.shadowColor='#0005';c.shadowBlur=6;c.shadowOffsetY=2;dot(c,612,164,20,I?'#ffd43b':'#b8b2a0','#fff',3);c.restore();arrow(c,603,158,622,158,'#3a2200',3,7);arrow(c,621,170,602,170,'#3a2200',3,7);PT(c,'Reverse',612,194,'#e9f6ff',13,'center');
  if(I)window.PhysicaHandle(c,'current',612,164,20,-2*I);
  LB(c,I?'Push: '+F.toFixed(2)+' N ('+dirTxt+')':'No current: no push',563,220,'center',14);
  // left-hand rule legend
  box(c,476,238,174,92,'#fbf6e6e6','#d8cfae',8);PT(c,'Left-hand rule',486,252,'#1f3b57',13);
  c.save();c.strokeStyle='#1c6dbd';c.lineWidth=2.5;c.beginPath();c.arc(497,274,7,0,TAU);c.stroke();c.beginPath();c.moveTo(493,270);c.lineTo(501,278);c.moveTo(501,270);c.lineTo(493,278);c.stroke();c.restore();PT(c,'Field B: into page',512,274,'#1f3b57',13);
  if(I)arrow(c,497,I>0?306:290,497,I>0?290:306,'#2f9e44',3.5,9);PT(c,I?'Current I: '+(I>0?'up':'down'):'Current: off',512,296,'#1f3b57',13);
  if(sg)arrow(c,sg<0?504:486,316,sg<0?486:504,316,'#e03131',3.5,9);PT(c,sg?'Force F: '+dirTxt:'Force: none',514,318,'#1f3b57',13);
  // controls
  knob(c,'field',250,348,'Magnet strength B = '+B.toFixed(1)+' T');knob(c,'current',563,346,'Electricity: '+Math.abs(I)+' A '+(I>0?'(up)':I<0?'(down)':'(off)'));
  LB(c,'Wire length L = '+L.toFixed(1)+' m · drag the dot on the top rail',40,330,'left',13);
  // progress to the goal: how much push to the RIGHT, out of 1.5 N
  {const pr=I<0?F:0,fr=clamp(pr/1.5,0,1);box(c,34,122,406,18,'#2a1a0c','#fbf6e6',9);if(fr>0){c.save();c.beginPath();c.roundRect(35,123,404*fr,16,8);c.fillStyle=ok?'#2f9e44':'#ffa94d';c.fill();c.restore()}
   PT(c,I<0?'Push to the right: '+pr.toFixed(2)+' of 1.5 N':I>0?'Wrong way! Press Reverse so the push goes right':'Current is off: raise it in the Play panel',237,131.5,'#fff',12.5,'center','800')}
  if(ok)win(c,t,'Pushed to the RIGHT! Reverse the current, reverse the push.',412,176)}
 ,assumption:'Straight wire at right angles to a uniform field: F = B I L. With the field into the page, upward current gives a push to the left (Fleming\'s left-hand rule); reversing the current reverses the push. The wire\'s sideways shift on the picture only shows the direction and size of the push.'});

done();
})();
