// Track landed spray on a field grid and redraw its visible ground overlay.
import * as THREE from 'three';
export function createCoverage(field,river=null) {
  const n=96,cells=new Uint16Array(n*n),canvas=document.createElement('canvas');canvas.width=n;canvas.height=n;const ctx=canvas.getContext('2d'),texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.magFilter=THREE.LinearFilter;
  const overlay=new THREE.Mesh(new THREE.PlaneGeometry(field.size.x,field.size.z),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));overlay.rotation.x=-Math.PI/2;overlay.rotation.z=-(field.heading||0);overlay.position.set(field.centre.x,.18,field.centre.z);
  const riverCells=new Set();let dirty=true,lastDraw=-Infinity;
  function paintAt(x,z,radius){if(river&&river.distanceTo(x,z)<(river.protectedWidth??20))riverCells.add(`${Math.floor(x/(field.size.x/n))},${Math.floor(z/(field.size.z/n))}`);const dx=x-field.centre.x,dz=z-field.centre.z,c=Math.cos(field.heading||0),s=Math.sin(field.heading||0),lx=dx*c-dz*s,lz=dx*s+dz*c;const px=(lx/field.size.x+.5)*n,pz=(lz/field.size.z+.5)*n,rx=radius/field.size.x*n,rz=radius/field.size.z*n;for(let j=Math.max(0,Math.floor(pz-rz));j<=Math.min(n-1,Math.ceil(pz+rz));j++)for(let i=Math.max(0,Math.floor(px-rx));i<=Math.min(n-1,Math.ceil(px+rx));i++){if(((i+.5-px)/Math.max(rx,.5))**2+((j+.5-pz)/Math.max(rz,.5))**2<=1){const k=j*n+i;cells[k]=Math.min(65535,cells[k]+1);dirty=true;}}}
  function coveragePercent(){let count=0;for(const v of cells)if(v)count++;return count/cells.length*100;}
  function overlapPercent(){let painted=0,overlap=0;for(const v of cells){if(v)painted++;if(v>1)overlap++;}return painted?overlap/painted*100:0;}
  function gapMap(){return Array.from(cells,v=>v===0);}
  function redraw(time=performance.now()){if(!dirty||time-lastDraw<100)return;const image=ctx.createImageData(n,n);for(let i=0;i<cells.length;i++){const p=i*4;if(cells[i]){image.data[p]=201;image.data[p+1]=225;image.data[p+2]=187;image.data[p+3]=Math.min(190,85+cells[i]*18);}}ctx.putImageData(image,0,0);texture.needsUpdate=true;dirty=false;lastDraw=time;}
  redraw();return {cells,overlay,texture,paintAt,coveragePercent,overlapPercent,gapMap,redraw,get riverHits(){return riverCells.size;}};
}
