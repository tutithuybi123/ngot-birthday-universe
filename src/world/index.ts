import * as THREE from 'three';
import type { AnimationKind, GameAction, GameState, SceneId, ToyId, World, WorldCue, WorldReaction } from '../contracts';
import { companions } from './characters';
import { bridgeCenter,bridgeSource } from './river';
import { landscape } from './landscape';
import { orbit } from './orbit';
import { card, disposeTree, ellipse, smooth, texture } from './resources';
import { crossingPose, digReveal, picnicPreparation, scenePoses, type Pose } from './choreography';

interface Beat { kind: AnimationKind; token: number; elapsed: number; duration: number; from: SceneId; departure: Pose[]; cue: string }
const lerp=THREE.MathUtils.lerp;
const between=(p:number,a:number,b:number):number=>smooth((p-a)/(b-a));
const starRest=(i:number):Pose=>[-4.6+i*0.42,0.45+(i%2)*0.2,-0.9];
const starCake:Pose[]=[[-1,2.5,-0.2],[-1,3.15,-0.2],[1,3.15,-0.2],[1,2.5,-0.2],[0,3.8,-0.2]];
const durations:Record<AnimationKind,number>={enter:1.6,travel:1.5,placeLeaf:0.65,cross:3.9,dig:5,preparePicnic:3.8,celebrate:2.2};
const reducedDurations:Record<AnimationKind,number>={enter:0.9,travel:0.9,placeLeaf:0.4,cross:2.5,dig:3,preparePicnic:2.5,celebrate:0.9};

export async function createWorld(container:HTMLElement,emit:(action:GameAction)=>void,present:(cue:WorldCue)=>void=()=>{},react:(reaction:WorldReaction)=>void=()=>{}):Promise<World> {
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'low-power'});
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
  renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
  renderer.domElement.setAttribute('aria-label','Thế giới của Ngọt và ba người bạn');container.append(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-8,8,4.5,-4.5,0.1,120);
  camera.position.set(0,7.7,18);scene.add(camera);
  const woods=landscape(),space=orbit();scene.add(woods.root,space.root);
  let cast:Awaited<ReturnType<typeof companions>>;
  try{cast=await companions();}catch(error){disposeTree(scene);renderer.dispose();renderer.domElement.remove();throw error;}
  cast.forEach(actor=>{actor.sprite.userData.toy=actor.id;woods.root.add(actor.root);});
  const curtain=card(texture(c=>{c.fillStyle='#a7c48c';c.fillRect(0,0,512,512);for(let i=0;i<20;i++)ellipse(c,(i*117)%512,(i*79)%512,110,80,['#99b780','#b5cc95','#c6d6a5'][i%3]);}),1,1);
  curtain.position.z=-1;curtain.renderOrder=1000;const curtainMaterial=curtain.material as THREE.MeshBasicMaterial;curtainMaterial.depthTest=false;curtain.visible=false;camera.add(curtain);
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),toys=new Map<ToyId,number>(),finished=new Set<number>();
  let state:Readonly<GameState>|null=null,displayed:SceneId='orbit',beat:Beat|null=null;
  let alive=true,lost=false,elapsed=0,last=performance.now(),lastTap=-Infinity;
  let down:{x:number;y:number}|null=null;

  function show(id:SceneId):void {
    displayed=id;camera.lookAt(0,id==='orbit'?2.3:id==='meadow'?1.35:['cottage','dig','picnic','freeplay'].includes(id)?1:1.35,0);space.root.visible=id==='orbit';woods.root.visible=id!=='orbit';
    const color=id==='orbit'?'#263747':['meadow','cottage','dig','picnic','freeplay'].includes(id)?'#b9dded':'#b9d0ad';scene.background=new THREE.Color(color);scene.fog=id==='orbit'?null:new THREE.Fog(color,24,55);
    woods.setScene(id);space.globe.scale.setScalar(1);resize();
  }
  function resize():void {
    const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight),ratio=w/h,v=Math.max(['cottage','dig','picnic','freeplay'].includes(displayed)?11.6:8.1,15.5/ratio);renderer.setSize(w,h,false);
    camera.left=-v*ratio/2;camera.right=-camera.left;camera.top=v/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();curtain.scale.set(v*ratio*1.1,v*1.1,1);
  }
  function cue(key:string,text:string,speaker?:WorldCue['speaker']):void {
    if(!beat||beat.cue===key)return;beat.cue=key;present({token:beat.token,text,speaker,scene:displayed});
  }
  function update(next:Readonly<GameState>):void {
    const previous=state,rehydrating=previous===null;state=next;if(previous&&next.paused)return;
    if(rehydrating){show(next.animation?.kind==='enter'?'orbit':next.scene);renderPose();}
    if(next.animation&&(next.animation.kind==='dig'||next.animation.kind==='preparePicnic')&&displayed!==next.scene){show(next.scene);curtain.visible=false;}
    if(next.animation&&next.animation.token!==beat?.token&&!finished.has(next.animation.token)){
      const duration=(next.reducedMotion?reducedDurations:durations)[next.animation.kind];
      beat={...next.animation,elapsed:rehydrating&&next.animation.kind==='travel'?duration*0.5:0,duration,from:displayed,departure:cast.map(actor=>[actor.root.position.x,actor.root.position.y,actor.root.position.z]),cue:''};
    }
    if(!next.animation){beat=null;if(next.scene!==displayed){show(next.scene);curtain.visible=false;}if(previous?.scene!==next.scene)toys.clear();}
    if(!next.paused||rehydrating)renderPose();
  }
  function renderPose():void {
    if(!state)return;
    const picnic=displayed==='picnic'||displayed==='freeplay',revealed=(displayed==='dig'||picnic)&&state.cakeRevealed;
    let poses=scenePoses(displayed,state.leaf==='crossed',revealed);
    const scales=[1,1,1],backViews=[false,false,false],turnWidths=[1,1,1],p=beat?Math.min(beat.elapsed/beat.duration,1):0,step=state.reducedMotion?0:0.018;
    const turn=(i:number,t:number,away:boolean):void=>{backViews[i]=t<0.5?!away:away;turnWidths[i]=0.12+Math.abs(Math.cos(t*Math.PI))*0.88;};
    woods.bridge.position.set(state.leaf==='placed'||state.leaf==='crossed'?bridgeCenter.x:bridgeSource.x,0.14,state.leaf==='placed'||state.leaf==='crossed'?bridgeCenter.z:bridgeSource.z);
    woods.bridge.rotation.z=state.leaf==='placed'||state.leaf==='crossed'?Math.PI/2:state.leaf==='selected'?-0.2:-0.07;woods.bridge.scale.setScalar(state.leaf==='selected'?1.04:1);
    woods.features.landing.scale.setScalar(state.leaf==='selected'?1.08:1);
    if(beat?.kind==='placeLeaf'){
      const t=smooth(p);woods.bridge.position.set(lerp(bridgeSource.x,bridgeCenter.x,t),0.14+Math.sin(t*Math.PI)*0.12,lerp(bridgeSource.z,bridgeCenter.z,t));woods.bridge.rotation.z=lerp(-0.2,Math.PI/2,t);woods.bridge.scale.setScalar(lerp(1.04,1,t));
      cue('placing-leaf','Đang đặt lá…');
    }
    woods.gift.root.visible=revealed;woods.gift.root.position.set(picnic&&state.picnicPrepared?6.8:0,0,-0.7);woods.gift.root.scale.setScalar(1);
    const settledReveal=digReveal(1);
    woods.gift.lid.position.set(...(revealed?settledReveal.lidPosition:[0,1.32,0.06] as Pose));woods.gift.lid.rotation.z=0;woods.gift.dirt.visible=!revealed;(woods.gift.dirt.material as THREE.MeshBasicMaterial).opacity=1;
    woods.features.mound.scale.setScalar(revealed?0.6:1);woods.cake.visible=picnic||revealed;woods.cake.position.set(...(revealed?settledReveal.cakePosition:[0,0,-0.45] as Pose));woods.cake.scale.setScalar(revealed?settledReveal.cakeScale:1);
    const preparation=picnicPreparation(state.picnicPrepared?1:0);woods.features.cloth.visible=picnic&&state.picnicPrepared;woods.features.cloth.scale.set(...preparation.clothScale);
    if(picnic&&state.picnicPrepared){woods.gift.lid.position.set(0,1.32,0.06);woods.gift.lid.renderOrder=4;}
    if(picnic){woods.cake.position.set(...preparation.cakePosition);woods.cake.scale.setScalar(preparation.cakeScale);}
    const candle=woods.cake.getObjectByName('candle'),flame=woods.cake.getObjectByName('flame');if(candle)candle.visible=picnic&&state.picnicPrepared;if(flame)flame.visible=!state.candleBlown;
    woods.shovel.position.set(revealed?3.5:1.6,revealed?0.95:1.1,0.34);woods.shovel.rotation.z=revealed?-0.65:-0.42;
    woods.features.brush.visible=false;
    woods.features.acorn.position.set(1.8,0.3,-1.4);woods.features.acorn.rotation.z=0;
    woods.gift.root.children[0].renderOrder=3;woods.gift.lid.renderOrder=picnic&&state.picnicPrepared?4:revealed?0:4;
    woods.cake.children.forEach(child=>{child.renderOrder=revealed?5:2;});
    woods.stars.forEach((s,i)=>{s.position.set(...starRest(i));s.rotation.z=0;});woods.toyLeaf.position.set(-8.6,0.2,0.4);woods.toyLeaf.rotation.z=0;woods.features.constellation.visible=false;woods.features.keepsake.visible=false;woods.features.keepsake.position.x=6.8;woods.features.wish.visible=false;
    if(beat?.kind==='enter'||beat?.kind==='travel'){
      const departing=displayed===beat.from&&p<0.5;
      if(departing){poses=beat.departure.map(([x,y,z],i)=>{turn(i,between(p,0,0.12),true);const t=between(p,0.12,i===1?0.27:0.34);return[x+t*(i===1?0.9:0.65),y+Math.abs(Math.sin(t*Math.PI*3+i*0.5))*step,z-t*0.38];});}
      else{poses=poses.map(([x,y,z],i)=>{turn(i,between(p,0.86,1),false);const t=between(p,i===1?0.6:0.64,0.86);return[x-(1-t)*0.65,y+Math.abs(Math.sin(t*Math.PI*3+i*0.5))*step*(1-t),z+(1-t)*0.38];});}
      cue(departing?'depart':'arrive',beat.kind==='enter'?'Mình ghé khu rừng nhé.':'Mình cùng đi nhé.',beat.kind==='enter'?undefined:'hachiware');
      if(beat.from==='trail'&&departing){const nudge=between(p,0.08,0.3);woods.features.acorn.position.x=1.8+nudge*1.1;woods.features.acorn.rotation.z=-nudge*2;}
      const cover=p<0.34?0:p<0.46?between(p,0.34,0.46):p<0.64?1:1-between(p,0.64,0.8);curtain.visible=cover>0;curtainMaterial.opacity=cover;curtainMaterial.color.set(beat.from==='waterfall'?'#d7eee4':'#ffffff');
      if(beat.from==='orbit'&&displayed==='orbit')space.globe.scale.setScalar(1+between(p,0,0.46)*1.5);
    }
    if(beat?.kind==='cross'){
      poses=poses.map((_,i)=>{const sample=crossingPose(i,p);backViews[i]=sample.back;turnWidths[i]=sample.turnWidth;return[sample.position[0],sample.step*step,sample.position[2]];});
      cue('crossing','Từng bạn một, mình qua cầu nhé.','hachiware');
    }
    if(beat?.kind==='dig'){
      const approach=between(p,0,0.15),digging=between(p,0.15,0.43),clean=between(p,0.58,0.73),withdraw=between(p,0.43,0.55),reveal=digReveal(p);
      poses[2]=[lerp(3.3,2.3,approach)+withdraw*1.9,0,0.3];poses[1]=[lerp(-0.9,1.8,between(p,0.34,0.55)),0,lerp(-2.1,-0.65,between(p,0.34,0.55))];poses[0]=[lerp(-3,-1.9,between(p,0.5,0.61)),0,0.3];
      if(p>0.79)poses[1][2]=lerp(-0.65,0.6,between(p,0.79,0.9));
      woods.shovel.position.set(1.6,1.1,0.34);woods.shovel.rotation.z=-0.42+(p>0.15&&p<0.43?Math.sin(digging*Math.PI*6)*0.28:0);
      if(withdraw>0){woods.shovel.position.set(lerp(1.6,3.5,withdraw),lerp(1.1,0.95,withdraw),0.34);woods.shovel.rotation.z=lerp(-0.42,-0.65,withdraw);}
      woods.features.mound.scale.setScalar(1-digging*0.4);woods.gift.root.visible=p>=0.37;
      woods.gift.root.position.y=reveal.tinY;woods.gift.dirt.visible=p<0.73;(woods.gift.dirt.material as THREE.MeshBasicMaterial).opacity=1-clean;
      woods.features.brush.visible=p>=0.58&&p<0.74;woods.features.brush.position.set(poses[0][0]+0.7,1+Math.sin(clean*Math.PI*4)*0.08,-0.55);woods.features.brush.rotation.z=-0.3+Math.sin(clean*Math.PI*4)*0.15;
      woods.gift.lid.position.set(...reveal.lidPosition);woods.gift.lid.rotation.z=reveal.lidRotation;woods.gift.lid.renderOrder=p>0.73?0:4;
      woods.cake.visible=reveal.cakeVisible;woods.cake.position.set(...reveal.cakePosition);woods.cake.scale.setScalar(reveal.cakeScale);woods.cake.children.forEach(child=>{child.renderOrder=reveal.cakeInFront?5:2;});
      if(!state.reducedMotion&&p>0.88)poses[2][1]=Math.sin(between(p,0.88,1)*Math.PI)*0.08;
      if(p<0.58||state.reducedMotion)cue('digging','Nhẹ tay thôi, Usagi.','hachiware');
      else cue('cleaning','Để tớ phủi sạch…','chiikawa');
    }
    if(beat?.kind==='preparePicnic'){
      const preparation=picnicPreparation(p);woods.features.cloth.visible=true;woods.features.cloth.scale.set(...preparation.clothScale);woods.cake.visible=true;woods.cake.position.set(...preparation.cakePosition);woods.cake.scale.setScalar(preparation.cakeScale);if(candle)candle.visible=p>=0.88;
      woods.gift.root.position.x=6.8*between(p,0.05,0.5);
      const close=between(p,0,0.35);woods.gift.lid.position.set(lerp(-2.4,0,close),lerp(0.16,1.32,close),lerp(-0.7,0.06,close));woods.gift.lid.renderOrder=close>0.8?4:0;
      cue('preparing','Trải khăn ra, rồi đặt bánh thật ngay ngắn.','chiikawa');
    }
    if(beat?.kind==='celebrate'){
      if(flame)flame.visible=p<0.25;const t=between(p,0.3,0.9);scales[0]=1+Math.sin(t*Math.PI)*0.018;scales[1]=1+Math.sin(t*Math.PI)*0.015;if(!state.reducedMotion)poses[2][1]=Math.sin(t*Math.PI)*0.1;
      woods.stars.forEach((s,i)=>{const base=starRest(i),arc=Math.sin(t*Math.PI);s.position.set(base[0]+arc*(i-2)*0.35,base[1]+arc*(1.3+i*0.12),base[2]);});cue('birthday','Chúc mừng sinh nhật Ngọt!','hachiware');
    }
    toys.forEach((time,toy)=>{
      const t=Math.min(time/(state?.reducedMotion?1.5:3.6),1),e=Math.sin(t*Math.PI),motion=state?.reducedMotion?0.2:1,i=cast.findIndex(actor=>actor.id===toy);
      if(i===0)scales[0]=1+e*0.025*motion;
      if(i===1){scales[1]=1+e*0.018*motion;poses[1][0]+=Math.sin(t*Math.PI*2)*0.08*motion;}
      if(i===2)poses[2][1]+=e*0.13*motion;
      if(toy==='leaf'){const lift=between(t,0,0.4);woods.toyLeaf.position.set(-8.6,0.2+lift*0.65,0.4);woods.toyLeaf.rotation.z=Math.sin(lift*Math.PI)*0.15;woods.features.wish.visible=t>=0.2;}
      if(toy==='tin'){const open=between(t,0,0.35);woods.gift.lid.position.set(1.4*open,1.32-1.16*open,-0.7*open);woods.gift.lid.rotation.z=0;woods.gift.lid.renderOrder=open>0.2?0:4;woods.features.keepsake.visible=t>=0.35;}
      if(toy==='stars'){const blend=between(t,0,0.35);woods.features.constellation.visible=blend>0.95;woods.stars.forEach((s,j)=>{const a=starRest(j),b=starCake[j];s.position.set(lerp(a[0],b[0],blend),lerp(a[1],b[1],blend)+Math.sin(blend*Math.PI)*0.35,lerp(a[2],b[2],blend));});}
    });
    woods.cake.children[0].position.y=(0.025-woods.cake.position.y)/woods.cake.scale.y;
    poses.forEach((pose,i)=>{cast[i].root.position.set(...pose);cast[i].root.children[0].position.y=0.025-pose[1];cast[i].sprite.material.rotation=0;cast[i].sprite.material.map=backViews[i]?cast[i].back:cast[i].front;cast[i].sprite.scale.set(cast[i].height*247/[273,277,357][i]*scales[i]*turnWidths[i],cast[i].height*scales[i],1);});
  }
  function playToy(toy:ToyId):void{
    if(state?.scene!=='freeplay'||state.paused||[...toys.values()].some(time=>time<(state?.reducedMotion?1.5:3.6)))return;
    toys.clear();toys.set(toy,0);
    const reactions:Record<ToyId,WorldReaction>={chiikawa:{toy,text:'Tớ cất khoảnh khắc này vào tim nhé.',speaker:'chiikawa'},hachiware:{toy,text:'Lần sau mình lại cùng nhau đi chơi nhé!',speaker:'hachiware'},usagi:{toy,text:'Ura! Một cú nhảy dành riêng cho Ngọt!',speaker:'usagi'},stars:{toy,text:'Năm ngôi sao ghép thành chiếc bánh kỷ niệm của Ngọt.',speaker:'hachiware'},leaf:{toy,text:'Chiếc lá nâng lời chúc: Ngọt luôn vui nhé!',speaker:'chiikawa'},tin:{toy,text:'Trong hộp còn một lời nhắn: Cảm ơn Ngọt đã đến!',speaker:'hachiware'}};
    react(reactions[toy]);renderPose();
  }
  function onDown(event:PointerEvent):void{down={x:event.clientX,y:event.clientY};}
  function onUp(event:PointerEvent):void{
    if(!down||!state||state.paused||beat||lost){down=null;return;}const d=Math.hypot(event.clientX-down.x,event.clientY-down.y);down=null;if(d>25||performance.now()-lastTap<260)return;lastTap=performance.now();
    const r=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);
    for(const hit of raycaster.intersectObjects([space.root,woods.root],true)){let n:THREE.Object3D|null=hit.object,visible=true;while(n){if(!n.visible)visible=false;n=n.parent;}if(!visible)continue;n=hit.object;while(n){if(n.userData.toy&&state.scene==='freeplay'){playToy(n.userData.toy as ToyId);return;}if(n.userData.action){const type=n.userData.action as 'primary'|'leafSelect'|'leafPlace';emit({type:type==='leafSelect'&&state.leaf==='placed'?'primary':type});return;}n=n.parent;}}
  }
  function onLost(event:Event):void{event.preventDefault();lost=true;emit({type:'pause'});container.dispatchEvent(new CustomEvent('worldcontextlost',{bubbles:true}));}
  function onRestored():void{lost=false;last=performance.now();container.dispatchEvent(new CustomEvent('worldcontextrestored',{bubbles:true}));}
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('webglcontextlost',onLost);renderer.domElement.addEventListener('webglcontextrestored',onRestored);
  function frame(now:number):void{
    if(!alive)return;const delta=Math.min(Math.max((now-last)/1000,0),0.05);last=now;
    if(state&&!state.paused&&!document.hidden&&!lost){elapsed+=delta;if(!state.reducedMotion){if(displayed==='orbit')space.tick(delta);woods.water.children.forEach((drop,i)=>{drop.position.y=0.7+((4.9-i*0.7-elapsed*2)%4.5+4.5)%4.5;});}
      if(beat){beat.elapsed+=delta;if((beat.kind==='travel'||beat.kind==='enter')&&beat.elapsed/beat.duration>=0.5){const target=beat.kind==='enter'?'forest':state.scene;if(displayed!==target)show(target);}}
      toys.forEach((time,toy)=>{const next=time+delta;toys.set(toy,Math.min(next,state?.reducedMotion?1.5:3.6));});renderPose();
      if(beat&&beat.elapsed>=beat.duration&&!finished.has(beat.token)){const token=beat.token;finished.add(token);beat=null;curtain.visible=false;emit({type:'animationDone',token});}
    }
    if(!lost)renderer.render(scene,camera);
  }
  show('orbit');resize();renderer.setAnimationLoop(frame);
  return{update,resize,playToy,dispose(){alive=false;renderer.setAnimationLoop(null);renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('webglcontextlost',onLost);renderer.domElement.removeEventListener('webglcontextrestored',onRestored);cast.forEach(actor=>{(actor.sprite.material.map===actor.front?actor.back:actor.front).dispose();});disposeTree(scene);renderer.dispose();renderer.domElement.remove();}};
}
