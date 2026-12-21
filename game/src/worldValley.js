// Build a valley and its field-local terrain, landmarks and hazard boundaries.
import * as THREE from 'three';

const regions={
  willow:[0,0,160,260,0,13,32,'#8d8a58','#527342','#b8a04f','#49392c'],
  red:[40,-70,138,285,.32,8,62,'#ac6f49','#86813b','#daaa62','#683a29'],
  orchard:[-12,55,185,210,-.38,18,43,'#70804b','#356751','#cba748','#384528'],
  high:[55,20,145,315,.53,11,76,'#70878a','#477470','#b4a465','#384342'],
  cinder:[22,-40,174,248,-.28,6,91,'#bdb3a5','#807d52','#dca766','#534845'],
  mirror:[-5,42,155,286,.12,16,19,'#738d79','#296553','#c6b76d','#304743']
};

export function buildWorld(scene,valley,field){
  const [cx,cz,w,d,angle,bend,ridge,earth,green,gold,soil]=regions[valley.id];
  const variant=(Number(field.id.split('-')[1])-1)/2;
  const centre={x:cx+variant*14,z:cz-variant*22},heading=angle+variant*.09;
  if(variant>=3)centre.x-=72;
  const size={x:w-variant*8,z:d+variant*10},hazard=field.hazardType;
  const strip={centre:{x:-190,z:30},heading:0,length:200,width:20};
  const c=Math.cos(heading),s=Math.sin(heading);
  const local=(x,z)=>({x:(x-centre.x)*c-(z-centre.z)*s,z:(x-centre.x)*s+(z-centre.z)*c});
  const world=(x,z)=>({x:centre.x+x*c+z*s,z:centre.z-x*s+z*c});
  const workField={...field,centre,size,heading,local,world};
  const end=-size.z/2,edge=size.x/2;
  function heightAt(x,z){
    const p=local(x,z),wall=Math.max(0,Math.abs(x)-330,Math.abs(z)-430);
    const slope=hazard==='rising ground'&&x>-145?
      Math.min(26,Math.max(0,end-p.z-3)*.32)*Math.max(0,Math.min(1,(x+145)/35)):0;
    return slope+ridge*(wall/270)**2*(1+.17*Math.cos(z*.04));
  }
  const farm=new THREE.Group();
  farm.position.set(centre.x,0,centre.z);farm.rotation.y=heading;scene.add(farm);
  function mesh(parent,geometry,color,x,y,z){
    const obj=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}));
    obj.position.set(x,y,z);obj.receiveShadow=true;parent.add(obj);return obj;
  }
  function plane(parent,x,z,width,length,color,y=.05){
    return mesh(parent,new THREE.PlaneGeometry(width,length).rotateX(-Math.PI/2),color,x,y,z);
  }
  function box(parent,x,y,z,width,height,depth,color){
    const obj=mesh(parent,new THREE.BoxGeometry(width,height,depth),color,x,y,z);
    obj.castShadow=true;return obj;
  }
  const terrain=new THREE.PlaneGeometry(1600,1600,200,200).rotateX(-Math.PI/2);
  const v=terrain.attributes.position;
  for(let i=0;i<v.count;i++)v.setY(i,heightAt(v.getX(i),v.getZ(i)));
  terrain.computeVertexNormals();mesh(scene,terrain,earth,0,0,0);
  for(let i=-2;i<=2;i++){
    plane(scene,-269,i*154,113,147,i%2?gold:green);
    plane(scene,255,i*154,135,147,i%2?green:gold);
  }
  plane(farm,0,0,size.x,size.z,soil,.1);
  for(const sign of [-1,1]){
    plane(farm,sign*edge,0,.52,size.z,'#d6c391',.16);
    plane(farm,0,sign*end,size.x,.52,'#d6c391',.16);
  }
  const points=[],banks=[];
  for(let z=-500;z<=500;z+=10){
    const x=edge+(hazard==='river'?32:55)+bend*Math.sin(z*.011+angle*5);
    const p=world(x,z);
    points.push(p);banks.push({x,z,y:heightAt(p.x,p.z)});
  }
  const marsh=valley.id==='mirror';
  for(const [width,color,y] of [[40,marsh?'#c6ba8b':'#b7b091',.07],[23,marsh?'#83b1aa':'#527977',.09]]){
    const vertices=[],indices=[];
    banks.forEach((p,i)=>{
      vertices.push(p.x-width/2,p.y+y,p.z,p.x+width/2,p.y+y,p.z);
      const a=i*2;
      if(i)indices.push(a-2,a,a-1,a-1,a,a+1);
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geo.setIndex(indices);geo.computeVertexNormals();mesh(farm,geo,color,0,0,0);
  }
  function distanceTo(x,z){
    let best=Infinity;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z;
      const t=THREE.MathUtils.clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
      best=Math.min(best,(x-a.x-t*dx)**2+(z-a.z-t*dz)**2);
    }
    return Math.max(0,Math.sqrt(best)-11.5);
  }
  const wireZ=hazard==='powerlines'?end-8:hazard==='river'?end-25:null;
  const sag=x=>11.3-12*((x+100)%50/50)*(1-(x+100)%50/50);
  if(wireZ!==null){
    for(let x=-100;x<=100;x+=50){
      box(farm,x,6,wireZ,.48,12,.48,'#564634');
      box(farm,x,11.3,wireZ,7,.35,5,'#564634');
    }
    for(const offset of [-2,0,2]){
      const path=Array.from({length:201},(_,i)=>new THREE.Vector3(i-100,sag(i-100),wireZ+offset));
      farm.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(path),new THREE.LineBasicMaterial({color:'#292d29'})));
    }
  }
  if(hazard==='road'){
    plane(farm,0,end-10,260,10,'#65625b',.13);
    for(let i=-120;i<=120;i+=10)plane(farm,i,end-10,5,.35,'#ecd69d',.17);
  }
  const trees=[];
  const spacing=valley.id==='cinder'?4:1;
  for(let i=-19;i<=19;i+=spacing)for(const side of [-1,1])trees.push({x:side*286,z:i*20});
  if(hazard==='trees')for(let x=-edge;x<=edge;x+=6)trees.push(world(x,end-6));
  for(const [geometry,color,offset] of [[new THREE.CylinderGeometry(.35,.5,5,6),'#5a4935',2.5],
    [new THREE.ConeGeometry(3.1,11,7),green,9]]){
    const row=new THREE.InstancedMesh(geometry,new THREE.MeshStandardMaterial({color}),trees.length);
    trees.forEach(({x,z},i)=>row.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,heightAt(x,z)+offset,z)));
    row.castShadow=true;scene.add(row);
  }
  plane(scene,-190,30,20,200,'#a18b65',.12);
  for(let z=-55;z<=115;z+=18)plane(scene,-190,z,.5,8,'#e5d9ae',.14);
  for(const z of [-65,125])for(let x=-197;x<=-183;x+=3.5)plane(scene,x,z,1.2,5,'#e5d9ae',.15);
  box(scene,-225,5,45,25,10,20,'#8c8e7e');box(scene,-225,10.3,45,27,.6,22,'#514d43');
  for(let i=0;i<4;i++)mesh(scene,new THREE.CylinderGeometry(.8,.8,2,12),i%2?'#944d31':'#59736a',-207,1,58+i*2);
  box(scene,-170,5,85,.3,10,.3,'#ded5b8');
  const sock=mesh(scene,new THREE.ConeGeometry(1.2,5,16,1,true).translate(0,2.5,0),'#df7037',-170,10,85);
  function updateWindsock(wind){
    sock.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(wind.x,-1,wind.z).normalize());
  }
  const sun=new THREE.DirectionalLight('#ffe0a1',2.5);
  sun.position.set(-180,260,-180);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-280,right:280,top:280,bottom:-280,near:1,far:850});
  scene.add(sun,new THREE.HemisphereLight('#d5e3df','#7b6749',1.6));
  const sky=document.createElement('canvas');sky.width=4;sky.height=256;
  const ctx=sky.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,256);
  gradient.addColorStop(0,marsh?'#6c919d':'#819da7');
  if(marsh)gradient.addColorStop(.52,'#ffe4b0');
  gradient.addColorStop(1,marsh?'#f4b17a':'#e9c597');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,4,256);
  scene.background=new THREE.CanvasTexture(sky);scene.background.colorSpace=THREE.SRGBColorSpace;
  scene.fog=new THREE.Fog('#d8b991',500,1200);
  function hazardAt(position){
    const p=local(position.x,position.z);
    const wire=wireZ!==null&&Math.abs(p.z-wireZ)<=2.6&&Math.abs(p.x)<=100;
    const tree=hazard==='trees'&&Math.abs(p.z-end+6)<3&&Math.abs(p.x)<=edge;
    const road=hazard==='road'&&Math.abs(p.z-end+10)<=5&&Math.abs(p.x)<130;
    return {wire,road,collision:(wire&&position.y<=sag(p.x))||(tree&&position.y<14.5)};
  }
  return {workField,strip,heightAt,river:{distanceTo,points,protectedWidth:20},sun,updateWindsock,hazardAt};
}
