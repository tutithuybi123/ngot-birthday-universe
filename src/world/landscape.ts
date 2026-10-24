import * as THREE from 'three';
import type { SceneId } from '../contracts';
import { gameCopy } from '../content';
import { card, ellipse, ink, shadow, texture } from './resources';
import { bridgeSource,riverOutline } from './river';
import { cake, cottage, leaf, shovel, star, tin } from './props';
import { meadowTerrain } from './meadow';

export interface Landscape {
  root: THREE.Group;
  features: Record<string, THREE.Object3D>;
  bridge: THREE.Mesh;
  water: THREE.Group;
  gift: ReturnType<typeof tin>;
  cake: THREE.Group;
  shovel: THREE.Mesh;
  stars: THREE.Mesh[];
  toyLeaf: THREE.Mesh;
  setScene(scene: SceneId): void;
}

function treeTexture(): THREE.CanvasTexture {
  return texture((c) => {
    c.fillStyle = '#b89971'; c.beginPath(); c.moveTo(207, 960); c.bezierCurveTo(246, 714, 174, 490, 194, 207); c.lineTo(300, 207); c.bezierCurveTo(276, 527, 297, 793, 337, 969); c.quadraticCurveTo(282, 951, 260, 927); c.quadraticCurveTo(228, 977, 174, 986); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#927756'; c.lineWidth = 5; c.beginPath(); c.moveTo(239, 872); c.quadraticCurveTo(263, 650, 226, 431); c.moveTo(276, 809); c.quadraticCurveTo(265, 707, 282, 591); c.stroke(); c.strokeStyle = ink;
    for (let i = 0; i < 21; i++) {
      const a = i * 2.4; const radius = 100 + (i % 3) * 32;
      ellipse(c, 256 + Math.cos(a) * radius, 220 + Math.sin(a) * radius * 0.72, 84 + (i%4)*5, 80, ['#8fac75','#9cba81','#adc88d','#bbcf96'][i%4]);
    }
    c.strokeStyle = '#78985f'; c.lineWidth = 5;
    for (let i=0;i<20;i++) { const x=70+(i*73)%360; const y=90+(i*41)%290; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+12,y+13,x+25,y+2); c.stroke(); }
  }, 512, 1024);
}

function groundPath(): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-2.3, 7); shape.bezierCurveTo(-6, 2, 2, -1, 0.2, -12); shape.lineTo(2.7, -12); shape.bezierCurveTo(5, -2, -0.7, 0, 3.2, 7); shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), new THREE.MeshBasicMaterial({ color: '#e6d7a7', side: THREE.DoubleSide }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012;
  return mesh;
}

function grassTexture(): THREE.CanvasTexture {
  return texture((c) => {
    c.strokeStyle = '#79945f'; c.lineWidth = 8;
    for(let i=0;i<5;i++) { const x=110+i*65; c.beginPath(); c.moveTo(x-33,390); c.quadraticCurveTo(x-35,320,x-40,270); c.lineTo(x,360); c.lineTo(x+18,245); c.lineTo(x+42,381); c.stroke(); }
    for(const [x,y] of [[110,200],[360,240]]) { for(let j=0;j<5;j++) ellipse(c,x+Math.cos(j*1.256)*24,y+Math.sin(j*1.256)*24,19,18,'#fff6d9'); ellipse(c,x,y,12,12,'#dab77b'); }
  });
}

function rock(): THREE.Mesh {
  const mesh = card(texture((c) => { c.beginPath(); c.moveTo(50,357); c.quadraticCurveTo(34,153,178,135); c.quadraticCurveTo(354,78,458,281); c.quadraticCurveTo(488,389,332,411); c.quadraticCurveTo(102,434,50,357); c.fillStyle='#b4b9a1'; c.fill(); c.stroke(); c.strokeStyle='#8f9c85'; c.beginPath(); c.moveTo(116,309); c.quadraticCurveTo(219,205,369,267); c.stroke(); }), 1.75, 1.2);
  mesh.position.y=0.35;
  return mesh;
}

export function landscape(): Landscape {
  const root = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120,100), new THREE.MeshBasicMaterial({color:'#c2d39b'}));
  ground.rotation.x=-Math.PI/2; ground.position.z=-10;
  const path=groundPath();root.add(ground,path);
  const forest=new THREE.Group();forest.name='forest-canopy';root.add(forest);
  const forestBackdrop=new THREE.Group();forestBackdrop.name='forest-backdrop';forest.add(forestBackdrop);
  const treeMap=treeTexture();
  for(let layer=0;layer<3;layer++) {
    for(let i=0;i<10;i++) {
      const height=9+((i*3+layer)%5);
      const tree=card(treeMap,height/2,height);
      tree.position.set((i-4.5)*3.9+(layer%2)*1.4,height/2,-7-layer*7);
      tree.material = (tree.material as THREE.MeshBasicMaterial).clone();
      (tree.material as THREE.MeshBasicMaterial).color.set(['#ffffff','#d4dfbe','#b9d0ad'][layer]);
      forestBackdrop.add(tree);
    }
  }
  for(const x of [-11,-8.2,8.6,11]) {
    const tree=card(treeMap,6.5,13); tree.position.set(x,5.2,2); forest.add(tree);
  }
  const grassMap=grassTexture();
  for(let i=0;i<30;i++) {
    const grass=card(grassMap,0.7+(i%3)*0.18,0.75);
    grass.position.set(-11+((i*3.91)%22),0.32,-5+((i*1.7)%10));
    if(Math.abs(grass.position.x)<4.5&&grass.position.z>0) grass.position.x+=5;
    root.add(grass);
  }
  const dappleMap=texture((c)=> { for(let i=0;i<18;i++) ellipse(c,30+(i*113)%460,30+(i*79)%460,30+(i%4)*12,12+(i%3)*8,'#fff6c5',false); });
  const dapple=card(dappleMap,25,20); dapple.rotation.x=-Math.PI/2; dapple.position.set(0,0.018,-2); (dapple.material as THREE.MeshBasicMaterial).opacity=0.26; root.add(dapple);
  const features:Record<string,THREE.Object3D>={};
  const crumbs=new THREE.Group();
  for(let i=0;i<9;i++) { const bit=new THREE.Mesh(new THREE.DodecahedronGeometry(0.07+(i%3)*0.018,0),new THREE.MeshBasicMaterial({color:'#b58a5f'})); bit.position.set(Math.sin(i*2)*0.7,0.08,-i*0.65); crumbs.add(bit); }
   features.crumbs=crumbs; root.add(crumbs);
  const acorn=card(texture((c)=>{ ellipse(c,256,280,128,157,'#c49a6c'); ellipse(c,256,162,153,66,'#947652'); c.beginPath(); c.moveTo(256,96); c.quadraticCurveTo(252,44,285,41); c.stroke(); }),0.6,0.7); acorn.position.set(1.8,0.3,-1.4); crumbs.add(acorn);features.acorn=acorn;
  const waterfall=new THREE.Group();
  const cliff=card(texture((c)=> {
    c.beginPath(); c.moveTo(30,500); c.lineTo(48,180); c.quadraticCurveTo(90,83,190,91); c.lineTo(219,33); c.lineTo(347,46); c.lineTo(450,137); c.lineTo(494,506); c.closePath(); c.fillStyle='#9fa994'; c.fill(); c.stroke();
    for(let i=0;i<5;i++) { c.strokeStyle='#889680'; c.beginPath(); c.moveTo(80+i*90,180); c.lineTo(55+i*94,449); c.stroke(); }
    c.fillStyle='#afd3cc'; c.beginPath(); c.moveTo(218,55); c.lineTo(338,58); c.bezierCurveTo(316,236,349,346,369,500); c.lineTo(196,500); c.bezierCurveTo(234,303,202,181,218,55); c.fill();
    c.strokeStyle='#eef7e2'; c.lineWidth=7;
    for(let i=0;i<5;i++) { c.beginPath(); c.moveTo(230+i*23,83); c.bezierCurveTo(213+i*27,220,260+i*10,280,222+i*29,470); c.stroke(); }
    for(let i=0;i<9;i++) ellipse(c,175+i*27,492,40,18,'#e5eed5',false);
  }),5.5,5.7); cliff.name='waterfall-cliff';cliff.position.set(3.8,3,-6); waterfall.add(cliff);
  const riverShape=new THREE.Shape(),outline=riverOutline();outline.forEach(([x,z],i)=>{if(i===0)riverShape.moveTo(x,-z);else riverShape.lineTo(x,-z);});riverShape.closePath();
  const river=new THREE.Mesh(new THREE.ShapeGeometry(riverShape),new THREE.MeshBasicMaterial({color:'#9dcfc9',side:THREE.DoubleSide}));river.name='curved-river';river.rotation.x=-Math.PI/2;river.position.y=0.045;waterfall.add(river);
  const bank=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(outline.map(([x,z])=>new THREE.Vector3(x,0.06,z))),new THREE.LineBasicMaterial({color:'#6d9280'}));waterfall.add(bank);
  const rippleMap=texture(c=>{c.strokeStyle='#edf7e6';c.lineWidth=7;for(let i=0;i<4;i++){c.beginPath();c.ellipse(256,90+i*100,130,20,0,0,Math.PI);c.stroke();}});
  const ripples=card(rippleMap,2.1,1.5);ripples.rotation.x=-Math.PI/2;ripples.position.set(3.5,0.065,-3.2);waterfall.add(ripples);
  for(const z of [0.05,-3.05]) { const r=rock();r.position.set(0,0.27,z);waterfall.add(r); }
  const water=new THREE.Group();
  const streakMap=texture((c)=> {c.strokeStyle='#f5f8e9'; c.lineWidth=9; c.beginPath(); c.moveTo(230,80); c.quadraticCurveTo(205,280,260,440); c.stroke();});
  for(let i=0;i<7;i++) {const s=card(streakMap,0.4,1.4); s.position.set(3.18+(i%4)*0.42,1.5+(i%3)*1.3,-5.94); water.add(s); }
  waterfall.add(water); features.waterfall=waterfall; root.add(waterfall);
  const bridge=leaf();bridge.name='river-leaf'; bridge.rotation.x=-Math.PI/2; bridge.rotation.z=-0.07; bridge.position.set(bridgeSource.x,0.1,bridgeSource.z); bridge.userData.target='leaf'; waterfall.add(bridge);
  const landing=rock(); landing.position.set(0,0.36,-3.05);  waterfall.add(landing); features.landing=landing;
  const home=cottage(); home.name='clearing-cottage';home.position.set(-4.3,0,-1.4); home.scale.setScalar(1.24); features.home=home; root.add(home);
  const clue=card(texture((c)=> { c.fillStyle='#fff1cc'; c.beginPath(); c.roundRect(84,62,350,390,14); c.fill(); c.stroke(); c.fillStyle='#dda6a8'; c.fillRect(130,188,250,175); c.strokeRect(130,188,250,175); c.fillStyle='#fff4df'; for(let y=0;y<3;y++) for(let x=0;x<4;x++) if((x+y)%2===0)c.fillRect(130+x*62.5,188+y*58,62.5,58); c.strokeStyle='#92a570'; c.beginPath(); c.moveTo(180,118); c.lineTo(205,154); c.lineTo(337,105); c.stroke(); }),1,1.1); clue.position.set(2,0.65,-0.7); clue.rotation.z=-0.18;  features.clue=clue; root.add(clue);
  const mound=card(texture((c)=> { ellipse(c,256,349,224,105,'#bd9d75'); for(let i=0;i<14;i++) ellipse(c,80+(i*77)%350,306+(i*39)%105,9,6,'#a58a63',false); ellipse(c,224,254,43,27,'#d7a0a0'); ellipse(c,294,254,43,27,'#d7a0a0'); }),3.3,1.3); mound.position.set(0,0.28,-0.5); mound.userData.target='dig';features.mound=mound; root.add(mound);
  const spade=shovel(); spade.position.set(1.55,0.7,-0.35); spade.rotation.z=-0.4; spade.userData.target='dig';features.shovel=spade; root.add(spade);
  const brush=card(texture(c=>{c.fillStyle='#c6a076';c.beginPath();c.roundRect(215,40,80,300,22);c.fill();c.stroke();c.fillStyle='#efe0b5';c.beginPath();c.roundRect(135,295,240,155,25);c.fill();c.stroke();c.lineWidth=4;for(let i=0;i<6;i++){c.beginPath();c.moveTo(159+i*37,335);c.lineTo(159+i*37,445);c.stroke();}}),0.38,0.7);features.brush=brush;brush.visible=false;root.add(brush);
  const gift=tin();gift.root.name='keepsake-tin'; gift.root.position.set(0,0,-0.7); gift.root.userData.target='tin'; root.add(gift.root);
  const birthdayCake=cake(); birthdayCake.name='birthday-cake';birthdayCake.userData.target='candle';birthdayCake.position.set(0,0.6,-0.45); root.add(birthdayCake);
  const cloth=card(texture((c)=> {c.fillStyle='#e0a7a5'; c.beginPath(); c.roundRect(9,9,494,494,20); c.fill(); c.stroke(); c.fillStyle='#fff0d7'; for(let y=0;y<7;y++)for(let x=0;x<7;x++)if((x+y)%2===0)c.fillRect(15+x*69,15+y*69,69,69);}),7.6,4.8); cloth.name='picnic-cloth';cloth.renderOrder=-10;cloth.rotation.x=-Math.PI/2; cloth.position.set(0,0.035,0); features.cloth=cloth; root.add(cloth);
  const folded=card(texture(c=>{c.fillStyle='#dfa6a4';c.beginPath();c.roundRect(36,130,440,260,24);c.fill();c.stroke();c.fillStyle='#fff0d7';for(let y=0;y<4;y++)for(let x=0;x<7;x++)if((x+y)%2===0)c.fillRect(42+x*61,136+y*61,61,61);c.strokeStyle='#a66f70';c.beginPath();c.moveTo(45,338);c.lineTo(464,338);c.stroke();}),2.15,1.3);folded.name='folded-picnic-cloth';folded.position.set(-4.7,0.65,0.6);folded.userData.target='cloth';features.folded=folded;root.add(folded);
  const confetti=new THREE.Group();confetti.name='birthday-confetti';for(let i=0;i<48;i++){const bit=new THREE.Mesh(new THREE.PlaneGeometry(0.16+(i%5)*0.018,0.18+(i%4)*0.014),new THREE.MeshBasicMaterial({color:['#d89eac','#edce7e','#97bbad','#fff4dc'][i%4],side:THREE.DoubleSide,transparent:true,depthWrite:false}));confetti.add(bit);}features.confetti=confetti;root.add(confetti);
  const sparkles=new THREE.Group();sparkles.name='cake-reveal-sparkles';for(let i=0;i<12;i++){const s=star();s.scale.setScalar(0.25+(i%3)*0.04);sparkles.add(s);}features.sparkles=sparkles;root.add(sparkles);
  const stars=Array.from({length:5},(_,i)=>{const s=star();s.position.set(-4.6+i*0.42,0.45+(i%2)*0.2,-0.9);s.userData.toy='stars';root.add(s);return s;});
  const toyLeaf=leaf();toyLeaf.scale.setScalar(0.28);toyLeaf.position.set(-8.6,0.2,0.4);toyLeaf.rotation.x=-0.7;toyLeaf.userData.toy='leaf';root.add(toyLeaf);
  const constellation=card(texture((c)=>{c.strokeStyle='#fff1bc';c.lineWidth=5;c.beginPath();c.moveTo(58,414);c.lineTo(58,224);c.lineTo(454,224);c.lineTo(454,414);c.closePath();c.moveTo(256,224);c.lineTo(256,56);c.stroke();}),2.4,1.7);constellation.position.set(0,3.05,-0.25);features.constellation=constellation;constellation.visible=false;root.add(constellation);
  const meadow=new THREE.Group();meadow.name='open-meadow';root.add(meadow);
  const rolling=meadowTerrain();meadow.add(rolling);features.rolling=rolling;
  for(const x of [-9,8.5]){const tree=card(treeMap,1.2,2.4);tree.position.set(x,1.05,-10);meadow.add(tree);}
  const cloudMap=texture(c=>{for(const [x,y,r] of [[100,290,75],[190,230,100],[290,220,130],[390,290,100]])ellipse(c,x,y,r,r*0.7,'#fff9e8',false);});
  for(let i=0;i<4;i++){const cloud=card(cloudMap,6+i%2*2,3);cloud.position.set(-10+i*7,3.4+(i%2)*0.7,-8-i*0.3);meadow.add(cloud);}
  const keepsake=card(texture(c=>{c.fillStyle='#fff4d9';c.beginPath();c.roundRect(48,100,416,304,18);c.fill();c.stroke();c.beginPath();c.moveTo(52,109);c.lineTo(256,281);c.lineTo(461,109);c.moveTo(52,399);c.lineTo(208,255);c.moveTo(461,399);c.lineTo(305,255);c.stroke();ellipse(c,256,273,41,39,'#dca7aa');c.fillStyle='#fff3d5';c.beginPath();c.moveTo(256,295);c.bezierCurveTo(205,265,243,242,256,261);c.bezierCurveTo(270,242,306,265,256,295);c.fill();}),1.9,1.45);keepsake.name='birthday-letter';keepsake.position.set(6.8,2.05,0.12);keepsake.renderOrder=6;keepsake.userData.target='letter';features.keepsake=keepsake;root.add(keepsake);
  const wish=card(texture(c=>{c.fillStyle='#fff1d4';c.beginPath();c.roundRect(25,100,460,300,25);c.fill();c.stroke();c.fillStyle='#6c8064';c.font='bold 38px sans-serif';c.textAlign='center';c.fillText(gameCopy.worldText.leafWish,256,275);}),2.3,1.2);wish.name='leaf-wish';wish.position.set(-8.6,1.65,0.4);features.wish=wish;root.add(wish);
  return {root,features,bridge,water,gift,cake:birthdayCake,shovel:spade,stars,toyLeaf,setScene(scene) {
    const picnic=scene==='picnic'||scene==='freeplay',plains=['meadow','cottage','dig','picnic','freeplay'].includes(scene);
    forestBackdrop.position.z=scene==='waterfall'?-8:0;forestBackdrop.children.forEach(tree=>{tree.renderOrder=scene==='waterfall'?-2:0;});
    forest.visible=!plains;meadow.visible=plains;rolling.visible=scene==='meadow';dapple.visible=!plains;path.visible=scene!=='waterfall'&&scene!=='meadow';waterfall.visible=scene==='waterfall'; home.visible=['cottage','dig','picnic','freeplay'].includes(scene);
    clue.visible=scene==='cottage'; mound.visible=scene==='cottage'||scene==='dig'; spade.visible=scene==='cottage'||scene==='dig';
    crumbs.visible=scene==='trail'||scene==='cottage';cloth.visible=picnic;
    gift.root.visible=scene==='dig'||picnic;birthdayCake.visible=picnic;
    stars.forEach(s=>{s.visible=picnic;});toyLeaf.visible=picnic;
    constellation.visible=false;
    ground.material.color.set('#c2d39b');ground.scale.y=plains?0.5:1;ground.position.z=plains?16:-10;
    keepsake.visible=false;wish.visible=false;folded.visible=false;confetti.visible=false;sparkles.visible=false;
  }};
}
