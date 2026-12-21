// Assemble the Morrow M-9 airframe and its working visual subassemblies.
import * as THREE from 'three';
import { DIM, COLOR } from './config.js';
import { createFuselage, STATIONS, bodyPoint } from './aircraftLoft.js';
import { loftAirfoil } from './airfoilSection.js';

// A soft, translucent disc represents the spinning propeller at flight RPM.
export function createPropBlur() {
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(128,128,0,128,128,128);
  gradient.addColorStop(0,'rgba(30,35,31,.65)');gradient.addColorStop(.14,'rgba(40,45,39,.30)');gradient.addColorStop(.65,'rgba(49,54,47,.20)');gradient.addColorStop(1,'rgba(49,54,47,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(DIM.propDiameter/2,64),new THREE.MeshBasicMaterial({map:texture,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));disc.visible=false;return disc;
}

export function buildMorrowM9() {
  const group=new THREE.Group(), propeller=new THREE.Group(), boomNozzles=[];
  const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.62,metalness:.18,...extra});
  const yellow=mat(COLOR.yellow), teal=mat(COLOR.teal), metal=mat(COLOR.metal,{metalness:.7,roughness:.38}), dark=mat(COLOR.dark), rubber=mat(COLOR.rubber), black=mat('#171c1b');
  const add=(geo,material,parent=group)=>{const m=new THREE.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  const box=(x,y,z,sx,sy,sz,material,parent=group)=>{const m=add(new THREE.BoxGeometry(sx,sy,sz),material,parent);m.position.set(x,y,z);return m;};
  const sphere=(x,y,z,sx,sy,sz,material,parent=group)=>{const m=add(new THREE.SphereGeometry(1,20,12),material,parent);m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m;};
  const rod=(a,b,r1,r2,material,parent=group)=>{const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),d=end.clone().sub(start);const m=add(new THREE.CylinderGeometry(r2,r1,d.length(),10),material,parent);m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;};
  const fuselage=createFuselage(); fuselage.castShadow=true; fuselage.receiveShadow=true;group.add(fuselage);

  // The glass and its arches follow the same upper fuselage station grid.
  const glassMat=mat(COLOR.glass,{roughness:.13,metalness:.35,transparent:true,opacity:.82,side:THREE.DoubleSide,depthWrite:false});
  const cockpitStations=STATIONS.filter(s=>s[0]>=-.9&&s[0]<=.85);
  const angles=Array.from({length:15},(_,i)=>(i-7)*Math.PI/24);
  // Recess the glazing into the opening cut from the shared loft grid.
  for(let j=0;j<cockpitStations.length-1;j++) for(let i=0;i<angles.length-1;i++){
    const points=[bodyPoint(cockpitStations[j],angles[i],.025),bodyPoint(cockpitStations[j+1],angles[i],.025),bodyPoint(cockpitStations[j],angles[i+1],.025),bodyPoint(cockpitStations[j+1],angles[i+1],.025)];
    const g=new THREE.BufferGeometry().setFromPoints(points);g.setIndex([0,1,2,2,1,3]);g.computeVertexNormals();add(g,glassMat);
  }
  cockpitStations.forEach((s,j)=>{if(j%2===0||j===cockpitStations.length-1)for(let i=0;i<angles.length-1;i++){const a=bodyPoint(s,angles[i],-.018),b=bodyPoint(s,angles[i+1],-.018);rod(a.toArray(),b.toArray(),.018,.018,metal);}});
  [-7*Math.PI/24,0,7*Math.PI/24].forEach(a=>{for(let j=0;j<cockpitStations.length-1;j++)rod(bodyPoint(cockpitStations[j],a,-.018).toArray(),bodyPoint(cockpitStations[j+1],a,-.018).toArray(),.014,.014,metal);});
  // Silhouettes sit just below the glazing; they remain visible through the dark panels.
  box(0,1.83,0,.72,.08,1.35,black);sphere(0,2.05,.38,.27,.32,.12,dark); sphere(0,2.13,-.53,.40,.08,.18,black);

  // Main wings use twelve independently shaped sections on each side.
  for(const side of [-1,1]){
    const sections=[];for(let i=0;i<=DIM.wingStations;i++){const f=i/DIM.wingStations;sections.push({x:side*(.46+f*(DIM.span/2-.46)),y:1.02+f*.20,z:-.65+f*.22,chord:DIM.chord*(1-.27*f),thickness:.15-.03*f,twist:-.045*f});}
    const wing=add(loftAirfoil(sections),yellow);wing.material.side=THREE.DoubleSide;
    // Rounded fillet fills the transition between wing root and the fuselage.
    const fillet=sphere(side*.65,1.08,-.47,.42,.15,1.00,yellow);fillet.rotation.y=side*.13;
    // Recessed hinge lines and separate trailing-edge controls.
    for(const [from,to] of [[.75,2.55],[2.70,5.38]]){
      const x=side*(from+to)/2, width=to-from, z=.39+(from+to)*.035;
      box(x,1.075+Math.abs(x)*.035,z,width,.035,.045,dark);
      const control=box(x,1.07+Math.abs(x)*.035,z+.16,width,.055,.29,yellow);control.rotation.y=side*.035;
    }
    sphere(side*5.67,1.23,-.20,.085,.055,.11,mat(side<0?'#ee2720':'#39d66c',{emissive:side<0?'#7b0904':'#075a1b'}));
  }
  // Radial cylinder heads and cooling fins are visible at the open cowl face.
  const engineZ=-4.04;
  const ring=add(new THREE.TorusGeometry(.48,.065,12,48),yellow);ring.position.set(0,1.48,engineZ);
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9, dx=Math.sin(a),dy=Math.cos(a);
    rod([dx*.16,1.48+dy*.16,engineZ-.035],[dx*.42,1.48+dy*.42,engineZ-.035],.075,.061,dark);
    for(let f=0;f<5;f++){const r=.22+f*.047;const fin=box(dx*r,1.48+dy*r,engineZ-.075,.15,.025,.08,metal);fin.rotation.z=-a;}
    rod([dx*.13,1.48+dy*.13,engineZ-.10],[dx*.39,1.48+dy*.39,engineZ-.10],.009,.009,metal);
  }
  propeller.position.set(0,1.48,-4.27);group.add(propeller);
  for(const side of [-1,1]){
    const blade=sphere(0,side*.53,0,.105,.54,.035,dark,propeller);blade.rotation.z=side*.12;blade.userData.solidPropBlade=true;
    const tip=sphere(-side*.055,side*.96,-.003,.075,.09,.038,yellow,propeller);tip.rotation.z=side*.12;tip.userData.solidPropBlade=true;
  }
  const spinner=add(new THREE.ConeGeometry(.16,.34,24),metal,propeller);spinner.rotation.x=-Math.PI/2;spinner.position.z=-.12;
  const blur=createPropBlur();propeller.add(blur);propeller.userData.blur=blur;

  // Tapered legs, wheel pants, and a steerable-looking tailwheel.
  for(const side of [-1,1]){
    rod([side*.72,1.02,-.8],[side*1.28,.37,-.48],.065,.045,metal);
    rod([side*.43,.91,-.05],[side*1.28,.37,-.48],.035,.025,metal);
    const wheel=add(new THREE.CylinderGeometry(.29,.29,.17,24),rubber);wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.28,.29,-.48);
    sphere(side*1.28,.34,-.50,.14,.24,.43,yellow);
  }
  rod([0,1.10,3.5],[0,.28,3.82],.035,.025,metal);
  const tailwheel=add(new THREE.CylinderGeometry(.13,.13,.11,20),rubber);tailwheel.rotation.z=Math.PI/2;tailwheel.position.set(0,.14,3.83);
  // Spray boom and eighteen down-aft nozzles.
  const boomStart=group.children.length;
  rod([-5.05,.66,.63],[5.05,.66,.63],.035,.035,metal);
  for(let i=0;i<18;i++){const x=-4.75+i*9.5/17;rod([x,.67,.62],[x,.55,.75],.028,.016,dark);const nozzle=add(new THREE.ConeGeometry(.035,.11,8),metal);nozzle.rotation.x=-.5;nozzle.position.set(x,.52,.77);boomNozzles.push(nozzle);}
  for(const side of [-1,1])rod([side*2.8,1.1,.28],[side*2.8,.67,.63],.022,.022,metal);
  const boom=new THREE.Group();
  boom.add(...group.children.slice(boomStart));group.add(boom);
  const braces=[-1,1].map(side=>rod([side*.55,.96,.1],[side*4,.66,.63],.023,.023,metal,boom));
  const fairing=sphere(0,2.13,-1.78,.43,.29,.81,yellow);
  const nozzleMetal=metal.clone();
  function fit(owned){
    boom.scale.x=(owned.includes('boom-wide')?1.2:1)*(owned.includes('boom-short')?.82:1);
    braces.forEach(brace=>brace.visible=owned.includes('boom-braced'));
    fairing.visible=owned.includes('hopper-large');
    const colors={'nozzle-coarse':'#cc983d','nozzle-fine':'#e6e9ed','nozzle-metered':'#39a862'};
    nozzleMetal.color.set(colors[owned.findLast(id=>colors[id])]??COLOR.metal);
    boomNozzles.forEach(nozzle=>nozzle.material=nozzleMetal);
  }
  fit([]);
  rod([0,.95,.15],[0,.67,.35],.07,.05,dark);

  // Tail surfaces use the same airfoil loft, with separately drawn hinges.
  for(const side of [-1,1]){
    const tail=add(loftAirfoil([{x:side*.09,y:1.20,z:3.17,chord:.90,thickness:.12,twist:0},{x:side*1.9,y:1.25,z:3.30,chord:.58,thickness:.12,twist:0}]),teal);tail.material.side=THREE.DoubleSide;
    rod([side*.25,1.23,3.57],[side*1.8,1.27,3.62],.012,.012,dark);
  }
  const finShape=new THREE.Shape();finShape.moveTo(2.92,1.15);finShape.lineTo(3.35,2.60);finShape.quadraticCurveTo(3.45,2.88,3.62,2.9);finShape.lineTo(3.94,2.86);finShape.lineTo(4.19,1.14);finShape.closePath();
  const fin=add(new THREE.ExtrudeGeometry(finShape,{depth:.10,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:2}),teal);fin.rotation.y=-Math.PI/2;fin.position.x=-.05;
  rod([0,1.25,3.92],[0,2.76,3.85],.012,.012,dark);
  rod([0,2.36,-.65],[0,2.87,3.63],.008,.008,metal);
  group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});blur.castShadow=false;blur.receiveShadow=false;
  return {group,propeller,boomNozzles,fit};
}
