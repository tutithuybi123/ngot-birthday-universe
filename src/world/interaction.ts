import type { GameAction, GameState } from '../contracts';

export type ObjectTarget = 'leaf' | 'dig' | 'cloth' | 'candle' | 'tin' | 'letter';
export interface TargetBounds { left: number; right: number; top: number; bottom: number }

export function withinObjectTarget(bounds: TargetBounds, x: number, y: number, minimumSize = 44): boolean {
  const centerX = (bounds.left + bounds.right) / 2, centerY = (bounds.top + bounds.bottom) / 2;
  const halfWidth = Math.max(minimumSize, bounds.right - bounds.left) / 2, halfHeight = Math.max(minimumSize, bounds.bottom - bounds.top) / 2;
  return Math.abs(x - centerX) <= halfWidth && Math.abs(y - centerY) <= halfHeight;
}

export function objectAction(state: Readonly<GameState>, target: ObjectTarget): GameAction | null {
  if (state.paused || state.animation) return null;
  if (state.phase === 'ready') {
    if (target === 'leaf' && state.scene === 'waterfall') {
      if (state.leaf === 'shore') return { type: 'leafSelect' };
      if (state.leaf === 'selected') return { type: 'leafPlace' };
      if (state.leaf === 'placed') return { type: 'leafCross' };
    }
    if (target === 'dig' && (state.scene === 'cottage' || state.scene === 'dig') && !state.cakeRevealed) return { type: 'digStart' };
    if (target === 'cloth' && state.cakeRevealed && !state.picnicPrepared && (state.scene === 'dig' || state.scene === 'picnic')) return { type: 'picnicStart' };
    if (target === 'candle' && state.scene === 'picnic' && state.picnicPrepared && !state.candleBlown) return { type: 'candleBlow' };
  }
  if (state.phase === 'freeplay' && state.scene === 'freeplay') {
    if (target === 'tin' && state.letter === 'hidden') return { type: 'tinOpen' };
    if (target === 'letter' && state.letter !== 'hidden') return { type: 'letterRead' };
  }
  return null;
}
