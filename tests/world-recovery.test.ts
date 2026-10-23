import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import * as THREE from 'three';
import type { AnimationKind,GameAction,GameState,WorldCue,WorldReaction } from '../src/contracts';
import { createInitialState } from '../src/story/progression';
import { bridgeSource,isRiver,riverOutline } from '../src/world/river';
import { createWorld } from '../src/world';

const runtime=vi.hoisted(()=>({renderers:[] as {frame:((time:number)=>void)|null;scene:unknown;domElement:HTMLCanvasElement}[]}));
vi.mock('three',async importOriginal=>{
  const actual=await importOriginal<typeof import('three')>();
  class Renderer {
    domElement=document.createElement('canvas');frame:((time:number)=>void)|null=null;scene:unknown=null;
    constructor(){runtime.renderers.push(this);}
    setPixelRatio():void{}
    setSize():void{}
    setAnimationLoop(frame:((time:number)=>void)|null):void{this.frame=frame;}
    render(scene:unknown):void{this.scene=scene;}
    dispose():void{}
  }
  return {...actual,WebGLRenderer:Renderer};
});

class Canvas extends EventTarget {
  width=512;height=512;style={cssText:''};
  setAttribute():void{}
  remove():void{}
  getBoundingClientRect():{left:number;top:number;width:number;height:number}{return {left:0,top:0,width:844,height:390};}
  getContext():CanvasRenderingContext2D {
    const context=new Proxy({getImageData:(_x:number,_y:number,w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})} as Record<string,unknown>,{get:(target,key)=>target[key as string]??(()=>{}),set:(target,key,value)=>{target[key as string]=value;return true;}});
    return context as unknown as CanvasRenderingContext2D;
  }
}
class Container extends EventTarget {clientWidth=844;clientHeight=390;append():void{}}
const activeState=(kind:AnimationKind):GameState=>({...createInitialState(),scene:kind==='dig'?'dig':kind==='celebrate'||kind==='preparePicnic'?'picnic':'waterfall',phase:'animating',cakeRevealed:kind==='preparePicnic'||kind==='celebrate',leaf:kind==='cross'?'placed':'selected',animation:{kind,token:42},paused:true});

beforeEach(()=>{
  runtime.renderers.length=0;
  vi.stubGlobal('document',{hidden:false,createElement:()=>new Canvas()});vi.stubGlobal('devicePixelRatio',1);
  vi.spyOn(THREE.ImageLoader.prototype,'loadAsync').mockResolvedValue({width:247,height:432} as HTMLImageElement);
});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();});

describe('world recovery orchestration',()=>{
  for(const kind of ['placeLeaf','cross','dig','preparePicnic','celebrate'] as const)it(`restores paused ${kind} on its surface and completes once after resume`,async()=>{
    const actions:GameAction[]=[],cues:WorldCue[]=[];
    const state=activeState(kind),container=new Container() as unknown as HTMLElement;
    const interrupted=await createWorld(container,action=>actions.push(action),cue=>cues.push(cue));
    interrupted.update({...state,paused:false});let beforeLoss=performance.now();
    for(let frame=0;frame<8;frame++){beforeLoss+=50;runtime.renderers[0].frame?.(beforeLoss);}
    const loss=new Event('webglcontextlost',{cancelable:true});runtime.renderers[0].domElement.dispatchEvent(loss);
    expect(loss.defaultPrevented).toBe(true);expect(actions).toEqual([{type:'pause'}]);interrupted.update(state);interrupted.dispose();actions.length=0;cues.length=0;
    const world=await createWorld(container,action=>actions.push(action),cue=>cues.push(cue));
    const renderer=runtime.renderers[1];let clock=performance.now();
    const drive=(frames:number):void=>{for(let i=0;i<frames;i++){clock+=50;renderer.frame?.(clock);}};
    world.update(state);drive(20);
    const graph=renderer.scene as THREE.Scene,roots=graph.children.filter(object=>object instanceof THREE.Group);
    expect(roots[0].visible).toBe(true);expect(roots[1].visible).toBe(false);expect(actions).toHaveLength(0);
    expect(cues.every(cue=>cue.scene===state.scene)).toBe(true);
    const pausedPoses:THREE.Vector3[]=[];roots[0].traverse(object=>{if(object instanceof THREE.Sprite)pausedPoses.push(object.parent!.position.clone());});
    drive(20);const frozen:THREE.Vector3[]=[];roots[0].traverse(object=>{if(object instanceof THREE.Sprite)frozen.push(object.parent!.position.clone());});
    expect(frozen.map((position,i)=>position.distanceTo(pausedPoses[i]))).toEqual([0,0,0]);
    world.update({...state,paused:false});drive(140);
    expect(actions).toEqual([{type:'animationDone',token:42}]);expect(cues.length).toBeGreaterThan(0);expect(cues.every(cue=>cue.scene===state.scene)).toBe(true);
    drive(20);expect(actions).toHaveLength(1);world.dispose();
  });
  it('recovers travel at its masked destination without inventing an orbit departure',async()=>{
    const actions:GameAction[]=[],cues:WorldCue[]=[];
    const world=await createWorld(new Container() as unknown as HTMLElement,action=>actions.push(action),cue=>cues.push(cue));
    const state:GameState={...activeState('travel'),scene:'cottage',leaf:'crossed'};world.update(state);
    const renderer=runtime.renderers[0];let clock=performance.now();renderer.frame?.(clock+50);
    const roots=(renderer.scene as THREE.Scene).children.filter(object=>object instanceof THREE.Group);expect(roots[0].visible).toBe(true);expect(roots[1].visible).toBe(false);expect(actions).toHaveLength(0);
    world.update({...state,paused:false});for(let frame=0;frame<30;frame++){clock+=50;renderer.frame?.(clock);}
    expect(actions).toEqual([{type:'animationDone',token:42}]);expect(cues.every(cue=>cue.scene==='cottage')).toBe(true);world.dispose();
  });
  it('keeps entry on orbit until its masked forest arrival',async()=>{
    const actions:GameAction[]=[],cues:WorldCue[]=[];
    const world=await createWorld(new Container() as unknown as HTMLElement,action=>actions.push(action),cue=>cues.push(cue));
    const state:GameState={...activeState('enter'),scene:'orbit',leaf:'shore'};world.update(state);
    const renderer=runtime.renderers[0];let clock=performance.now();renderer.frame?.(clock+50);
    const roots=(renderer.scene as THREE.Scene).children.filter(object=>object instanceof THREE.Group);expect(roots[0].visible).toBe(false);expect(roots[1].visible).toBe(true);
    world.update({...state,paused:false});for(let frame=0;frame<45;frame++){clock+=50;renderer.frame?.(clock);}
    expect(roots[0].visible).toBe(true);expect(roots[1].visible).toBe(false);expect(actions).toEqual([{type:'animationDone',token:42}]);expect(cues[0].scene).toBe('orbit');expect(cues.at(-1)?.scene).toBe('forest');world.dispose();
  });
  it('keeps the actual picnic cloth behind characters, contact shadows and cake',async()=>{
    const world=await createWorld(new Container() as unknown as HTMLElement,()=>{});world.update({...createInitialState(),scene:'picnic',phase:'dialogue',cakeRevealed:true,picnicPrepared:true});
    const renderer=runtime.renderers[0];renderer.frame?.(performance.now()+50);
    const graph=renderer.scene as THREE.Scene,surface=graph.children.find(object=>object instanceof THREE.Group)!;
    const cloth=surface.getObjectByName('picnic-cloth');expect(cloth).toBeDefined();
    const actors=surface.children.filter(object=>object.children.some(child=>child instanceof THREE.Sprite));expect(actors).toHaveLength(3);
    for(const actor of actors)for(const child of actor.children)expect(cloth!.renderOrder).toBeLessThan(child.renderOrder);
    const cake=surface.getObjectByName('birthday-cake');expect(cake).toBeDefined();for(const child of cake!.children)expect(cloth!.renderOrder).toBeLessThan(child.renderOrder);
    world.dispose();
  });
  it('uses the curved river geometry, a full-size cottage and a house-free meadow',async()=>{
    const world=await createWorld(new Container() as unknown as HTMLElement,()=>{});const renderer=runtime.renderers[0];
    world.update({...createInitialState(),scene:'waterfall'});renderer.frame?.(performance.now()+50);
    const graph=renderer.scene as THREE.Scene,river=graph.getObjectByName('curved-river') as THREE.Mesh;
    expect(river.geometry).toBeInstanceOf(THREE.ShapeGeometry);const vertices=river.geometry.getAttribute('position');
    for(const [x,z] of riverOutline())expect(Array.from({length:vertices.count},(_,i)=>Math.hypot(vertices.getX(i)-x,vertices.getY(i)+z)).some(distance=>distance<0.00001)).toBe(true);
    const home=graph.getObjectByName('clearing-cottage')!;expect(home.scale.x*5.3*225/512).toBeGreaterThan(2.72);expect(home.scale.x*5.3*160/512).toBeGreaterThan(2);
    world.update({...createInitialState(),scene:'meadow'});expect(home.visible).toBe(false);expect(graph.getObjectByName('forest-canopy')!.visible).toBe(false);expect(graph.getObjectByName('open-meadow')!.visible).toBe(true);
    for(const scene of ['cottage','dig','picnic','freeplay'] as const){world.update({...createInitialState(),scene});expect(home.visible).toBe(true);expect(graph.getObjectByName('forest-canopy')!.visible).toBe(false);expect(graph.getObjectByName('open-meadow')!.visible).toBe(true);expect((graph.background as THREE.Color).getHexString()).toBe('b9dded');}
    world.dispose();
  });
  it('keeps clearing props and companions continuous through preparation and freeplay',async()=>{
    const world=await createWorld(new Container() as unknown as HTMLElement,()=>{});const renderer=runtime.renderers[0];let clock=performance.now();
    const state:GameState={...createInitialState(),scene:'dig',phase:'ready',cakeRevealed:true};world.update(state);renderer.frame?.(clock+50);
    const graph=renderer.scene as THREE.Scene,cake=graph.getObjectByName('birthday-cake')!,surface=graph.children.find(object=>object instanceof THREE.Group)!;
    const before=cake.position.clone(),actors=surface.children.filter(object=>object.children.some(child=>child instanceof THREE.Sprite)),positions=actors.map(actor=>actor.position.clone());
    world.update({...state,scene:'picnic',phase:'animating',animation:{kind:'preparePicnic',token:43}});expect(cake.visible).toBe(true);expect(cake.position.distanceTo(before)).toBeLessThan(0.00001);
    for(let i=0;i<90;i++){clock+=50;renderer.frame?.(clock);}world.update({...state,scene:'picnic',picnicPrepared:true});
    const tin=graph.getObjectByName('keepsake-tin')!;expect(tin.position.x).toBeCloseTo(6.8);expect(tin.position.x-cake.position.x).toBeGreaterThan(4);
    const served=cake.position.clone(),home=graph.getObjectByName('clearing-cottage')!.position.clone();world.update({...state,scene:'freeplay',phase:'freeplay',picnicPrepared:true,candleBlown:true});
    expect(cake.position.equals(served)).toBe(true);expect(tin.position.x).toBeCloseTo(6.8);expect(graph.getObjectByName('clearing-cottage')!.position.equals(home)).toBe(true);actors.forEach((actor,i)=>expect(actor.position.equals(positions[i])).toBe(true));world.dispose();
  });
  it('emits one meaningful reaction per toy and holds the keepsake until the next action',async()=>{
    const reactions:WorldReaction[]=[];const world=await createWorld(new Container() as unknown as HTMLElement,()=>{},()=>{},reaction=>reactions.push(reaction));
    world.update({...createInitialState(),scene:'freeplay',phase:'freeplay',cakeRevealed:true,picnicPrepared:true,candleBlown:true});const renderer=runtime.renderers[0];let clock=performance.now();
    const drive=():void=>{for(let i=0;i<90;i++){clock+=50;renderer.frame?.(clock);}};
    world.playToy('stars');world.playToy('leaf');expect(reactions.map(reaction=>reaction.toy)).toEqual(['stars']);drive();
    const graph=renderer.scene as THREE.Scene;expect(graph.getObjectByName('leaf-wish')!.visible).toBe(false);const stars=graph.getObjectByName('open-meadow')!.parent!.children.filter(object=>object.userData.toy==='stars');expect(stars[0].position.y).toBeGreaterThan(2);
    drive();expect(stars[0].position.y).toBeGreaterThan(2);world.playToy('leaf');drive();expect(graph.getObjectByName('leaf-wish')!.visible).toBe(true);world.playToy('tin');drive();expect(graph.getObjectByName('thank-you-keepsake')!.visible).toBe(true);
    for(const toy of ['chiikawa','hachiware','usagi'] as const){world.playToy(toy);drive();}
    expect(reactions).toHaveLength(6);expect(new Set(reactions.map(reaction=>reaction.text)).size).toBe(6);world.dispose();
  });

  it('routes a visible raycast toy through the same reaction callback',async()=>{
    const reactions:WorldReaction[]=[];const world=await createWorld(new Container() as unknown as HTMLElement,()=>{},()=>{},reaction=>reactions.push(reaction));world.update({...createInitialState(),scene:'freeplay',phase:'freeplay',cakeRevealed:true,picnicPrepared:true});
    const renderer=runtime.renderers[0];renderer.frame?.(performance.now()+50);const graph=renderer.scene as THREE.Scene;let star:THREE.Object3D|undefined;graph.traverse(object=>{if(object.userData.toy==='stars')star=object;});
    vi.spyOn(THREE.Raycaster.prototype,'intersectObjects').mockReturnValue([{object:star!} as THREE.Intersection]);
    for(const type of ['pointerdown','pointerup']){const event=new Event(type);Object.assign(event,{clientX:400,clientY:200});renderer.domElement.dispatchEvent(event);}
    expect(reactions.map(reaction=>reaction.toy)).toEqual(['stars']);world.dispose();
  });

  it('rests the broad leaf visibly above dialogue on dry ground separate from Usagi',async()=>{
    const world=await createWorld(new Container() as unknown as HTMLElement,()=>{});world.update({...createInitialState(),scene:'waterfall'});const renderer=runtime.renderers[0];renderer.frame?.(performance.now()+50);
    const graph=renderer.scene as THREE.Scene,bridge=graph.getObjectByName('river-leaf')!,surface=graph.children.find(object=>object instanceof THREE.Group)!;graph.updateMatrixWorld(true);
    const usagi=surface.children.find(object=>object.children.some(child=>child instanceof THREE.Sprite&&child.userData.toy==='usagi'))!;
    const sprite=usagi.children.find(child=>child instanceof THREE.Sprite)!;const bounds=new THREE.Box3().setFromObject(bridge);
    expect(bridge.position.x).toBe(bridgeSource.x);expect(bridge.position.z).toBe(bridgeSource.z);expect(bounds.max.x).toBeLessThan(usagi.position.x-sprite.scale.x/2-0.5);
    const camera=graph.children.find(object=>object instanceof THREE.OrthographicCamera) as THREE.OrthographicCamera;const screenY:number[]=[];
    for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])screenY.push((1-new THREE.Vector3(x,y,z).project(camera).y)*390/2);
    expect(Math.max(...screenY)).toBeLessThan(280);
    for(let x=bounds.min.x;x<=bounds.max.x;x+=0.1)for(let z=bounds.min.z;z<=bounds.max.z;z+=0.1)expect(isRiver(x,z)).toBe(false);
    world.dispose();
  });

  it('frames plains actors and clearing props above dialogue while preserving the cottage roof',async()=>{
    for(const [width,height] of [[844,390],[667,375]]){
      const container=new Container();container.clientWidth=width;container.clientHeight=height;const world=await createWorld(container as unknown as HTMLElement,()=>{});const renderer=runtime.renderers.at(-1)!;
      for(const scene of ['meadow','cottage','dig','picnic','freeplay'] as const){
        world.update({...createInitialState(),scene,cakeRevealed:scene!=='meadow'&&scene!=='cottage',picnicPrepared:scene==='picnic'||scene==='freeplay'});renderer.frame?.(performance.now()+50);const graph=renderer.scene as THREE.Scene;graph.updateMatrixWorld(true);
        const camera=graph.children.find(object=>object instanceof THREE.OrthographicCamera) as THREE.OrthographicCamera,surface=graph.children.find(object=>object instanceof THREE.Group)!;const screenY=(point:THREE.Vector3):number=>(1-point.project(camera).y)*height/2;
        const actors=surface.children.filter(object=>object.children.some(child=>child instanceof THREE.Sprite));actors.forEach(actor=>expect(screenY(actor.position.clone())).toBeLessThan(275));
        if(scene!=='meadow'){
          const home=graph.getObjectByName('clearing-cottage')!,roof=new THREE.Vector3(0,5.25,0);home.localToWorld(roof);expect(screenY(roof)).toBeGreaterThan(0);
          for(const name of ['birthday-cake','picnic-cloth','keepsake-tin']){const object=graph.getObjectByName(name)!;if(!object.visible)continue;const bounds=new THREE.Box3().setFromObject(object);for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z])expect(screenY(new THREE.Vector3(x,y,z))).toBeLessThan(275);}
        }
      }
      world.dispose();
    }
  });

  it('covers the bottom of plains views with ground while keeping the distant horizon',async()=>{
    for(const [width,height] of [[844,390],[667,375]]){
      const container=new Container();container.clientWidth=width;container.clientHeight=height;const world=await createWorld(container as unknown as HTMLElement,()=>{});const renderer=runtime.renderers.at(-1)!;
      world.update({...createInitialState(),scene:'picnic',picnicPrepared:true,cakeRevealed:true});renderer.frame?.(performance.now()+50);const graph=renderer.scene as THREE.Scene;graph.updateMatrixWorld(true);
      const ground=graph.children.find(object=>object instanceof THREE.Group)!.children.find(object=>object instanceof THREE.Mesh&&object.geometry instanceof THREE.PlaneGeometry&&(object.geometry.parameters as {width:number}).width===120)!;
      const camera=graph.children.find(object=>object instanceof THREE.OrthographicCamera) as THREE.OrthographicCamera,bounds=new THREE.Box3().setFromObject(ground),near=new THREE.Vector3(0,0,bounds.max.z).project(camera);
      expect(bounds.min.z).toBeCloseTo(-9);expect((1-near.y)*height/2).toBeGreaterThan(height);world.dispose();
    }
  });

  it('lifts the wish leaf in a visible space outside every companion silhouette',async()=>{
    for(const [width,height] of [[844,390],[667,375]]){
      const container=new Container();container.clientWidth=width;container.clientHeight=height;const world=await createWorld(container as unknown as HTMLElement,()=>{});const renderer=runtime.renderers.at(-1)!;world.update({...createInitialState(),scene:'freeplay',phase:'freeplay',cakeRevealed:true,picnicPrepared:true});world.playToy('leaf');let clock=performance.now();for(let i=0;i<90;i++){clock+=50;renderer.frame?.(clock);}
      const graph=renderer.scene as THREE.Scene;graph.updateMatrixWorld(true);const camera=graph.children.find(object=>object instanceof THREE.OrthographicCamera) as THREE.OrthographicCamera,surface=graph.children.find(object=>object instanceof THREE.Group)!;const leaf=surface.children.find(object=>object.userData.toy==='leaf')!;expect(leaf.position.y).toBeCloseTo(0.85);
      const wish=graph.getObjectByName('leaf-wish')!;expect(wish.visible).toBe(true);const bounds=new THREE.Box3().setFromObject(wish);const actors=surface.children.filter(object=>object.children.some(child=>child instanceof THREE.Sprite));
      for(const actor of actors){const sprite=actor.children.find(child=>child instanceof THREE.Sprite)!;expect(bounds.max.x).toBeLessThan(actor.position.x-sprite.scale.x/2-1);}
      for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const p=new THREE.Vector3(x,y,z).project(camera);expect(Math.abs(p.x)).toBeLessThan(1);expect((1-p.y)*height/2).toBeLessThan(240);}
      world.dispose();
    }
  });

  it('settles every crossing companion clear of the waterfall cliff silhouette',async()=>{
    const world=await createWorld(new Container() as unknown as HTMLElement,()=>{});world.update({...createInitialState(),scene:'waterfall',leaf:'crossed'});const renderer=runtime.renderers.at(-1)!;renderer.frame?.(performance.now()+50);const graph=renderer.scene as THREE.Scene;graph.updateMatrixWorld(true);
    const cliff=new THREE.Box3().setFromObject(graph.getObjectByName('waterfall-cliff')!),surface=graph.children.find(object=>object instanceof THREE.Group)!;
    const actors=surface.children.filter(object=>object.children.some(child=>child instanceof THREE.Sprite));for(const actor of actors){const sprite=actor.children.find(child=>child instanceof THREE.Sprite)!;expect(actor.position.x+sprite.scale.x/2).toBeLessThan(cliff.min.x);}
    world.dispose();
  });

  it('keeps waterfall landing sprites in front of distant forest cards and restores other forest layouts',async()=>{
    const world=await createWorld(new Container() as unknown as HTMLElement,()=>{});world.update({...createInitialState(),scene:'waterfall',leaf:'crossed'});const renderer=runtime.renderers.at(-1)!;renderer.frame?.(performance.now()+50);const graph=renderer.scene as THREE.Scene;graph.updateMatrixWorld(true);
    const backdrop=graph.getObjectByName('forest-backdrop')!,forest=graph.getObjectByName('forest-canopy')!,surface=graph.children.find(object=>object instanceof THREE.Group)!;expect(backdrop.children).toHaveLength(30);expect(backdrop.position.z).toBe(-8);
    const sprites=surface.children.flatMap(object=>object.children.filter(child=>child instanceof THREE.Sprite));for(const tree of backdrop.children){expect(tree.getWorldPosition(new THREE.Vector3()).z).toBeLessThanOrEqual(-15);for(const sprite of sprites)expect(tree.renderOrder).toBeLessThan(sprite.renderOrder);}
    const foreground=forest.children.filter(object=>object!==backdrop);expect(foreground).toHaveLength(4);foreground.forEach(tree=>expect(tree.position.z).toBe(2));
    for(const scene of ['forest','trail'] as const){world.update({...createInitialState(),scene});expect(backdrop.position.z).toBe(0);backdrop.children.forEach(tree=>expect(tree.renderOrder).toBe(0));foreground.forEach(tree=>expect(tree.position.z).toBe(2));}
    world.dispose();
  });

});
