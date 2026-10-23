import { describe, expect, it } from 'vitest';
import type { GameAction, GameState } from '../src/contracts';
import { createInitialState, reduceGame } from '../src/story/progression';
import { decodeCheckpoint, encodeCheckpoint } from '../src/story/checkpoint';

const act = (state: GameState, type: string) => reduceGame(state, { type } as GameAction);
const finish = (state: GameState) => state.animation ? reduceGame(state, { type: 'animationDone', token: state.animation.token }) : state;
const clearing = (): GameState => ({ ...createInitialState(), scene: 'cottage', phase: 'ready', leaf: 'crossed' });

describe('object-driven story gates', () => {
  it('requires the leaf itself for every crossing operation', () => {
    let state: GameState = { ...createInitialState(), scene: 'waterfall', phase: 'ready' };
    expect(act(state, 'primary')).toBe(state);
    expect(act(state, 'leafCross')).toBe(state);
    state = act(state, 'leafSelect');
    expect(act(state, 'primary')).toBe(state);
    state = act(state, 'leafPlace');
    expect(state.animation?.kind).toBe('placeLeaf');
    state = finish(state);
    expect(act(state, 'primary')).toBe(state);
    expect(act(state, 'leafCross').animation?.kind).toBe('cross');
  });

  it('requires excavation before the cloth and cloth before the candle', () => {
    let state = clearing();
    for (const action of ['primary', 'picnicStart', 'candleBlow', 'tinOpen', 'letterRead']) expect(act(state, action)).toBe(state);
    state = act(state, 'digStart');
    expect(state.animation?.kind).toBe('dig');
    expect(act(state, 'picnicStart')).toBe(state);
    state = act(finish(state), 'skipDialogue');
    expect(state.cakeRevealed).toBe(true);
    expect(act(state, 'primary')).toBe(state);
    state = act(state, 'picnicStart');
    expect(state.animation?.kind).toBe('preparePicnic');
    expect(act(state, 'candleBlow')).toBe(state);
    state = act(finish(state), 'skipDialogue');
    expect(state.picnicPrepared).toBe(true);
    expect(act(state, 'primary')).toBe(state);
    state = act(state, 'candleBlow');
    expect(state.animation?.kind).toBe('celebrate');
    state = act(finish(state), 'primary');
    expect(state.scene).toBe('freeplay');
  });

  it('discovers the letter through the tin and rejects stale opening completion', () => {
    const state: GameState = { ...clearing(), scene: 'freeplay', phase: 'freeplay', cakeRevealed: true, picnicPrepared: true, candleBlown: true };
    expect(act(state, 'letterRead')).toBe(state);
    const opening = act(state, 'tinOpen');
    expect(opening.animation?.kind).toBe('openTin');
    expect(act(opening, 'letterRead')).toBe(opening);
    expect(reduceGame(opening, { type: 'animationDone', token: opening.animation!.token - 1 })).toBe(opening);
    const revealed = finish(opening);
    expect(revealed.letter).toBe('revealed');
    expect(act(revealed, 'letterRead').letter).toBe('read');
    expect(act(revealed, 'primary')).toBe(revealed);
  });

  it('restores interrupted tin opening with a retryable tin, never an inaccessible letter', () => {
    const state: GameState = { ...clearing(), scene: 'freeplay', phase: 'freeplay', cakeRevealed: true, picnicPrepared: true, candleBlown: true };
    const restored = decodeCheckpoint(encodeCheckpoint(act(state, 'tinOpen')))!;
    expect(restored.phase).toBe('freeplay');
    expect(restored.letter).toBe('hidden');
    expect(act(restored, 'tinOpen').animation?.kind).toBe('openTin');
    const revealed = finish(act(restored, 'tinOpen'));
    expect(decodeCheckpoint(encodeCheckpoint(revealed))?.letter).toBe('revealed');
  });
});
