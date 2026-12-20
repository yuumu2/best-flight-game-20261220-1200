// Advance forgiving fixed-step arcade flight and runway contact.
export function createFlight(options={}) {
  const strip=options.strip||{centre:{x:0,z:0},heading:0,length:180,width:18};
  const ground=options.heightAt||(()=>0), start=options.position||{x:strip.centre.x,y:ground(strip.centre.x,strip.centre.z)+1,z:strip.centre.z+strip.length*.35};
  const state={position:{...start},heading:strip.heading||0,pitch:0,roll:0,speed:0,throttle:0,verticalSpeed:0,landed:true,crashed:false,landingQuality:1};let load=1;
  function onStrip(x,z){const dx=x-strip.centre.x,dz=z-strip.centre.z,c=Math.cos(strip.heading||0),s=Math.sin(strip.heading||0),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<=strip.width/2&&Math.abs(lz)<=strip.length/2;}
  function step(dt,input={},heightAt=ground){
    if(state.crashed)return state;dt=Math.min(.05,Math.max(0,dt));state.throttle=THREEClamp(state.throttle+(input.throttle||0)*dt*.3,0,1);
    state.roll+=(THREEClamp(input.roll||0,-1,1)*.7-state.roll)*Math.min(1,dt*2);state.pitch+=(THREEClamp(input.pitch||0,-1,1)*.32-state.pitch)*Math.min(1,dt*1.5);
    const target=12+state.throttle*39;state.speed+=(target-state.speed)*dt*.15-state.pitch*dt*5;state.speed=Math.max(0,state.speed);
    state.heading+=Math.sin(state.roll)*dt*(state.speed/35)*.5;
    const lift=Math.max(0,Math.min(1,(state.speed-19)/12));let vertical=state.pitch*state.speed*(1-.35*load)*lift-Math.max(0,24-state.speed)*.3;
    if(vertical>0)vertical*=options.climbMultiplier??1;
    if(state.landed&&state.speed<26)vertical=0;state.verticalSpeed=vertical;
    state.position.x+=-Math.sin(state.heading)*state.speed*dt;state.position.z+=-Math.cos(state.heading)*state.speed*dt;state.position.y+=vertical*dt;
    const floor=heightAt(state.position.x,state.position.z)+1;
    if(state.position.y<=floor){state.position.y=floor;if(!state.landed){const sink=Math.max(0,-vertical);if(sink>12*(options.durabilityMultiplier??1)){state.crashed=true;state.landingQuality=0;}else if(onStrip(state.position.x,state.position.z)&&sink<3.5&&state.speed<40){state.landed=true;state.landingQuality=Math.max(.5,1-sink/7);}else{state.landingQuality=Math.max(0,state.landingQuality-.25);state.pitch=Math.max(state.pitch,.1);state.position.y+=.08;state.verticalSpeed=Math.max(1,sink*.25);}}else state.landed=true;}else state.landed=false;
    return state;
  }
  function setLoad(value){load=THREEClamp(value,0,1);}return {state,step,setLoad,onStrip};
}
function THREEClamp(v,min,max){return Math.max(min,Math.min(max,v));}
