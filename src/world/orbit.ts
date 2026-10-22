import * as THREE from 'three';
import { texture } from './resources';

export function orbit(): { root: THREE.Group; globe: THREE.Group; clouds: THREE.Mesh; body: THREE.Mesh; tick(delta: number): void } {
  const root=new THREE.Group();
  const globe=new THREE.Group(); globe.rotation.z=0.19; globe.position.y=2; root.add(globe);
  const map=texture((c,w)=>{
    c.fillStyle='#b0d4cd';c.fillRect(0,0,w,w/2);
    const patches=[[[20,75],[57,39],[100,47],[137,31],[179,70],[157,106],[187,135],[148,152],[114,119],[81,132],[41,112]],[[201,100],[226,76],[263,96],[273,131],[250,154],[261,186],[234,222],[213,189],[220,149]],[[310,53],[367,31],[410,52],[454,44],[489,72],[468,107],[431,99],[411,125],[363,113],[333,129]],[[363,152],[400,144],[437,169],[425,200],[386,212],[358,189]]];
    c.lineWidth=2;c.strokeStyle='#7a9d81';
    for(const points of patches){c.beginPath();points.forEach(([x,y],i)=>{if(i===0)c.moveTo(x,y);else c.lineTo(x,y);});c.closePath();c.fillStyle='#bdd19a';c.fill();c.stroke();}
    c.strokeStyle='#d5e4b6';c.lineWidth=3;
    for(let i=0;i<14;i++){c.beginPath();const x=(i*97)%512;const y=45+(i*39)%160;c.moveTo(x,y);c.quadraticCurveTo(x+13,y-7,x+28,y);c.stroke();}
  },512,256);
  const body=new THREE.Mesh(new THREE.SphereGeometry(3,64,40),new THREE.MeshLambertMaterial({map}));body.userData.action='primary';globe.add(body);
  const cloudMap=texture((c,w)=>{
    c.fillStyle='#fff9e7';
    for(let i=0;i<24;i++){const x=(i*137)%w;const y=35+(i*61)%185;c.beginPath();c.ellipse(x,y,23+(i%4)*6,7+(i%3)*3,-0.2,0,Math.PI*2);c.fill();}
  },1024,512);
  const clouds=new THREE.Mesh(new THREE.SphereGeometry(3.045,48,32),new THREE.MeshLambertMaterial({map:cloudMap,transparent:true,opacity:0.82,depthWrite:false}));clouds.userData.action='primary';globe.add(clouds);
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(3.12,48,32),new THREE.MeshBasicMaterial({color:'#acd4d4',side:THREE.BackSide,transparent:true,opacity:0.48}));globe.add(atmosphere);
  const positions=new Float32Array(360*3);
  for(let i=0;i<360;i++){positions[i*3]=Math.sin(i*127.1)*35;positions[i*3+1]=Math.cos(i*311.7)*20+4;positions[i*3+2]=-12-(i%9);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));root.add(new THREE.Points(geo,new THREE.PointsMaterial({color:'#fff1cc',size:1.8,sizeAttenuation:false})));
  const sun=new THREE.DirectionalLight('#fff5d9',2.1);sun.position.set(-6,7,8);root.add(sun,new THREE.AmbientLight('#7e9cac',0.72));
  return {root,globe,clouds,body,tick(delta){body.rotation.y+=delta*0.1;clouds.rotation.y+=delta*0.065;}};
}
