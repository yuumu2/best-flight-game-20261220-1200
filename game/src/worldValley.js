// Build the golden-hour working valley, strip, river, and obstacles.
import * as THREE from 'three';
export function buildWorld(scene) {
  const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:1,...extra});
  const workField={centre:{x:0,z:0},size:{x:160,z:260},heading:0};
  const strip={centre:{x:-190,z:30},heading:0,length:200,width:20};
  function heightAt(x,z){const wall=Math.max(0,Math.abs(x)-310);return wall*wall*.0009+Math.max(0,Math.abs(z)-450)*.015;}
  const terrainGeometry=new THREE.PlaneGeometry(1400,1400,70,70);terrainGeometry.rotateX(-Math.PI/2);const pos=terrainGeometry.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,heightAt(pos.getX(i),pos.getZ(i)));terrainGeometry.computeVertexNormals();const terrain=new THREE.Mesh(terrainGeometry,mat('#8d8a58'));terrain.receiveShadow=true;scene.add(terrain);
  function plane(x,z,w,d,color,y=.05){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(color,{side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m;}
  plane(0,0,160,260,'#49392c',.10);plane(-265,-130,120,190,'#527342');plane(-265,110,120,180,'#b8a04f');plane(210,-140,150,190,'#8d974f');plane(210,100,150,220,'#ad8c46');
  const edgeMaterial=new THREE.LineBasicMaterial({color:'#d6c391'});const edge=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-80,.16,-130),new THREE.Vector3(80,.16,-130),new THREE.Vector3(80,.16,130),new THREE.Vector3(-80,.16,130)]),edgeMaterial);scene.add(edge);
  const riverPoints=[];for(let i=0;i<=80;i++){const z=-500+i*12.5;riverPoints.push({x:112+13*Math.sin(z*.011),z});}
  function ribbon(width,color,y){const v=[],idx=[];riverPoints.forEach((p,i)=>{v.push(p.x-width/2,y,p.z,p.x+width/2,y,p.z);if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,mat(color,{side:THREE.DoubleSide})));}
  ribbon(40,'#b7b091',.07);ribbon(23,'#527977',.09);
  function distanceTo(x,z){let best=Infinity;for(let i=1;i<riverPoints.length;i++){const a=riverPoints[i-1],b=riverPoints[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-a.x-t*dx,z-a.z-t*dz));}return Math.max(0,best-11.5);}
  const trunkGeo=new THREE.CylinderGeometry(.35,.5,5,6),crownGeo=new THREE.ConeGeometry(3.1,11,7),trunks=new THREE.InstancedMesh(trunkGeo,mat('#5a4935'),80),crowns=new THREE.InstancedMesh(crownGeo,mat('#435c3b'),80),dummy=new THREE.Object3D();
  for(let i=0;i<80;i++){const side=i<40?-1:1,j=i%40,x=side*(260+(j%3)*2),z=-390+j*20;dummy.position.set(x,2.5,z);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);dummy.position.y=9;dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix);}trunks.castShadow=true;crowns.castShadow=true;scene.add(trunks,crowns);
  function box(x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
  for(let x=-100;x<=100;x+=50){box(x,6,-155,.48,12,.48,'#564634');box(x,11.3,-155,7,.35,.38,'#564634');}
  for(let wire=-1;wire<=1;wire++){const points=[];for(let x=-100;x<=100;x+=1){const local=((x+100)%50)/50;points.push(new THREE.Vector3(x,11.3-3*4*local*(1-local),-155+wire*2));}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:'#292d29'})));}
  plane(strip.centre.x,strip.centre.z,strip.width,strip.length,'#a18b65',.12);
  for(let z=-55;z<=115;z+=18)plane(-190,z,.5,8,'#e5d9ae',.14);
  for(const z of [-65,125])for(let x=-197;x<=-183;x+=3.5)plane(x,z,1.2,5,'#e5d9ae',.15);
  box(-225,5,45,25,10,20,'#8c8e7e');box(-225,10.3,45,27,.6,22,'#514d43');
  for(let i=0;i<4;i++){const drum=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,2,12),mat(i%2?'#944d31':'#59736a'));drum.position.set(-207,1,58+i*2);drum.castShadow=true;scene.add(drum);}
  box(-170,5,85,.3,10,.3,'#ded5b8');const sock=new THREE.Mesh(new THREE.ConeGeometry(1.2,5,16,1,true),mat('#df7037',{side:THREE.DoubleSide}));sock.position.set(-167.5,9.5,85);sock.rotation.z=-Math.PI/2;scene.add(sock);
  const hemi=new THREE.HemisphereLight('#d5e3df','#7b6749',1.6);scene.add(hemi);const sun=new THREE.DirectionalLight('#ffe0a1',2.5);sun.position.set(-180,260,-180);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:1,far:800});scene.add(sun);
  const sky=document.createElement('canvas');sky.width=4;sky.height=256;const c=sky.getContext('2d'),g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#819da7');g.addColorStop(1,'#e9c597');c.fillStyle=g;c.fillRect(0,0,4,256);const texture=new THREE.CanvasTexture(sky);texture.colorSpace=THREE.SRGBColorSpace;scene.background=texture;scene.fog=new THREE.Fog('#d8b991',500,1200);
  function updateWindsock(wind){const speed=Math.hypot(wind.x,wind.z);sock.rotation.set(0,Math.atan2(-wind.z,wind.x),-Math.PI/2*Math.min(1,speed/4));}
  return {heightAt,strip,workField,river:{distanceTo,points:riverPoints,protectedWidth:20},windsock:sock,updateWindsock};
}
