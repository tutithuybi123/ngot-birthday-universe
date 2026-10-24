import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameAction, ToyId, WorldCue, WorldReaction } from '../src/contracts';
import { createInitialState } from '../src/story/progression';
import { encodeCheckpoint } from '../src/story/checkpoint';

const runtime = vi.hoisted(() => ({ callbacks: [] as { emit: (action: GameAction) => void; present: (cue: WorldCue) => void; react: (reaction: WorldReaction) => void }[], speech: vi.fn(), cancel: vi.fn(), pause: vi.fn(), update: vi.fn(), enabled: vi.fn(), startMusic: vi.fn(), stopMusic: vi.fn(), resume: vi.fn() }));
vi.mock('../src/world/index', () => ({ createWorld: vi.fn(async (_container, emit, present, react) => {
  runtime.callbacks.push({ emit, present, react });
  return { update: runtime.update, resize: vi.fn(), dispose: vi.fn(), playToy: (toy: ToyId) => react({ toy, text: `Món đồ ${toy} đã thay đổi.`, speaker: 'hachiware' }) };
}) }));
vi.mock('../src/platform/audio', () => ({ createAudio: () => ({ speak: runtime.speech, cancel: runtime.cancel, pause: runtime.pause, setEnabled: runtime.enabled, startMusic: runtime.startMusic, stopMusic: runtime.stopMusic, resume: runtime.resume, unlock: vi.fn(), dispose: vi.fn() }) }));
import { mountApp } from '../src/app';
import { gameCopy } from '../src/content';

class Element extends EventTarget {
  textContent = ''; innerHTML = ''; hidden = false; disabled = false; open = false; checked = false; dataset: Record<string, string> = {}; tagName = 'DIV';
  append(): void {}
  replaceChildren(): void {}
  showModal(): void { this.open = true; }
  close(): void { this.open = false; }
  closest(): Element | null { return this.tagName === 'BUTTON' ? this : null; }
  click(): void { if (!this.disabled) this.dispatchEvent(new Event('click')); }
}

class Root extends Element {
  elements = new Map<string, Element>();
  toys = ['chiikawa', 'hachiware', 'usagi', 'stars', 'leaf', 'tin'].map(toy => { const button = new Element(); button.dataset.toy = toy; return button; });
  querySelector(selector: string): Element {
    if (!this.elements.has(selector)) this.elements.set(selector, new Element());
    return this.elements.get(selector)!;
  }
  querySelectorAll(): Element[] { return this.toys; }
}

let cleanup: (() => void) | undefined;
const settle = async () => { await Promise.resolve(); await Promise.resolve(); };
function pointer(root: Root, x = 100, y = 100, consumed = false, endX = x) {
  for (const type of ['pointerdown', 'pointerup']) {
    const event = Object.assign(new Event(type, { cancelable: true }), { pointerId: 1, clientX: type === 'pointerup' ? endX : x, clientY: y });
    if (consumed && type === 'pointerup') event.preventDefault();
    root.dispatchEvent(event);
  }
}

beforeEach(() => {
  runtime.callbacks.length = 0;
  vi.clearAllMocks();
  const state = { ...createInitialState(), scene: 'freeplay' as const, phase: 'freeplay' as const, leaf: 'crossed' as const, cakeRevealed: true, picnicPrepared: true, candleBlown: true, sound: true };
  const storage = new Map([['ngot-birthday-v1', encodeCheckpoint(state)]]);
  const document = Object.assign(new EventTarget(), { hidden: false, createElement: () => new Element(), documentElement: { style: { setProperty: vi.fn() } } });
  const window = Object.assign(new EventTarget(), { visualViewport: Object.assign(new EventTarget(), { height: 390 }), setTimeout, clearTimeout });
  vi.stubGlobal('document', document);
  vi.stubGlobal('window', window);
  vi.stubGlobal('innerHeight', 390);
  vi.stubGlobal('innerWidth', 844);
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }));
  vi.stubGlobal('localStorage', { getItem: (key: string) => storage.get(key), setItem: (key: string, value: string) => storage.set(key, value) });
});
afterEach(() => { cleanup?.(); cleanup = undefined; vi.unstubAllGlobals(); });

describe('shell world reaction integration', () => {
  it('opens old saves with sound and full movement and keeps the pause menu minimal', async () => {
    vi.stubGlobal('localStorage', { getItem: () => encodeCheckpoint({ ...createInitialState(), sound: false, reducedMotion: true }), setItem: vi.fn() });
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    expect(runtime.enabled).toHaveBeenCalledWith(true);
    expect(runtime.update).toHaveBeenLastCalledWith(expect.objectContaining({ sound: true, reducedMotion: false }));
    const menu = root.innerHTML.match(/<dialog class="menu-dialog">([\s\S]*?)<\/dialog>/)![1];
    const resume = root.innerHTML.match(/<section class="resume-screen"[^>]*>([\s\S]*?)<\/section>/)![1];
    expect([...menu.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map(match => match[1])).toEqual(['Tiếp tục', 'Quay lại từ hành tinh']);
    expect([...resume.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map(match => match[1])).toEqual(['Tiếp tục']);
    expect(root.innerHTML).not.toContain('Một lần chạm, một câu chuyện nhỏ');
    expect(root.innerHTML).not.toContain('class="hint"');
    expect(root.innerHTML).not.toContain('Đọc lời chúc');
    expect(root.innerHTML).not.toContain('class="action-row"');
  });
  it('shows the same world feedback from a toy button or a canvas callback and does not repeat speech on resume', async () => {
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    root.toys[3].click();
    expect(root.querySelector('.line').textContent).toBe('Món đồ stars đã thay đổi.');
    expect(runtime.speech).toHaveBeenCalledTimes(1);
    root.querySelector('.menu-button').click();
    runtime.callbacks[0].react({ toy: 'leaf', text: 'Không được hiện lúc pause.', speaker: 'usagi' });
    expect(root.querySelector('.line').textContent).toBe('Món đồ stars đã thay đổi.');
    root.querySelector('.continue').click();
    expect(runtime.speech).toHaveBeenCalledTimes(1);
    runtime.callbacks[0].react({ toy: 'leaf', text: 'Chiếc thuyền lá trôi một vòng.', speaker: 'chiikawa' });
    expect(root.querySelector('.line').textContent).toBe('Chiếc thuyền lá trôi một vòng.');
    expect(runtime.speech).toHaveBeenLastCalledWith('chiikawa', 'Chiếc thuyền lá trôi một vòng.');
    expect(root.innerHTML).not.toContain('scene-title');
  });
  it('ignores reaction and cue callbacks from a replaced world load', async () => {
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    const stale = runtime.callbacks[0];
    root.querySelector('.retry').click();
    await settle();
    runtime.callbacks[1].react({ toy: 'tin', text: 'Hộp có lời cảm ơn.' });
    stale.react({ toy: 'stars', text: 'Phản hồi cũ.' });
    stale.present({ token: 999, scene: 'orbit', text: 'Cảnh cũ.' });
    expect(root.querySelector('.line').textContent).toBe('Hộp có lời cảm ơn.');
  });
  it('advances dialogue from background taps but ignores drags, consumed hits and controls', async () => {
    const state = { ...createInitialState(), scene: 'forest' as const, phase: 'dialogue' as const };
    vi.stubGlobal('localStorage', { getItem: () => encodeCheckpoint(state), setItem: vi.fn() });
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    pointer(root, 100, 100, true);
    pointer(root, 100, 100, false, 140);
    root.tagName = 'BUTTON';
    pointer(root);
    root.tagName = 'DIV';
    expect(runtime.update).toHaveBeenLastCalledWith(expect.objectContaining({ dialogueIndex: 0 }));
    pointer(root);
    expect(runtime.update).toHaveBeenLastCalledWith(expect.objectContaining({ dialogueIndex: 1 }));
  });
  it('requires the tin opening animation before a live letter target opens the dialog', async () => {
    let now = 1000;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    runtime.callbacks[0].emit({ type: 'letterRead' });
    expect(root.querySelector('.letter-dialog').open).toBe(false);
    runtime.callbacks[0].emit({ type: 'tinOpen' });
    const opening = runtime.update.mock.calls.at(-1)![0];
    now += 400;
    runtime.callbacks[0].emit({ type: 'letterRead' });
    expect(root.querySelector('.letter-dialog').open).toBe(false);
    runtime.callbacks[0].emit({ type: 'animationDone', token: opening.animation.token });
    now += 400;
    expect(root.querySelector('.line').textContent).toBe(gameCopy.ui.letterReady);
    runtime.callbacks[0].emit({ type: 'letterRead' });
    expect(root.querySelector('.letter-dialog').open).toBe(true);
    expect(runtime.update).toHaveBeenLastCalledWith(expect.objectContaining({ letter: 'read', paused: true }));
    vi.restoreAllMocks();
  });
  it('keeps birthday music through letter reading and its resume screen but pauses for menu and replay', async () => {
    const state = { ...createInitialState(), scene: 'freeplay' as const, phase: 'freeplay' as const, leaf: 'crossed' as const, cakeRevealed: true, picnicPrepared: true, candleBlown: true, letter: 'revealed' as const };
    vi.stubGlobal('localStorage', { getItem: () => encodeCheckpoint(state), setItem: vi.fn() });
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    runtime.pause.mockClear();
    runtime.callbacks[0].emit({ type: 'letterRead' });
    expect(root.querySelector('.letter-dialog').open).toBe(true);
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: false });
    expect(runtime.pause.mock.calls.every(([options]) => options?.music === false)).toBe(true);
    root.querySelector('.close-letter').click();
    expect(root.querySelector('.resume-screen').hidden).toBe(false);
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: false });
    root.querySelector('.menu-button').click();
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: true });
    root.querySelector('.continue').click();
    expect(runtime.resume).toHaveBeenCalled();
    root.querySelector('.menu-button').click();
    runtime.stopMusic.mockClear();
    root.querySelector('.orbit').click();
    expect(runtime.stopMusic).toHaveBeenCalled();
    expect(runtime.update).toHaveBeenLastCalledWith(expect.objectContaining({ scene: 'orbit', cakeRevealed: false }));
  });
  it('retains real hidden-tab and loading blockers even when the letter closes', async () => {
    const state = { ...createInitialState(), scene: 'freeplay' as const, phase: 'freeplay' as const, leaf: 'crossed' as const, cakeRevealed: true, picnicPrepared: true, candleBlown: true, letter: 'revealed' as const };
    vi.stubGlobal('localStorage', { getItem: () => encodeCheckpoint(state), setItem: vi.fn() });
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    runtime.callbacks[0].emit({ type: 'letterRead' });
    Object.assign(document, { hidden: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: true });
    Object.assign(document, { hidden: false });
    document.dispatchEvent(new Event('visibilitychange'));
    root.querySelector('.close-letter').click();
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: true });
    expect(root.querySelector('.resume-screen').hidden).toBe(false);
    root.querySelector('.resume').click();
    expect(runtime.resume).toHaveBeenCalled();
    root.querySelector('.retry').click();
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: true });
    await settle();
  });
  it.each(['portrait', 'context'] as const)('retains a %s blocker across letter close until explicit resume', async reason => {
    const coarse = Object.assign(new EventTarget(), { matches: false });
    vi.stubGlobal('matchMedia', () => coarse);
    const state = { ...createInitialState(), scene: 'freeplay' as const, phase: 'freeplay' as const, leaf: 'crossed' as const, cakeRevealed: true, picnicPrepared: true, candleBlown: true, letter: 'revealed' as const };
    vi.stubGlobal('localStorage', { getItem: () => encodeCheckpoint(state), setItem: vi.fn() });
    const root = new Root();
    cleanup = mountApp(root as unknown as HTMLElement);
    await settle();
    runtime.callbacks[0].emit({ type: 'letterRead' });
    if (reason === 'portrait') {
      coarse.matches = true;
      vi.stubGlobal('innerWidth', 390);
      vi.stubGlobal('innerHeight', 844);
      coarse.dispatchEvent(new Event('change'));
    } else root.querySelector('#world').dispatchEvent(new Event('worldcontextlost'));
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: true });
    root.querySelector('.close-letter').click();
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: true });
    if (reason === 'portrait') {
      vi.stubGlobal('innerWidth', 844);
      vi.stubGlobal('innerHeight', 390);
      coarse.dispatchEvent(new Event('change'));
    } else root.querySelector('#world').dispatchEvent(new Event('worldcontextrestored'));
    expect(runtime.pause).toHaveBeenLastCalledWith({ music: true });
    expect(root.querySelector('.resume-screen').hidden).toBe(false);
    runtime.resume.mockClear();
    root.querySelector('.resume').click();
    expect(runtime.resume).toHaveBeenCalled();
  });
});
