// Track keyboard controls and consume discrete pilot actions.
export function createInput(target=window) {
  const keys=new Set(),actions=new Set();let boom=false;
  const map={KeyB:'boom',Digit1:'radio1',Digit2:'radio2',KeyV:'view',KeyP:'pause',Enter:'confirm',Space:'confirm',KeyM:'mute'};
  function down(e){if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Enter'].includes(e.code))e.preventDefault();if(!keys.has(e.code)&&map[e.code]){actions.add(map[e.code]);if(e.code==='KeyB')boom=!boom;}keys.add(e.code);}
  function up(e){keys.delete(e.code);}function blur(){keys.clear();}
  target.addEventListener('keydown',down);target.addEventListener('keyup',up);target.addEventListener('blur',blur);
  const axis=(positive,negative)=>(keys.has(positive)?1:0)-(keys.has(negative)?1:0);
  function snapshot(){return {pitch:axis('ArrowDown','ArrowUp'),roll:Math.max(-1,Math.min(1,axis('ArrowRight','ArrowLeft')+axis('KeyD','KeyA'))),throttle:axis('KeyW','KeyS'),boom};}
  function consume(action){const had=actions.has(action);actions.delete(action);return had;}
  function dispose(){target.removeEventListener('keydown',down);target.removeEventListener('keyup',up);target.removeEventListener('blur',blur);}
  return {snapshot,consume,dispose,reset(){boom=false;keys.clear();actions.clear();},get boom(){return boom;}};
}
