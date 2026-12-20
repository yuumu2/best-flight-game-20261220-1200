// Define the campaign ledger, equipment catalog, services, and feats.
export const valleys = [
  {id:'willow',name:'Willow Bend',windCharacter:'A steady river crosswind with slow afternoon gusts.'},
  {id:'red',name:'Red Bluff',windCharacter:'Dry ridge gusts tumble into the basin.'},
  {id:'orchard',name:'Orchard Reach',windCharacter:'Sheltered mornings give way to shifting breezes.'},
  {id:'high',name:'Highwater',windCharacter:'Strong winds funnel down the long valley.'}
];
const names=[['Miller Bottom','Blackwater Eight','Old Ferry','Willow Forty','South Bend','The Narrows'],['Red Mesa','Harker Flat','Copper Gate','Dry Creek','Bluff Head','The Divide'],['Pearl Orchard','East Reach','Cider Hill','Long Row','Apple Ford','West Grove'],['Highwater North','Long Reservoir','Stone Bridge','Cloud Pasture','Upper Bench','Last Light']];
const crops=['loam','lucerne','wheat','corn','barley','sunflower'];
const hazards=['river','powerlines','trees','rising ground','road','crosswind'];
export const fields=valleys.flatMap((v,vi)=>names[vi].map((name,i)=>({id:`${v.id}-${i+1}`,valley:v.id,name,crop:crops[(i+vi)%6],hazardType:hazards[(i+vi)%6]})));
const tags=['XWIND 12KT · RIVER BEND','POWERLINES · SHORT STRIP','TREE LINE · GUSTS','RIDGE WIND · DRY','CROSSWIND · ROAD','RISING GROUND','ORCHARD · SHELTERED','TREES · SHIFTING WIND','FORD · CROSSWIND','HIGH WIND · WATER','RIDGE · POWERLINES','LAST LIGHT · GUSTS'];
export const sorties=Array.from({length:12},(_,i)=>({id:i+1,name:`Sortie ${i+1}`,valley:valleys[Math.floor(i/3)].id,field:fields[Math.floor(i/3)*6+(i%3)*2].id,targetCoverage:85+Math.min(10,Math.floor(i/3)*2),windBase:2+i*.25,gustLevel:.5+i*.12,pay:450+i*90,tag:tags[i]}));
export const refits=[
 {id:'boom-wide',category:'boom',name:'Wide Swath Boom',price:900,modelNote:'Longer tubes and outer nozzles.',effect:{swathMultiplier:1.2}},
 {id:'boom-short',category:'boom',name:'Precision Boom',price:700,modelNote:'Shorter boom with guarded tips.',effect:{swathMultiplier:.82,driftMultiplier:.85}},
 {id:'boom-braced',category:'boom',name:'Braced Boom',price:1100,modelNote:'Extra diagonal boom braces.',effect:{durabilityMultiplier:1.4}},
 {id:'nozzle-coarse',category:'nozzles',name:'Coarse Droplet Bank',price:650,modelNote:'Larger brass nozzle bodies.',effect:{driftMultiplier:.72}},
 {id:'nozzle-fine',category:'nozzles',name:'Fine Mist Bank',price:600,modelNote:'Slim silver nozzle bodies.',effect:{swathMultiplier:1.1,driftMultiplier:1.2}},
 {id:'nozzle-metered',category:'nozzles',name:'Metered Bank',price:950,modelNote:'Green metering collars at each nozzle.',effect:{consumptionMultiplier:.8}},
 {id:'engine-power',category:'engine-hopper',name:'High-Lift Engine',price:1800,modelNote:'Polished cowl and larger exhaust.',effect:{climbMultiplier:1.18}},
 {id:'hopper-large',category:'engine-hopper',name:'Extended Hopper',price:1500,modelNote:'Raised yellow hopper fairing.',effect:{capacityMultiplier:1.3}},
 {id:'engine-economy',category:'engine-hopper',name:'Economy Conversion',price:1300,modelNote:'Aluminium access panels.',effect:{fuelUseMultiplier:.8}}
];
['Wider swath · +20%','Narrow swath · less drift','Stronger boom · +40%','Coarse spray · less drift','Wider mist · more drift','Chemical use · −20%','Climb power · +18%','Hopper capacity · +30%','Fuel use · −20%'].forEach((effectText,i)=>{refits[i].effectText=effectText;});
export const services=[{id:'fuel',name:'Top off fuel',price:100,effect:{fuel:1}},{id:'chemical',name:'Fill hopper',price:140,effect:{load:1}},{id:'repair',name:'Repair airframe',price:220,effect:{condition:1}}];
export const feats=[
 ['First Light','Complete the first sortie.'],['Clean Sweep','Reach 95% coverage.'],['No Waste','Finish with less than 5% overlap.'],['Dry Banks','Finish without river drift.'],['Soft Touch','Land gently on the strip.'],['Full Ledger','Complete all twelve sorties.'],['River Reader','Complete a river field without drift.'],['Wind Whisperer','Complete a sortie in strong wind.'],['Thread the Wire','Clear the powerline on a spraying pass.'],['Early Bird','Complete three sorties.'],['Halfway Home','Complete six sorties.'],['Long Haul','Complete nine sorties.'],['Mechanic','Purchase a refit.'],['Well Equipped','Own three refits.'],['Boom Town','Purchase all three booms.'],['Fine Control','Purchase all nozzle banks.'],['Power Plant','Purchase all engine and hopper upgrades.'],['Ready to Go','Use every turnaround service.'],['Patchwork','Treat a field in each valley.'],['Green Thumb','Treat a lucerne field.'],['Golden Acre','Treat a wheat field.'],['Working Pilot','Earn 5,000 in pay.'],['Veteran','Earn 10,000 in pay.'],['Last Light','Complete the final sortie.']
].map(([name,condition])=>({name,condition}));
