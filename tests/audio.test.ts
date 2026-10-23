import { describe, expect, it, vi } from 'vitest';
import { createAudio, syntheticVoices } from '../src/platform/audio';

function platform(resume: () => Promise<void> = () => Promise.resolve()) {
  const oscillators: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; frequency: { setValueAtTime: ReturnType<typeof vi.fn> }; type: string }[] = [];
  const sources: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; buffer: AudioBuffer | null }[] = [];
  const context = {
    currentTime: 0, destination: {}, resume: vi.fn(resume), suspend: vi.fn(() => Promise.resolve()), close: vi.fn(() => Promise.resolve()),
    createOscillator() { const oscillator = { start: vi.fn(), stop: vi.fn(), frequency: { setValueAtTime: vi.fn() }, type: '', connect: vi.fn() }; oscillators.push(oscillator); return oscillator; },
    createGain() { return { gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() }; },
    createBufferSource() { const source = { buffer: null as AudioBuffer | null, start: vi.fn(), stop: vi.fn(), connect: vi.fn(), disconnect: vi.fn() }; sources.push(source); return source; },
  };
  return { context, oscillators, sources, factory: () => context as unknown as AudioContext };
}

async function settleAudio() {
  for (let turn = 0; turn < 8; turn += 1) await Promise.resolve();
}

describe('gesture-unlocked speech reactions', () => {
  it('stays silent while disabled or before a gesture and identifies synthetic fallback honestly', async () => {
    const runtime = platform();
    const audio = createAudio({ contextFactory: runtime.factory, clips: {} });
    await audio.speak('usagi');
    audio.setEnabled(true);
    await audio.speak('usagi');
    expect(runtime.oscillators).toHaveLength(0);
    await audio.unlock();
    await audio.speak('usagi');
    expect(runtime.oscillators[0].start).toHaveBeenCalledOnce();
    expect(syntheticVoices.usagi.source).toBe('synthetic');
    expect(new Set(Object.values(syntheticVoices).map(voice => voice.frequency)).size).toBe(3);
  });
  it('cancels a deferred request on pause instead of playing after resume resolves', async () => {
    let resolve!: () => void;
    const runtime = platform(() => new Promise<void>(done => { resolve = done; }));
    const audio = createAudio({ contextFactory: runtime.factory, clips: {} });
    audio.setEnabled(true);
    const unlocked = audio.unlock();
    const speech = audio.speak('chiikawa');
    audio.pause();
    resolve();
    await unlocked;
    await speech;
    expect(runtime.oscillators).toHaveLength(0);
    expect(runtime.context.suspend).toHaveBeenCalledTimes(2);
  });
  it('stops previous speech before another character and cancels it on mute', async () => {
    const runtime = platform();
    const audio = createAudio({ contextFactory: runtime.factory, clips: {} });
    audio.setEnabled(true);
    await audio.unlock();
    await audio.speak('hachiware');
    const first = runtime.oscillators[0];
    await audio.speak('usagi');
    expect(first.stop).toHaveBeenCalledTimes(2);
    expect(runtime.oscillators[1].frequency.setValueAtTime).toHaveBeenCalledWith(syntheticVoices.usagi.frequency, 0);
    audio.setEnabled(false);
    expect(runtime.oscillators[1].stop).toHaveBeenCalledTimes(2);
  });
  it('stays silent when the gesture context cannot resume', async () => {
    const runtime = platform(() => Promise.reject(new Error('resume blocked')));
    const audio = createAudio({ contextFactory: runtime.factory, clips: {} });
    audio.setEnabled(true);
    const unlocked = audio.unlock();
    const speech = audio.speak('chiikawa');
    await unlocked;
    await speech;
    expect(runtime.oscillators).toHaveLength(0);
    expect(runtime.sources).toHaveLength(0);
  });
  it('plays a decoded local clip in the gesture-resumed context and stops it on pause', async () => {
    const runtime = platform();
    const loadBuffer = vi.fn(async () => ({ duration: 0.2 }) as AudioBuffer);
    const audio = createAudio({ contextFactory: runtime.factory, loadBuffer, clips: { usagi: '/assets/audio/usagi.mp3' } });
    audio.setEnabled(true);
    await audio.unlock();
    await audio.speak('usagi');
    expect(loadBuffer).toHaveBeenCalledWith(runtime.context, '/assets/audio/usagi.mp3');
    expect(runtime.sources[0].start).toHaveBeenCalledOnce();
    expect(runtime.oscillators).toHaveLength(0);
    audio.pause();
    expect(runtime.sources[0].stop).toHaveBeenCalledOnce();
  });
  it.each(['mute', 'pause'] as const)('does not start decoded or fallback audio after %s during slow decode', async interruption => {
    let reject!: () => void;
    const runtime = platform();
    const loadBuffer = vi.fn(() => new Promise<AudioBuffer>((_done, fail) => { reject = () => fail(new Error('decode failed')); }));
    const audio = createAudio({ contextFactory: runtime.factory, loadBuffer, clips: { chiikawa: '/assets/audio/chiikawa.mp3' } });
    audio.setEnabled(true);
    await audio.unlock();
    const speech = audio.speak('chiikawa');
    await Promise.resolve();
    if (interruption === 'mute') audio.setEnabled(false);
    else audio.pause();
    reject();
    await speech;
    expect(runtime.oscillators).toHaveLength(0);
    expect(runtime.sources).toHaveLength(0);
  });
  it('chooses curiosity clips from text and never uses nani for a birthday greeting', async () => {
    const runtime = platform();
    const loadBuffer = vi.fn(async () => ({ duration: 0.2 }) as AudioBuffer);
    const audio = createAudio({ contextFactory: runtime.factory, loadBuffer, clips: { hachiware: ['/assets/audio/hachiware-oi.mp3', '/assets/audio/hachiware-nani.mp3'] } });
    audio.setEnabled(true);
    await audio.unlock();
    await audio.speak('hachiware', 'Chúc mừng sinh nhật Ngọt!');
    expect(runtime.sources[0].buffer).toBe(await loadBuffer.mock.results[0].value);
    await audio.speak('hachiware', 'Ở đó có gì nhỉ?');
    expect(runtime.sources[1].buffer).toBe(await loadBuffer.mock.results[1].value);
  });
  it('preloads the chosen music but waits for the reveal and keeps it through voice changes', async () => {
    const runtime = platform();
    const loadBuffer = vi.fn(async () => ({ duration: 30 }) as AudioBuffer);
    const audio = createAudio({ contextFactory: runtime.factory, clips: {}, musicUrl: '/assets/audio/birthday.mp3', loadBuffer });
    audio.setEnabled(true);
    await audio.unlock();
    expect(loadBuffer).toHaveBeenCalledWith(runtime.context, '/assets/audio/birthday.mp3');
    expect(runtime.sources).toHaveLength(0);
    audio.startMusic();
    await settleAudio();
    expect(runtime.sources).toHaveLength(1);
    expect(runtime.sources[0].start).toHaveBeenCalledWith(0, 0);
    await audio.speak('chiikawa');
    audio.cancel();
    audio.startMusic();
    await settleAudio();
    expect(runtime.sources).toHaveLength(1);
    expect(runtime.sources[0].stop).not.toHaveBeenCalled();
    runtime.context.currentTime = 12;
    audio.pause();
    expect(runtime.sources[0].stop).toHaveBeenCalledOnce();
    audio.resume();
    await settleAudio();
    expect(runtime.sources[1].start).toHaveBeenCalledWith(0, 12);
    expect(loadBuffer).toHaveBeenCalledOnce();
  });
  it('cancels a music decode on pause and starts only once after explicit resume', async () => {
    let resolve!: (value: AudioBuffer) => void;
    const runtime = platform();
    const audio = createAudio({ contextFactory: runtime.factory, clips: {}, musicUrl: '/assets/audio/birthday.mp3', loadBuffer: () => new Promise<AudioBuffer>(done => { resolve = done; }) });
    audio.setEnabled(true);
    await audio.unlock();
    audio.startMusic();
    audio.pause();
    resolve({ duration: 30 } as AudioBuffer);
    await settleAudio();
    expect(runtime.sources).toHaveLength(0);
    audio.resume();
    await settleAudio();
    expect(runtime.sources).toHaveLength(1);
    audio.stopMusic();
    audio.resume();
    await settleAudio();
    expect(runtime.sources).toHaveLength(1);
  });
  it('does not fetch a placeholder or invent music when no track is supplied', async () => {
    const runtime = platform();
    const loadBuffer = vi.fn();
    const audio = createAudio({ contextFactory: runtime.factory, clips: {}, musicUrl: null, loadBuffer });
    audio.setEnabled(true);
    await audio.unlock();
    audio.startMusic();
    await settleAudio();
    expect(loadBuffer).not.toHaveBeenCalled();
    expect(runtime.sources).toHaveLength(0);
    expect(runtime.oscillators).toHaveLength(0);
  });
  it('keeps one music source running while letter speech is paused, then honors a full pause and replay stop', async () => {
    const runtime = platform();
    const audio = createAudio({ contextFactory: runtime.factory, clips: {}, musicUrl: '/assets/audio/birthday.mp3', loadBuffer: async () => ({ duration: 30 }) as AudioBuffer });
    audio.setEnabled(true);
    await audio.unlock();
    audio.startMusic();
    await settleAudio();
    await audio.speak('chiikawa');
    runtime.context.currentTime = 7;
    audio.pause({ music: false });
    await audio.speak('usagi');
    await audio.unlock();
    await settleAudio();
    expect(runtime.sources).toHaveLength(1);
    expect(runtime.sources[0].stop).not.toHaveBeenCalled();
    expect(runtime.context.suspend).not.toHaveBeenCalled();
    expect(runtime.oscillators).toHaveLength(1);
    runtime.context.currentTime = 12;
    audio.pause();
    expect(runtime.sources[0].stop).toHaveBeenCalledOnce();
    expect(runtime.context.suspend).toHaveBeenCalledOnce();
    audio.resume();
    await settleAudio();
    expect(runtime.sources[1].start).toHaveBeenCalledWith(0, 12);
    audio.stopMusic();
    audio.pause({ music: false });
    await audio.unlock();
    await settleAudio();
    expect(runtime.sources).toHaveLength(2);
    expect(runtime.sources[1].stop).toHaveBeenCalledOnce();
  });
});
