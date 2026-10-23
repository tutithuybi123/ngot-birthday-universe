export const sceneIds = ['orbit', 'forest', 'trail', 'waterfall', 'meadow', 'cottage', 'dig', 'picnic', 'freeplay'] as const;

export type SceneId = (typeof sceneIds)[number];
export type CharacterId = 'chiikawa' | 'hachiware' | 'usagi';
export type ToyId = CharacterId | 'stars' | 'leaf' | 'tin';
export type AnimationKind = 'enter' | 'travel' | 'placeLeaf' | 'cross' | 'dig' | 'preparePicnic' | 'celebrate' | 'openTin';

export interface GameState {
  scene: SceneId;
  phase: 'dialogue' | 'ready' | 'animating' | 'freeplay';
  dialogueIndex: number;
  leaf: 'shore' | 'selected' | 'placed' | 'crossed';
  cakeRevealed: boolean;
  picnicPrepared: boolean;
  candleBlown: boolean;
  letter: 'hidden' | 'revealed' | 'read';
  animation: { kind: AnimationKind; token: number } | null;
  paused: boolean;
  reducedMotion: boolean;
  sound: boolean;
}

export type GameAction =
  | { type: 'next' }
  | { type: 'primary' }
  | { type: 'leafSelect' }
  | { type: 'leafPlace' }
  | { type: 'leafCross' }
  | { type: 'digStart' }
  | { type: 'picnicStart' }
  | { type: 'candleBlow' }
  | { type: 'tinOpen' }
  | { type: 'letterRead' }
  | { type: 'animationDone'; token: number }
  | { type: 'skipAnimation' }
  | { type: 'skipDialogue' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'setMotion'; reduced: boolean }
  | { type: 'setSound'; enabled: boolean }
  | { type: 'replay'; orbit: boolean };

export interface World {
  update(state: Readonly<GameState>): void;
  resize(): void;
  playToy(toy: ToyId): void;
  dispose(): void;
}

export interface WorldCue {
  token: number;
  text: string;
  speaker?: CharacterId;
  scene: SceneId;
  music?: 'birthday';
}

export interface WorldReaction {
  toy: ToyId;
  text: string;
  speaker?: CharacterId;
}

export type WorldFactory = (container: HTMLElement, emit: (action: GameAction) => void, present?: (cue: WorldCue) => void, react?: (reaction: WorldReaction) => void) => Promise<World>;
