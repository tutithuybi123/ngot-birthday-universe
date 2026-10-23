import * as THREE from 'three';
import type { AnimationKind, GameAction, GameState, SceneId, ToyId, World, WorldCue, WorldReaction } from '../contracts';
import { companions } from './characters';
import { bridgeCenter,bridgeSource } from './river';
import { landscape } from './landscape';
import { orbit } from './orbit';
import { card, disposeTree, ellipse, smooth, texture } from './resources';
import { crossingPose, digReveal, picnicPreparation, paperStarPose, paperStarRest, scenePoses, tinOpening, walkingPose, type Pose } from './choreography';
import { objectAction, withinObjectTarget, type ObjectTarget } from './interaction';
import { meadowHeight } from './meadow';

interface Beat { kind: AnimationKind; token: number; elapsed: number; duration: number; from: SceneId; departure: Pose[]; cue: string }
const lerp=THREE.MathUtils.lerp;
const between=(p:number,a:number,b:number):number=>smooth((p-a)/(b-a));
const durations:Record<AnimationKind,number>={enter:2,travel:2.6,placeLeaf:0.85,cross:4.9,dig:6.4,preparePicnic:5.8,celebrate:4.8,openTin:2.3};
const reducedDurations:Record<AnimationKind,number>={enter:0.9,travel:0.9,placeLeaf:0.4,cross:2.5,dig:3,preparePicnic:2.5,celebrate:1.5,openTin:1.2};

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
  let down:{x:number;y:number;pointerId:number}|null=null;

  function show(id:SceneId):void {
    displayed=id;camera.lookAt(0,id==='orbit'?2.3:id==='meadow'?1.35:['cottage','dig','picnic','freeplay'].includes(id)?1:1.35,0);space.root.visible=id==='orbit';woods.root.visible=id!=='orbit';
    const color=id==='orbit'?'#263747':['meadow','cottage','dig','picnic','freeplay'].includes(id)?'#b9dded':'#b9d0ad';scene.background=new THREE.Color(color);scene.fog=id==='orbit'?null:new THREE.Fog(color,24,55);
    woods.setScene(id);space.globe.scale.setScalar(1);resize();
  }
  function resize():void {
    const w=Math.max(1,container.clientWidth),h=Math.max(1,container.clientHeight),ratio=w/h,v=Math.max(['cottage','dig','picnic','freeplay'].includes(displayed)?11.6:8.1,15.5/ratio);renderer.setSize(w,h,false);
    camera.left=-v*ratio/2;camera.right=-camera.left;camera.top=v/2;camera.bottom=-camera.top;camera.updateProjectionMatrix();curtain.scale.set(v*ratio*1.1,v*1.1,1);
  }
  function cue(key:string,text:string,speaker?:WorldCue['speaker'],music?:WorldCue['music']):void {
    if(!beat||beat.cue===key)return;beat.cue=key;present({token:beat.token,text,speaker,scene:displayed,...(music?{music}:{})});
  }
  function update(next:Readonly<GameState>):void {
    const previous=state,rehydrating=previous===null;state=next;if(previous&&next.paused)return;
    if(rehydrating){show(next.animation?.kind==='enter'?'orbit':next.scene);renderPose();}
    if(next.animation&&(next.animation.kind==='dig'||next.animation.kind==='preparePicnic'||next.animation.kind==='openTin')&&displayed!==next.scene){show(next.scene);curtain.visible=false;}
    if(next.animation&&next.animation.token!==beat?.token&&!finished.has(next.animation.token)){
      const duration=(next.reducedMotion?reducedDurations:durations)[next.animation.kind];
      beat={...next.animation,elapsed:rehydrating&&next.animation.kind==='travel'?duration*0.5:0,duration,from:displayed,departure:cast.map(actor=>[actor.root.position.x,actor.root.position.y-(displayed==='meadow'?meadowHeight(actor.root.position.x,actor.root.position.z):0),actor.root.position.z]),cue:''};
    }
    if(!next.animation){beat=null;if(next.scene!==displayed){show(next.scene);curtain.visible=false;}if(previous?.scene!==next.scene)toys.clear();}
    if(!next.paused||rehydrating)renderPose();
  }
  function renderPose():void {
    if(!state)return;
    const picnic=displayed==='picnic'||displayed==='freeplay',revealed=(displayed==='dig'||picnic)&&state.cakeRevealed;
    let poses=scenePoses(displayed,state.leaf==='crossed',revealed);
    const scales=[1,1,1],leans=[0,0,0],backViews=[false,false,false],turnWidths=[1,1,1],p=beat?Math.min(beat.elapsed/beat.duration,1):0,step=state.reducedMotion?0:0.018;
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
    const preparation=picnicPreparation(state.picnicPrepared?1:0);woods.features.cloth.visible=picnic&&state.picnicPrepared;woods.features.folded.visible=(displayed==='dig'||picnic)&&state.cakeRevealed&&!state.picnicPrepared&&!beat;woods.features.cloth.scale.set(...preparation.clothScale);woods.features.folded.position.set(-4.7,0.65,0.6);woods.features.folded.scale.setScalar(1);
    if(picnic&&state.picnicPrepared){woods.gift.lid.position.set(0,1.32,0.06);woods.gift.lid.renderOrder=4;}
    if(picnic){woods.cake.position.set(...preparation.cakePosition);woods.cake.scale.setScalar(preparation.cakeScale);}
    const candle=woods.cake.getObjectByName('candle'),flame=woods.cake.getObjectByName('flame');if(candle)candle.visible=picnic&&state.picnicPrepared;if(flame){flame.visible=!state.candleBlown;flame.scale.set(1,1,1);}
    woods.shovel.position.set(revealed?3.5:1.6,revealed?0.95:1.1,0.34);woods.shovel.rotation.z=revealed?-0.65:-0.42;
    woods.features.brush.visible=false;
    woods.features.acorn.position.set(1.8,0.3,-1.4);woods.features.acorn.rotation.z=0;
    woods.gift.root.children[0].renderOrder=3;woods.gift.lid.renderOrder=picnic&&state.picnicPrepared?4:revealed?0:4;
    woods.cake.children.forEach(child=>{child.renderOrder=revealed?5:2;});
    woods.stars.forEach((s,i)=>{s.position.set(...paperStarRest(i));s.rotation.z=0;});woods.toyLeaf.position.set(-8.6,0.2,0.4);woods.toyLeaf.rotation.z=0;woods.features.constellation.visible=false;woods.features.keepsake.visible=false;woods.features.keepsake.position.set(6.8,2.05,0.12);woods.features.keepsake.scale.setScalar(1);woods.features.wish.visible=false;woods.features.confetti.visible=false;woods.features.sparkles.visible=revealed&&(!beat||beat.kind!=='dig');
    woods.stars.forEach(s=>{s.visible=picnic&&Boolean(state?.picnicPrepared);});
    if(picnic&&state.letter!=='hidden'){const opened=tinOpening(1);woods.gift.lid.position.set(...opened.lid);woods.gift.lid.renderOrder=0;woods.features.keepsake.visible=true;}
    if(beat?.kind==='enter'||beat?.kind==='travel'){
      const departing=displayed===beat.from&&p<0.5;
      poses=(departing?beat.departure:poses).map((resting,i)=>{const sample=walkingPose(i,p,resting,departing);backViews[i]=sample.back;leans[i]=state?.reducedMotion?0:sample.lean;sample.position[1]+=state?.reducedMotion?0:sample.lift;return sample.position;});
      cue(departing?'depart':'arrive',beat.kind==='enter'?'Mình ghé khu rừng nhé.':'Mình cùng đi nhé.',beat.kind==='enter'?undefined:'hachiware');
      if(beat.from==='trail'&&departing){const nudge=between(p,0.08,0.3);woods.features.acorn.position.x=1.8+nudge*1.1;woods.features.acorn.rotation.z=-nudge*2;}
      const cover=p<0.38?0:p<0.49?between(p,0.38,0.49):p<0.6?1:1-between(p,0.6,0.73);curtain.visible=cover>0;curtainMaterial.opacity=cover;curtainMaterial.color.set(beat.from==='waterfall'?'#d7eee4':'#ffffff');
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
      woods.features.sparkles.visible=p>=0.78;
      if(!state.reducedMotion&&p>0.88)poses[2][1]=Math.sin(between(p,0.88,1)*Math.PI)*0.08;
      if(p<0.58)cue('digging','Nhẹ tay thôi, Usagi.','hachiware');
      else if(p<0.78)cue('cleaning','Để tớ phủi sạch…','chiikawa');
      else cue('surprise','Bất ngờ chưa… một chiếc bánh dành cho Ngọt!','hachiware','birthday');
    }
    if(beat?.kind==='preparePicnic'){
      const preparation=picnicPreparation(p),carry=between(p,0.12,0.28);woods.features.folded.visible=p<0.3;woods.features.folded.position.set(lerp(-4.7,0,carry),0.65+Math.sin(carry*Math.PI)*0.4,lerp(0.6,0,carry));woods.features.folded.scale.setScalar(1-between(p,0.26,0.3)*0.7);woods.features.cloth.visible=p>=0.26;poses[0][0]=-1.9-between(p,0,0.12)*1.9*(1-between(p,0.12,0.32));woods.features.cloth.scale.set(...preparation.clothScale);woods.cake.visible=true;woods.cake.position.set(...preparation.cakePosition);woods.cake.scale.setScalar(preparation.cakeScale);if(candle)candle.visible=p>=0.88;
      const carryTin=between(p,0.18,0.53),returnFriend=between(p,0.6,0.85);woods.gift.root.position.x=6.8*carryTin;poses[1]=[1.8+6.8*carryTin*(1-returnFriend),0,lerp(0.6,-1.7,between(p,0,0.16))*(1-between(p,0.85,0.96))+0.6*between(p,0.85,0.96)];backViews[1]=p<0.85;poses[0][0]+=Math.sin(between(p,0.64,0.92)*Math.PI)*0.35;
      if(!state.reducedMotion){const walking=(p>0&&p<0.16)||(p>0.18&&p<0.53)||(p>0.6&&p<0.96),stride=Math.sin(p*Math.PI*22);if(walking){poses[1][1]=Math.abs(stride)*0.018;leans[1]=stride*0.016;}const clothWalk=p<0.32;if(clothWalk){const clothStride=Math.sin(p*Math.PI*20);poses[0][1]=Math.abs(clothStride)*0.018;leans[0]=clothStride*0.016;}}
      const close=between(p,0,0.35);woods.gift.lid.position.set(lerp(-2.4,0,close),lerp(0.16,1.32,close),lerp(-0.7,0.06,close));woods.gift.lid.renderOrder=close>0.8?4:0;
      cue('preparing','Trải khăn ra, rồi đặt bánh thật ngay ngắn.','chiikawa');
    }
    if(beat?.kind==='celebrate'){
      if(flame){flame.visible=p<0.18;flame.scale.set(1+between(p,0,0.18)*0.35,1-between(p,0,0.18)*0.75,1);}
      const cheer=between(p,0.25,0.85);scales[0]=1+Math.sin(cheer*Math.PI)*0.018;scales[1]=1+Math.sin(cheer*Math.PI)*0.018;
      if(!state.reducedMotion){const hop=p<0.63?between(p,0.32,0.61):between(p,0.64,0.91);poses[2][1]=Math.sin(hop*Math.PI)*(p<0.63?0.32:0.18);leans[2]=Math.sin(cheer*Math.PI*2)*0.04;}
      const lift=between(p,0.25,0.6);woods.stars.forEach((s,i)=>{const base=paperStarRest(i);s.position.set(base[0],base[1]+Math.sin(lift*Math.PI)*(0.65+i*0.08),base[2]);s.rotation.z=Math.sin(lift*Math.PI)*(i-2)*0.12;});
      woods.features.confetti.visible=p>=0.2&&p<0.99&&!state.reducedMotion;
      woods.features.confetti.children.forEach((bit,i)=>{const seed=(Math.sin((i+1)*12.9898)*43758.5453+50000)%1,variation=(Math.sin((i+1)*78.233)*19642.349+30000)%1,start=0.2+seed*0.18,end=0.82+variation*0.17,t=Math.max(0,Math.min(1,(p-start)/(end-start))),direction=i%2?-1:1;bit.visible=p>=start&&p<=end;bit.position.set(direction*(5.6+seed*0.45-Math.sin(t*Math.PI)*(4.9-variation*2.2)),3.5+seed*0.3+Math.sin(t*Math.PI)*(2.2+variation*0.8)-t*0.55,0.8+variation*0.6);bit.rotation.z=t*(i%2?8:-7)+i;const material=(bit as THREE.Mesh).material as THREE.MeshBasicMaterial;material.opacity=between(t,0,0.04)*(1-between(t,0.78,1));});
      cue(p<0.25?'wish':'birthday',p<0.25?'Ngọt nhắm mắt ước một điều nhé…':'Chúc mừng sinh nhật Ngọt!','hachiware');
    }
    if(beat?.kind==='openTin'){
      const opened=tinOpening(p);woods.gift.lid.position.set(...opened.lid);woods.gift.lid.renderOrder=p>0.15?0:4;woods.features.keepsake.visible=opened.visible;woods.features.keepsake.position.set(...opened.letter);woods.features.keepsake.scale.setScalar(opened.letterScale);
      cue(p<0.42?'open-tin':'found-letter',p<0.42?'Trong hộp còn gì kìa…':'Một bức thư! Ngọt mở ra xem nhé.','hachiware');
    }
    toys.forEach((time,toy)=>{
      const t=Math.min(time/(state?.reducedMotion?1.5:3.6),1),e=Math.sin(t*Math.PI),motion=state?.reducedMotion?0.2:1,i=cast.findIndex(actor=>actor.id===toy);
      if(i===0)scales[0]=1+e*0.025*motion;
      if(i===1){scales[1]=1+e*0.018*motion;poses[1][0]+=Math.sin(t*Math.PI*2)*0.08*motion;}
      if(i===2)poses[2][1]+=e*0.13*motion;
      if(toy==='leaf'){const lift=between(t,0,0.4);woods.toyLeaf.position.set(-8.6,0.2+lift*0.65,0.4);woods.toyLeaf.rotation.z=Math.sin(lift*Math.PI)*0.15;woods.features.wish.visible=t>=0.2;}
      if(toy==='stars'){woods.features.constellation.visible=t>=0.9;woods.stars.forEach((s,j)=>{s.position.set(...paperStarPose(j,t));});}
    });
    woods.features.sparkles.children.forEach((sparkle,i)=>{const angle=i*Math.PI*2/12;const sway=state?.reducedMotion?0:Math.sin(elapsed*1.7+i)*0.08;sparkle.position.set(Math.cos(angle)*1.7,1.65+Math.sin(angle)*1.25+sway,1.25);sparkle.rotation.z=elapsed*0.08;});
    woods.cake.children[0].position.y=(0.025-woods.cake.position.y)/woods.cake.scale.y;
    poses.forEach((pose,i)=>{const floor=displayed==='meadow'?meadowHeight(pose[0],pose[2]):0;cast[i].root.position.set(pose[0],pose[1]+floor,pose[2]);cast[i].root.children[0].position.y=0.025-pose[1];cast[i].root.children[0].scale.set(0.85*(1-pose[1]*0.2),0.35*(1-pose[1]*0.2),1);cast[i].sprite.material.rotation=leans[i];cast[i].sprite.material.map=backViews[i]?cast[i].back:cast[i].front;cast[i].sprite.scale.set(cast[i].height*247/[273,277,357][i]*scales[i]*turnWidths[i],cast[i].height*scales[i],1);});
  }
  function playToy(toy:ToyId):void{
    if(state?.scene!=='freeplay'||state.paused||[...toys.values()].some(time=>time<(state?.reducedMotion?1.5:3.6)))return;
    if(toy==='tin'){const action=objectAction(state,'tin')??objectAction(state,'letter');if(action)emit(action);return;}
    toys.clear();toys.set(toy,0);
    const reactions:Record<ToyId,WorldReaction>={chiikawa:{toy,text:'Tớ cất khoảnh khắc này vào tim nhé.',speaker:'chiikawa'},hachiware:{toy,text:'Lần sau mình lại cùng nhau đi chơi nhé!',speaker:'hachiware'},usagi:{toy,text:'Ura! Một cú nhảy dành riêng cho Ngọt!',speaker:'usagi'},stars:{toy,text:'Năm ngôi sao ghép thành chiếc bánh kỷ niệm của Ngọt.',speaker:'hachiware'},leaf:{toy,text:'Chiếc lá nâng lời chúc: Ngọt luôn vui nhé!',speaker:'chiikawa'},tin:{toy,text:'Trong hộp còn một lời nhắn: Cảm ơn Ngọt đã đến!',speaker:'hachiware'}};
    react(reactions[toy]);renderPose();
  }
  function onDown(event:PointerEvent):void{if(event.isPrimary===false||(event.button!==undefined&&event.button!==0))return;down={x:event.clientX,y:event.clientY,pointerId:event.pointerId};}
  function onCancel():void{down=null;}
  function hitsTarget(objects:THREE.Object3D[],event:PointerEvent,rect:DOMRect):boolean{
    if(objects.length===0)return false;scene.updateMatrixWorld(true);const bounds=new THREE.Box3(),xs:number[]=[],ys:number[]=[];objects.forEach(object=>bounds.expandByObject(object));
    for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const point=new THREE.Vector3(x,y,z).project(camera);xs.push(rect.left+(point.x+1)*rect.width/2);ys.push(rect.top+(1-point.y)*rect.height/2);}
    return withinObjectTarget({left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)},event.clientX,event.clientY);
  }
  function onUp(event:PointerEvent):void{
    if(!down||event.pointerId!==down.pointerId||!state||state.paused||beat||lost){down=null;return;}const d=Math.hypot(event.clientX-down.x,event.clientY-down.y);down=null;if(d>10||performance.now()-lastTap<260)return;lastTap=performance.now();
    const r=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);
    const hits=raycaster.intersectObjects([space.root,woods.root],true);
    const visible=(object:THREE.Object3D):boolean=>{let node:THREE.Object3D|null=object;while(node){if(!node.visible)return false;node=node.parent;}return true;};
    for(const hit of hits){if(!visible(hit.object))continue;let node:THREE.Object3D|null=hit.object;while(node){if(node.userData.target){const action=objectAction(state,node.userData.target as ObjectTarget);if(action){event.preventDefault();emit(action);return;}}node=node.parent;}}
    const leafAction=objectAction(state,'leaf');
    if(leafAction&&displayed==='waterfall'&&visible(woods.bridge)&&hitsTarget([woods.bridge],event,r)){event.preventDefault();emit(leafAction);return;}
    if(state.phase==='freeplay')for(const hit of hits){if(!visible(hit.object))continue;let node:THREE.Object3D|null=hit.object;while(node){if(node.userData.toy){event.preventDefault();playToy(node.userData.toy as ToyId);return;}node=node.parent;}}
    if(state.phase==='freeplay')for(const [toy,objects] of [['stars',woods.stars.filter(visible)],['leaf',visible(woods.toyLeaf)?[woods.toyLeaf]:[]]] as const){if(hitsTarget([...objects],event,r)){event.preventDefault();playToy(toy);return;}}

  }
  function onLost(event:Event):void{event.preventDefault();lost=true;emit({type:'pause'});container.dispatchEvent(new CustomEvent('worldcontextlost',{bubbles:true}));}
  function onRestored():void{lost=false;last=performance.now();container.dispatchEvent(new CustomEvent('worldcontextrestored',{bubbles:true}));}
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',onCancel);renderer.domElement.addEventListener('webglcontextlost',onLost);renderer.domElement.addEventListener('webglcontextrestored',onRestored);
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
  return{update,resize,playToy,dispose(){alive=false;renderer.setAnimationLoop(null);renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onCancel);renderer.domElement.removeEventListener('webglcontextlost',onLost);renderer.domElement.removeEventListener('webglcontextrestored',onRestored);cast.forEach(actor=>{(actor.sprite.material.map===actor.front?actor.back:actor.front).dispose();});disposeTree(scene);renderer.dispose();renderer.domElement.remove();}};
}
