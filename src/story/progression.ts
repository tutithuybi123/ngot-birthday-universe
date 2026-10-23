import type { AnimationKind, GameAction, GameState, SceneId, WorldCue } from '../contracts';
import { sceneIds } from '../contracts';
import { scripts } from './script';

let latestToken = 0;

export function createInitialState(): GameState {
  return { scene: 'orbit', phase: 'ready', dialogueIndex: 0, leaf: 'shore', cakeRevealed: false, picnicPrepared: false, candleBlown: false, letter: 'hidden', animation: null, paused: false, reducedMotion: false, sound: true };
}

function enterScene(state: GameState, scene: SceneId): GameState {
  return { ...state, scene, phase: scene === 'freeplay' ? 'freeplay' : scene === 'dig' || scene === 'orbit' ? 'ready' : 'dialogue', dialogueIndex: 0, animation: null };
}

function animate(state: GameState, kind: AnimationKind): GameState {
  latestToken = Math.max(latestToken, state.animation?.token ?? 0) + 1;
  return { ...state, phase: 'animating', animation: { kind, token: latestToken } };
}

function travel(state: GameState, scene: SceneId): GameState {
  return animate(enterScene(state, scene), 'travel');
}

function settle(state: GameState): GameState {
  switch (state.animation?.kind) {
    case 'enter': return enterScene(state, 'forest');
    case 'placeLeaf': return { ...state, leaf: 'placed', animation: null, phase: 'ready' };
    case 'cross': return travel({ ...state, leaf: 'crossed' }, 'meadow');
    case 'travel': return enterScene(state, state.scene);
    case 'dig': return { ...state, animation: null, phase: 'dialogue', dialogueIndex: 0, cakeRevealed: true };
    case 'preparePicnic': return { ...enterScene(state, 'picnic'), picnicPrepared: true };
    case 'celebrate': return { ...state, animation: null, phase: 'ready', candleBlown: true };
    case 'openTin': return { ...state, animation: null, phase: 'freeplay', letter: 'revealed' };
    default: return state;
  }
}

export function validateWorldCue(state: Readonly<GameState>, cue: WorldCue): WorldCue | null {
  return state.phase === 'animating' && state.animation?.token === cue.token && sceneIds.includes(cue.scene) ? cue : null;
}

export function reduceGame(state: GameState, action: GameAction): GameState {
  if (action.type === 'pause') return state.paused ? state : { ...state, paused: true };
  if (action.type === 'resume') return state.paused ? { ...state, paused: false } : state;
  if (action.type === 'setMotion') return { ...state, reducedMotion: action.reduced };
  if (action.type === 'setSound') return { ...state, sound: action.enabled };
  if (state.paused) return state;
  if (action.type === 'replay') return enterScene({ ...createInitialState(), reducedMotion: state.reducedMotion, sound: state.sound }, action.orbit ? 'orbit' : 'forest');
  if (action.type === 'animationDone') return state.animation?.token === action.token ? settle(state) : state;
  if (action.type === 'skipAnimation') return state.animation?.kind === 'dig' ? settle(state) : state;
  if (state.animation) return state;
  if (action.type === 'next' && state.phase === 'dialogue') {
    const next = state.dialogueIndex + 1;
    return next < scripts[state.scene].length ? { ...state, dialogueIndex: next } : { ...state, phase: 'ready', dialogueIndex: 0 };
  }
  if (action.type === 'skipDialogue' && state.phase === 'dialogue') return { ...state, phase: 'ready', dialogueIndex: 0 };
  if (state.phase === 'freeplay') {
    if (action.type === 'tinOpen' && state.letter === 'hidden') return animate(state, 'openTin');
    if (action.type === 'letterRead' && state.letter !== 'hidden') return { ...state, letter: 'read' };
    return state;
  }
  if (state.phase !== 'ready') return state;
  if (action.type === 'leafSelect' && state.scene === 'waterfall' && state.leaf === 'shore') return { ...state, leaf: 'selected' };
  if (action.type === 'leafPlace' && state.scene === 'waterfall' && state.leaf === 'selected') return animate(state, 'placeLeaf');
  if (action.type === 'leafCross' && state.scene === 'waterfall' && state.leaf === 'placed') return animate(state, 'cross');
  if (action.type === 'digStart' && (state.scene === 'cottage' || state.scene === 'dig') && !state.cakeRevealed) return animate(enterScene(state, 'dig'), 'dig');
  if (action.type === 'picnicStart' && state.cakeRevealed && !state.picnicPrepared && (state.scene === 'dig' || state.scene === 'picnic')) return animate(enterScene(state, 'picnic'), 'preparePicnic');
  if (action.type === 'candleBlow' && state.scene === 'picnic' && state.picnicPrepared && !state.candleBlown) return animate(state, 'celebrate');
  if (action.type !== 'primary') return state;
  switch (state.scene) {
    case 'orbit': return animate(state, 'enter');
    case 'forest': return travel(state, 'trail');
    case 'trail': return travel(state, 'waterfall');
    case 'meadow': return travel(state, 'cottage');
    case 'picnic': return state.candleBlown ? enterScene(state, 'freeplay') : state;
    default: return state;
  }
}

export function createGameController(initial = createInitialState()) {
  let state = initial;
  const listeners = new Set<(state: Readonly<GameState>) => void>();
  return {
    getState: () => state,
    dispatch(action: GameAction) {
      const next = reduceGame(state, action);
      if (next === state) return;
      state = next;
      listeners.forEach(listener => listener(state));
    },
    subscribe(listener: (state: Readonly<GameState>) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
