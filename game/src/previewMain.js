// Render three deterministic inspection views of the M-9 on a sunlit apron.
import * as THREE from 'three';
import { buildMorrowM9 } from './aircraftModel.js';
import { PREVIEW } from './config.js';

const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.fog=new THREE.Fog(PREVIEW.fog,30,75);
const sky=document.createElement('canvas');sky.width=16;sky.height=512;const ctx=sky.getContext('2d');const gradient=ctx.createLinearGradient(0,0,0,512);gradient.addColorStop(0,'#78919a');gradient.addColorStop(.55,'#d9b38c');gradient.addColorStop(1,'#f0d2a0');ctx.fillStyle=gradient;ctx.fillRect(0,0,16,512);const background=new THREE.CanvasTexture(sky);background.colorSpace=THREE.SRGBColorSpace;scene.background=background;
scene.add(new THREE.HemisphereLight('#cce1e3','#7c6245',2));
const sun=new THREE.DirectionalLight(PREVIEW.sun,3);sun.position.set(-9,15,-10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:45});sun.shadow.bias=-.0003;scene.add(sun);
const apron=new THREE.Mesh(new THREE.CircleGeometry(22,96),new THREE.MeshStandardMaterial({color:'#817d70',roughness:1}));apron.rotation.x=-Math.PI/2;apron.receiveShadow=true;scene.add(apron);
const marking=new THREE.Mesh(new THREE.RingGeometry(7.8,7.86,96),new THREE.MeshBasicMaterial({color:'#d5c9a2',side:THREE.DoubleSide}));marking.rotation.x=-Math.PI/2;marking.position.y=.012;scene.add(marking);
for(let i=-2;i<=2;i++){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(.15,1.2),new THREE.MeshBasicMaterial({color:'#ded1a6'}));stripe.rotation.x=-Math.PI/2;stripe.position.set(i*1.5,.013,7);scene.add(stripe);}
const aircraft=buildMorrowM9();scene.add(aircraft.group);
const params=new URLSearchParams(location.search),view=params.get('view')||'apron';
const camera=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,.05,150);
if(view==='chase'){camera.position.set(0,5.1,10.8);camera.lookAt(0,1.35,-.9);}else if(view==='cockpit'){camera.position.set(0,2.32,-.78);camera.lookAt(0,2.27,-8);}else{camera.position.set(9,5.16,-10.5);camera.lookAt(0,1.15,0);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}window.addEventListener('resize',resize);
function frame(t){if(params.get('spin')==='1')aircraft.group.rotation.y=t*.00012;renderer.render(scene,camera);window.__ready=true;requestAnimationFrame(frame);}requestAnimationFrame(frame);
