/* Class 8 (NCERT Science "Curiosity", 13 chapters). Like class10.js: an entry is an alias of an existing experiment
   (own id, class and chapter; app.js resolves it through window.PhysicaAliasOf). Chapters with no fitting experiment
   get new ones from class8-new.js. window.PhysicaMakeAliases is shared with class9.js. */
(() => {
'use strict';
// Builds the alias list of one class from [chapter no, chapter, subject, group, [original ids]] rows; registers the ids so lessons and 3D scenes resolve to the original.
window.PhysicaMakeAliases=(grade,CH)=>{const list=[];for(const [chapterNo,chapter,subject,group,ids] of CH)for(const of of ids)list.push({id:`c${grade}-${of}`,of,grade,chapterNo,chapter,subject,group});
  window.PhysicaAliasOf=Object.assign(window.PhysicaAliasOf||{},Object.fromEntries(list.map(a=>[a.id,a.of])));return list};
const P='physics',C='chemistry',B='botany',Z='zoology';
window.PhysicaClass8=window.PhysicaMakeAliases(8,[
 [1,'Exploring the Investigative World of Science',P,'EXPLORING SCIENCE',['units','error-propagation']],
 [2,'The Invisible Living World: Beyond Our Naked Eye',B,'THE WORLD OF THE LIVING',['bio-cell-explorer','bio-cell-sizes','bio-bacterial-growth','bio-bacteriophage']],
 [3,'Health: The Ultimate Treasure',Z,'THE WORLD OF THE LIVING',['bio-immune-response','bio-antibody-structure','bio-malaria-cycle']],
 [4,'Electricity: Magnetic and Heating Effects',P,'EFFECTS OF CURRENT',['circuit','magnet','solenoid','force-on-wire']],
 [5,'Exploring Forces',P,'MOTION, FORCE AND ENERGY',['forces','hooke']],
 [6,'Pressure, Winds, Storms, and Cyclones',P,'MOTION, FORCE AND ENERGY',['pressure-depth','hydraulic-lift']],
 [7,'Particulate Nature of Matter',C,'CHEMICAL SUBSTANCES',['kinetic','brownian-motion','pressure-collisions']],
 [10,'Light: Mirrors and Lenses',P,'NATURAL PHENOMENA',['spherical-mirrors','concave-mirror','mirror-images','lens']],
 [11,'Keeping Time with the Skies',P,'NATURAL PHENOMENA',['pendulum']],
 [12,'How Nature Works in Harmony',B,'NATURAL RESOURCES',['bio-energy-pyramid','bio-population-interactions','bio-decomposition','bio-predator-prey']]
]);
})();
