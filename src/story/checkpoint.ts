import type { GameState } from '../contracts';
import { sceneIds } from '../contracts';
import { scripts } from './script';

export const checkpointKey = 'ngot-birthday-v1';

export function encodeCheckpoint(state: Readonly<GameState>): string {
  const stable = { ...state, animation: null, paused: false };
  if (state.animation) stable.phase = state.animation.kind === 'travel' ? state.scene === 'freeplay' ? 'freeplay' : state.scene === 'dig' ? 'ready' : 'dialogue' : 'ready';
  return JSON.stringify({ version: 1, state: stable });
}

export function decodeCheckpoint(text: string | null): GameState | null {
  if (!text) return null;
  try {
    const data = JSON.parse(text);
    if (!data || data.version !== 1 || !data.state || typeof data.state !== 'object') return null;
    const state = data.state as GameState;
    if (!sceneIds.includes(state.scene) || !['ready', 'dialogue', 'freeplay'].includes(state.phase)) return null;
    if (!Number.isInteger(state.dialogueIndex) || state.dialogueIndex < 0 || state.animation !== null || state.paused !== false) return null;
    if (![state.sound, state.reducedMotion, state.cakeRevealed, state.candleBlown].every(value => typeof value === 'boolean')) return null;
    if (!['shore', 'selected', 'placed', 'crossed'].includes(state.leaf)) return null;
    const position = sceneIds.indexOf(state.scene);
    if (position < 3 && state.leaf !== 'shore') return null;
    if (position === 3 && state.leaf === 'crossed') return null;
    if (position > 3 && state.leaf !== 'crossed') return null;
    if (position < 5 && state.cakeRevealed || position > 5 && !state.cakeRevealed) return null;
    if (position < 6 && state.candleBlown || position === 7 && !state.candleBlown) return null;
    if (state.phase === 'dialogue' && (state.dialogueIndex >= scripts[state.scene].length || state.scene === 'dig' && !state.cakeRevealed)) return null;
    if (state.phase === 'dialogue' && state.scene === 'waterfall' && state.leaf !== 'shore') return null;
    if (state.phase === 'dialogue' && state.scene === 'picnic' && state.candleBlown) return null;
    if (state.phase !== 'dialogue' && state.dialogueIndex !== 0) return null;
    if ((state.scene === 'freeplay') !== (state.phase === 'freeplay')) return null;
    if (state.scene === 'orbit' && state.phase !== 'ready') return null;
    return { scene: state.scene, phase: state.phase, dialogueIndex: state.dialogueIndex, leaf: state.leaf, cakeRevealed: state.cakeRevealed, candleBlown: state.candleBlown, animation: null, paused: false, reducedMotion: state.reducedMotion, sound: state.sound };
  } catch {
    return null;
  }
}
