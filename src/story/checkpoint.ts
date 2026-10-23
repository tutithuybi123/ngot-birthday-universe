import type { GameState } from '../contracts';
import { sceneIds } from '../contracts';
import { scripts } from './script';

export const checkpointKey = 'ngot-birthday-v1';

export function encodeCheckpoint(state: Readonly<GameState>): string {
  const stable = { ...state, animation: null, paused: false };
  if (state.animation) stable.phase = state.animation.kind === 'openTin' ? 'freeplay' : state.animation.kind === 'travel' ? 'dialogue' : 'ready';
  return JSON.stringify({ version: 2, state: stable });
}

export function decodeCheckpoint(text: string | null): GameState | null {
  if (!text) return null;
  try {
    const data = JSON.parse(text);
    if (!data || data.version !== 2 || !data.state || typeof data.state !== 'object') return null;
    const state = data.state as GameState;
    const letter = state.letter === undefined ? 'hidden' : state.letter;
    if (!sceneIds.includes(state.scene) || !['ready', 'dialogue', 'freeplay'].includes(state.phase)) return null;
    if (!Number.isInteger(state.dialogueIndex) || state.dialogueIndex < 0 || state.animation !== null || state.paused !== false) return null;
    if (![state.sound, state.reducedMotion, state.cakeRevealed, state.picnicPrepared, state.candleBlown].every(value => typeof value === 'boolean')) return null;
    if (!['shore', 'selected', 'placed', 'crossed'].includes(state.leaf)) return null;
    if (!['hidden', 'revealed', 'read'].includes(letter) || state.scene !== 'freeplay' && letter !== 'hidden') return null;
    const beforeWater = ['orbit', 'forest', 'trail'].includes(state.scene);
    const afterWater = ['meadow', 'cottage', 'dig', 'picnic', 'freeplay'].includes(state.scene);
    if (beforeWater && state.leaf !== 'shore') return null;
    if (state.scene === 'waterfall' && state.leaf === 'crossed') return null;
    if (afterWater && state.leaf !== 'crossed') return null;
    if (!['dig', 'picnic', 'freeplay'].includes(state.scene) && state.cakeRevealed) return null;
    if (['picnic', 'freeplay'].includes(state.scene) && !state.cakeRevealed) return null;
    if (!['picnic', 'freeplay'].includes(state.scene) && (state.picnicPrepared || state.candleBlown)) return null;
    if (state.candleBlown && !state.picnicPrepared) return null;
    if (state.scene === 'freeplay' && (!state.picnicPrepared || !state.candleBlown)) return null;
    if (state.scene === 'picnic' && !state.picnicPrepared && state.phase !== 'ready') return null;
    if (state.phase === 'dialogue' && (state.dialogueIndex >= scripts[state.scene].length || state.scene === 'dig' && !state.cakeRevealed)) return null;
    if (state.phase === 'dialogue' && state.scene === 'waterfall' && state.leaf !== 'shore') return null;
    if (state.phase === 'dialogue' && state.scene === 'picnic' && state.candleBlown) return null;
    if (state.phase !== 'dialogue' && state.dialogueIndex !== 0) return null;
    if ((state.scene === 'freeplay') !== (state.phase === 'freeplay')) return null;
    if (state.scene === 'orbit' && state.phase !== 'ready') return null;
    return { scene: state.scene, phase: state.phase, dialogueIndex: state.dialogueIndex, leaf: state.leaf, cakeRevealed: state.cakeRevealed, picnicPrepared: state.picnicPrepared, candleBlown: state.candleBlown, letter, animation: null, paused: false, reducedMotion: state.reducedMotion, sound: state.sound };
  } catch {
    return null;
  }
}
