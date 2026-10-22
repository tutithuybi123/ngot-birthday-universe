import type { SceneId } from '../contracts';

export type Pose=[number,number,number];
export interface CrossingPose {position:Pose;back:boolean;turnWidth:number;step:number}
export interface DigReveal {tinY:number;cakePosition:Pose;cakeScale:number;cakeVisible:boolean;cakeInFront:boolean;lidPosition:Pose;lidRotation:number}
const clamp=(n:number):number=>Math.max(0,Math.min(1,n));
const ease=(n:number):number=>{const t=clamp(n);return t*t*(3-2*t);};
const between=(p:number,a:number,b:number):number=>ease((p-a)/(b-a));
const shoreX=[-4.9,-2.8,4.6];
const farX=[-3.2,3.2,0];
const order=[1,0,2];

export function scenePoses(scene:SceneId,crossed=false,revealed=false):Pose[] {
  if(scene==='waterfall')return crossed?farX.map(x=>[x,0,-4.2]):shoreX.map(x=>[x,0,1.1]);
  if(scene==='cottage')return [[-3.8,0,0.6],[0.2,0,-3.8],[4.5,0,0.6]];
  if(scene==='dig')return revealed?[[-1.9,0,0.3],[1.8,0,0.6],[4.2,0,0.3]]:[[-3,0,0.3],[-0.9,0,-2.1],[3.3,0,0.3]];
  if(scene==='picnic'||scene==='freeplay')return [[-2.9,0,0],[0,0,-2.9],[2.9,0,0]];
  if(scene==='trail')return [[-3.1,0,0.2],[-0.2,0,-0.5],[2.8,0,0.1]];
  return [[-3,0,0.2],[0,0,-0.55],[3,0,0.2]];
}

export function crossingPose(actor:number,progress:number):CrossingPose {
  const t=clamp((progress-order[actor]*0.19)/0.61),approach=between(t,0.12,0.3),cross=between(t,0.3,0.76),leave=between(t,0.76,0.86);
  const position:Pose=[shoreX[actor]*(1-approach)+farX[actor]*leave,0,1.1-cross*4.8-leave*0.5];
  let back=true,turnWidth=1;
  if(t<0.12){const turn=between(t,0,0.12);back=turn>=0.5;turnWidth=0.12+Math.abs(Math.cos(turn*Math.PI))*0.88;}
  else if(t>0.86){const turn=between(t,0.86,1);back=turn<0.5;turnWidth=0.12+Math.abs(Math.cos(turn*Math.PI))*0.88;}
  return {position,back,turnWidth,step:t>0.12&&t<0.86?Math.abs(Math.sin(t*Math.PI*10)):0};
}

export function digReveal(progress:number):DigReveal {
  const p=clamp(progress),lift=between(p,0.43,0.58),opening=between(p,0.73,0.81),serve=between(p,0.79,0.9);
  const tinY=-0.4*(1-lift)+Math.sin(lift*Math.PI)*0.12;
  return {tinY,cakePosition:[0,(tinY+0.55)*(1-serve)+Math.sin(serve*Math.PI)*0.9,-0.73+1.83*serve],cakeScale:0.78+0.17*serve,cakeVisible:p>=0.78,cakeInFront:serve>0.05,lidPosition:[-2.4*opening,1.32-1.16*opening+Math.sin(opening*Math.PI)*0.5,0.06-0.76*opening],lidRotation:Math.sin(opening*Math.PI)*0.14};
}
