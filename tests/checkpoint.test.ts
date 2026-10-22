import { expect, it } from 'vitest';
import { decodeCheckpoint, encodeCheckpoint } from '../src/story/checkpoint';
import { createInitialState, reduceGame } from '../src/story/progression';

it('rejects malformed, unknown and contradictory checkpoints safely', () => {
  for (const text of ['broken', 'null', '{}', JSON.stringify({ version: 1, state: { ...createInitialState(), scene: 'picnic' } }), JSON.stringify({ version: 1, state: { ...createInitialState(), scene: 'unlisted' } })]) {
    expect(decodeCheckpoint(text)).toBeNull();
  }
});

it('roundtrips stable meaning and preferences', () => {
  const state = reduceGame(createInitialState(), { type: 'setSound', enabled: true });
  expect(decodeCheckpoint(encodeCheckpoint(state))).toEqual(state);
});

it('rejects dialogue states whose interaction has already completed', () => {
  const waterfall = { ...createInitialState(), scene: 'waterfall', phase: 'dialogue', leaf: 'placed' };
  const picnic = { ...createInitialState(), scene: 'picnic', phase: 'dialogue', leaf: 'crossed', cakeRevealed: true, candleBlown: true };
  for (const state of [waterfall, picnic]) expect(decodeCheckpoint(JSON.stringify({ version: 1, state }))).toBeNull();
});

it('restores an interrupted descent at its uncommitted starting point', () => {
  const state = reduceGame(createInitialState(), { type: 'primary' });
  const restored = decodeCheckpoint(encodeCheckpoint(state))!;
  expect(restored.scene).toBe('orbit');
  expect(restored.phase).toBe('ready');
  expect(restored.animation).toBeNull();
  expect(reduceGame(restored, { type: 'primary' }).animation?.kind).toBe('enter');
});

it('restores interrupted leaf placement as selected and requires a fresh placement beat', () => {
  let state = createInitialState();
  for (let turn = 0; turn < 50 && !(state.scene === 'waterfall' && state.phase === 'ready'); turn += 1) {
    state = state.animation ? reduceGame(state, { type: 'animationDone', token: state.animation.token }) : reduceGame(state, { type: state.phase === 'dialogue' ? 'skipDialogue' : 'primary' });
  }
  state = reduceGame(state, { type: 'leafSelect' });
  state = reduceGame(state, { type: 'leafPlace' });
  const restored = decodeCheckpoint(encodeCheckpoint(state))!;
  expect(restored.leaf).toBe('selected');
  expect(restored.phase).toBe('ready');
  expect(restored.animation).toBeNull();
  expect(reduceGame(restored, { type: 'primary' }).animation?.kind).toBe('placeLeaf');
});
