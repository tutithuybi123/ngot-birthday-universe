import { expect, it } from 'vitest';
import { decodeCheckpoint, encodeCheckpoint } from '../src/story/checkpoint';
import { createInitialState, reduceGame } from '../src/story/progression';
import type { GameAction, GameState } from '../src/contracts';

function advance(state: GameState): GameState {
  let action: GameAction = { type: 'primary' };
  if (state.animation) action = { type: 'animationDone', token: state.animation.token };
  else if (state.phase === 'dialogue') action = { type: 'skipDialogue' };
  else if (state.scene === 'waterfall') action = { type: state.leaf === 'shore' ? 'leafSelect' : state.leaf === 'selected' ? 'leafPlace' : 'leafCross' };
  else if (state.scene === 'cottage' || state.scene === 'dig' && !state.cakeRevealed) action = { type: 'digStart' };
  else if (state.scene === 'dig' || state.scene === 'picnic' && !state.picnicPrepared) action = { type: 'picnicStart' };
  return reduceGame(state, action);
}

it('rejects malformed, unknown and contradictory checkpoints safely', () => {
  for (const text of ['broken', 'null', '{}', JSON.stringify({ version: 2, state: { ...createInitialState(), scene: 'picnic' } }), JSON.stringify({ version: 2, state: { ...createInitialState(), scene: 'unlisted' } })]) {
    expect(decodeCheckpoint(text)).toBeNull();
  }
});

it('roundtrips stable meaning and preferences', () => {
  const state = reduceGame(createInitialState(), { type: 'setSound', enabled: true });
  expect(decodeCheckpoint(encodeCheckpoint(state))).toEqual(state);
});

it('migrates saves without letter progress but rejects invalid or premature letter reveals', () => {
  const legacy = JSON.parse(encodeCheckpoint(createInitialState()));
  delete legacy.state.letter;
  expect(decodeCheckpoint(JSON.stringify(legacy))?.letter).toBe('hidden');
  for (const letter of [null, 'opened', 'revealed', 'read']) {
    expect(decodeCheckpoint(JSON.stringify({ version: 2, state: { ...createInitialState(), letter } }))).toBeNull();
  }
});

it('rejects dialogue states whose interaction has already completed', () => {
  const waterfall = { ...createInitialState(), scene: 'waterfall', phase: 'dialogue', leaf: 'placed' };
  const picnic = { ...createInitialState(), scene: 'picnic', phase: 'dialogue', leaf: 'crossed', cakeRevealed: true, candleBlown: true };
  for (const state of [waterfall, picnic]) expect(decodeCheckpoint(JSON.stringify({ version: 2, state }))).toBeNull();
});

it('resets legacy version one checkpoints rather than interpreting old scene semantics', () => {
  expect(decodeCheckpoint(JSON.stringify({ version: 1, state: createInitialState() }))).toBeNull();
});

it('restarts interrupted picnic preparation before allowing wishes and candles', () => {
  let state = createInitialState();
  for (let turn = 0; turn < 100 && state.animation?.kind !== 'preparePicnic'; turn += 1) {
    state = advance(state);
  }
  expect(state.animation?.kind).toBe('preparePicnic');
  const restored = decodeCheckpoint(encodeCheckpoint(state))!;
  expect(restored.scene).toBe('picnic');
  expect(restored.picnicPrepared).toBe(false);
  expect(restored.phase).toBe('ready');
  const restarted = reduceGame(restored, { type: 'picnicStart' });
  expect(restarted.animation?.kind).toBe('preparePicnic');
  const prepared = reduceGame(restarted, { type: 'animationDone', token: restarted.animation!.token });
  expect(decodeCheckpoint(encodeCheckpoint(prepared))!.picnicPrepared).toBe(true);
  expect(decodeCheckpoint(JSON.stringify({ version: 2, state: { ...restored, candleBlown: true } }))).toBeNull();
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
    state = advance(state);
  }
  state = reduceGame(state, { type: 'leafSelect' });
  state = reduceGame(state, { type: 'leafPlace' });
  const restored = decodeCheckpoint(encodeCheckpoint(state))!;
  expect(restored.leaf).toBe('selected');
  expect(restored.phase).toBe('ready');
  expect(restored.animation).toBeNull();
  expect(reduceGame(restored, { type: 'leafPlace' }).animation?.kind).toBe('placeLeaf');
});

it('restarts an uncommitted excavation after reload but preserves its committed reveal', () => {
  let state = createInitialState();
  for (let turn = 0; turn < 80 && state.animation?.kind !== 'dig'; turn += 1) {
    state = advance(state);
  }
  expect(state.animation?.kind).toBe('dig');
  const interruptedToken = state.animation!.token;
  const restored = decodeCheckpoint(encodeCheckpoint(state))!;
  expect(restored.scene).toBe('dig');
  expect(restored.phase).toBe('ready');
  expect(restored.leaf).toBe('crossed');
  expect(restored.cakeRevealed).toBe(false);
  expect(restored.animation).toBeNull();
  const restarted = reduceGame(restored, { type: 'digStart' });
  expect(restarted.animation?.kind).toBe('dig');
  expect(restarted.animation!.token).toBeGreaterThan(interruptedToken);
  expect(reduceGame(restarted, { type: 'animationDone', token: interruptedToken })).toBe(restarted);
  const revealed = reduceGame(restarted, { type: 'animationDone', token: restarted.animation!.token });
  const revealedDialogue = reduceGame(revealed, { type: 'next' });
  const revealedRestore = decodeCheckpoint(encodeCheckpoint(revealedDialogue))!;
  expect(revealedRestore.scene).toBe('dig');
  expect(revealedRestore.cakeRevealed).toBe(true);
  expect(revealedRestore.phase).toBe('dialogue');
  expect(revealedRestore.dialogueIndex).toBe(1);
  expect(revealedRestore.animation).toBeNull();
  expect(reduceGame(revealedRestore, { type: 'primary' })).toBe(revealedRestore);
});
