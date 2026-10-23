import { describe, expect, it } from 'vitest';
import { createInitialState } from '../src/story/progression';
import { objectAction, withinObjectTarget } from '../src/world/interaction';
import { meadowHeight, meadowRoad } from '../src/world/meadow';
import { paperStarPose, paperStarRest, scenePoses, tinOpening, walkingPose } from '../src/world/choreography';

describe('tactile world gates', () => {
  it('pads only the thin dimension around the visible leaf', () => {
    const leaf = { left: 467, right: 638, top: 249, bottom: 267 };
    expect(withinObjectTarget(leaf, 550, 237)).toBe(true);
    expect(withinObjectTarget(leaf, 550, 279)).toBe(true);
    expect(withinObjectTarget(leaf, 550, 281)).toBe(false);
    expect(withinObjectTarget(leaf, 430, 258)).toBe(false);
    expect(withinObjectTarget(leaf, 700, 258)).toBe(false);
  });

  it('requires the correct physical prop and story phase for each task', () => {
    const ready = { ...createInitialState(), phase: 'ready' as const };
    expect(objectAction({ ...ready, scene: 'cottage' }, 'cloth')).toBeNull();
    expect(objectAction({ ...ready, scene: 'cottage' }, 'dig')).toEqual({ type: 'digStart' });
    expect(objectAction({ ...ready, scene: 'dig', cakeRevealed: true }, 'dig')).toBeNull();
    expect(objectAction({ ...ready, scene: 'dig', cakeRevealed: true }, 'cloth')).toEqual({ type: 'picnicStart' });
    expect(objectAction({ ...ready, scene: 'picnic', cakeRevealed: true }, 'candle')).toBeNull();
    expect(objectAction({ ...ready, scene: 'picnic', cakeRevealed: true, picnicPrepared: true }, 'candle')).toEqual({ type: 'candleBlow' });
    const picnic = { ...ready, scene: 'freeplay' as const, phase: 'freeplay' as const, cakeRevealed: true, picnicPrepared: true };
    expect(objectAction(picnic, 'letter')).toBeNull();
    expect(objectAction(picnic, 'tin')).toEqual({ type: 'tinOpen' });
    expect(objectAction({ ...picnic, letter: 'revealed' }, 'tin')).toBeNull();
    expect(objectAction({ ...picnic, letter: 'revealed' }, 'letter')).toEqual({ type: 'letterRead' });
    expect(objectAction({ ...picnic, letter: 'read' }, 'letter')).toEqual({ type: 'letterRead' });
    expect(objectAction({ ...picnic, paused: true }, 'tin')).toBeNull();
    expect(objectAction({ ...picnic, animation: { kind: 'openTin', token: 3 } }, 'tin')).toBeNull();
  });
});

describe('meadow staging', () => {
  it('recedes through two bends and rises above the flat foreground', () => {
    const samples = Array.from({ length: 101 }, (_, i) => meadowRoad(12 - i * 0.2));
    expect(Math.max(...samples.map(sample => sample.x)) - Math.min(...samples.map(sample => sample.x))).toBeGreaterThan(6);
    expect(samples[0].width).toBeGreaterThan(samples.at(-1)!.width * 15);
    expect(meadowHeight(0, -8)).toBeGreaterThan(meadowHeight(0, 2) + 0.3);
  });

  it('gives the leader a head start while every traveler settles without a jump', () => {
    const resting = scenePoses('meadow');
    expect(walkingPose(1, 0.1, resting[1], true).position[2]).toBeLessThan(resting[1][2]);
    expect(walkingPose(2, 0.1, resting[2], true).position).toEqual(resting[2]);
    for (let actor = 0; actor < 3; actor++) {
      expect(walkingPose(actor, 0, resting[actor], true).position).toEqual(resting[actor]);
      expect(walkingPose(actor, 1, resting[actor], false).position).toEqual(resting[actor]);
      expect(walkingPose(actor, 1, resting[actor], false).lift).toBe(0);
      expect(walkingPose(actor, 1, resting[actor], false).back).toBe(false);
    }
  });

  it('opens the lid before the letter rises and holds the discovered envelope', () => {
    expect(tinOpening(0.4).visible).toBe(false);
    expect(tinOpening(0.4).lid[0]).toBeGreaterThan(1.6);
    expect(tinOpening(0.5).visible).toBe(true);
    expect(tinOpening(1).letter[1]).toBeGreaterThan(2);
    expect(tinOpening(0.9)).toEqual(tinOpening(1));
  });
  it('lifts paper stars before carrying them across the companions faces', () => {
    for (let actor = 0; actor < 5; actor++) {
      expect(paperStarPose(actor, 0)).toEqual(paperStarRest(actor));
      for (let frame = 22; frame <= 62; frame++) expect(paperStarPose(actor, frame / 100)[1]).toBeGreaterThanOrEqual(4.4);
      expect(paperStarPose(actor, 0.95)).toEqual(paperStarPose(actor, 1));
    }
  });

});
