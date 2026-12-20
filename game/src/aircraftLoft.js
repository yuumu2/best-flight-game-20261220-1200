// Loft the continuous fuselage and paint its single procedural livery texture.
import * as THREE from 'three';
import { COLOR, DIM } from './config.js';

// z, centre height, half width, half height; nose is negative Z.
export const STATIONS = [
 [-4.40,1.48,.015,.015],[-4.30,1.48,.16,.16],[-4.18,1.48,.29,.29],[-4.03,1.48,.42,.42],[-3.88,1.48,.54,.54],[-3.70,1.48,.61,.61],[-3.50,1.48,.64,.64],[-3.30,1.48,.64,.64],[-3.10,1.48,.62,.61],[-2.90,1.47,.59,.57],[-2.65,1.46,.57,.55],[-2.40,1.47,.58,.59],[-2.15,1.49,.60,.64],[-1.90,1.51,.61,.69],[-1.65,1.52,.61,.72],[-1.40,1.53,.60,.74],[-1.15,1.54,.59,.75],[-.90,1.55,.58,.76],[-.65,1.56,.57,.78],[-.40,1.57,.56,.80],[-.15,1.58,.55,.82],[.10,1.58,.54,.83],[.35,1.57,.52,.82],[.60,1.55,.50,.78],[.85,1.52,.48,.72],[1.10,1.49,.46,.64],[1.35,1.45,.43,.56],[1.65,1.40,.39,.48],[1.95,1.36,.35,.41],[2.25,1.32,.31,.35],[2.55,1.28,.27,.30],[2.85,1.24,.23,.25],[3.15,1.20,.20,.21],[3.45,1.17,.16,.17],[3.75,1.14,.12,.13],[4.05,1.11,.08,.09],[4.40,1.09,.025,.04]
];
export function bodyPoint(station, angle, inset = 0) {
  const [z,y,w,h] = station;
  return new THREE.Vector3(Math.sin(angle)*Math.max(0,w-inset), y + Math.cos(angle)*Math.max(0,h-inset), z);
}
export function createLivery() {
  const canvas = document.createElement('canvas'); canvas.width = 2048; canvas.height = 1024;
  const c = canvas.getContext('2d');
  c.fillStyle = COLOR.teal; c.fillRect(0,0,2048,1024);
  // U follows axial station order; V wraps around the circumference.
  c.fillStyle = COLOR.yellow; c.fillRect(0,0,610,1024);
  c.fillStyle = '#bdc3b5'; c.fillRect(610,0,130,1024);
  c.fillStyle = '#d4aa28'; c.fillRect(740,0,220,1024);
  c.fillStyle = '#21675d'; c.fillRect(960,0,1088,1024);
  c.fillStyle = '#dfb22e'; c.fillRect(740,685,1308,60); c.fillRect(740,280,1308,60);
  c.strokeStyle = 'rgba(27,38,32,.45)'; c.lineWidth = 3;
  [180,490,610,740,960,1190,1470,1740,1950].forEach(x=>{c.beginPath();c.moveTo(x,0);c.lineTo(x,1024);c.stroke();});
  c.strokeStyle = 'rgba(237,229,188,.22)'; c.lineWidth = 2;
  for(let y=90;y<1024;y+=170){c.beginPath();c.moveTo(480,y);c.lineTo(2048,y);c.stroke();}
  c.fillStyle = 'rgba(33,32,25,.22)'; c.beginPath(); c.moveTo(590,705); c.lineTo(1030,725); c.lineTo(920,770); c.lineTo(590,745); c.fill();
  c.fillStyle = '#f4df95'; c.font = 'bold 38px sans-serif'; c.fillText('M-9 FIELDHAND',1050,703); c.fillText('M-9 FIELDHAND',1050,325);
  c.font = 'bold 20px sans-serif'; c.fillText('DUSTLINE AG SERVICE',1060,738); c.fillText('NO STEP',750,270);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8; return texture;
}
export function createFuselage() {
  const vertices=[], uv=[], indices=[], n=DIM.radialSegments;
  STATIONS.forEach((station,j)=>{for(let i=0;i<=n;i++){const p=bodyPoint(station,i/n*Math.PI*2);vertices.push(p.x,p.y,p.z);uv.push(j/(STATIONS.length-1),i/n);if(j&&i){const previous=STATIONS[j-1];const cockpit=previous[0]>=-.9&&station[0]<=.85&&(i<=7||i>n-7);if(!cockpit){const a=(j-1)*(n+1)+i-1,b=j*(n+1)+i-1;indices.push(a,a+1,b,b,a+1,b+1);}}}});
  const geometry=new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3)); geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geometry.setIndex(indices); geometry.computeVertexNormals();
  return new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:createLivery(),roughness:.67,metalness:.18,side:THREE.DoubleSide}));
}
