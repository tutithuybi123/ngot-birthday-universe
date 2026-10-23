import { describe,expect,it } from 'vitest';
import { isRiver,riverCenter,riverOutline } from '../src/world/river';
import { sceneIds,type SceneId } from '../src/contracts';
import { crossingPose,digReveal,picnicPreparation,scenePoses,type Pose } from '../src/world/choreography';

const distance=(a:Pose,b:Pose):number=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const assertSeparated=(poses:Pose[]):void=>{for(let a=0;a<poses.length;a++)for(let b=a+1;b<poses.length;b++)expect(distance(poses[a],poses[b])).toBeGreaterThanOrEqual(1.9);};
const exclusions:Partial<Record<SceneId,{x:number;z:number;radius:number}[]>>={cottage:[{x:0,z:-0.5,radius:1.5},{x:1.6,z:0.34,radius:0.65},{x:2,z:-0.7,radius:0.65}],dig:[{x:0,z:-0.7,radius:1.35}],picnic:[{x:0,z:1.6,radius:1.3}],freeplay:[{x:0,z:1.6,radius:1.3},{x:6.8,z:-0.7,radius:1.35}]};
const assertClearProps=(scene:SceneId,poses:Pose[]):void=>{for(const pose of poses)for(const prop of exclusions[scene]??[])expect(Math.hypot(pose[0]-prop.x,pose[2]-prop.z)).toBeGreaterThan(prop.radius);};
const assertBridgeSample=(sample:ReturnType<typeof crossingPose>):void=>{const [x,,z]=sample.position;if(isRiver(x,z)){expect(Math.abs(x)).toBeLessThan(0.8);expect(sample.back).toBe(true);}};

describe('scene blocking constraints',()=>{
  it('keeps static feet outside interaction props and separates companions',()=>{
    for(const scene of sceneIds)for(const settled of [false,true]){
      const poses=scenePoses(scene,settled,settled);assertSeparated(poses);
      assertClearProps(scene,poses);
    }
  });
  it('crosses water along the supported bridge with spaced companions',()=>{
    for(let frame=0;frame<=1000;frame++){
      const samples=[0,1,2].map(actor=>crossingPose(actor,frame/1000));assertSeparated(samples.map(sample=>sample.position));
      samples.forEach(assertBridgeSample);
    }
  });
  it('joins resting poses and turns while stationary at each end',()=>{
    const shore=scenePoses('waterfall'),far=scenePoses('waterfall',true);
    for(let actor=0;actor<3;actor++){
      expect(distance(crossingPose(actor,0).position,shore[actor])).toBeLessThan(0.00001);expect(distance(crossingPose(actor,1).position,far[actor])).toBeLessThan(0.00001);
      expect(crossingPose(actor,0).back).toBe(false);expect(crossingPose(actor,1).back).toBe(false);
      let previous=crossingPose(actor,0);
      for(let frame=1;frame<=1000;frame++){const current=crossingPose(actor,frame/1000);if(current.turnWidth<0.98)expect(distance(current.position,previous.position)).toBeLessThan(0.00001);expect(distance(current.position,previous.position)).toBeLessThan(0.12);previous=current;}
    }
  });
  it('rejects occupied props, overlapping companions and off-bridge paths',()=>{
    expect(()=>assertClearProps('cottage',[[0,0,-0.5]])).toThrow();
    expect(()=>assertSeparated([[0,0,0],[0.5,0,0]])).toThrow();
    expect(()=>assertBridgeSample({position:[2,0,riverCenter(2)],back:true,turnWidth:1,step:0})).toThrow();
    expect(()=>assertBridgeSample({position:[0,0,-1.5],back:false,turnWidth:1,step:0})).toThrow();
    expect(()=>assertBridgeSample({position:[0,0,-1.5],back:true,turnWidth:1,step:0})).not.toThrow();
  });
  it('serves the revealed cake in front of the empty tin and settles before completion',()=>{
    expect(digReveal(0.77).cakeVisible).toBe(false);
    const settled=digReveal(1),hold=digReveal(0.92);
    expect(settled.cakeVisible).toBe(true);expect(settled.cakeInFront).toBe(true);expect(settled.cakePosition[2]).toBeGreaterThan(0.8);expect(settled.cakePosition[1]).toBeCloseTo(0);
    expect(distance(settled.cakePosition,hold.cakePosition)).toBeLessThan(0.00001);expect(distance(settled.lidPosition,hold.lidPosition)).toBeLessThan(0.00001);
    expect(Math.abs(settled.lidPosition[0])).toBeGreaterThan(2);expect(settled.lidPosition[1]).toBeLessThan(0.2);
  });
});

describe('river and clearing continuity',()=>{
  it('flows from the right waterfall into the left foreground and remains narrow at the bridge',()=>{
    expect(riverCenter(4.2)).toBeCloseTo(-5.9352);expect(riverCenter(-10)).toBeGreaterThan(4);expect(isRiver(0,-1.5)).toBe(true);expect(isRiver(0,0)).toBe(false);expect(isRiver(3,0)).toBe(false);expect(riverOutline()).toHaveLength(130);
  });
  it('retains the clearing arrangement through the in-place actions',()=>{
    expect(scenePoses('cottage')).toEqual(scenePoses('dig'));
    expect(scenePoses('dig',false,true)).toEqual(scenePoses('picnic'));
    expect(scenePoses('picnic')).toEqual(scenePoses('freeplay'));
    picnicPreparation(0).cakePosition.forEach((value,i)=>expect(value).toBeCloseTo(digReveal(1).cakePosition[i]));
    expect(picnicPreparation(0).clothScale[0]).toBeLessThan(0.1);expect(picnicPreparation(1).clothScale).toEqual([1,1,1]);expect(picnicPreparation(1).cakePosition[2]).toBeCloseTo(1.6);
    expect(picnicPreparation(0.92)).toEqual(picnicPreparation(1));
  });
});
