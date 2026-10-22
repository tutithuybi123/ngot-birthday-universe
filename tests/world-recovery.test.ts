import { afterEach,beforeEach,describe,expect,it,vi } from 'vitest';
import * as THREE from 'three';
import type { AnimationKind,GameAction,GameState,WorldCue } from '../src/contracts';
import { createInitialState } from '../src/story/progression';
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
  getContext():CanvasRenderingContext2D {
    const context=new Proxy({getImageData:(_x:number,_y:number,w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})} as Record<string,unknown>,{get:(target,key)=>target[key as string]??(()=>{}),set:(target,key,value)=>{target[key as string]=value;return true;}});
    return context as unknown as CanvasRenderingContext2D;
  }
}
class Container extends EventTarget {clientWidth=844;clientHeight=390;append():void{}}
const activeState=(kind:AnimationKind):GameState=>({...createInitialState(),scene:kind==='dig'?'dig':kind==='celebrate'?'picnic':'waterfall',phase:'animating',leaf:kind==='cross'?'placed':'selected',animation:{kind,token:42},paused:true});

beforeEach(()=>{
  runtime.renderers.length=0;
  vi.stubGlobal('document',{hidden:false,createElement:()=>new Canvas()});vi.stubGlobal('devicePixelRatio',1);
  vi.spyOn(THREE.ImageLoader.prototype,'loadAsync').mockResolvedValue({width:247,height:432} as HTMLImageElement);
});
afterEach(()=>{vi.restoreAllMocks();vi.unstubAllGlobals();});

describe('world recovery orchestration',()=>{
  for(const kind of ['placeLeaf','cross','dig','celebrate'] as const)it(`restores paused ${kind} on its surface and completes once after resume`,async()=>{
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
    const world=await createWorld(new Container() as unknown as HTMLElement,()=>{});world.update({...createInitialState(),scene:'picnic',phase:'dialogue',cakeRevealed:true});
    const renderer=runtime.renderers[0];renderer.frame?.(performance.now()+50);
    const graph=renderer.scene as THREE.Scene,surface=graph.children.find(object=>object instanceof THREE.Group)!;
    const cloth=surface.getObjectByName('picnic-cloth');expect(cloth).toBeDefined();
    const actors=surface.children.filter(object=>object.children.some(child=>child instanceof THREE.Sprite));expect(actors).toHaveLength(3);
    for(const actor of actors)for(const child of actor.children)expect(cloth!.renderOrder).toBeLessThan(child.renderOrder);
    const cake=surface.getObjectByName('birthday-cake');expect(cake).toBeDefined();for(const child of cake!.children)expect(cloth!.renderOrder).toBeLessThan(child.renderOrder);
    world.dispose();
  });
});
