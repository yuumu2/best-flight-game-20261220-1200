// Resolve assignments, combine installed equipment and settle campaign accounts.
import {sorties,fields,valleys,refits,feats,services} from './campaignData.js';

export const jobs=sorties.map(s=>{
  const index=fields.findIndex(f=>f.id===s.field);
  const layouts=fields.slice(index,index+2);
  return {...s,number:String(s.id).padStart(2,'0'),layouts,field:layouts[0],
    valley:valleys.find(v=>v.id===s.valley),bonus:Math.round(s.pay/6)};
});

export function equipment(owned){
  const effects={swathMultiplier:1,driftMultiplier:1,capacityMultiplier:1,
    consumptionMultiplier:1,fuelUseMultiplier:1,climbMultiplier:1,durabilityMultiplier:1};
  for(const id of owned){
    const item=refits.find(r=>r.id===id);
    if(item)for(const [key,value] of Object.entries(item.effect))effects[key]*=value;
  }
  return effects;
}

export function settlement(job,r){
  const passed=!r.crashed&&r.coverage>=job.targetCoverage;
  const contract=r.crashed?0:Math.round(job.pay*Math.min(1,r.coverage/job.targetCoverage));
  const bonus=passed?40:0,radio=r.choice===1&&!r.crashed?job.bonus:0;
  const penalty=r.riverHits>5?150:0;
  return {passed,contract,bonus,radio,penalty,net:Math.max(0,contract+bonus+radio-penalty)};
}

export function createLedger(staged=false){
  const key='dustline-campaign';
  let saved={};
  try{if(!staged)saved=JSON.parse(localStorage.getItem(key))||{};}catch{}
  const state={money:1800,strikes:0,condition:1,owned:[],done:[],fuel:.62,hopper:.6,
    earned:[],used:[],treated:[],earnings:0,...saved};
  function save(){
    try{if(!staged)localStorage.setItem(key,JSON.stringify(state));}catch{}
  }
  const record=(list,id)=>{if(!list.includes(id))list.push(id);};
  function buy(item){
    if(item.id==='repair'&&state.condition>=1)return;
    if(state.money<item.price)return;
    if(refits.includes(item)){
      if(state.owned.includes(item.id))return;
      state.owned.push(item.id);
    }else if(services.includes(item)){
      if(item.id==='repair'){state.condition=1;state.strikes=0;}
      else state[item.id==='fuel'?'fuel':'hopper']=1;
      record(state.used,item.id);
    }else return;
    state.money-=item.price;
    evaluate();
    save();
  }

  function evaluate(job,r,passed=false){
    const all=category=>refits.filter(item=>item.category===category).every(item=>state.owned.includes(item.id));
    const n=state.done.length,treated=r?.coverage>0,clean=treated&&r.riverHits===0&&!r.crashed;
    const checks={
      'First Light':state.done.includes(1),'Clean Sweep':r?.coverage>=95,
      'No Waste':treated&&!r.crashed&&r.overlap<5,'Dry Banks':clean,
      'Soft Touch':r?.landed&&r.sink<1.5&&r.quality>=.75,'Full Ledger':jobs.slice(0,12).every(j=>state.done.includes(j.id)),
      'River Reader':passed&&clean&&job.field.hazardType==='river',
      'Wind Whisperer':passed&&job.windBase>=4,'Thread the Wire':r?.clearedWire,
      'Early Bird':n>=3,'Halfway Home':n>=6,'Long Haul':n>=9,
      'Mechanic':state.owned.length>0,'Well Equipped':state.owned.length>=3,
      'Boom Town':all('boom'),'Fine Control':all('nozzles'),'Power Plant':all('engine-hopper'),
      'Ready to Go':services.every(item=>state.used.includes(item.id)),
      'Patchwork':valleys.every(v=>state.treated.includes(v.id)),
      'Green Thumb':treated&&job.field.crop==='lucerne','Golden Acre':treated&&job.field.crop==='wheat',
      'Working Pilot':state.earnings>=5000,'Veteran':state.earnings>=10000,
      'Last Light':state.done.includes(jobs.at(-1).id),
      'Even Coat':passed&&r.coverage>=92,
      'Fine Finish':passed&&r.coverage>=98,
      'Ash Keeper':passed&&clean&&job.valley.id==='cinder',
      'Reed Keeper':passed&&clean&&job.valley.id==='mirror',
      'Valley Regular':passed&&jobs.filter(j=>j.valley===job.valley).every(j=>state.done.includes(j.id)),
      'Six Horizons':passed&&valleys.every(v=>jobs.some(j=>j.valley===v&&state.done.includes(j.id))),
      'Second Shift':passed&&n>=18,
      'Closing Time':passed&&jobs.every(j=>state.done.includes(j.id)),
      'Reserve Tank':passed&&r.fuel>=.25,
      'Feather Landing':passed&&r.landed&&r.sink<1,
      'Gust Rider':passed&&job.gustLevel>=3,
      'Custom Shop':passed&&refits.every(item=>state.owned.includes(item.id))
    };
    const earned=feats.filter(f=>checks[f.name]&&!state.earned.includes(f.name)).map(f=>f.name);
    state.earned.push(...earned);
    return earned;
  }
  function finish(job,r){
    const pay=settlement(job,r);
    state.money+=pay.net;
    state.earnings+=pay.net;
    if(pay.penalty)state.strikes++;
    if(pay.passed)record(state.done,job.id);
    if(r.coverage>0)record(state.treated,job.valley.id);
    state.condition=Math.max(0,state.condition-(r.crashed?.35:(1-r.quality)*.1));
    state.fuel=r.fuel;
    state.hopper=r.hopper;
    const earned=evaluate(job,r,pay.passed);
    save();
    return {...r,earned};
  }
  evaluate();
  return {state,buy,finish,next:()=>jobs.find(j=>!state.done.includes(j.id))||jobs[0]};
}
