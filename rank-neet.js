/* Competitive mode · NEET Physics. No simulations. For now one chapter, Units and Measurements:
   formulas with how to apply them, short notes, the most asked question types, then practice and a mock test.
   Loaded with the tutor pack, only when the student opens NEET. Nothing leaves the device (localStorage). */
(() => {
'use strict';
const EX={neet:{pyq:1,pick:1,nk:1,key:'physica-rank-neet',label:'NEET',data:()=>NCHAPS[chap]?.d?window[NCHAPS[chap].d]:NCHAPS[chap]?neetStub(chap):window.PhysicaRankUnits,bank:'neet',target:60},jee:{pyq:1,pick:1,key:'physica-rank-jee',label:'JEE Mains',data:()=>window[(CI(chap)||CHAPS['Units and Measurements']).d],bank:'jee',target:90}};EX.jeeadv={...EX.jee,label:'JEE Advanced',key:'physica-rank-jeeadv',adv:1,target:180};
let X=EX.neet;const N=10,TOPIC=8;
const MK=/\^\(|\{|√|[A-Za-zα-ωΔ)][⁰-⁹²³′₀-₉]*\/[A-Za-zα-ω(]/;
/* Vector arrows: text such as r⃗ (letter + combining arrow U+20D7) shows as an empty box on phones and PCs whose fonts lack that mark, so each one is drawn as a letter with a small CSS arrow over it (works in every font) */
const vtxt=t=>{const f=document.createDocumentFragment();let i=0;for(const m of t.matchAll(/([^\s\u20d7])\u20d7/g)){if(m.index>i)f.append(t.slice(i,m.index));const v=document.createElement('span');v.className='vec';v.textContent=m[1];f.append(v);i=m.index+m[0].length}if(i<t.length)f.append(t.slice(i));return f};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null){if(typeof x==='string'&&MK.test(x))e.append(math(x));else if(typeof x==='string'&&x.includes('\u20d7'))e.append(vtxt(x));else e.textContent=x}return e};
const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';if(f)b.addEventListener('click',f);return b};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+p(d.getSeconds())};const U=()=>X.data(),CH=()=>X.nk&&chap?chap:U()?.chapter,MC=()=>CI(CH())?.mock||CH(),PB=()=>{const B=window.PhysicaMockBank||{};for(const [n,parts] of Object.entries(COMBO))if(!B[n]&&parts.every(p=>B[p]))B[n]=mixBank(parts,B);return B},bank=()=>[...(PB()[MC()]?.[X.bank]||[]),...(U()?.extra||[])],TN={aat:'Atomic models',abo:'Bohr model',asp:'Spectra',axr:'X-rays',nbe:'Nucleus and binding energy',nff:'Fission and fusion',nrd:'Radioactivity',dsc:'Semiconductors',ddi:'p-n junction diode',drz:'Rectifiers and Zener diode',dop:'Optoelectronic devices',dtr:'Transistors',dlg:'Logic gates',xvc:'Vernier callipers and screw gauge',xpn:'Simple pendulum',xel:'Properties of matter',xth:'Heat and sound',xop:'Optics experiments',xem:'Electrical experiments',csc:'Circle',csp:'Parabola',cse:'Ellipse',csh:'Hyperbola',ssa:'Arithmetic progression',ssg:'Geometric progression',ssm:'AM, GM, HM and inequalities',sss:'Special series and sums',pcb:'Arrangements and numbers',pcs:'Selections and geometry',pcd:'Distributions and special counts',calg:'Algebra of complex numbers',cpl:'Argument, locus and roots of unity',cquad:'Quadratic equations',exp:'Expansion and general term',coef:'Coefficients',sum:'Sums and identities',num:'Remainders and numbers',gen:'Any index and multinomial',disp:'Displacement current and Maxwell',sets:'Sets and Venn diagrams',rel:'Relations',func:'Functions',dr:'Domain, range and graphs',photo:'Photoelectric effect',eq:'Einstein’s equation and stopping potential',photon:'Photons',matter:'Matter waves',nature:'Nature of EM waves',spec:'Electromagnetic spectrum',energy:'Energy, intensity and media',units:'Units and SI',dims:'Dimensional analysis',sig:'Significant figures',err:'Errors in measurement',inst:'Vernier and screw gauge',pkd:'Motion in a straight line: speed, velocity and graphs',pke:'Equations of motion and free fall',pkv:'Vectors',pkr:'Relative velocity',pkp:'Motion in a plane',pkj:'Projectile motion',pkc:'Circular motion',pln:'Newton’s laws and forces',plm:'Momentum and impulse',plc:'Connected bodies and pulleys',plf:'Friction and inclined plane',plr:'Circular motion and banking',pww:'Work and the work-energy theorem',pwe:'Potential energy and conservation of energy',pwv:'Motion in a vertical circle',pwp:'Power',pwc:'Collisions',prc:'Centre of mass',prt:'Torque and equilibrium',pri:'Moment of inertia',prd:'Rotational dynamics',pra:'Angular momentum',prr:'Rolling motion',pgl:'Law of gravitation, field and potential',pgg:'Acceleration due to gravity',pge:'Potential energy and escape speed',pgs:'Satellites',pgk:'Kepler’s laws',pse:'Elasticity',psp:'Fluid pressure and buoyancy',psf:'Fluid flow and Bernoulli’s principle',psv:'Viscosity',pss:'Surface tension',pst:'Thermal expansion and calorimetry',psh:'Heat transfer',ptf:'First law and heat capacities',ptp:'Thermodynamic processes',ptc:'Cyclic processes',pte:'Heat engines and refrigerators',pts:'Second law and entropy',pqg:'Gas laws and equation of state',pqk:'Kinetic theory, pressure and speeds',pqd:'Degrees of freedom and specific heats',pqm:'Mean free path and other topics',poh:'SHM kinematics and energy',pos:'Springs and oscillating systems',pop:'Pendulums and other oscillators',pvw:'Wave motion and speed',pvs:'Superposition and standing waves',pvb:'Beats and Doppler effect',ecl:"Coulomb's law and charge",efl:'Electric field',egs:"Gauss's law and flux",evp:'Potential and potential energy',ecn:'Conductors and shells',ecp:'Capacitors',cdrf:'Current and drift velocity',cres:'Resistance and resistivity',ccmb:'Combinations of resistors',ccel:'Cells and EMF',ckir:'Kirchhoff’s laws and bridges',cpot:'Potentiometer and meters',cheat:'Power and heating effect',crc:'RC circuits and household wiring',mbs:'Biot–Savart law and fields of simple currents',mamp:'Ampere’s law, solenoid and toroid',mfrc:'Force on moving charges and on wires',mmot:'Motion in fields: circle, helix, cyclotron, selector',mtrq:'Torque on a loop and the galvanometer',mbar:'Bar magnet as a magnetic dipole',mear:'Earth’s magnetism',mmat:'Magnetic materials and Gauss’s law',mirror:'Reflection and mirrors',refr:'Refraction and total internal reflection',lens:'Lenses',prism:'Prism and dispersion',huyg:'Wavefronts and Huygens’ principle',yd:'Interference and the double slit',diff:'Diffraction and resolution',pol:'Polarisation',opi:'Optical instruments',efar:'Magnetic flux and Faraday’s law',elenz:'Lenz’s law and induced charge',emot:'Motional EMF',eind:'Self and mutual inductance',erl:'Energy, RL circuits, eddy currents and generators',erms:'AC values: peak, rms and average',eac:'AC through R, L and C; phasors',elcr:'Series LCR circuit and resonance',epow:'Power, LC oscillations and the transformer'},tname=tp=>PB()[MC()]?.topics?.[tp]||TN[tp]||tp;
let seen=[];
const KEY=()=>X.key+(CI(chap)?.k||'');
const load=()=>{try{const s=JSON.parse(localStorage.getItem(KEY()));seen=Array.isArray(s?.seen)?s.seen.filter(Number.isInteger):[]}catch{seen=[]}},save=()=>{try{localStorage.setItem(KEY(),JSON.stringify({seen}))}catch{}};
function pick(n,tp){const B=bank(),ids=B.map((q,i)=>i).filter(i=>!tp||B[i].tp===tp),fresh=shuffle(ids.filter(i=>!seen.includes(i))),out=fresh.slice(0,n);
  if(out.length<n)out.push(...shuffle(ids.filter(i=>!out.includes(i))).slice(0,n-out.length));return out}

let pyqView='topic',showAll=false,chap=null,subj='physics',head=null,ov=null,view=null,onClose=null,tab='guide',tabsEl=null;
const JEE_MATH=[['Class 11',['Sets, Relations and Functions','Trigonometric Functions','Binomial Theorem','Complex Numbers and Quadratic Equations','Permutations and Combinations','Sequences and Series','Straight Lines','Conic Sections','Limits and Derivatives','Statistics','Logarithms']],
  ['Class 12',['Relations and Functions','Inverse Trigonometric Functions','Matrices and Determinants','Continuity and Differentiability','Application of Derivatives','Integrals','Application of Integrals','Differential Equations','Vector Algebra','Three Dimensional Geometry','Probability']]];
const JEE_CH=[['Class 11',['Units and Measurements','Kinematics','Laws of Motion','Work, Energy and Power','Rotational Motion','Gravitation','Properties of Solids and Liquids','Thermodynamics','Kinetic Theory of Gases','Oscillations and Waves']],
  ['Class 12',['Electrostatics','Current Electricity','Magnetic Effects of Current and Magnetism','Electromagnetic Induction and Alternating Current','Electromagnetic Waves','Optics','Dual Nature of Matter and Radiation','Atoms and Nuclei','Electronic Devices','Experimental Skills']]];
/* chapters that are ready: d = content data, q = past-year questions, mock = name in the mock bank when it differs, k = practice-history key suffix */
/* chapters that cover several mock-test banks get one bank that mixes them evenly */
const COMBO={'Properties of Solids and Liquids':['Mechanical Properties of Solids','Mechanical Properties of Fluids','Thermal Properties of Matter'],'Oscillations and Waves':['Oscillations','Waves'],Electrostatics:['Electric Charges and Fields','Electrostatic Potential and Capacitance'],Optics:['Ray Optics and Optical Instruments','Wave Optics'],'Magnetic Effects of Current and Magnetism':['Moving Charges and Magnetism','Magnetism and Matter'],'Electromagnetic Induction and Alternating Current':['Electromagnetic Induction','Alternating Current'],'Atoms and Nuclei':['Atoms','Nuclei']};
const mixBank=(parts,B)=>{const out={topics:Object.assign({},...parts.map(p=>B[p].topics))};for(const k of ['jee','neet']){const n=45,m=parts.length,r=[];parts.forEach((p,j)=>{const a=B[p][k]||[],c=Math.floor(n/m)+(j<n%m?1:0);for(let i=0;i<c&&a.length;i++)r.push(a[Math.floor(i*a.length/c)])});out[k]=r}return out};
const CHAPS={'Units and Measurements':{d:'PhysicaRankUnitsJee',q:'PhysicaRankPyq'},Kinematics:{d:'PhysicaRankKinJee',q:'PhysicaRankPyqKin',mock:'Motion in a Straight Line',k:'-kin'},'Laws of Motion':{d:'PhysicaRankLomJee',q:'PhysicaRankPyqLom',k:'-lom'},'Work, Energy and Power':{d:'PhysicaRankWepJee',q:'PhysicaRankPyqWep',k:'-wep'},'Rotational Motion':{d:'PhysicaRankRotJee',q:'PhysicaRankPyqRot',qb:'PhysicaRankPyqRotBank',mock:'System of Particles and Rotational Motion',k:'-rot'},Gravitation:{d:'PhysicaRankGravJee',q:'PhysicaRankPyqGrav',k:'-grav'},'Properties of Solids and Liquids':{d:'PhysicaRankPropJee',q:'PhysicaRankPyqProp',mock:'Properties of Solids and Liquids',k:'-prop'},Thermodynamics:{d:'PhysicaRankThermoJee',q:'PhysicaRankPyqThermo',k:'-thermo'},'Kinetic Theory of Gases':{d:'PhysicaRankKtgJee',q:'PhysicaRankPyqKtg',mock:'Kinetic Theory',k:'-ktg'},'Oscillations and Waves':{d:'PhysicaRankOscJee',q:'PhysicaRankPyqOsc',mock:'Oscillations and Waves',k:'-osc'},Electrostatics:{d:'PhysicaRankElectroJee',q:'PhysicaRankPyqEs',mock:'Electrostatics',k:'-electro'},'Current Electricity':{d:'PhysicaRankCurrentJee',q:'PhysicaRankPyqCe',mock:'Current Electricity',k:'-current'},'Dual Nature of Matter and Radiation':{d:'PhysicaRankDualJee',q:'PhysicaRankPyqDual',mock:'Dual Nature of Radiation and Matter',k:'-dual'},'Magnetic Effects of Current and Magnetism':{d:'PhysicaRankMagJee',q:'PhysicaRankPyqMag',mock:'Magnetic Effects of Current and Magnetism',k:'-mag'},'Electromagnetic Induction and Alternating Current':{d:'PhysicaRankEmiJee',mock:'Electromagnetic Induction and Alternating Current',k:'-emi',q:'PhysicaRankPyqEmi'},'Atoms and Nuclei':{d:'PhysicaRankAtomsJee',q:'PhysicaRankPyqAtoms',qb:'PhysicaRankPyqAtomsBank',mock:'Atoms and Nuclei',k:'-atoms'},'Electronic Devices':{d:'PhysicaRankDevicesJee',q:'PhysicaRankPyqDevices',mock:'Semiconductor Electronics',k:'-devices'},'Experimental Skills':{d:'PhysicaRankSkillsJee',q:'PhysicaRankPyqSkills',nomock:true,k:'-skills'},'Sequences and Series':{d:'PhysicaRankSsJee',q:'PhysicaRankPyqSs',nomock:1,k:'-ss',s:'maths'},'Permutations and Combinations':{d:'PhysicaRankPcJee',q:'PhysicaRankPyqPc',nomock:1,k:'-pc',s:'maths'},'Complex Numbers and Quadratic Equations':{d:'PhysicaRankComplexJee',q:'PhysicaRankPyqComplex',nomock:1,k:'-cx',s:'maths'},'Conic Sections':{d:'PhysicaRankConicJee',q:'PhysicaRankPyqConic',nomock:1,k:'-cs',s:'maths'},'Binomial Theorem':{d:'PhysicaRankBinomialJee',q:'PhysicaRankPyqBinomial',nomock:1,k:'-bin',s:'maths'},'Sets, Relations and Functions':{d:'PhysicaRankSetsJee',q:'PhysicaRankPyqSets',mock:'Sets, Relations and Functions',k:'-sets',s:'maths'},'Electromagnetic Waves':{d:'PhysicaRankEmJee',q:'PhysicaRankPyqEm',mock:'Electromagnetic Waves',k:'-em'},Optics:{d:'PhysicaRankOpticsJee',q:'PhysicaRankPyqOptics',mock:'Optics',k:'-optics'}},READY=Object.keys(CHAPS),PYQ_CH=READY.filter(k=>CHAPS[k].q||CHAPS[k].qb),onlyBank=()=>X.adv||!CI(CH())?.q;
/* NEET: subjects and NCERT chapters (tools/pyq-ingest/neet-chapters.json, embedded at build). A chapter key is "Subject: Chapter". Chapters with only PYQs are stubs: just the PYQs tab. */
const NE=__NEET__,NCH=NE.ch,neetUrl=g=>'./physica-pyq-'+g.slice(14).toLowerCase().replace(/_/g,'-')+'.min.js?v='+NE.v,NSUB=[['physics','Physics'],['chemistry','Chemistry'],['botany','Botany'],['zoology','Zoology'],['papers','Previous year papers']],nslug=n=>n.toLowerCase().replace(/[^a-z0-9]/g,''),NCHAPS={},NSTUB={};
for(const [S,cl] of Object.entries(NCH)){let ix=0;for(const [cls,names] of Object.entries(cl))for(const n of names){const s=S.toLowerCase(),key=S+': '+n,rdy=(NE.ready[S]||[]).includes(ix++);NCHAPS[key]=key==='Physics: Units and Measurements'?{d:'PhysicaRankUnits',mock:'Units and Measurements',q:'PhysicaRankPyqNeet_physics_unitsandmeasurements',s,cls,neet:1,k:''}:{q:'PhysicaRankPyqNeet_'+s+'_'+nslug(n),s,cls,neet:1,nomock:1,stub:1,rdy,k:'-n-'+s+'-'+nslug(n)}}}
const CI=k=>CHAPS[k]||NCHAPS[k],NC=k=>NCHAPS[k],SN=k=>({maths:'Maths',chemistry:'Chemistry',botany:'Botany',zoology:'Zoology'})[CI(k)?.s]||'Physics',
  neetStub=k=>NSTUB[k]||(NSTUB[k]={chapter:k,secs:[],table:[],formulas:[],look:[],notes:[],asked:[],guide:{intro:'',plan:[],basics:[],path:[],think:[],watch:[],myths:[]},extra:[]}),
  nReady=k=>{const c=NCHAPS[k];return !!c&&(!c.stub||c.rdy)};
const picking=()=>X.pick&&!chap,ready=()=>!X.pick||(X.nk?nReady(chap):X.adv?!!CHAPS[chap]?.qb:READY.includes(chap)),TABS=[['guide','Guide'],['formulas','Formulas'],['notes','Revise'],['asked','Most asked'],['pyq','PYQs'],['qb','Question bank'],['mock','Mock test']],SUBJ=[['physics','Physics'],['chemistry','Chemistry'],['maths','Maths']];
const SECS0=['Dimensions','Units','Significant figures','Errors','Instruments'],secs=()=>U().secs||SECS0;
function close(){if(!ov)return;stopT();ov.remove();ov=null;view=null;tabsEl=null;document.body.classList.remove('rank-open');removeEventListener('keydown',esc);removeEventListener('resize',onRz);if(!document.getElementById('landing')?.hidden)window.PhysicaLandingBG?.start();const f=onClose;onClose=null;f?.()}
function goBack(){if(ov.dataset.run==='1')home();else if(X.pick&&chap){chap=null;tab='guide';setHead();home()}else close()}
function esc(e){if(e.key==='Escape'&&ov)goBack()}
/* one slim bar: back, title and the buttons (subjects while choosing, chapter tabs inside a chapter) */
function setHead(){const back=btn('rk-back','← Back',goBack);back.dataset.testid='rk-back';
  const t=el('div','rk-title');t.append(el('b','',picking()?X.label:(chap||CH())),el('span','',picking()?'Competitive mode · choose a subject':'Competitive mode · '+X.label+(X.pick?' · '+SN(chap):'')));
  tabsEl=el('div','rk-htabs');tabsEl.setAttribute('role','tablist');
  for(const [k,l] of picking()?(X.nk?NSUB:SUBJ):TABS.filter(x=>(!NC(chap)?.stub||x[0]==='pyq')&&(x[0]!=='pyq'||(X.pyq&&(X.nk?!!NC(CH()):PYQ_CH.includes(CH()))))&&(!X.adv||x[0]==='pyq')&&(x[0]!=='qb'||qbHas())&&(x[0]!=='mock'||!CI(CH())?.nomock))){const b=btn('rk-pill'+(k==='mock'?' act':'')+(k==='papers'?' small':''),k==='pyq'&&!picking()&&CI(CH())?.qb?(onlyBank()?'Question bank':'PYQs and Question bank'):l,()=>go(k));b.dataset.k=k;b.dataset.testid=(picking()?'rk-sub-':'rk-tab-')+k;tabsEl.append(b)}
  /* on a phone the tab row scrolls sideways: bring the open tab into view */requestAnimationFrame(()=>{const a=tabsEl.querySelector('[aria-selected=true]')||tabsEl.querySelector('.act');if(a&&tabsEl.scrollWidth>tabsEl.clientWidth)tabsEl.scrollLeft=Math.max(0,a.offsetLeft-(tabsEl.clientWidth-a.offsetWidth)/2)});
  const sb=btn('rk-pill rk-series','📝 Test Series',()=>{});sb.dataset.seriesExam=X.bank==='neet'?'NEET':X.adv?'JEE_ADV':'JEE_MAIN';sb.dataset.testid='rk-series';sb.setAttribute('aria-label','Open the full-length Test Series for '+X.label);
  head.replaceChildren(back,t,tabsEl,sb);window.PhysicaTheme?.mountToggle(head,'rk-theme');ov.setAttribute('aria-label','Competitive mode: '+X.label+(chap?', '+chap:''));qbEnsure()}
function open(cb,ex){X=EX[ex]||EX.neet;if(ov||!U())return;load();window.PhysicaLandingBG?.stop();onClose=cb||null;
  ov=el('div','rank-ov rk-ov');ov.setAttribute('role','dialog');ov.dataset.testid='rank-neet-page';
  head=el('div','rk-head');chap=null;subj='physics';tab='guide';setHead();
  const wrap=el('div','rk-wrap');view=el('div','rk-view');wrap.append(view);ov.append(head,wrap);new ResizeObserver(()=>ov?.style.setProperty('--rkh',head.offsetHeight+'px')).observe(head);document.body.append(ov);document.body.classList.add('rank-open');addEventListener('keydown',esc);addEventListener('resize',onRz);home();setTimeout(()=>{if(ov&&!PB()[MC()]&&window.PhysicaLoadTutorPack)(window.requestIdleCallback||setTimeout)(()=>{if(ov)window.PhysicaLoadTutorPack().then(()=>window.PhysicaLoadExam()).catch(()=>{})},{timeout:8000})},3000)}
/* questions and the mock test load only when first needed (big pack), the chapter pages open at once */
const loadQ=()=>(window.PhysicaLoadTutorPack?.()||Promise.reject()).then(()=>window.PhysicaLoadExam());
const loadCard=what=>{const box=el('div','rk-card rk-center');box.append(el('div','rk-spin'),el('h3','','Loading '+(what||'the questions')+'…'),el('p','rk-how','Downloading the question bank (about 2 MB, only the first time). Please wait a few seconds.'));return box};
const failCard=(retry)=>{const b2=el('div','rk-card rk-center');b2.append(el('h3','','Could not load the questions'),el('p','rk-how','Check your internet and try again.'),btn('rk-btn','Try again',retry),btn('rk-link','Back to the chapter',home));return b2};
function needQ(fn,what){if(bank().length&&window.PhysicaMockTest&&PB()[MC()])return fn();ov.dataset.run='1';view.className='rk-view run';paint(true);view.replaceChildren(loadCard(what));ov.scrollTop=0;
  loadQ().then(()=>{if(ov)fn()},()=>{if(ov)view.replaceChildren(failCard(()=>needQ(fn,what)))})}
/* the mock test lives on its own tab, same card as in the Physica tutor: start button and past attempts */
function mockPane(p){const M=window.PhysicaMockTest,info=M&&PB()[MC()]&&M.info(MC(),X.bank);
  if(!info){p.append(loadCard('the mock test'));loadQ().then(()=>{if(ov&&tab==='mock'&&view.className==='rk-view')home()},()=>{if(ov&&tab==='mock')view.replaceChildren(failCard(home))});return}
  const c=el('div','rk-card rk-mockcard');c.append(el('h3','','⏱ '+info.name+' mock test'),el('p','rk-how',`${info.n} questions · ${info.min} min · +${info.plus}${info.minus?' / −'+info.minus:', no negative marking'} · result after you submit`));
  const st=btn('rk-btn','Start mock test',()=>{M.start(MC(),X.bank);const w=setInterval(()=>{if(!ov){clearInterval(w);return}if(!document.querySelector('.mock')){clearInterval(w);if(tab==='mock'&&view.className==='rk-view')home()}},800)});st.dataset.testid='rk-mock-start';c.append(st);
  const past=M.past(MC(),X.bank).slice(0,3);
  if(past.length){c.append(el('span','rk-label','Your past attempts'));for(const r of past){const ok=r.res.filter(x=>x==='c').length,w=r.res.filter(x=>x==='w').length;c.append(btn('rk-mini',`📄 ${new Date(r.at).toLocaleDateString()} · ${info.plus*ok-info.minus*w} / ${info.plus*r.res.length}`,()=>M.open(r)))}}
  p.append(c)}
function go(k){if(picking())subj=k;else tab=k;home()}
function paint(running){for(const b of tabsEl.children)b.setAttribute('aria-selected',String(!running&&b.dataset.k===(picking()?subj:tab)))}

/* ---------- the chapter page ---------- */
/* cards go to the shortest of n columns, so there are no gaps and nothing breaks across columns (also safe on Safari) */
function masonry(pane){const items=pane._items||(pane._items=[...pane.children]);pane.replaceChildren();const n=Math.max(1,Math.floor((pane.clientWidth+14)/354));let cols=null;
  for(const it of items){if(it.classList.contains('wide')||n===1){pane.append(it);cols=null;continue}
    if(!cols){const g=el('div','rk-cols');cols=Array.from({length:n},()=>el('div','rk-col'));g.append(...cols);pane.append(g)}
    cols.reduce((a,b)=>a.offsetHeight<=b.offsetHeight?a:b).append(it)}}
let rz=0;const onRz=()=>{clearTimeout(rz);rz=setTimeout(()=>{if(document.activeElement?.matches?.('input,textarea'))return;if(view?.className==='rk-view')for(const m of view.querySelectorAll('.rk-pane:not([hidden])'))masonry(m)},150)};
function home(){if(!view)return;stopT();ov.dataset.run='0';view.className='rk-view';view.replaceChildren();ov.scrollTop=0;paint(false);
  const pane=el('div','rk-pane');(picking()?chooser:ready()?({guide,formulas,notes,asked,pyq,qb:qbPane,mock:mockPane})[tab]:soonPane)(pane);view.append(pane);masonry(pane)}
/* JEE: pick a subject, then a chapter. Only Units and Measurements has content so far; the others open the same page with "coming soon". */
function chooser(p){if(X.nk&&subj==='papers')return papersView(p);const NS=NSUB.find(x=>x[0]===subj)?.[1],lists=X.nk?Object.entries(NCH[NS]||{}):subj==='maths'?JEE_MATH:subj==='physics'?JEE_CH:null;if(!lists){const c=el('div','rk-card rk-center wide');c.append(el('h3','',SUBJ.find(x=>x[0]===subj)[1]+' chapters are coming soon'),el('p','rk-how','Physics and Maths are ready to explore. Open them from the buttons above.'));p.append(c);return}
  for(const [cls,list] of lists){const c=el('div','rk-card'),l=el('div','rk-chlist');c.append(el('h3','',cls+' '+(X.nk?NS:subj==='maths'?'Maths':'Physics')));
    list.forEach((n,i)=>{const key=X.nk?NS+': '+n:n,rd=X.nk?nReady(key):X.adv?!!CHAPS[n]?.qb:READY.includes(n),b=btn('rk-ch'+(rd?'':' soon'),null,()=>{const go=()=>{chap=key;tab=NC(key)?.stub||X.adv?'pyq':'guide';load();selSet.clear();selOn=false;setHead();home()};if(window[CI(key)?.d]||!CH_URL[CI(key)?.d])return go();view.replaceChildren(qbSkel());loadChap(key).then(()=>{if(ov)go()},()=>{if(!ov)return;const e=el('div','rk-fail');e.setAttribute('role','alert');e.append(el('p','rk-how','Could not load this chapter. Check your internet.'),btn('rk-mini','Try again',home),btn('rk-link','Back',close));view.replaceChildren(e)})});b.append(el('i','',String(i+1)),el('span','',n),...(rd?[]:[el('b','','Soon')]));b.dataset.testid=(X.nk?'rk-nch-'+subj+'-':subj==='maths'?'rk-mch-':'rk-ch-')+(i+1)+(cls==='Class 12'?'b':'a');l.append(b)});c.append(l);p.append(c);prefetchPyq()}}
/* NEET previous year papers: pick a year (2026 down to 2005), then download the whole paper as a plain black-and-white PDF, questions only or with solutions */
const RE={'2026r':'Re-NEET 2026','2022r':'Re-NEET 2022','2016':'AIPMT 2016 (1 May)','2016b':'AIPMT 2016 (24 Jul)'},yname=y=>RE[y]||'NEET '+y;   /* year codes: 2026 = NEET 2026, 2026r = Re-NEET 2026 */
let paperYear=0;const loadYear=y=>window.PhysicaNeetYear?.[y]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='./physica-neetyear-'+y+'.min.js?v='+NE.yv[y];s.async=true;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)});
const saveBlob=(blob,nm)=>{const url=URL.createObjectURL(blob);if(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))window.open(url,'_blank')||(location.href=url);else{const a=el('a');a.href=url;a.download=nm;document.body.append(a);a.click();setTimeout(()=>a.remove(),3000)}};
function showYear(y,area){area.replaceChildren();if(!NE.yv[y]){const m=el('p','rk-how',yname(y)+' is not added yet.');m.dataset.testid='rk-paper-none';area.append(m);return}
  const msg=el('p','rk-how',yname(y)+': choose what to download.'),row=el('div','rk-filter wide');msg.setAttribute('role','status');
  (window.requestIdleCallback||setTimeout)(()=>{loadYear(y).catch(()=>{});loadExport().catch(()=>{})});   /* fetch the paper and the PDF code while the student reads the buttons */
  for(const [sol,l,fmt] of [[false,'Questions only','PDF'],[true,'Questions and solutions','PDF'],[false,'Questions only','Word'],[true,'Questions and solutions','Word']]){const b=btn('rk-btn',l+' ('+fmt+')',async()=>{const bs=[...row.children];bs.forEach(x=>{x.disabled=true});msg.textContent='Loading…';
    try{await Promise.all([loadYear(y),loadExport()]);const blob=await window.PhysicaRankExport[fmt==='Word'?'makeDocx':'makePaper']({items:window.PhysicaNeetYear[y],year:y,withSol:sol,onProgress:(i,n)=>{msg.textContent='Making the file… '+Math.round(i/n*100)+'%'}});
      saveBlob(blob,['Physica',yname(y).replace(/ /g,'-'),sol?'questions-and-solutions':'questions',stamp()].join('-')+(fmt==='Word'?'.docx':'.pdf'));msg.textContent='Downloaded ✓'}
    catch{msg.textContent='Could not make the file. Check your internet and try again.'}bs.forEach(x=>{x.disabled=false})});b.dataset.testid=(sol?'rk-paper-sol':'rk-paper-q')+(fmt==='Word'?'-docx':'');row.append(b)}
  area.append(msg,row)}
function papersView(p){const c=el('div','rk-card wide'),area=el('div','rk-paperarea'),row=el('div','rk-filter wide');c.append(el('h3','','NEET previous year papers'),el('p','rk-how','Choose a year.'));
  for(const y of ['2026','2026r',...Array.from({length:21},(_,i)=>String(2025-i)).flatMap(y=>y==='2022'?[y,'2022r']:y==='2016'?[y,'2016b']:[y])]){const b=btn('rk-pill small'+(paperYear===y?' act':''),RE[y]||y,()=>{paperYear=y;for(const x of row.children){x.setAttribute('aria-pressed',String(x.dataset.y===y));x.classList.toggle('act',x.dataset.y===y)}showYear(y,area)});b.dataset.y=y;b.dataset.testid='rk-year-'+y;b.setAttribute('aria-pressed',String(paperYear===y));row.append(b)}
  c.append(row,area);p.append(c);if(paperYear)showYear(paperYear,area)}
function soonPane(p){const c=el('div','rk-card rk-center wide');c.append(el('h3','',(TABS.find(x=>x[0]===tab)||[0,'This'])[1]+' · coming soon'),el('p','rk-how',chap+' is being prepared. Ready now: '+READY.join(', ')+'.'),btn('rk-btn','Back to chapters',goBack));p.append(c)}
const fig=key=>{const gs=key.split(',').map(k=>window.PhysicaRankFigs?.[k]?.()).filter(Boolean);for(const g of gs)g.classList.add('rk-bigfig');if(gs.length<2)return gs[0]||null;const w=el('div','rk-figgrid');w.append(...gs);return w};
/* small typesetter. parse() turns the markup into nodes (text, power, fraction, radical) that the page draws with DOM
   elements and the slide export draws on a canvas / writes into PowerPoint.
   Markup: {n;d} fraction, ^(x) power, √x / √(x) / √{n;d} radical, ΔA/A and X/Y fractions (units and plain words stay text). */
const UNITS=/^(m|s|kg|g|N|J|W|Pa|mol|cm|mm|Hz|dyne|erg|cal|atm|eV|µm|μm|Ω|K|ly|AU|pc|kWh|Wb|H)$/,WORD=/^([a-z]{4,}|is|are|sin|cos|tan|log|exp|and|or|per)$/,plain=x=>{x=x.replace(/[⁰-⁹²³⁻\d]+$/,'');return UNITS.test(x)||WORD.test(x)},TOK='[A-Za-zα-ωΔ][A-Za-zα-ω0-9₀-₉⁰-⁹²³′_]{0,7}',GRP='\\([^()]*\\)',SL=new RegExp('('+GRP+'|'+TOK+')/('+GRP+'|'+TOK+')','g');
const endOf=(t,i)=>{const o=t[i],c=o==='{'?'}':')';let d=0;for(let j=i;j<t.length;j++){if(t[j]===o)d++;else if(t[j]===c&&--d===0)return j}return -1};
const split=t=>{let d=0;for(let j=0;j<t.length;j++){if(t[j]==='{'||t[j]==='(')d++;else if(t[j]==='}'||t[j]===')')d--;else if(t[j]===';'&&!d)return[t.slice(0,j),t.slice(j+1)]}return[t,'']};
function parse(t){const out=[];let buf='';const flush=()=>{if(!buf)return;let last=0;
    for(const m of buf.matchAll(SL)){const[,n,d]=m;if(plain(n)||plain(d)||/\d$/.test(buf.slice(Math.max(0,m.index-1),m.index)))continue;out.push({k:'t',s:buf.slice(last,m.index)},{k:'fr',n:parse(n.replace(/^\(|\)$/g,'')),d:parse(d.replace(/^\(|\)$/g,''))});last=m.index+m[0].length}
    out.push({k:'t',s:buf.slice(last)});buf=''};
  const group=g=>{const[n,d]=split(g);return d===''&&!g.includes(';')?parse(n):[{k:'fr',n:parse(n),d:parse(d)}]};
  for(let i=0;i<t.length;i++){const c=t[i];
    if(c==='{'){const e=endOf(t,i);if(e>0){flush();out.push(...group(t.slice(i+1,e)));i=e;continue}}
    if(c==='^'&&t[i+1]==='('){const e=endOf(t,i+1);if(e>0){flush();out.push({k:'sup',c:parse(t.slice(i+2,e))});i=e;continue}}
    if(c==='√'){let e=-1,r;if(t[i+1]==='{'){e=endOf(t,i+1);if(e>0)r=group(t.slice(i+2,e))}
      else if(t[i+1]==='('){e=endOf(t,i+1);if(e>0)r=parse(t.slice(i+2,e))}
      else{const m=/^[A-Za-zα-ωΔ0-9₀-₉⁰-⁹²³′]+/.exec(t.slice(i+1));if(m){e=i+m[0].length;r=parse(m[0])}}
      if(e>0){flush();out.push({k:'rad',c:r});i=e;continue}}
    buf+=c}
  flush();return out.filter(x=>x.k!=='t'||x.s)}
window.PhysicaRankMath={parse};
const SVG='http://www.w3.org/2000/svg';
const rad=r=>{const w=el('span','rk-rad'),g=document.createElementNS(SVG,'svg');g.setAttribute('viewBox','0 0 10 20');g.setAttribute('preserveAspectRatio','none');g.setAttribute('aria-hidden','true');g.classList.add('rk-rs');
  const pa=document.createElementNS(SVG,'path');pa.setAttribute('d','M0 12 L2 10 L5 18 L10 1');pa.setAttribute('vector-effect','non-scaling-stroke');g.append(pa);const q=el('span','rk-rr');q.append(r);w.append(g,q);return w};
function dom(nodes,s){s=s||el('span','rk-m');for(const x of nodes){
    if(x.k==='t')s.append(x.s.includes('\u20d7')?vtxt(x.s):document.createTextNode(x.s));
    else if(x.k==='sup'){const sp=el('sup');dom(x.c,sp);s.append(sp)}
    else if(x.k==='fr'){const f=el('span','rk-fr'),n=el('span'),d=el('span');dom(x.n,n);dom(x.d,d);f.append(n,d);s.append(f)}
    else s.append(rad(dom(x.c,el('span'))))}
  return s}
const math=t=>dom(parse(t));
const eqs=t=>{const r=t.split(' · '),w=el('div','rk-eqs'+(r.length>6?' long':''));for(const x of r){const d=el('div','rk-eq');d.append(math(x));w.append(d)}return w};

const steps=txt=>{const a=txt.split(/(?<=[.!?])\s+/).filter(Boolean);if(a.length<2)return el('p','rk-how',txt);const ol=el('ol','rk-steps');for(const x of a)ol.append(el('li','',x));return ol};
const label=t=>el('span','rk-label',t);
function formulas(p){const D=U(),F=D.formulas,must=F.filter(f=>f.p===1).length,bar=el('div','rk-filter wide');
  bar.append(el('span','','Show'),...[[false,`Must know (${must})`],[true,`All (${F.length})`]].map(([v,l])=>{const b=btn('rk-pill small',l,()=>{showAll=v;home()});b.setAttribute('aria-selected',String(showAll===v));return b}),el('small','',showAll?'Everything in the chapter.':'The 20% that gives most of the marks. Start here.'));bar.append(btn('rk-pill small','⬇ All formulas (PDF)',async e=>{const b=e.currentTarget,t0=b.textContent;b.disabled=true;b.textContent='Making PDF…';
    try{await loadExport();const blob=await window.PhysicaRankExport.makeSheet({formulas:F,chapter:CH(),exam:X.label}),nm=['Physica',X.label,CH(),'formulas',stamp()].join('-').replace(/[^A-Za-z0-9-]+/g,'-')+'.pdf',url=URL.createObjectURL(blob);
      if(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))window.open(url,'_blank')||(location.href=url);else{const a=el('a');a.href=url;a.download=nm;document.body.append(a);a.click();setTimeout(()=>a.remove(),3000)}b.textContent='Downloaded ✓'}
    catch{b.textContent='Could not make PDF, try again'}setTimeout(()=>{b.textContent=t0;b.disabled=false},3500)}));
  p.append(bar);
  secs().forEach((g,i)=>{const list=F.filter(x=>x.g===g&&(showAll||x.p===1));if(!list.length&&g!=='Dimensions')return;p.append(el('h2','rk-sec wide',`${i+1} · ${g}`));
    if(g==='Dimensions'){const t=el('div','rk-card wide');t.append(el('h3','','Dimensions to remember'));const gr=el('div','rk-dims');for(const [q,d] of D.table){const r=el('div','rk-dim');r.append(el('span','',q),el('b','','['+d+']'));gr.append(r)}t.append(gr);p.append(t)}
    for(const f of list){const c=el('div','rk-card');c.append(el('h3','',f.n),eqs(f.f),label('How to apply'),steps(f.how));const fg=f.fig&&fig(f.fig);if(fg)c.append(fg);
      if(f.ex){const e=el('p','rk-ex');e.append(el('b','','Example '),math(f.ex));c.append(e)}p.append(c)}})}
function guide(p){const G=U().guide;p.append(el('p','rk-lead wide',G.intro));
  const card=(h,n)=>{const c=el('div','rk-card');c.append(el('h3','',(n?n+' · ':'')+h));p.append(c);return c};
  const list=(c,a,ord)=>{const l=el(ord?'ol':'ul',ord?'rk-steps':'rk-list');for(const x of a)l.append(el('li','',x));c.append(l)};
  let c=card('Your study plan',1);const pl=el('ol','rk-path');for(const [d,t] of G.plan){const li=el('li');li.append(el('b','',d),el('span','',t));pl.append(li)}c.append(pl);
  c=card('Know these before you start',2);c.append(el('p','rk-how','If any of these feels shaky, fix it first. Fixing it takes about 10 minutes.'));list(c,G.basics);
  c=card('Your path through the chapter',3);const ol=el('ol','rk-path');
  G.path.forEach(x=>{const li=el('li');li.append(el('b','',x.t),el('span','',x.d),el('em','','You are ready when: '+x.ready));for(const g of [x.go,x.go2].filter(Boolean)){li.append(btn('rk-mini',g==='practice'?'Start practice':'Open '+({formulas:'Formulas',notes:'Revise',asked:'Most asked',mock:'Mock test',pyq:'Past-year questions'})[g],()=>g==='practice'?needQ(()=>runSet(pick(N),'Practice'),'practice questions'):go(g)))}ol.append(li)});c.append(ol);
  c=card('How to think when you meet any question',4);list(c,G.think,true);
  c=card('What to keep in mind',5);list(c,G.watch);
  c=el('div','rk-card wide rk-myths');c.append(el('h3','','6 · Common misconceptions'));const g=el('div','rk-mgrid');
  for(const m of G.myths){const d=el('div','rk-myth');d.append(el('p','rk-wrong',m[0]),el('p','rk-right',m[1]));g.append(d)}c.append(g);p.append(c)}
function notes(p){const D=U(),l=el('div','rk-card wide rk-look');l.append(el('h3','','Remember in one look'));const ch=el('div','rk-chips');for(const x of D.look)ch.append(el('span','rk-tag',x));l.append(ch);p.append(l);
  D.notes.forEach(n=>{const c=el('div','rk-card rk-note-card');c.append(el('h3','',n.h));const ul=el('ul','rk-list');for(const i of n.items)ul.append(el('li','',i));c.append(ul);const fg=n.fig&&fig(n.fig);if(fg)c.append(fg);p.append(c)});}
/* PYQ data is one small bundle per chapter. The topic list and counts come from PQ_IDX (built into this file), so the tab paints at once;
   a chapter's questions load when the tab opens, and the other chapters trickle in when the phone is idle (one request at a time). */
const CH_URL=__CHAP_MAP__,loadChap=nm=>{const g=CI(nm)?.d,u=CH_URL[g];return !u||window[g]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.async=true;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)})};
const PQ_IDX=__PYQ_IDX__,PQ_URL=__PYQ_MAP__,PQG=()=>bankMode&&CI(CH())?.qb?CI(CH()).qb:CI(CH())?.q||'PhysicaRankPyq',PQ=()=>window[PQG()],pqWait=new Map(),pqFail=new Set();let pqBusy=0,lastAct=0,pfT=0;
const loadPqG=g=>window[g]?Promise.resolve():pqWait.get(g)||(pqBusy++,pqWait.set(g,new Promise((ok,no)=>{const s=document.createElement('script');s.src=PQ_URL[g]||neetUrl(g);s.async=true;s.onload=()=>{pqBusy--;ok()};s.onerror=()=>{pqBusy--;pqWait.delete(g);s.remove();no()};document.head.append(s)})),pqWait.get(g)),loadPyq=()=>loadPqG(PQG());
for(const ev of ['pointerdown','keydown','touchmove','wheel','scroll'])addEventListener(ev,()=>{lastAct=Date.now()},{capture:true,passive:true});
function prefetchPyq(){clearTimeout(pfT);if(!ov||!X.pyq||navigator.connection?.saveData===true)return;
  const go=()=>{if(!ov)return;if(pqBusy||document.hidden||Date.now()-lastAct<1500){pfT=setTimeout(prefetchPyq,1200);return}
    const sb=chap?chap.split(':')[0]:NSUB.find(x=>x[0]===subj)?.[1],L0=X.nk?Object.keys(NCHAPS).filter(c=>NCHAPS[c].q&&nReady(c)&&c.split(':')[0]===sb):PYQ_CH,cur=L0.indexOf(CH()),nx=L0.map((c,i)=>[Math.abs(i-cur),CI(c).q]).filter(([,g])=>g&&!window[g]&&!pqFail.has(g)).sort((a,b)=>a[0]-b[0])[0];
    if(nx)loadPqG(nx[1]).then(prefetchPyq,()=>{pqFail.add(nx[1]);prefetchPyq()})};
  window.requestIdleCallback?requestIdleCallback(go,{timeout:5000}):(pfT=setTimeout(go,1500))}
let exWait=null;const loadExport=()=>window.PhysicaRankExport?Promise.resolve():exWait||(exWait=new Promise((ok,no)=>{const s=document.createElement('script');s.src='__EXPORT_URL__';s.async=true;s.onload=ok;s.onerror=()=>{exWait=null;s.remove();no()};document.head.append(s)}));
let selOn=false,bankMode=false;
/* The ticked questions of the PYQs tab AND the Question bank of one chapter live together (a teacher can tick 5 PYQs, switch to the Question bank, tick more and download them all in one file): each tick is stored under 'p<index>' or 'b<index>' with its question */
const selSet=(()=>{const m=new Map(),k=i=>(bankMode?'b':'p')+i;return{get size(){return m.size},has:i=>m.has(k(i)),add:i=>m.set(k(i),{q:PQ()[i],o:(bankMode?1e5:0)+i}),delete:i=>m.delete(k(i)),clear:()=>m.clear(),items:()=>[...m.values()].sort((x,y)=>x.o-y.o).map(x=>x.q)}})();
const ABC='abcde',PTN=n=>n.map(i=>'('+ABC[i]+')').join(' and ');
/* topic list from the index (no chapter data yet): same headings and sub-topic buttons as the full view; a tap loads the chapter and opens that sub-topic */
/* PYQ tab: Topic-wise (default) or Year-wise; the choice stays while the page is open */
const pyqToggle=redo=>{if(bankMode){const e=el('div');e.hidden=true;return e}const w=el('div','rk-viewtog wide');w.setAttribute('role','group');w.setAttribute('aria-label','Group the questions');for(const [v,l] of [['topic','Topic-wise'],['year','Year-wise']]){const b=btn('rk-pill small'+(pyqView===v?' act':''),l,()=>{if(pyqView===v)return;pyqView=v;redo()});b.setAttribute('aria-pressed',String(pyqView===v));b.dataset.testid='rk-view-'+v;w.append(b)}return w};
const qYear=q=>/\b(19|20)\d\d\b/.exec(q.y||'')?.[0]||'Year not printed',qExam=q=>(q.y||'').replace(/\s*\b(19|20)\d\d\b.*$/,'')||'Exam';
function pyqIdx(p,g){const T=PQ_IDX[g]||[],ch=CH(),skel=()=>{const s=el('div','rk-skel');s.setAttribute('role','status');s.append(el('span','rk-sr','Loading questions…'),el('i'),el('i'),el('i'));return s};
  const live=()=>p.isConnected&&ov&&tab==='pyq'&&CH()===ch&&view.className==='rk-view',up=key=>{if(!live())return;p.replaceChildren();p._items=null;pyq(p,key);masonry(p)};
  let latest;const want=(key,body)=>(latest=key,loadPqG(g)).then(()=>{if(latest===key)up(key)},()=>{if(!live()||latest!==key)return;const e=el('div','rk-fail');e.setAttribute('role','alert');e.append(el('p','rk-how','Could not load the questions. Check your internet.'),btn('rk-mini','Try again',()=>{body.replaceChildren(skel());want(key,body)}));body.replaceChildren(e)});
  const trow=el('div','rk-seltop wide'),hint=el('p','rk-selhint wide','Tap the button, then tick the questions you want and press Download.'),startSel=()=>{selOn=true;tgl.disabled=tgp.disabled=true;const hd=el('div');hint.after(hd);hd.append(skel());want(null,hd)},tgl=btn('rk-pill rk-seltoggle','Select questions to make slides',startSel),tgp=btn('rk-pill rk-seltoggle','Select questions to make paper',startSel);tgl.dataset.testid='rk-select';tgp.dataset.testid='rk-select-paper';trow.append(tgl,tgp);p.append(trow,hint,pyqToggle(()=>{p.replaceChildren();p._items=null;pyq(p,null);masonry(p)}));
  p.append((()=>{const bar=el('div','rk-filter wide');bar.append(el('span','',T.reduce((a,t)=>a+t[1].reduce((b,s)=>b+s[1],0),0)+' questions. Tap a sub-topic to open it.'));return bar})());
  for(const [tp,sts] of T){p.append(el('h2','rk-sec wide',tname(tp)+' ('+sts.reduce((a,s)=>a+s[1],0)+')'));
    for(const [st,n] of sts){const w=el('div','rk-subwrap wide'),body=el('div','rk-pane rk-subbody'),h=btn('rk-subbtn','',()=>{h.setAttribute('aria-expanded','true');body.hidden=false;body.style.display='';body.replaceChildren(skel());want(tp+'\u0001'+st,body)});
      h.append(el('span','',st),el('b','',String(n)));h.setAttribute('aria-expanded','false');body.hidden=true;w.append(h,body);p.append(w)}}}
/* openKey: undefined = open the first sub-topic (as before), null = open none, 'topic\u0001sub-topic' = open that one */
/* Rotational Motion has two sets in the PYQs tab: past-year questions and the practice Question bank (same view, same slides); the switch sits on top */
const bankSwitch=p=>{const c=CI(CH()),w=el('div','rk-viewtog wide');w.setAttribute('role','group');w.setAttribute('aria-label','Choose the question set');
  for(const [on,l,g] of [[false,'PYQs',c.q],[true,'Question bank',c.qb]]){const n=(PQ_IDX[g]||[]).reduce((a,t)=>a+t[1].reduce((b,x)=>b+x[1],0),0),b=btn('rk-pill small'+(bankMode===on?' act':''),l+(n?' ('+n+')':''),()=>{if(bankMode===on)return;bankMode=on;if(on)pyqView='topic';p.replaceChildren();p._items=null;pyq(p,null);masonry(p)});b.setAttribute('aria-pressed',String(bankMode===on));b.dataset.testid='rk-set-'+(on?'bank':'pyq');w.append(b)}return w};
function pyq(p,openKey){const c=CI(CH());if(c?.qb&&onlyBank()){if(!bankMode)(bankMode=true,pyqView='topic');pyqMain(p,openKey);return}if(!c?.qb)bankMode=false;if(c?.qb){pyqMain(p,openKey);p.prepend(bankSwitch(p));return}pyqMain(p,openKey)}
function pyqMain(p,openKey){const L=PQ();prefetchPyq();
  if(!L&&(pyqView==='year'||!PQ_IDX[PQG()])){const g0=PQG(),sk=el('div','rk-skel');sk.setAttribute('role','status');sk.append(el('span','rk-sr','Loading questions…'),el('i'),el('i'),el('i'));p.append(pyqToggle(()=>{p.replaceChildren();p._items=null;pyq(p,null);masonry(p)}),sk);loadPqG(g0).then(()=>{if(p.isConnected&&ov&&tab==='pyq'&&view.className==='rk-view'&&window[g0])(p.replaceChildren(),p._items=null,pyq(p,null),masonry(p))},()=>{});return}
  if(!L){const g0=PQG();pyqIdx(p,g0);loadPqG(g0).then(()=>{if(p.isConnected&&ov&&tab==='pyq'&&view.className==='rk-view'&&!p.querySelector('.rk-skel')&&window[g0])(p.replaceChildren(),p._items=null,pyq(p,null),masonry(p))},()=>{});return}
  const idx=new Map(L.map((q,i)=>[q,i]));
  const card=(q,n)=>{const c=el('div','rk-card'),hd=el('div','rk-qhead');hd.append(el('span','rk-qn','Q'+(n+1)),el('span','rk-year',q.y));c.append(hd,el('p','rk-q',q.q));{const g=q.fig&&window.PhysicaFig?.(q.fig);if(g){g.classList.add('rk-fig');c.append(g)}}
    const i=idx.get(q),lab=el('label','rk-pick'),cb=el('input');cb.type='checkbox';cb.checked=selSet.has(i);cb.setAttribute('aria-label','Select question');c._i=i;c.classList.toggle('picked',cb.checked);
    cb.addEventListener('change',()=>{cb.checked?selSet.add(i):selSet.delete(i);c.classList.toggle('picked',cb.checked);refresh()});lab.append(cb,el('span','','Select'));hd.prepend(lab);
    if(q.o){const ops=el('ol','rk-pyqo');for(const o of q.o)ops.append(el('li','',o));c.append(ops)}
    const ans=el('div','rk-hint');ans.hidden=true;const cs=[].concat(q.c??[]);
    ans.append(el('p','rk-ok','Answer: '+(q.o&&cs.length?PTN(cs)+' '+cs.map(i=>q.o[i]).join('; '):q.n!=null?q.n:q.a)),...String(q.s||'').split('\n').filter(Boolean).map(l=>el('p','',l)));{const g=q.sfig&&window.PhysicaFig?.(q.sfig);if(g){g.classList.add('rk-fig');ans.append(g)}}
    const b=btn('rk-mini','Show answer',()=>{ans.hidden=!ans.hidden;b.textContent=ans.hidden?'Show answer':'Hide answer'});c.append(b,ans);return c};
  /* a sub-topic builds its cards only when opened, so the 200 questions never load at once */
  const sub=(st,qs,open)=>{const w=el('div','rk-subwrap wide'),body=el('div','rk-pane rk-subbody'),h=btn('rk-subbtn','',()=>{const on=h.getAttribute('aria-expanded')!=='true';h.setAttribute('aria-expanded',String(on));body.hidden=!on;body.style.display=on?'':'none';if(on){const tools=el('div','rk-subtools wide'),mark=v=>{for(const q of qs)v?selSet.add(idx.get(q)):selSet.delete(idx.get(q));syncChecks();refresh()};tools.append(el('span','',st),btn('rk-pill small','Select all '+qs.length,()=>mark(true)),btn('rk-pill small','Clear',()=>mark(false)));body.append(tools,...qs.map(card));masonry(body)}else{body.replaceChildren();body._items=null}});let built=0;
    hs.push(h);h.append(el('span','',st),el('b','',String(qs.length)));h.setAttribute('aria-expanded','false');body.hidden=true;w.append(h,body);if(open)requestAnimationFrame(()=>h.click());return w};
  const hs=[],all=on=>{const todo=hs.filter(h=>(h.getAttribute('aria-expanded')==='true')!==on);(function nx(){const h=todo.shift();if(h&&ov){h.click();requestAnimationFrame(nx)}})()};
  const bar=el('div','rk-filter wide');bar.append(el('span','',L.length+' questions. Tap '+(pyqView==='year'?'an exam':'a sub-topic')+' to open it.'),btn('rk-pill small','Open all',()=>all(true)),btn('rk-pill small','Close all',()=>all(false)));p.append(bar);
  const sbar=el('div','rk-selbar wide'),tgl=btn('rk-pill rk-seltoggle','Select questions to make slides',()=>{if(selOn&&selSet.size){dialog(L);return}selOn=!selOn;if(!selOn){selSet.clear();syncChecks()}refresh()}),tgp=btn('rk-pill rk-seltoggle','Select questions to make paper',()=>{if(selOn&&selSet.size){dialog(L,'paper');return}selOn=!selOn;if(!selOn){selSet.clear();syncChecks()}refresh()}),cnt=el('span','rk-selcount'),dl=btn('rk-pill act','⬇ Download',()=>dialog(L)),dp=btn('rk-pill act','⬇ Make paper',()=>dialog(L,'paper')),sa=btn('rk-pill small','Select all '+L.length,()=>{L.forEach((q,i)=>selSet.add(i));syncChecks();refresh()}),sc=btn('rk-pill small','Clear',()=>{selSet.clear();syncChecks();refresh()});
  tgl.dataset.testid='rk-select';tgp.dataset.testid='rk-select-paper';dl.dataset.testid='rk-download';dp.dataset.testid='rk-download-paper';
  sbar.append(cnt,sa,sc,dl,dp);const trow=el('div','rk-seltop wide'),hint=el('p','rk-selhint wide','Tap the button, then tick the questions you want and press Download.');trow.append(tgl,tgp);p.prepend(trow);trow.after(hint);hint.after(pyqToggle(()=>{p.replaceChildren();p._items=null;pyq(p,null);masonry(p)}));
  const syncChecks=()=>{for(const c of p.querySelectorAll('.rk-card')){if(c._i==null)continue;const on=selSet.has(c._i);c.querySelector('.rk-pick input').checked=on;c.classList.toggle('picked',on)}},
    refresh=()=>{p.classList.toggle('selon',selOn);tgl.setAttribute('aria-pressed',String(selOn));tgp.setAttribute('aria-pressed',String(selOn));tgl.textContent=selOn?(selSet.size?'⬇ Download ('+selSet.size+')':'Tick questions below'):'Select questions to make slides';tgp.textContent=selOn?(selSet.size?'⬇ Make paper ('+selSet.size+')':'Tick questions below'):'Select questions to make paper';hint.textContent=selOn?'Open a topic below and tick the questions (or tap Select all), then press Download.':'Tap the button, then tick the questions you want and press Download.';sbar.hidden=!selOn;if(selOn)loadExport().catch(()=>{});cnt.textContent=selSet.size+' selected';sa.hidden=sc.hidden=dl.hidden=dp.hidden=!selOn;dl.disabled=dp.disabled=!selSet.size;dl.textContent='⬇ Download'+(selSet.size?' ('+selSet.size+')':'');dl.setAttribute('aria-disabled',String(!selSet.size))};
  let first=openKey===undefined;
  if(pyqView==='year'){for(const y of [...new Set(L.map(qYear))].sort((a,b)=>(+b||0)-(+a||0))){const T=L.filter(q=>qYear(q)===y);p.append(el('h2','rk-sec wide',y+' ('+T.length+')'));
    for(const ex of [...new Set(T.map(qExam))]){p.append(sub(ex,T.filter(q=>qExam(q)===ex),first));first=false}}}
  else for(const tp of [...new Set(L.map(q=>q.tp))]){const T=L.filter(q=>q.tp===tp);p.append(el('h2','rk-sec wide',tname(tp)+' ('+T.length+')'));
    for(const st of [...new Set(T.map(q=>q.st))]){p.append(sub(st,T.filter(q=>q.st===st),first||openKey===tp+'\u0001'+st));first=false}}
  p.append(sbar);refresh()}
/* Download dialog: what to include and which file, both required */
const PAPERS=['JEE Main','JEE Advanced','IIT-JEE','AIEEE','NEET'];
function dialog(L,kind){const paperMode=kind==='paper',items=selSet.items().map(q=>({q,topic:tname(q.tp)+' · '+q.st}));if(!items.length)return;
  const m=el('div','rk-modal'),box=el('div','rk-dlg');m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label',paperMode?'Make a paper':'Download slides');m.append(box);ov.append(m);
  let inc='q',fmt='pdf',per=1,stop=false,blank=false,bgc='dark',cols=2,pno='y',ptitle=CH()+' · Practice paper',pfmt='pdf',logoMode='physica',logoFile=null,slideLogo='physica',ci=el('input');const done=()=>{stop=true;m.remove()};
  /* one compact row per choice (no explanations): the defaults are already ticked, so Download works at once */
  const group=(title,name,opts,set,cur)=>{const f=el('fieldset','rk-fs');f.append(el('legend','',title));for(const [v,l] of opts){const lb=el('label','rk-ropt'),r=el('input');r.type='radio';r.name=name;r.value=v;r.checked=v===cur;r.dataset.testid='dl-'+v;r.addEventListener('change',()=>set(v));lb.append(r,el('b','',l));f.append(lb)}return f};
  const ok=btn('rk-btn','Download',async()=>{if(!await loadExport().then(()=>window.PhysicaRankExport.codeOk(ci.value),()=>false)){ci.value='';ci.placeholder='Wrong code';return}go2()});ok.dataset.testid='dl-go';
  if(paperMode){const tl=el('label','rk-ropt'),ti=el('input');ti.type='text';ti.maxLength=80;ti.value=ptitle;ti.setAttribute('aria-label','Title of the paper');ti.dataset.testid='paper-title';ti.addEventListener('input',()=>{ptitle=ti.value});tl.append(el('b','','Title'),ti);
    box.append(el('h3','','Make a paper from '+items.length+' question'+(items.length>1?'s':'')),tl,
      group('Layout','cols',[['2','Two columns (left and right)'],['1','One column']],v=>cols=+v,'2'),
      group('Page numbers','pno',[['y','Show'],['n','Hide']],v=>pno=v,'y'),
      group('Include','inc',[['q','Only questions'],['qs','Questions + solutions']],v=>inc=v,inc),
      group('Format','pfmt',[['pdf','PDF'],['docx','Word (.docx)']],v=>pfmt=v,'pdf'),
      group('Logo','logo',[['physica','Physica logo'],['own','My own logo'],['none','No logo']],v=>{logoMode=v;lf.hidden=v!=='own'},'physica'));
    const lf=el('label','rk-ropt'),li=el('input');li.type='file';li.accept='image/png,image/jpeg,image/webp';li.setAttribute('aria-label','Choose your logo');li.dataset.testid='paper-logo';li.addEventListener('change',()=>{logoFile=li.files[0]||null;if(logoFile)logoMode='own'});lf.append(el('b','','Your logo (stays on this device)'),li);lf.hidden=true;box.append(lf)}
  else{box.append(el('h3','','Download '+items.length+' question'+(items.length>1?'s':'')),
    group('Include','inc',[['q','Only questions'],['qs','Questions + solutions']],v=>inc=v,inc),
    group('Format','fmt',[['pdf','PDF'],['ppt','PowerPoint']],v=>fmt=v,fmt),
    group('Theme','bg',[['dark','Dark'],['light','Light']],v=>bgc=v,bgc),
    group('Per slide','per',[['1','1 question'],['2','2 questions']],v=>per=+v,'1'),
    group('Logo','slogo',[['physica','Physica logo'],['none','No logo']],v=>slideLogo=v,'physica'));
  const bl=el('label','rk-ropt'),bc=el('input');bc.type='checkbox';bc.dataset.testid='dl-blank';bc.addEventListener('change',()=>{blank=bc.checked});bl.append(bc,el('b','','Blank working slide after each'));box.append(bl)}
  const cl=el('label','rk-ropt'),wa=el('a','','Contact for code');ci.type='password';ci.placeholder='Enter code';ci.setAttribute('aria-label','Code');ci.style.cssText='width:12em;padding:6px 8px';ci.dataset.testid='dl-code';wa.href='https://wa.me/916370112465';wa.target='_blank';wa.rel='noopener';cl.append(ci);box.append(cl,wa);
  const row=el('div','rk-dlgrow');row.append(btn('rk-link','Cancel',done),ok);box.append(row);
  /* the teacher's own logo: read in the browser, shrunk to a small canvas, never uploaded */
  const readLogo=async f=>{const bm=await createImageBitmap(f),k=Math.min(1,700/bm.width,280/bm.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return c};
  const go2=async()=>{box.replaceChildren(el('h3','',paperMode?'Making your paper…':'Preparing your slides…'));const pr=el('p','rk-how','Loading…'),bar=el('div','rk-bar'),fill=el('i');bar.append(fill);box.append(pr,bar,btn('rk-link','Cancel',done));
    try{await loadExport();if(items.some(x=>x.q.fig))await window.PhysicaLoadTutorPack?.();
      const paper=y=>y.replace(/\s+(19|20)\d\d.*$/,''),papers=PAPERS.filter(a=>items.some(x=>paper(x.q.y)===a)),tps=[];
      for(const x of items){let t=tps.find(z=>z.tp===x.q.tp);if(!t)tps.push(t={tp:x.q.tp,name:tname(x.q.tp),n:0,subs:[]});t.n++;const s2=t.subs.find(z=>z[0]===x.q.st);s2?s2[1]++:t.subs.push([x.q.st,1])}
      const meta={chapter:CH(),exam:X.label,subject:SN(CH()),cls:NC(CH())?.cls||([...JEE_CH,...JEE_MATH].find(c=>c[1].includes(CH()))||['Class 11'])[0],papers,topics:tps};
      const blob=paperMode?await window.PhysicaRankExport[pfmt==='docx'?'makeDocx':'makePaper']({items:items.map((x,i)=>({...x.q,pn:i+1})),withSol:inc==='qs',title:ptitle.trim()||CH()+' · Practice paper',cols,pageNum:pno==='y',logoCv:logoMode==='none'?false:logoMode==='own'&&logoFile?await readLogo(logoFile).catch(()=>undefined):undefined,cancelled:()=>stop,onProgress:(i,n)=>{fill.style.width=Math.round(i/n*100)+'%';pr.textContent='Making the paper…'}}):await window.PhysicaRankExport.make({items,withSol:inc==='qs',blank,noLogo:slideLogo==='none',format:fmt,meta,theme:bgc,perSlide:per,cancelled:()=>stop,onProgress:(i,n,j,t)=>{const v=j?(n+j)/(n+t):i/(n+t);fill.style.width=Math.round(v*100)+'%';pr.textContent=j?'Saving page '+j+' of '+t+'…':'Making slide '+i+' of '+n+'…'}});
      if(stop)return;const nm=['Physica',X.label,CH(),paperMode?'Paper':items.every(x=>x.q.y==='Question bank')?'Question-bank':items.some(x=>x.q.y==='Question bank')?'PYQs-and-Question-bank':'PYQs',inc==='qs'?'with-solutions':'questions',stamp()].join('-').replace(/[^A-Za-z0-9-]+/g,'-')+(paperMode&&pfmt==='docx'?'.docx':fmt==='ppt'?'.pptx':'.pdf'),url=URL.createObjectURL(blob),
        /* iPad / iPhone: a blob download there can be saved as a .txt file, so never use a download link on them.
           Instead the file opens in its own viewer (share button there saves it to Files), or the share sheet opens. */
        touch=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),
        open=()=>{window.open(url,'_blank')||(location.href=url)},
        save=()=>{const a=el('a');a.href=url;a.download=nm;document.body.append(a);a.click();setTimeout(()=>{a.remove()},3000)};
      if(touch){box.replaceChildren(el('h3','','Your file is ready'),el('p','rk-how',nm),el('p','rk-how','Tap "Save to Files", or open it and use the share button to save it.'));
        const sv=btn('rk-btn','Save to Files',async()=>{try{const file=new File([blob],nm,{type:blob.type});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:nm});done();return}}catch(e2){if(e2?.name==='AbortError')return}open()});sv.dataset.testid='dl-save';
        const op=btn('rk-link','Open file',open);box.append(sv,op,btn('rk-link','Close',done))}
      else{save();box.replaceChildren(el('h3','','Done'),el('p','rk-how','Your file is downloading: '+nm),btn('rk-btn','Close',done))}}
    catch(e){if(stop)return;box.replaceChildren(el('h3','','Could not make the file'),el('p','rk-how','Please try again. If it keeps failing, choose fewer questions.'),btn('rk-btn','Close',done))}};
  ok.focus?.()}
function asked(p){p.append(el('p','rk-lead wide','These question types come up again and again. For each one: read the 3 steps, see the example, then practise it.'));
  U().asked.forEach((a,i)=>{const c=el('div','rk-card');c.append(el('span','rk-num',String(i+1)),el('h3','',a.t),el('p','rk-how',a.what),label('Steps'));const ol=el('ol','rk-steps');for(const s of a.steps)ol.append(el('li','',s));c.append(ol);
    const fg=a.fig&&fig(a.fig);if(fg)c.append(fg);const e=el('p','rk-ex');e.append(el('b','','Example '),math(a.ex));c.append(e,a.tp?btn('rk-mini','Practise this type',()=>needQ(()=>runSet(pick(TOPIC,a.tp),tname(a.tp)))):btn('rk-mini','Past-year questions',()=>go(a.go||'pyq')));p.append(c)})}

/* ---------- a set of questions ---------- */
let tm=0;const stopT=()=>{clearInterval(tm);tm=0};
function runSet(ids,title,qs){if(!ids.length)return;ov.dataset.run='1';view.className='rk-view run';paint(true);let k=0;const res=[];
  const show=()=>{stopT();if(k>=ids.length)return summary(res,title);const i=ids[k],q=(qs||bank())[i];view.replaceChildren();ov.scrollTop=0;
    const clock=el('span','rk-clock','⏱ 0:00');clock.title='Aim for '+X.target+' seconds per question';const t0=Date.now();
    tm=setInterval(()=>{const t=Math.round((Date.now()-t0)/1000);clock.textContent='⏱ '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0');clock.classList.toggle('late',t>X.target)},1000);
    const top=el('div','rk-qtop');top.append(el('span','rk-chip on',title),el('span','rk-count',`${k+1} / ${ids.length}`),clock,btn('rk-link','End',()=>summary(res,title)));
    const bar=el('div','rk-bar'),fill=el('i');fill.style.width=(k/ids.length*100)+'%';bar.append(fill);
    const card=el('div','rk-card');card.append(el('p','rk-meta',(q.g?'Practice question · ':'')+qtn(q)+(q.o?'':' · numerical answer')),el('p','rk-q',q.q));{const g=window.PhysicaFig?.(q.fig);if(g){g.classList.add('rk-fig');card.append(g)}}
    const hint=el('div','rk-hint'),fb=el('div','rk-fb'),lines=String(q.s||'').split('\n').filter(Boolean);hint.hidden=true;fb.hidden=true;let done=false,hl=0;
    const H=[`Topic: ${qtn(q)}. Write what is given, what is asked, and the formula that connects them.`,lines.length>1?`First step: ${lines[0]}`:'Check the units or dimensions of each term, then try again.'];
    const hb=btn('rk-hintbtn','Help me start',()=>{if(done)return;hl++;hint.hidden=false;hint.replaceChildren();for(let n=0;n<Math.min(hl,2);n++)hint.append(el('p','',H[n]));if(hl>=3){hint.append(el('b','','Solution'));for(const l of lines)hint.append(el('p','',l))}hb.textContent=hl===1?'Another hint':hl===2?'Show solution':'Solution shown';if(hl>=3)hb.disabled=true});hb.dataset.testid='rk-hint';
    const next=btn('rk-btn',k+1<ids.length?'Next →':'Finish',()=>{k++;show()});next.hidden=true;next.dataset.testid='rk-next';
    const finish=(ok,mark,said)=>{if(done)return;done=true;stopT();mark?.();hb.hidden=true;fb.hidden=false;fb.append(el('p',ok?'rk-ok':'rk-no',ok?(hl?'Correct, with help.':'Correct!'):(said||'Not quite.')));for(const l of lines)fb.append(el('p','rk-sol',l));
      res.push({q,ok,hints:hl,s:Math.round((Date.now()-t0)/1000)});if(qs)qbMark(q);else{if(!seen.includes(i))seen.push(i);save()}next.hidden=false;next.focus()};
    let body;
    if(q.o){const order=shuffle([0,1,2,3]);body=el('div','rk-opts');
      order.forEach((oi,pos)=>{const b=btn('rk-opt',null,()=>{const ok=oi===q.c;finish(ok,()=>{b.classList.add(ok?'right':'wrong');if(!ok)body.children[order.indexOf(q.c)].classList.add('right');for(const x of body.children)x.disabled=true})});
        b.append(el('span','rk-l','ABCDE'[pos]),el('span','rk-t',q.o[oi]));b.dataset.testid='rk-opt';b.dataset.correct=String(oi===q.c);body.append(b)})}
    else{body=el('div','rk-nat');const inp=el('input','rk-in');inp.type='text';inp.inputMode='decimal';inp.autocomplete='off';inp.placeholder='Type your answer (a number)';inp.setAttribute('aria-label','Your answer');inp.dataset.testid='rk-nat';
      inp.addEventListener('input',()=>{inp.value=inp.value.replace(/[^0-9.\-]/g,'')});
      const go=()=>{const v=parseFloat(inp.value);if(Number.isNaN(v)){inp.focus();return}const ok=Math.abs(v-q.n)<=.01;finish(ok,()=>{inp.disabled=true;chk.disabled=true},ok?'':'Not quite. The answer is '+q.n+'.')};
      inp.addEventListener('keydown',e=>{if(e.key==='Enter')go()});const chk=btn('rk-btn','Check answer',go);chk.dataset.testid='rk-check';body.append(inp,chk)}
    card.append(body,hb,hint,fb);view.append(top,bar,card,next)};
  show()}
function summary(res,title){stopT();ov.dataset.run='0';view.className='rk-view run';paint(true);view.replaceChildren();ov.scrollTop=0;const n=res.length,ok=res.filter(r=>r.ok).length,alone=res.filter(r=>r.ok&&!r.hints).length,avg=n?Math.round(res.reduce((a,r)=>a+(r.s||0),0)/n):0;
  const c=el('div','rk-card rk-center');c.append(el('h3','',title+' · done'));const t=el('div','rk-tiles');
  for(const [v,l] of [[`${ok} / ${n}`,'Correct'],[avg+' s','Average time (aim '+X.target+' s)'],[n-ok,'To revise']]){const d=el('div','rk-tile');d.append(el('b','',String(v)),el('span','',l));t.append(d)}c.append(t);
  if(n)c.append(el('p','rk-note',`Solved without help: ${alone}.`+(avg>X.target?' You are slower than the aim. Use the shortcuts in the Guide to save time.':'')));
  const wrong=[...new Set(res.filter(r=>!r.ok).map(r=>qtn(r.q)))];if(wrong.length){c.append(el('p','rk-note','Go back to the formulas for:'));for(const w of wrong)c.append(el('p','rk-meta','• '+w))}
  else if(n)c.append(el('p','rk-note','Clean set. Try the mock test next.'));
  const row=el('div','rk-two');if(qbAgain&&res[0]?.q.g){const nb=btn('rk-btn','New set',qbAgain);nb.dataset.testid='rk-qb-new';row.append(nb)}row.append(btn(qbAgain&&res[0]?.q.g?'rk-link':'rk-btn','Back to the chapter',home));c.append(row);view.append(c)}

/* ---------- Question bank: practice questions generated by tools/qgen (checked by code). Index and chunks load only when needed. ---------- */
const QB='./qbank/',QBS='physica-qb-seen',qtn=q=>q.g?q.tpn:tname(q.tp);
let qbIdx=null,qbWait=null,qbTried=false,qbDiff=0,qbAgain=null,qbTok=0,qbCur=null;const qbChunks=new Map();
const qbJson=u=>fetch(u).then(r=>{if(!r.ok)throw new Error('http');return r.json()});
const qbEnt=()=>{if(!X.pick||!chap||!qbIdx)return null;const o=qbIdx.subjects?.physics||{};for(const k in o)if(o[k].name===chap)return Object.assign({key:k,sub:'physics'},o[k]);return null},qbHas=()=>!!qbEnt();
function qbEnsure(){if(qbIdx||qbTried||!X.pick||!chap)return;qbTried=true;(qbWait||(qbWait=qbJson(QB+'index.json'))).then(j=>{qbIdx=j;if(ov&&chap&&qbHas()){setHead();paint(ov.dataset.run==='1')}},()=>{qbTried=false;qbWait=null})}
/* seen questions: one string of 5-character keys per chapter, newest last, at most 3000 (15 KB) */
const qbSeenOf=key=>{const set=new Set();try{const t=JSON.parse(localStorage.getItem(QBS))?.[key];if(typeof t==='string')for(let i=0;i+5<=t.length;i+=5)set.add(t.slice(i,i+5))}catch{}return set};
function qbMark(q){if(!qbCur||!q.k)return;qbCur.seen.delete(q.k);qbCur.seen.add(q.k);try{let all={};try{all=JSON.parse(localStorage.getItem(QBS))||{}}catch{}all[qbCur.key]=[...qbCur.seen].slice(-3000).join('');localStorage.setItem(QBS,JSON.stringify(all))}catch{}}
const qbGet=(ent,ci)=>{const c=ent.ch[ci],id=ent.key+'/'+ci;if(qbChunks.has(id))return Promise.resolve(qbChunks.get(id));
  return qbJson(QB+ent.sub+'/'+ent.key+'/'+c.f+'?v='+c.h).then(a=>{if(!Array.isArray(a))throw new Error('bad');const t=ent.tp[c.tp],o=a.map(q=>Object.assign({g:1,tp:c.tp,tpn:t.nm,stn:t.st[q.u]||''},q));qbChunks.set(id,o);return o})};
const qbSkel=()=>{const x=el('div','rk-skel');x.setAttribute('role','status');x.append(el('span','rk-sr','Loading questions…'),el('i'),el('i'),el('i'));return x};
function qbRun(ent,tp,n){const tok=++qbTok;qbAgain=()=>qbRun(ent,tp,n);ov.dataset.run='1';view.className='rk-view run';paint(true);view.replaceChildren(qbSkel());ov.scrollTop=0;
  const seen=qbSeenOf(ent.key);qbCur={key:ent.key,seen};
  const ok=q=>!qbDiff||q.d===qbDiff,cand=tp?ent.tp[tp].c.slice():Object.values(ent.tp).map(t=>t.c).filter(c=>c.length),first=tp?null:shuffle(cand).map(c=>c[Math.floor(Math.random()*c.length)]),order=tp?shuffle(cand):[...first,...shuffle(cand.flatMap(c=>c)).filter(c=>!first.includes(c))];
  let pool=[],i=0;const more=()=>{if(i>=order.length)return Promise.resolve();return qbGet(ent,order[i++]).then(a=>{pool=pool.concat(a.filter(ok));const fresh=pool.filter(q=>!seen.has(q.k)).length;if(tp?fresh<n:i<3)return more()})};
  more().then(()=>{if(!ov||tok!==qbTok)return;const fresh=shuffle(pool.filter(q=>!seen.has(q.k))).slice(0,n);let again=false;
    if(fresh.length<n){again=true;fresh.push(...shuffle(pool.filter(q=>seen.has(q.k))).slice(0,n-fresh.length))}
    if(!fresh.length){view.replaceChildren(el('p','rk-how','No questions for this choice yet.'),btn('rk-link','Back',home));return}
    runSet(fresh.map((q,j)=>j),'Question bank'+(again?' · revision':''),fresh)},
  ()=>{if(!ov||tok!==qbTok)return;const e=el('div','rk-fail');e.setAttribute('role','alert');e.append(el('p','rk-how','Could not load the questions. Check your internet.'),btn('rk-mini','Try again',()=>qbRun(ent,tp,n)),btn('rk-link','Back',home));view.replaceChildren(e)})}
function qbList(title,all,pg,again){const per=20,pages=Math.max(1,Math.ceil(all.length/per));pg=Math.min(Math.max(0,pg),pages-1);
  const c=el('div','rk-card wide');c.append(el('h3','',title+' · '+all.length+' questions'),el('p','rk-meta','Page '+(pg+1)+' of '+pages));
  const nav=()=>{const row=el('div','rk-two');const a=btn('rk-mini','Previous',()=>qbList(title,all,pg-1,again)),b=btn('rk-mini','Next',()=>qbList(title,all,pg+1,again));a.disabled=pg===0;b.disabled=pg>=pages-1;row.append(a,btn('rk-link','Back',home),b);return row};
  c.append(nav());
  all.slice(pg*per,pg*per+per).forEach((q,i)=>{const d=el('div','rk-card wide');d.dataset.testid='rk-qb-item';d.append(el('p','rk-meta','Q'+(pg*per+i+1)+' · '+(q.src||'Question bank')+(q.y?' · '+q.y:'')+(q.d?' · '+['','Easy','Medium','Hard'][q.d]:'')),el('p','rk-how',q.q));
    {const g=q.fig&&window.PhysicaFig?.(q.fig);if(g){g.classList.add('rk-fig');d.append(g)}}
    if(q.o){const u=el('ol','');u.type='A';q.o.forEach(t=>u.append(el('li','',t)));d.append(u)}
    const cs=[].concat(q.c??[]),ans='Answer: '+(q.o?cs.map(i=>'ABCDE'[i]+') '+q.o[i]).join('; '):q.n!=null?q.n:q.a),dt=el('details');dt.append(el('summary','','Show answer and solution'),el('p','rk-how',ans),...String(q.s||'').split('\n').filter(Boolean).map(l=>el('p','rk-how',l)));d.append(dt);c.append(d)});
  c.append(nav());view.replaceChildren(c);ov.scrollTop=0}
function qbBrowse(ent,tp,pg){const tok=++qbTok;ov.dataset.run='1';view.className='rk-view run';paint(true);view.replaceChildren(qbSkel());ov.scrollTop=0;
  const ids=tp?ent.tp[tp].c:[...new Set(Object.values(ent.tp).flatMap(t=>t.c))];
  Promise.all(ids.map(ci=>qbGet(ent,ci))).then(r=>{if(!ov||tok!==qbTok)return;qbList(tp?ent.tp[tp].nm:'All topics',r.flat().filter(q=>!qbDiff||q.d===qbDiff),pg)},
  ()=>{if(!ov||tok!==qbTok)return;const e=el('div','rk-fail');e.setAttribute('role','alert');e.append(el('p','rk-how','Could not load the questions. Check your internet.'),btn('rk-link','Back',home));view.replaceChildren(e)})}
function qbSearch(ent,term){const tok=++qbTok,w=term.toLowerCase().split(/\s+/).filter(Boolean);if(!w.length)return;ov.dataset.run='1';view.className='rk-view run';paint(true);view.replaceChildren(qbSkel());ov.scrollTop=0;
  const ids=[...new Set(Object.values(ent.tp).flatMap(t=>t.c))],tag=(a,src)=>(a||[]).map(q=>Object.assign({src},q)),
    S=[Promise.all(ids.map(ci=>qbGet(ent,ci))).then(r=>r.flat().map(q=>Object.assign({src:'Question bank'},q))),loadPyq().then(()=>tag(PQ(),'PYQ')),loadQ().then(()=>tag(bank(),'Practice and mock test'))];
  Promise.allSettled(S).then(r=>{if(!ov||tok!==qbTok)return;const all=[r[1],r[2],r[0]].flatMap(x=>x.status==='fulfilled'?x.value:[]),hit=all.filter(q=>{const t=(q.q+' '+(q.o||[]).join(' ')+' '+(q.s||'')).toLowerCase();return w.every(x=>t.includes(x))}),miss=r.filter(x=>x.status!=='fulfilled').length;
    if(!hit.length){const e=el('div','rk-card wide');e.append(el('h3','','No question found for “'+term+'”'),el('p','rk-how',miss?'Some questions could not be loaded. Check your internet and try again.':'Try fewer or different words.'),btn('rk-link','Back',home));view.replaceChildren(e);return}
    qbList('Search “'+term+'” (Question bank, PYQs, practice and mock test)',hit,0)})}
function qbPane(p){const ent=qbEnt();if(!ent){guide(p);return}
  const c=el('div','rk-card wide');c.append(el('h3','','Question bank · '+ent.name),el('p','rk-how',ent.n+' practice questions made by Physica, each with a step-by-step solution. These are not past-year questions. Your answers stay on this device.'),el('span','rk-label','Difficulty'));
  const chips=el('div','rk-chips');['Any','Easy','Medium','Hard'].forEach((l,k)=>{const b=btn('rk-chip'+(qbDiff===k?' on':''),l,()=>{qbDiff=k;home()});b.setAttribute('aria-pressed',String(qbDiff===k));b.dataset.testid='rk-qb-d'+k;chips.append(b)});c.append(chips);const sr=el('form','rk-two rk-find'),si=el('input');si.type='search';si.placeholder='Search all questions of this chapter';si.setAttribute('aria-label','Search all questions of this chapter');si.dataset.testid='rk-qb-search';si.maxLength=80;sr.append(si,btn('rk-mini','Search',()=>{}));sr.lastChild.type='submit';sr.addEventListener('submit',e=>{e.preventDefault();qbSearch(ent,si.value.trim())});c.append(sr);p.append(c);
  const cnt=t=>qbDiff?t.d[qbDiff-1]:t.n,add=(tp,name,t,k)=>{const n=cnt(t),d=el('div','rk-card');d.dataset.testid='rk-qb-topic';d.append(el('h3','',name),el('p','rk-meta',n+' questions'+(qbDiff?' · '+['','Easy','Medium','Hard'][qbDiff]:'')));
    if(n){const row=el('div','rk-two');for(const m of [10,25]){const b=btn('rk-mini','Practice '+m,()=>qbRun(ent,tp,m));b.dataset.testid='rk-qb-'+(tp||'all')+'-'+m;row.append(b)}const bb=btn('rk-mini','Browse all',()=>qbBrowse(ent,tp,0));bb.dataset.testid='rk-qb-browse-'+(tp||'all');row.append(bb);d.append(row)}p.append(d)};
  add(null,'All topics (mixed)',{n:ent.n,d:Object.values(ent.tp).reduce((a,t)=>a.map((v,i)=>v+t.d[i]),[0,0,0])});
  for(const tp in ent.tp)add(tp,ent.tp[tp].nm,ent.tp[tp])}

window.PhysicaRankNeet={open,close};
})();
