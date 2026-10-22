import * as THREE from 'three';
import type { CharacterId } from '../contracts';
import { shadow } from './resources';

export interface Companion {
  id: CharacterId;
  root: THREE.Group;
  sprite: THREE.Sprite;
  base: THREE.Vector3;
  height: number;
  front: THREE.CanvasTexture;
  back: THREE.CanvasTexture;
}

function backTexture(front:HTMLCanvasElement,id:CharacterId):THREE.CanvasTexture {
  const canvas=document.createElement('canvas');canvas.width=front.width;canvas.height=front.height;
  const ctx=canvas.getContext('2d'),source=front.getContext('2d');
  if(!ctx||!source)throw new Error('Không thể tạo góc nhìn của các bạn.');
  const original=source.getImageData(0,0,front.width,front.height);
  const sample=source.getImageData(123,Math.floor(front.height*0.75),1,1).data;
  const fur=`rgb(${sample[0]},${sample[1]},${sample[2]})`;
  ctx.drawImage(front,0,0);ctx.globalCompositeOperation='source-in';ctx.fillStyle=fur;ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.globalCompositeOperation='source-atop';ctx.strokeStyle='#6b5140';ctx.lineWidth=3;ctx.lineJoin='round';
  if(id==='hachiware'){
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(247,0);ctx.lineTo(247,112);ctx.bezierCurveTo(207,132,176,112,145,126);ctx.bezierCurveTo(109,140,65,118,0,126);ctx.closePath();ctx.fillStyle='#98b9d5';ctx.fill();ctx.stroke();
  }
  const tailY=id==='usagi'?front.height-59:front.height-49;
  ctx.beginPath();ctx.ellipse(125,tailY,id==='usagi'?16:14,13,0,0,Math.PI*2);ctx.fillStyle=id==='hachiware'?'#98b9d5':fur;ctx.fill();ctx.stroke();
  const result=ctx.getImageData(0,0,canvas.width,canvas.height),w=canvas.width,h=canvas.height;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const offset=(y*w+x)*4;result.data[offset+3]=original.data[offset+3];
    if(original.data[offset+3]===0||original.data[offset]>170||original.data[offset+1]>145)continue;
    let edge=false;
    for(let dy=-4;dy<=4&&!edge;dy++)for(let dx=-4;dx<=4;dx++){
      const sx=x+dx,sy=y+dy;
      if(sx<0||sy<0||sx>=w||sy>=h||original.data[(sy*w+sx)*4+3]<20){edge=true;break;}
    }
    if(edge)for(let channel=0;channel<3;channel++)result.data[offset+channel]=original.data[offset+channel];
  }
  ctx.putImageData(result,0,0);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;
}

export async function companions(): Promise<Companion[]> {
  const ids: CharacterId[] = ['chiikawa', 'hachiware', 'usagi'];
  const crops = [273, 277, 357];
  const images = await Promise.all(ids.map(id => new THREE.ImageLoader().loadAsync(`/assets/sprites/${id}.png`)));
  return ids.map((id, i) => {
    const image = images[i];
    const canvas = document.createElement('canvas');
    canvas.width = 247;
    canvas.height = crops[i];
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Không thể hiển thị các bạn.');
    ctx.drawImage(image, 0, 0, 247, crops[i], 0, 0, 247, crops[i]);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const back=backTexture(canvas,id);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
    const height = i === 2 ? 2.72 : 2.24;
    sprite.scale.set(height * 247 / crops[i], height, 1);
    sprite.center.set(0.5, 0);
    const root = new THREE.Group();
    root.add(shadow(0.85, 0.35), sprite);
    const base = new THREE.Vector3((i - 1) * 3, 0, i === 1 ? -0.55 : 0.3);
    root.position.copy(base);
    return { id, root, sprite, base, height,front:map,back };
  });
}
