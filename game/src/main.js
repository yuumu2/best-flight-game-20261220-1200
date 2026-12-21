// Run the selected assignment and synchronize the aircraft, spray, HUD and ledger.
import * as THREE from 'three';
import {buildMorrowM9,createPropBlur} from './aircraftModel.js';
import {buildWorld} from './worldValley.js';
import {createWindField} from './windField.js';
import {createCoverage} from './coveragePaint.js';
import {createPlume} from './plumeRibbon.js';
import {createFlight} from './flightModel.js';
import {createInput} from './input.js';
import {createAudioSynth} from './audioSynth.js';
import {createInstrumentPanel} from './instrumentPanel.js';
import {createGameScreens} from './gameScreens.js';
import {jobs,createLedger,equipment} from './campaignLedger.js';

const query=new URLSearchParams(location.search).get('shot');
const shot=['cover','cockpit','hangar','title','debrief'].includes(query)?query:null;
const ledger=createLedger(!!shot),input=createInput(),audio=createAudioSynth();
const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('#world'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
const camera=new THREE.PerspectiveCamera(48,1,.1,1800);
function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
}
resize();addEventListener('resize',resize);
for(const event of ['pointerdown','keydown'])addEventListener(event,()=>audio.unlock(),{once:true});
const panel=createInstrumentPanel(document.querySelector('#hud')),aircraft=buildMorrowM9();
const nose=new THREE.Group();
const hood=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshStandardMaterial({color:'#e9b20a',roughness:.6}));
hood.scale.set(.58,.5,2);hood.position.set(0,1.45,-2.1);
const hub=new THREE.Mesh(new THREE.SphereGeometry(.16,16,10),new THREE.MeshStandardMaterial({color:'#b8beb4',metalness:.6,roughness:.35}));
hub.position.set(0,1.48,-4);
const blur=createPropBlur();blur.position.copy(hub.position);blur.visible=true;nose.add(hood,hub,blur);
// The hood hides the hub from the pilot. Give the exposed blade sweep a soft rim.
const disc=blur.material.map.image,brush=disc.getContext('2d'),radius=disc.width/2;
const sweep=brush.createRadialGradient(radius,radius,0,radius,radius,radius);
for(const [stop,alpha] of [[0,.65],[.6,.33],[.87,.46],[.96,.68],[1,0]]){
  sweep.addColorStop(stop,'rgba(37,43,39,'+alpha+')');
}
brush.clearRect(0,0,disc.width,disc.height);brush.fillStyle=sweep;
brush.fillRect(0,0,disc.width,disc.height);blur.material.map.needsUpdate=true;
const band=new THREE.Mesh(
  new THREE.SphereGeometry(1,64,8,0,Math.PI*2,Math.acos(.22),Math.acos(.12)-Math.acos(.22)),
  new THREE.MeshStandardMaterial({color:'#bdc3b5',metalness:.25,roughness:.48})
);
band.rotation.x=Math.PI/2;band.position.copy(hood.position);nose.add(band);
const screens=createGameScreens(document.querySelector('#screens'),ledger,prepare,aircraft.fit);
let scene,world,job,wind,flight,coverage,plume,effects,hopper,elapsed,trace,choice,clearedWire;
let view='chase',paused=false,acc=0,lastWarn=0;

function prepare(selected){
  if(scene){
    scene.remove(aircraft.group,nose);plume.dispose();
    scene.traverse(obj=>{
      obj.geometry?.dispose();obj.material?.map?.dispose();obj.material?.dispose();
      obj.shadow?.dispose();if(obj.isInstancedMesh)obj.dispose();
    });
    scene.background.dispose();
  }
  job=selected;scene=new THREE.Scene();world=buildWorld(scene,job.valley,job.field);
  effects=equipment(ledger.state.owned);aircraft.fit(ledger.state.owned);
  hood.scale.y=effects.capacityMultiplier>1?.63:.5;
  band.scale.set(hood.scale.x+.004,hood.scale.z,hood.scale.y+.004);
  scene.add(aircraft.group,nose);
  wind=createWindField(job.windBase,job.gustLevel);
  flight=createFlight({strip:world.strip,heightAt:world.heightAt,...effects});
  flight.state.fuel=ledger.state.fuel;hopper=ledger.state.hopper;
  coverage=createCoverage(world.workField,world.river);scene.add(coverage.overlay);
  plume=createPlume(scene,aircraft.boomNozzles,shot==='cover'?{maxSegments:360}:{});
  elapsed=acc=choice=0;lastWarn=-6;trace=[];clearedWire=paused=false;view='chase';input.reset();
}
function weather(x,z,t){
  if(shot==='cockpit')return {x:3.4,z:.4,speed:3.42};
  const w=wind.windAt(x,z,t);
  if(job.field.hazardType==='crosswind'){
    w.x+=job.gustLevel*(1+.5*Math.sin(t*.55+z*.02));w.speed=Math.hypot(w.x,w.z);
  }
  return w;
}
function sprayWind(x,z,t){
  const w=weather(x,z,t);
  return {x:w.x*effects.driftMultiplier,z:w.z*effects.driftMultiplier,speed:w.speed};
}
function syncAircraft(){
  const s=flight.state;
  aircraft.group.position.copy(s.position);aircraft.group.rotation.set(s.pitch,s.heading,-s.roll,'YXZ');
  aircraft.group.updateMatrixWorld(true);
  nose.position.copy(aircraft.group.position);nose.quaternion.copy(aircraft.group.quaternion);
}
function spraying(){
  const s=flight.state;
  return screens.screen==='FLIGHT'&&(shot==='cover'||(!shot&&input.boom&&!s.landed&&hopper>0&&!world.hazardAt(s.position).road));
}
function tick(dt){
  const s=flight.state,grounded=s.landed;
  flight.setLoad(hopper);
  const controls=input.snapshot();
  if(!s.fuel){s.throttle=0;controls.throttle=0;}
  flight.step(dt,controls,world.heightAt);elapsed+=dt;
  s.fuel=Math.max(0,s.fuel-dt*(.00015+s.throttle*.0003)*effects.fuelUseMultiplier);
  const p=s.position,hazard=world.hazardAt(p);
  if(hazard.collision)s.crashed=true;
  syncAircraft();
  const on=spraying();
  if(hazard.wire&&on&&!s.crashed)clearedWire=true;
  plume.update(dt,elapsed,on,sprayWind,world.heightAt,(x,z,r)=>coverage.paintAt(x,z,r*effects.swathMultiplier));
  if(on)hopper=Math.max(0,hopper-dt*.0015*effects.consumptionMultiplier/effects.capacityMultiplier);
  if(elapsed>=trace.length*.5)trace.push({alt:p.y-world.heightAt(p.x,p.z)-1,boom:on,gust:weather(p.x,p.z,elapsed).speed>job.windBase+1});
  if(s.crashed||(!grounded&&s.landed)){
    if(!s.crashed)audio.touchdown();
    const report=ledger.finish(job,{coverage:coverage.coveragePercent(),overlap:coverage.overlapPercent(),
      cells:coverage.cells,riverHits:coverage.riverHits,trace,choice,clearedWire,hopper,fuel:s.fuel,
      quality:s.landingQuality,sink:Math.abs(s.verticalSpeed),stop:0,landed:s.landed,crashed:s.crashed});
    screens.debrief(job,report);
  }
}

function stage(){
  if(shot==='hangar'){
    ledger.state.fuel=.88;ledger.state.hopper=.95;
    return screens.hangar();
  }
  if(!shot||shot==='title')return screens.title();
  const s=flight.state;
  s.position={x:shot==='debrief'?-190:shot==='cockpit'?25:0,y:shot==='debrief'?1:5.3,z:shot==='debrief'?20:shot==='cockpit'?90:25};
  s.landed=shot==='debrief';s.speed=s.landed?0:34;s.throttle=.7;s.heading=shot==='cover'?-.08:0;
  elapsed=120;
  if(shot==='cockpit'){
    s.position.y=37.58;
    Object.assign(s,{speed:29.85,verticalSpeed:2.6,pitch:.095,roll:.39,throttle:.86,fuel:.41});
    hopper=.33;choice=2;elapsed=195;
  }
  syncAircraft();
  if(shot==='debrief'){
    for(let y=0;y<96;y++)for(let x=0;x<96;x++)coverage.cells[y*96+x]=(y<12&&x<80)||(y>=88&&x>=64)?0:1;
    trace=Array.from({length:90},(_,i)=>({alt:i<70?4+Math.sin(i*.15)+(((i>=22&&i<=27)||(i>=42&&i<=47))?1.2:0):Math.max(0,4-(i-70)*.22),boom:(i>=8&&i<=21)||(i>=28&&i<=41)||(i>=48&&i<=61),gust:i===35||i===58}));
    screens.debrief(job,{coverage:coverage.coveragePercent(),cells:coverage.cells,trace,sink:1.1,stop:63,riverHits:0,earned:['Dry Banks','River Reader']});
    return;
  }
  screens.fly();
  if(shot==='cover'){
    for(const x of [-51,-34,-17,17,34])for(let z=-125;z<=125;z+=3)coverage.paintAt(x,z,5);
    for(let z=64;z<=125;z+=3)coverage.paintAt(0,z,5);
    const a=aircraft.boomNozzles[0].getWorldPosition(new THREE.Vector3());
    const b=aircraft.boomNozzles.at(-1).getWorldPosition(new THREE.Vector3());
    const centre=a.clone().lerp(b,.5),curve=[];
    for(let i=0;i<60;i++){
      const f=i/59,drift=5.5*(1-Math.exp(-10*f))**2;
      const shift=new THREE.Vector3(drift,-5.55*f,41*f);
      for(let lane=0;lane<6;lane++){
        const across=(lane+.5+.18*Math.sin(i*1.7+lane))/6;
        plume.addPuff(a.clone().lerp(b,across).add(shift),f,a.y);
      }
      curve.push(centre.clone().add(shift));
    }
    plume.addCurtain(curve);
  }else{
    view='cockpit';
    for(let x=-65;x<=50;x+=17)if(x!==3)for(let z=-120;z<=125;z+=3)coverage.paintAt(x,z,5);
    const material=new THREE.MeshBasicMaterial({color:'#d9bd84',transparent:true,opacity:.27,side:THREE.DoubleSide,depthWrite:false});
    for(let i=0;i<18;i++){
      const streak=new THREE.Mesh(new THREE.PlaneGeometry(18+(i%4)*5,.65+(i%3)*.3),material);
      streak.rotation.set(-Math.PI/2,0,-.24);
      streak.position.set(-45+(i*37)%140,.3+(i%3)*.14,-120+(i*53)%190);scene.add(streak);
    }
  }
  coverage.redraw(Infinity);
}

// The tyre bottoms are 1 cm apart in height over a 4.31 m wheelbase.
function park(x,z,yaw,surface){
  const pitch=Math.atan2(.01,4.31);
  aircraft.group.rotation.set(pitch,yaw,0,'YXZ');
  aircraft.group.position.set(x,surface-.48*Math.sin(pitch),z);
}

function cameraUpdate(){
  const s=flight.state,p=s.position,cockpit=screens.screen==='FLIGHT'&&view==='cockpit';
  aircraft.group.visible=!cockpit;nose.visible=cockpit;
  if(screens.screen==='HANGAR'||screens.screen==='TITLE'){
    if(screens.screen==='HANGAR')park(-209,76,-.35,world.heightAt(-209,76));
    else {aircraft.group.position.set(-209,1,76);aircraft.group.rotation.set(0,-.35,0);}
    camera.position.set(-195,8,60);camera.lookAt(-216,2,70);
  }else if(screens.screen==='DEBRIEF'){
    if(!s.crashed)park(p.x,p.z,s.heading,.12);
    camera.position.set(p.x+16,p.y+8,p.z-20);camera.lookAt(p.x-7,p.y+1,p.z-6);
  }else if(cockpit){
    camera.position.copy(aircraft.group.localToWorld(new THREE.Vector3(0,2.09,-.9)));
    camera.lookAt(aircraft.group.localToWorld(new THREE.Vector3(0,2.05,-80)));
  }else{
    camera.position.set(19*Math.sin(s.heading),8,19*Math.cos(s.heading)).add(p);
    camera.lookAt(p.x-4*Math.sin(s.heading),p.y+1,p.z-4*Math.cos(s.heading));
  }
}

function drawPanel(warn){
  const s=flight.state,p=s.position,field=world.workField,local=field.local(p.x,p.z);
  const air=sprayWind(p.x,p.z,elapsed),step=10*effects.swathMultiplier;
  const swath=field.world(Math.round(local.x/step)*step,0);
  if(shot){
    const fall=(-1.5+Math.sqrt(2.25+1.4*(p.y-1)))/.7;
    swath.x=p.x+air.x*fall-(shot==='cover'?5.5:8.4);
  }
  const home=coverage.coveragePercent()>=job.targetCoverage||!hopper;
  const target=home?world.strip.centre:field.centre,dx=target.x-p.x,dz=target.z-p.z;
  const bearing=Math.round((Math.atan2(-dx,-dz)*180/Math.PI+360)%360);
  const navigation=paused?'PAUSED · P TO RESUME':world.hazardAt(p).road?'ROAD · BOOM CUT':
    (home?'STRIP ':'FIELD ')+bearing+'° · '+Math.round(Math.hypot(dx,dz))+' m';
  panel.draw({state:s,job,navigation,heightAt:world.heightAt,wind:air,baseWind:job.windBase,
    swath:{...swath,heading:field.heading},view,fuel:s.fuel,spraying:spraying(),hopper,coverage,field,
    target:job.targetCoverage,riverWarn:warn,landed:false,radio:elapsed>60,radioChoice:choice});
}

function handleInput(){
  if(input.consume('confirm'))screens.confirm();
  if(input.consume('mute'))audio.toggleMute();
  if(screens.screen!=='FLIGHT')return;
  if(input.consume('pause'))paused=!paused;
  if(input.consume('view'))view=view==='chase'?'cockpit':'chase';
  const extend=input.consume('radio1'),hold=input.consume('radio2');
  if(!choice&&elapsed>60&&!paused)choice=extend?1:hold?2:0;
}

prepare(jobs[0]);stage();
let previous=performance.now();
function frame(now){
  const dt=Math.min(.1,(now-previous)/1000);previous=now;
  if(!shot)handleInput();
  if(!shot&&!paused&&screens.screen==='FLIGHT'){
    acc+=dt;
    while(acc>=1/60&&screens.screen==='FLIGHT'){tick(1/60);acc-=1/60;}
    coverage.redraw(now);
  }
  syncAircraft();
  const flying=screens.screen==='FLIGHT',s=flight.state,p=s.position;
  const spinning=flying&&(view==='cockpit'||s.throttle>.05||s.speed>5);
  aircraft.propeller.userData.blur.visible=spinning;
  for(const child of aircraft.propeller.children)if(child.userData.solidPropBlade)child.visible=!spinning;
  if(!shot&&!paused&&spinning)aircraft.propeller.rotation.z+=dt*(8+s.throttle*25);
  plume.mesh.visible=flying;coverage.overlay.visible=flying||screens.screen==='DEBRIEF';
  world.updateWindsock(weather(p.x,p.z,elapsed));
  const warn=world.river.distanceTo(p.x,p.z)<35;
  if(flying&&warn&&elapsed-lastWarn>5&&!shot){audio.warning();lastWarn=elapsed;}
  audio.update(s.throttle,spraying()&&!paused);
  const dusk=Math.min(1,elapsed/360);
  renderer.toneMappingExposure=1.05-dusk*.35;
  world.sun.intensity=2.5-dusk;world.sun.position.y=260-dusk*180;
  world.sun.color.set('#ffe0a1').lerp(new THREE.Color('#e88e64'),dusk);
  cameraUpdate();renderer.render(scene,camera);
  if(flying)drawPanel(warn);else panel.clear();
  window.__ready=true;requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
