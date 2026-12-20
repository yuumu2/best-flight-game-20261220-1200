// Model deterministic crosswind and moving gust fronts.
export function createWindField(baseWind=2,gustLevel=.5) {
  const base=typeof baseWind==='number'?{x:baseWind,z:.25*baseWind}:baseWind;
  function windAt(x,z,t){const phase=(x*.025+z*.012-t*.32),front=Math.max(0,Math.sin(phase))**6;const ripple=Math.sin(z*.035+t*.19)*.22;const wx=base.x+gustLevel*(front*2+ripple),wz=base.z+gustLevel*.18*Math.sin(phase*.7);return {x:wx,z:wz,speed:Math.hypot(wx,wz)};}
  function forecast(t,x=0,z=0){return [0,3,6,9].map(seconds=>({inSeconds:seconds,...windAt(x,z,t+seconds)}));}
  return {windAt,forecast};
}
