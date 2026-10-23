import type { SceneId } from '../contracts';

export type Pose=[number,number,number];
export interface CrossingPose {position:Pose;back:boolean;turnWidth:number;step:number}
export interface DigReveal {tinY:number;cakePosition:Pose;cakeScale:number;cakeVisible:boolean;cakeInFront:boolean;lidPosition:Pose;lidRotation:number}
export interface WalkingPose { position: Pose; back: boolean; lean: number; lift: number }
const clamp=(n:number):number=>Math.max(0,Math.min(1,n));
const ease=(n:number):number=>{const t=clamp(n);return t*t*(3-2*t);};
const between=(p:number,a:number,b:number):number=>ease((p-a)/(b-a));
const shoreX=[-4.9,-2.8,6.2];
const farX=[-2.9,-5.8,0];
const order=[1,0,2];
const paperStarFinal: Pose[] = [[-1,2.5,-0.2],[-1,3.15,-0.2],[1,3.15,-0.2],[1,2.5,-0.2],[0,3.8,-0.2]];

export const paperStarRest = (actor: number): Pose => [-6.1 + actor * 0.38, 0.4 + (actor % 2) * 0.12, 2.8];

export function paperStarPose(actor: number, progress: number): Pose {
  const from = paperStarRest(actor), to = paperStarFinal[actor], lift = between(progress, 0, 0.22), arc = between(progress, 0.22, 0.62), settle = between(progress, 0.62, 0.9), height = 4.4 + (actor % 2) * 0.15;
  return [from[0] + (to[0] - from[0]) * arc, (from[1] + (height - from[1]) * lift) * (1 - settle) + to[1] * settle, from[2] + (to[2] - from[2]) * arc];
}

export function scenePoses(scene:SceneId,crossed=false,revealed=false):Pose[] {
  if(scene==='waterfall')return crossed?farX.map(x=>[x,0,-6]):shoreX.map(x=>[x,0,1.8]);
  if(scene==='cottage')return [[-3,0,0.3],[-0.9,0,-2.1],[3.3,0,0.3]];
  if(scene==='dig')return revealed?[[-1.9,0,0.3],[1.8,0,0.6],[4.2,0,0.3]]:[[-3,0,0.3],[-0.9,0,-2.1],[3.3,0,0.3]];
  if(scene==='picnic'||scene==='freeplay')return [[-1.9,0,0.3],[1.8,0,0.6],[4.2,0,0.3]];
  if(scene==='trail')return [[-3.1,0,0.2],[-0.2,0,-0.5],[2.8,0,0.1]];
  if(scene==='meadow')return [[-1.2,0,0.4],[-3.5,0,-2.5],[2.2,0,0.8]];
  return [[-3,0,0.2],[0,0,-0.55],[3,0,0.2]];
}

export function walkingPose(actor: number, progress: number, resting: Pose, departing: boolean): WalkingPose {
  const delays = [0.055, 0, 0.11], start = departing ? 0.06 + delays[actor] : 0.58 + delays[actor] * 0.5;
  const end = departing ? 0.43 : 0.89 + delays[actor] * 0.3;
  const t = between(progress, start, end), stride = Math.sin(t * Math.PI * (actor === 2 ? 9 : 8));
  const walking = t > 0 && t < 1, distance = departing ? t : t - 1;
  return { position: [resting[0] + distance * 1.2, resting[1], resting[2] - distance * 1.8], back: departing ? progress > start * 0.55 : t < 0.99, lean: walking ? stride * 0.022 : 0, lift: walking ? Math.abs(stride) * 0.025 : 0 };
}

export function tinOpening(progress: number): { lid: Pose; letter: Pose; letterScale: number; visible: boolean } {
  const opening = between(progress, 0.05, 0.42), rising = between(progress, 0.42, 0.8);
  return { lid: [1.8 * opening, 1.32 - 1.16 * opening + Math.sin(opening * Math.PI) * 0.22, 0.06 - 0.76 * opening], letter: [6.8, 0.85 + rising * 1.2, 0.12], letterScale: 0.55 + rising * 0.45, visible: progress >= 0.42 };
}

export function crossingPose(actor:number,progress:number):CrossingPose {
  const t=clamp((progress-order[actor]*0.19)/0.61),approach=between(t,0.12,0.3),cross=between(t,0.3,0.66),leave=between(t,0.76,0.9);
  const position:Pose=[shoreX[actor]*(1-approach)+farX[actor]*leave,0,1.8-cross*5.5-between(t,0.66,0.76)*2.3];
  let back=true,turnWidth=1;
  if(t<0.12){const turn=between(t,0,0.12);back=turn>=0.5;turnWidth=0.72+Math.abs(Math.cos(turn*Math.PI))*0.28;}
  else if(t>0.9){const turn=between(t,0.9,1);back=turn<0.5;turnWidth=0.72+Math.abs(Math.cos(turn*Math.PI))*0.28;}
  return {position,back,turnWidth,step:t>0.12&&t<0.9?Math.abs(Math.sin(t*Math.PI*10)):0};
}

export function digReveal(progress:number):DigReveal {
  const p=clamp(progress),lift=between(p,0.43,0.58),opening=between(p,0.73,0.81),serve=between(p,0.79,0.9);
  const tinY=-0.4*(1-lift)+Math.sin(lift*Math.PI)*0.12;
  return {tinY,cakePosition:[0,(tinY+0.55)*(1-serve)+Math.sin(serve*Math.PI)*0.9,-0.73+1.83*serve],cakeScale:0.78+0.17*serve,cakeVisible:p>=0.78,cakeInFront:serve>0.05,lidPosition:[-2.4*opening,1.32-1.16*opening+Math.sin(opening*Math.PI)*0.5,0.06-0.76*opening],lidRotation:Math.sin(opening*Math.PI)*0.14};
}

export function picnicPreparation(progress:number):{clothScale:Pose;cakePosition:Pose;cakeScale:number}{const p=clamp(progress),unfold=between(p,0.26,0.64),serve=between(p,0.64,0.9);return {clothScale:[0.08+0.92*unfold,0.12+0.88*unfold,1],cakePosition:[0,Math.sin(serve*Math.PI)*0.75,1.1+0.5*serve],cakeScale:0.95+0.05*serve};}
