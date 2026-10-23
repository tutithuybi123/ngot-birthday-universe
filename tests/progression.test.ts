import { describe, expect, it } from 'vitest';
import { createInitialState, reduceGame, validateWorldCue } from '../src/story/progression';
import type { GameState, SceneId } from '../src/contracts';

function finish(state: GameState): GameState {
  return state.animation ? reduceGame(state, { type: 'animationDone', token: state.animation.token }) : state;
}

function reach(scene: SceneId): GameState {
  let state = createInitialState();
  for (let turn = 0; turn < 80 && state.scene !== scene; turn += 1) {
    if (state.animation) state = finish(state);
    else if (state.phase === 'dialogue') state = reduceGame(state, { type: 'skipDialogue' });
    else if (state.scene === 'waterfall' && state.leaf === 'shore') state = reduceGame(state, { type: 'leafSelect' });
    else if (state.scene === 'waterfall' && state.leaf === 'selected') state = reduceGame(state, { type: 'leafPlace' });
    else if (state.scene === 'waterfall' && state.leaf === 'placed') state = reduceGame(state, { type: 'leafCross' });
    else if (state.scene === 'cottage' || state.scene === 'dig' && !state.cakeRevealed) state = reduceGame(state, { type: 'digStart' });
    else if (state.scene === 'dig' || state.scene === 'picnic' && !state.picnicPrepared) state = reduceGame(state, { type: 'picnicStart' });
    else state = reduceGame(state, { type: 'primary' });
  }
  return state.animation?.kind === 'dig' ? state : finish(state);
}

describe('public story actions', () => {
  it('one cottage confirmation starts excavation in the same clearing without travel', () => {
    const cottage = reduceGame(reach('cottage'), { type: 'skipDialogue' });
    const approach = reduceGame(cottage, { type: 'digStart' });
    expect(approach.scene).toBe('dig');
    expect(approach.animation?.kind).toBe('dig');
    expect(approach.cakeRevealed).toBe(false);
    expect(reduceGame(approach, { type: 'primary' })).toBe(approach);
  });
  it('leaves the forest via meadow and waits for a deliberate walk to the cottage', () => {
    let state = reduceGame(reach('waterfall'), { type: 'skipDialogue' });
    state = reduceGame(state, { type: 'leafSelect' });
    state = finish(reduceGame(state, { type: 'leafPlace' }));
    state = finish(reduceGame(state, { type: 'leafCross' }));
    expect(state.scene).toBe('meadow');
    expect(state.animation?.kind).toBe('travel');
    state = finish(state);
    expect(state.phase).toBe('dialogue');
    expect(reduceGame(state, { type: 'primary' })).toBe(state);
    state = reduceGame(state, { type: 'skipDialogue' });
    expect(reduceGame(state, { type: 'primary' }).scene).toBe('cottage');
  });
  it('prepares picnic in place before opening wishes or accepting the candle action', () => {
    let state = finish(reach('dig'));
    state = reduceGame(state, { type: 'skipDialogue' });
    state = reduceGame(state, { type: 'picnicStart' });
    expect(state.scene).toBe('picnic');
    expect(state.animation?.kind).toBe('preparePicnic');
    expect(state.picnicPrepared).toBe(false);
    expect(reduceGame(state, { type: 'primary' })).toBe(state);
    const token = state.animation!.token;
    state = finish(state);
    expect(state.picnicPrepared).toBe(true);
    expect(state.phase).toBe('dialogue');
    expect(reduceGame(state, { type: 'animationDone', token })).toBe(state);
  });
  it('accepts a paused active caption but rejects captions after settlement or replay', () => {
    const active = reduceGame(createInitialState(), { type: 'primary' });
    const cue = { token: active.animation!.token, text: 'Xuyên qua những đám mây…', scene: 'orbit' as const };
    expect(validateWorldCue(active, cue)).toBe(cue);
    expect(validateWorldCue(reduceGame(active, { type: 'pause' }), cue)).toBe(cue);
    expect(validateWorldCue(finish(active), cue)).toBeNull();
    const replay = reduceGame(finish(active), { type: 'replay', orbit: true });
    expect(validateWorldCue(reduceGame(replay, { type: 'primary' }), cue)).toBeNull();
  });
  it('locks dialogue and primary actions while travelling to a new scene', () => {
    let state = reduceGame(reach('forest'), { type: 'skipDialogue' });
    state = reduceGame(state, { type: 'primary' });
    expect(state.scene).toBe('trail');
    expect(state.animation?.kind).toBe('travel');
    expect(reduceGame(state, { type: 'next' })).toBe(state);
    expect(reduceGame(state, { type: 'primary' })).toBe(state);
    expect(finish(state).phase).toBe('dialogue');
  });
  it('requires selecting and placing the bridge before crossing', () => {
    let state = reduceGame(reach('waterfall'), { type: 'skipDialogue' });
    expect(reduceGame(state, { type: 'animationDone', token: 999 })).toBe(state);
    state = reduceGame(state, { type: 'leafSelect' });
    expect(state.leaf).toBe('selected');
    expect(state.animation).toBeNull();
    state = reduceGame(state, { type: 'leafPlace' });
    expect(state.leaf).toBe('selected');
    expect(state.animation?.kind).toBe('placeLeaf');
    expect(reduceGame(state, { type: 'primary' })).toBe(state);
    expect(reduceGame(state, { type: 'next' })).toBe(state);
    expect(reduceGame(state, { type: 'skipAnimation' })).toBe(state);
    expect(reduceGame(state, { type: 'animationDone', token: state.animation!.token - 1 })).toBe(state);
    const placementToken = state.animation!.token;
    state = finish(state);
    expect(state.leaf).toBe('placed');
    expect(state.phase).toBe('ready');
    expect(reduceGame(state, { type: 'animationDone', token: placementToken })).toBe(state);
    state = reduceGame(state, { type: 'leafCross' });
    expect(state.animation?.kind).toBe('cross');
    expect(reduceGame(state, { type: 'animationDone', token: placementToken })).toBe(state);
    expect(finish(state).leaf).toBe('crossed');
  });
  it('placement only accepts an explicit leaf action and waits for animation completion', () => {
    let state = reduceGame(reach('waterfall'), { type: 'skipDialogue' });
    state = reduceGame(state, { type: 'leafSelect' });
    expect(reduceGame(state, { type: 'primary' })).toBe(state);
    state = reduceGame(state, { type: 'leafPlace' });
    expect(state.leaf).toBe('selected');
    expect(state.animation?.kind).toBe('placeLeaf');
    expect(finish(state).leaf).toBe('placed');
  });
  it('rejects stale and duplicate animation completion, including after replay', () => {
    const first = reduceGame(createInitialState(), { type: 'primary' });
    const token = first.animation!.token;
    const settled = finish(first);
    expect(reduceGame(settled, { type: 'animationDone', token })).toBe(settled);
    const replay = reduceGame(settled, { type: 'replay', orbit: true });
    const second = reduceGame(replay, { type: 'primary' });
    expect(second.animation!.token).toBeGreaterThan(token);
    expect(reduceGame(second, { type: 'animationDone', token })).toBe(second);
    expect(finish(second).scene).toBe('forest');
  });
  it('dig skip lands at cake reveal and preserves all reveal dialogue', () => {
    let state = reach('dig');
    state = reduceGame(state, { type: 'digStart' });
    expect(state.animation?.kind).toBe('dig');
    state = reduceGame(state, { type: 'skipAnimation' });
    expect(state.scene).toBe('dig');
    expect(state.cakeRevealed).toBe(true);
    expect(state.phase).toBe('dialogue');
    expect(state.dialogueIndex).toBe(0);
    expect(reduceGame(state, { type: 'primary' })).toBe(state);
  });
  it('rejects inputs and completion while paused, then resumes the same beat', () => {
    const animation = reduceGame(createInitialState(), { type: 'primary' });
    const paused = reduceGame(animation, { type: 'pause' });
    expect(reduceGame(paused, { type: 'next' })).toBe(paused);
    expect(reduceGame(paused, { type: 'animationDone', token: animation.animation!.token })).toBe(paused);
    expect(reduceGame(paused, { type: 'skipAnimation' })).toBe(paused);
    const resumed = reduceGame(paused, { type: 'resume' });
    expect(resumed.animation).toEqual(animation.animation);
    expect(finish(resumed).scene).toBe('forest');
  });
  it('reaches freeplay without leaving the clearing after an explicit candle celebration', () => {
    let state = reach('picnic');
    state = reduceGame(state, { type: 'skipDialogue' });
    state = reduceGame(state, { type: 'candleBlow' });
    expect(state.animation?.kind).toBe('celebrate');
    state = finish(state);
    expect(state.candleBlown).toBe(true);
    expect(state.scene).toBe('picnic');
    const freeplay = reduceGame(state, { type: 'primary' });
    expect(freeplay.scene).toBe('freeplay');
    expect(freeplay.phase).toBe('freeplay');
    expect(freeplay.animation).toBeNull();
  });
});
