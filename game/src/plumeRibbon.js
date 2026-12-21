// Emit and advect soft spray puffs until their drifted positions reach the ground.
import * as THREE from 'three';
export function createPlume(scene,boomWorldPositions,options={}) {
  const maxPuffs=options.maxSegments||180,puffs=[],group=new THREE.Group();scene.add(group);let accumulator=0,sequence=0,previousSources=null;
  const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'rgba(235,248,224,0.8)');gradient.addColorStop(.3,'rgba(222,241,212,0.52)');gradient.addColorStop(.7,'rgba(217,237,208,0.12)');gradient.addColorStop(1,'rgba(217,237,208,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  function remove(index){const puff=puffs[index];group.remove(puff.sprite);puff.sprite.material.dispose();puffs.splice(index,1);}
  function addPuff(position,progress=0,originHeight=position.y,trail=null){
    const material=new THREE.SpriteMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false});
    const sprite=new THREE.Sprite(material);
    sprite.position.copy(position);group.add(sprite);
    if(trail){
      // Intermediate mist shares the parent's material and landing event.
      for(const fraction of [1/3,2/3]){
        const mist=new THREE.Sprite(material);
        mist.position.copy(trail).multiplyScalar(fraction);
        sprite.add(mist);
      }
    }
    const puff={sprite,originHeight,age:0,progress,trail};
    puffs.push(puff);style(puff,progress);while(puffs.length>maxPuffs)remove(0);
  }
  function style(puff,progress){
    const f=Math.max(0,Math.min(1,progress)),size=1.65+f*3.7;
    const sprite=puff.sprite;
    sprite.scale.set(size*1.75,size,1);
    sprite.children.forEach((mist,i)=>{
      mist.position.copy(puff.trail).multiplyScalar((i+1)/3).divide(sprite.scale);
    });
    sprite.material.opacity=.86*(1-f*f);
  }
  function addCurtain(points){
    const vertices=[],uv=[],indices=[];
    points.forEach((p,i)=>{
      const f=i/(points.length-1),width=2.2+f*1.6;
      vertices.push(p.x-width,p.y,p.z,p.x+width,p.y,p.z);
      uv.push(0,1-f,1,1-f);
      const a=i*2;
      if(i)indices.push(a-2,a-1,a,a,a-1,a+1);
    });
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geometry.setIndex(indices);
    const sheet=document.createElement('canvas');sheet.width=64;sheet.height=128;
    const c=sheet.getContext('2d'),edge=c.createLinearGradient(0,0,64,0);
    edge.addColorStop(0,'transparent');edge.addColorStop(.5,'#f3ffed');edge.addColorStop(1,'transparent');
    c.fillStyle=edge;c.fillRect(0,0,64,128);
    const fade=c.createLinearGradient(0,0,0,128);
    fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');
    c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,64,128);
    const map=new THREE.CanvasTexture(sheet);map.colorSpace=THREE.SRGBColorSpace;
    group.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map,transparent:true,opacity:.34,toneMapped:false,depthWrite:false,side:THREE.DoubleSide})));
  }
  function positions(){const value=typeof boomWorldPositions==='function'?boomWorldPositions():boomWorldPositions;return value.map(p=>p.getWorldPosition?p.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(p.x,p.y,p.z));}
  function update(dt,time,spraying,windAt,heightAt,onLand){
    dt=Math.min(.1,Math.max(0,dt));
    if(spraying){
      accumulator+=dt;
      while(accumulator>=.08){
        accumulator-=.08;
        const sources=positions();
        if(!sources.length)continue;
        for(let j=0;j<3;j++){
          const index=(sequence*7+j*6)%sources.length,point=sources[index];
          const trail=previousSources?.[index]?.clone().sub(point);
          addPuff(point,0,point.y,trail);
        }
        previousSources=sources;sequence++;
      }
    }else{accumulator=0;previousSources=null;}
    for(let i=puffs.length-1;i>=0;i--){const puff=puffs[i],p=puff.sprite.position;puff.age+=dt;const w=windAt(p.x,p.z,time);p.x+=w.x*dt;p.z+=w.z*dt;p.y-=(1.5+puff.age*.7)*dt;const floor=heightAt(p.x,p.z);if(p.y<=floor){onLand(p.x,p.z,1.8);remove(i);continue;}puff.progress=Math.max(puff.progress,1-(p.y-floor)/Math.max(.1,puff.originHeight-floor));style(puff,puff.progress);}
  }
  function dispose(){while(puffs.length)remove(0);group.children.forEach(child=>{child.geometry.dispose();child.material.map.dispose();child.material.dispose();});scene.remove(group);texture.dispose();}
  return {mesh:group,update,dispose,addPuff,addCurtain};
}
