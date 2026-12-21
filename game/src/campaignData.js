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

valleys.push(
  {id:'cinder',name:'Cinder Flats',windCharacter:'Hot gusts roll off the ash terraces and across the wire runs.'},
  {id:'mirror',name:'Mirror Marsh',windCharacter:'Low mist breaks into gusts along reed beds and flooded bends.'}
);

// Each contract offers a pair of field layouts in the same valley.
function contract(name,valley,targetCoverage,windBase,gustLevel,pay,primary,alternate){
  const first=fields.filter(f=>f.valley===valley).length+1;
  const pair=[primary,alternate].map(([fieldName,crop,hazardType],i)=>({
    id:valley+'-'+(first+i),valley,name:fieldName,crop,hazardType
  }));
  fields.push(...pair);
  sorties.push({id:sorties.length+1,name,valley,field:pair[0].id,targetCoverage,windBase,gustLevel,pay,
    tag:pair.map(f=>f.hazardType.toUpperCase()).join(' · ')});
}
contract('Ferry Run','willow',91,4.8,1.9,1480,
  ['Rope Ferry','lucerne','river'],['Lock Meadow','barley','road']);
contract('Ash Crossing','cinder',91,5,2,1550,
  ['Kiln Row','wheat','powerlines'],['Ember Bench','barley','rising ground']);
contract('Windfall','orchard',92,4.9,2.25,1630,
  ['Plum Hollow','corn','trees'],['Packing House','lucerne','road']);
contract('Reed Passage','mirror',92,5.1,2.3,1700,
  ['Heron Pool','lucerne','river'],['Alder Bank','corn','trees']);
contract('Copper Switchback','red',92,5.4,2.4,1780,
  ['Foundry Rise','wheat','rising ground'],['Ore Cart','sunflower','powerlines']);
contract('Spillway Shift','high',93,5.6,2.5,1860,
  ['Sluice Gate','barley','crosswind'],['Dam Road','wheat','road']);
contract('Smoke Jumper','cinder',93,5.7,2.7,1940,
  ['Pumice Hill','sunflower','rising ground'],['Relay Flats','corn','powerlines']);
contract('Glasswater','mirror',93,5.8,2.85,2010,
  ['Egret Wood','lucerne','trees'],['Ox Bow','barley','river']);
contract('Ridge Runner','red',94,6.1,2.9,2090,
  ['Rust Saddle','wheat','crosswind'],['Quarry Rim','corn','rising ground']);
contract('Black Current','high',94,6.2,3,2170,
  ['Intake Reach','corn','river'],['Beacon Spur','lucerne','powerlines']);
contract('The Last Pylon','cinder',95,6.4,3.15,2250,
  ['Coal Seam','barley','powerlines'],['Caldera Step','sunflower','rising ground']);
contract('Afterglow','mirror',95,6.6,3.3,2350,
  ['Sunset Slough','lucerne','river'],['Willow Screen','wheat','trees']);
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
refits.push(
  {id:'spray-baffle',category:'auxiliary',name:'Drift Baffle',price:1650,modelNote:'Internal spray manifold baffles.',effect:{driftMultiplier:.84},effectText:'Spray drift · −16%'},
  {id:'pump-regulator',category:'auxiliary',name:'Flow Governor',price:1850,modelNote:'Pump pressure regulator.',effect:{consumptionMultiplier:.86},effectText:'Chemical use · −14%'},
  {id:'ridge-kit',category:'auxiliary',name:'Ridge Tune',price:2150,modelNote:'High-load engine tuning.',effect:{climbMultiplier:1.12,fuelUseMultiplier:1.05},effectText:'Climb +12% · fuel use +5%'}
);
export const services=[{id:'fuel',name:'Top off fuel',price:100,effect:{fuel:1}},{id:'chemical',name:'Fill hopper',price:140,effect:{load:1}},{id:'repair',name:'Repair airframe',price:220,effect:{condition:1}}];
export const feats=[
 ['First Light','Complete the first sortie.'],['Clean Sweep','Reach 95% coverage.'],['No Waste','Finish with less than 5% overlap.'],['Dry Banks','Finish without river drift.'],['Soft Touch','Land gently on the strip.'],['Full Ledger','Complete all twelve sorties.'],['River Reader','Complete a river field without drift.'],['Wind Whisperer','Complete a sortie in strong wind.'],['Thread the Wire','Clear the powerline on a spraying pass.'],['Early Bird','Complete three sorties.'],['Halfway Home','Complete six sorties.'],['Long Haul','Complete nine sorties.'],['Mechanic','Purchase a refit.'],['Well Equipped','Own three refits.'],['Boom Town','Purchase all three booms.'],['Fine Control','Purchase all nozzle banks.'],['Power Plant','Purchase all engine and hopper upgrades.'],['Ready to Go','Use every turnaround service.'],['Patchwork','Treat a field in each valley.'],['Green Thumb','Treat a lucerne field.'],['Golden Acre','Treat a wheat field.'],['Working Pilot','Earn 5,000 in pay.'],['Veteran','Earn 10,000 in pay.'],['Last Light','Complete the final sortie.']
].map(([name,condition])=>({name,condition}));
feats.push(
  {name:'Even Coat',condition:'Pass with at least 92% coverage.'},
  {name:'Fine Finish',condition:'Pass with at least 98% coverage.'},
  {name:'Ash Keeper',condition:'Pass in Cinder Flats with zero river hits.'},
  {name:'Reed Keeper',condition:'Pass in Mirror Marsh with zero river hits.'},
  {name:'Valley Regular',condition:'Complete every sortie in one valley.'},
  {name:'Six Horizons',condition:'Pass a sortie in each of the six valleys.'},
  {name:'Second Shift',condition:'Complete 18 distinct sorties.'},
  {name:'Closing Time',condition:'Complete all 24 sorties.'},
  {name:'Reserve Tank',condition:'Pass with at least 25% fuel left.'},
  {name:'Feather Landing',condition:'Pass with a landing sink below 1 m/s.'},
  {name:'Gust Rider',condition:'Pass a sortie with a gust level of at least 3.'},
  {name:'Custom Shop',condition:'Pass with all 12 refits installed.'}
);
