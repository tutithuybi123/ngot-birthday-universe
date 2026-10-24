import type { CharacterId, GameAction, GameState, ToyId, World, WorldCue, WorldReaction } from './contracts';
import { createWorld } from './world/index';
import { createGameController, createInitialState, validateWorldCue } from './story/progression';
import { checkpointKey, decodeCheckpoint, encodeCheckpoint } from './story/checkpoint';
import { birthdayContent, gameCopy } from './content';
import { watchViewport } from './platform/viewport';
import { createAudio } from './platform/audio';

function escapeMarkup(value: string): string {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]!);
}

function restore() {
  try { return decodeCheckpoint(localStorage.getItem(checkpointKey)); } catch { return null; }
}

function keyboardAction(state: Readonly<GameState>): { label: string; action: GameAction } | null {
  const actions = gameCopy.actions;
  if (state.phase === 'dialogue') return { label: actions.nextDialogue, action: { type: 'next' } };
  if (state.animation) return null;
  switch (state.scene) {
    case 'orbit': return { label: actions.visit, action: { type: 'primary' } };
    case 'forest': case 'trail': case 'meadow': return { label: actions.travel, action: { type: 'primary' } };
    case 'waterfall': return state.leaf === 'shore' ? { label: actions.selectLeaf, action: { type: 'leafSelect' } } : state.leaf === 'selected' ? { label: actions.placeLeaf, action: { type: 'leafPlace' } } : { label: actions.crossLeaf, action: { type: 'leafCross' } };
    case 'cottage': return { label: actions.dig, action: { type: 'digStart' } };
    case 'dig': return state.cakeRevealed ? { label: actions.picnic, action: { type: 'picnicStart' } } : { label: actions.dig, action: { type: 'digStart' } };
    case 'picnic': return !state.picnicPrepared ? { label: actions.picnic, action: { type: 'picnicStart' } } : state.candleBlown ? { label: actions.stayAndPlay, action: { type: 'primary' } } : { label: actions.candle, action: { type: 'candleBlow' } };
    case 'freeplay': return state.letter === 'hidden' ? { label: actions.openTin, action: { type: 'tinOpen' } } : { label: actions.readLetter, action: { type: 'letterRead' } };
  }
}

export function mountApp(root: HTMLElement) {
  const ui = gameCopy.ui;
  root.innerHTML = `<main class="game" aria-label="${escapeMarkup(ui.mainLabel)}">
    <div id="world" class="world" role="img" aria-label="${escapeMarkup(ui.worldLabel)}"></div>
    <header class="hud"><button class="menu-button quiet" aria-label="${escapeMarkup(ui.menuOpen)}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button></header>
    <section class="story-area" aria-label="${escapeMarkup(ui.dialogueLabel)}"><div class="speech"><span class="speaker"></span><p class="line" aria-live="polite" aria-atomic="true"></p></div></section>
    <nav class="keyboard-controls" aria-label="${escapeMarkup(ui.interactionLabel)}"><button class="keyboard-action"></button><div class="keyboard-toys" hidden><button data-toy="chiikawa">${escapeMarkup(ui.toyButtons.chiikawa)}</button><button data-toy="hachiware">${escapeMarkup(ui.toyButtons.hachiware)}</button><button data-toy="usagi">${escapeMarkup(ui.toyButtons.usagi)}</button><button data-toy="stars">${escapeMarkup(ui.toyButtons.stars)}</button><button data-toy="leaf">${escapeMarkup(ui.toyButtons.leaf)}</button></div></nav>
    <div class="loading-screen"><span class="loading-orbit" aria-hidden="true"></span><p role="status">${escapeMarkup(ui.loading)}</p></div>
    <section class="fallback-screen" hidden><h1>${escapeMarkup(ui.fallbackTitle)}</h1><p class="error-copy">${escapeMarkup(ui.fallbackCopy)}</p><button class="retry primary">${escapeMarkup(ui.retry)}</button></section>
    <section class="portrait-screen" hidden><svg class="rotate-icon" viewBox="0 0 64 64" aria-hidden="true"><rect x="21" y="12" width="23" height="40" rx="5"/><path d="M12 29a22 22 0 0 1 36-15m0-7v8h-8M52 35a22 22 0 0 1-36 15m0 7v-8h8"/></svg><h1>${escapeMarkup(ui.portraitTitle)}</h1><p>${escapeMarkup(ui.portraitCopy)}</p></section>
    <section class="resume-screen" hidden><h1>${escapeMarkup(ui.resumeTitle)}</h1><p>${escapeMarkup(ui.resumeCopy)}</p><button class="resume primary">${escapeMarkup(ui.resume)}</button></section>
    <dialog class="menu-dialog"><h2>${escapeMarkup(ui.menuTitle)}</h2><button class="continue primary">${escapeMarkup(ui.menuContinue)}</button><button class="orbit">${escapeMarkup(ui.menuOrbit)}</button></dialog>
    <dialog class="letter-dialog"><button class="close-letter quiet" aria-label="${escapeMarkup(ui.letterCloseLabel)}">${escapeMarkup(ui.letterClose)}</button><article><h1></h1><div class="letter-copy"></div></article></dialog>
  </main>`;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const initial = { ...(restore() ?? createInitialState()), sound: true, reducedMotion: false };
  const controller = createGameController(initial);
  const audio = createAudio({ musicUrl: birthdayContent.musicUrl });
  const worldContainer = get('#world');
  const menu = get<HTMLDialogElement>('.menu-dialog');
  const letter = get<HTMLDialogElement>('.letter-dialog');
  const actionButton = get<HTMLButtonElement>('.keyboard-action');
  const pauses = new Map<string, boolean>();
  let world: World | undefined;
  let loaded = false;
  let loadGeneration = 0;
  let lastInput = -1000;
  let blockedUntil = 0;
  let lastAnimation: number | undefined;
  let activeCue: WorldCue | null = null;
  let activeReaction: WorldReaction | null = null;
  let reactionSequence = 0;
  let spokenKey: string | null = null;
  let pointerStart: { id: number; x: number; y: number } | null = null;
  audio.setEnabled(initial.sound);

  get('.letter-dialog h1').textContent = birthdayContent.title;
  for (const paragraph of birthdayContent.paragraphs) {
    const element = document.createElement('p');
    element.textContent = paragraph;
    get('.letter-copy').append(element);
  }

  function syncAudioPause(state: Readonly<GameState>) {
    if (state.paused || !loaded) audio.pause({ music: !loaded || [...pauses.values()].some(Boolean) });
    else audio.resume();
  }

  function syncPause() {
    controller.dispatch({ type: pauses.size ? 'pause' : 'resume' });
    syncAudioPause(controller.getState());
    get('.resume-screen').hidden = !pauses.has('resume') || pauses.has('portrait') || pauses.has('hidden') || pauses.has('context') || menu.open || letter.open || !loaded;
  }

  function suspend(reason: string) {
    pauses.set(reason, reason !== 'letter');
    syncPause();
  }

  function release(reason: string, explicit = false) {
    const blocksMusic = pauses.get(reason) ?? true;
    if (!pauses.delete(reason)) return;
    if (!explicit) pauses.set('resume', (pauses.get('resume') ?? false) || blocksMusic);
    syncPause();
  }

  function send(action: GameAction) {
    if (action.type === 'animationDone') {
      controller.dispatch(action);
      return;
    }
    if (action.type === 'pause') {
      suspend('context');
      return;
    }
    const now = performance.now();
    if (controller.getState().paused || !loaded || now - lastInput < 280 || now < blockedUntil) return;
    const previous = controller.getState();
    controller.dispatch(action);
    if (controller.getState() === previous) return;
    lastInput = now;
    if (action.type === 'letterRead' && controller.getState().letter === 'read') openLetter();
  }

  function paintStory(state: Readonly<GameState>) {
    const cue = activeCue && validateWorldCue(state, activeCue);
    const dialogue = state.phase === 'dialogue' ? gameCopy.scenes[state.scene].dialogue[state.dialogueIndex] : undefined;
    const animationText = state.animation ? gameCopy.animationText[state.animation.kind] : undefined;
    const leafText = state.scene === 'waterfall' && state.phase === 'ready' ? state.leaf === 'selected' ? ui.leafSelected : state.leaf === 'placed' ? ui.leafPlaced : undefined : undefined;
    const reaction = state.scene === 'freeplay' && !state.animation ? activeReaction : null;
    const speaker: CharacterId | undefined = reaction?.speaker ?? cue?.speaker ?? dialogue?.speaker;
    const letterText = state.scene === 'freeplay' && state.letter !== 'hidden' ? state.letter === 'revealed' ? ui.letterReady : ui.letterRead : undefined;
    const text = reaction?.text ?? cue?.text ?? animationText ?? dialogue?.text ?? leafText ?? letterText ?? (state.scene === 'dig' && state.cakeRevealed ? ui.digComplete : state.scene === 'picnic' && !state.picnicPrepared ? ui.picnicReady : state.scene === 'picnic' && state.candleBlown ? ui.birthdayComplete : gameCopy.guidance[state.scene]);
    get('.speaker').textContent = speaker ? gameCopy.characterNames[speaker] : state.scene === 'freeplay' ? ui.speakerFallback : '';
    get('.line').textContent = text;
    const key = reaction ? `reaction:${reactionSequence}` : cue ? `cue:${cue.token}:${cue.text}` : dialogue ? `dialogue:${state.scene}:${state.dialogueIndex}:${dialogue.text}` : `silent:${state.scene}:${state.phase}:${state.animation?.token ?? ''}`;
    if (key !== spokenKey) {
      spokenKey = key;
      audio.cancel();
      if (speaker && !state.paused && loaded) void audio.speak(speaker, text);
    }
  }

  function present(cue: WorldCue) {
    const state = controller.getState();
    if (!validateWorldCue(state, cue)) return;
    if (activeCue?.token === cue.token && activeCue.text === cue.text && activeCue.speaker === cue.speaker && activeCue.scene === cue.scene) return;
    activeCue = cue;
    if (cue.music === 'birthday') audio.startMusic();
    paintStory(state);
  }

  function react(reaction: WorldReaction) {
    const state = controller.getState();
    if (!loaded || state.scene !== 'freeplay' || state.paused) return;
    activeReaction = reaction;
    reactionSequence += 1;
    paintStory(state);
  }

  function render(state: Readonly<GameState>) {
    if (lastAnimation !== undefined && !state.animation) blockedUntil = performance.now() + 280;
    if (activeCue && !validateWorldCue(state, activeCue)) activeCue = null;
    if (state.scene !== 'freeplay' || state.animation) activeReaction = null;
    syncAudioPause(state);
    audio.setEnabled(state.sound);
    if (state.cakeRevealed) audio.startMusic();
    else if (state.scene === 'orbit' || state.scene === 'forest') audio.stopMusic();
    lastAnimation = state.animation?.token;
    root.dataset.scene = state.scene;
    paintStory(state);
    actionButton.textContent = keyboardAction(state)?.label ?? gameCopy.actions.busy;
    actionButton.disabled = state.phase === 'animating' || state.paused || !loaded;
    get('.keyboard-toys').hidden = state.scene !== 'freeplay' || state.phase !== 'freeplay';
    world?.update(state);
    try { localStorage.setItem(checkpointKey, encodeCheckpoint(state)); } catch { return; }
  }

  function openMenu() {
    if (menu.open || letter.open) return;
    suspend('menu');
    menu.showModal();
    syncPause();
  }

  function closeMenu() {
    menu.close();
    pauses.delete('resume');
    release('menu', true);
    blockedUntil = performance.now() + 280;
  }

  function openLetter() {
    if (letter.open) return;
    suspend('letter');
    letter.showModal();
    syncPause();
  }

  actionButton.addEventListener('click', () => {
    const action = keyboardAction(controller.getState())?.action;
    if (action) send(action);
  });
  get('.menu-button').addEventListener('click', openMenu);
  get('.continue').addEventListener('click', closeMenu);
  menu.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); });
  function closeLetter() {
    letter.close();
    release('letter');
  }
  get('.close-letter').addEventListener('click', closeLetter);
  letter.addEventListener('cancel', event => { event.preventDefault(); closeLetter(); });
  get('.resume').addEventListener('click', () => {
    pauses.delete('resume');
    syncPause();
    blockedUntil = performance.now() + 280;
  });
  get('.orbit').addEventListener('click', () => {
    closeMenu();
    controller.dispatch({ type: 'replay', orbit: true });
  });
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-toy]')) button.addEventListener('click', () => {
    if (controller.getState().paused) return;
    world?.playToy(button.dataset.toy as ToyId);
  });
  function visibility() {
    if (document.hidden) suspend('hidden');
    else release('hidden');
  }
  document.addEventListener('visibilitychange', visibility);
  function keyboard(event: KeyboardEvent) {
    if (controller.getState().sound) void audio.unlock();
    if (event.repeat || letter.open || menu.open) return;
    if (event.key === 'Escape') { event.preventDefault(); openMenu(); }
    else if (!['BUTTON', 'INPUT'].includes((event.target as HTMLElement)?.tagName) && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); advanceNarrative(); }
  }
  document.addEventListener('keydown', keyboard);
  function unlockAudio() {
    if (controller.getState().sound) void audio.unlock();
  }
  root.addEventListener('pointerdown', unlockAudio, { capture: true });
  function advanceNarrative() {
    const state = controller.getState();
    if (state.phase === 'dialogue') send({ type: 'next' });
    else if (state.phase === 'ready' && (['orbit', 'forest', 'trail', 'meadow'].includes(state.scene) || state.scene === 'picnic' && state.candleBlown)) send({ type: 'primary' });
  }
  function pointerDown(event: PointerEvent) {
    if (event.isPrimary === false || event.button > 0) { pointerStart = null; return; }
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }
  function pointerUp(event: PointerEvent) {
    const start = pointerStart;
    pointerStart = null;
    if (!start || start.id !== event.pointerId || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10 || event.defaultPrevented) return;
    const target = event.target as HTMLElement;
    if (target.closest('button, input, a, dialog, .loading-screen, .fallback-screen, .portrait-screen, .resume-screen')) return;
    advanceNarrative();
  }
  function pointerCancel() { pointerStart = null; }
  root.addEventListener('pointerdown', pointerDown);
  root.addEventListener('pointerup', pointerUp);
  root.addEventListener('pointercancel', pointerCancel);
  worldContainer.addEventListener('worldcontextlost', () => {
    loaded = false;
    suspend('context');
    get('.error-copy').textContent = ui.interruption;
    get('.fallback-screen').hidden = false;
    render(controller.getState());
  });
  worldContainer.addEventListener('worldcontextrestored', () => {
    loaded = true;
    get('.fallback-screen').hidden = true;
    release('context');
    render(controller.getState());
  });

  async function loadWorld() {
    const generation = ++loadGeneration;
    loaded = false;
    syncAudioPause(controller.getState());
    if (!controller.getState().cakeRevealed) audio.stopMusic();
    world?.dispose();
    world = undefined;
    worldContainer.replaceChildren();
    get('.loading-screen').hidden = false;
    get('.fallback-screen').hidden = true;
    const timer = window.setTimeout(() => {
      if (generation !== loadGeneration || loaded) return;
      get('.loading-screen').hidden = true;
      get('.fallback-screen').hidden = false;
    }, 12000);
    try {
      const next = await createWorld(worldContainer, action => {
        if (generation === loadGeneration) send(action);
      }, cue => {
        if (generation === loadGeneration) present(cue);
      }, reaction => {
        if (generation === loadGeneration) react(reaction);
      });
      if (generation !== loadGeneration) { next.dispose(); return; }
      world = next;
      loaded = true;
      get('.loading-screen').hidden = true;
      get('.fallback-screen').hidden = true;
      release('context');
      render(controller.getState());
      syncPause();
    } catch {
      if (generation !== loadGeneration) return;
      get('.loading-screen').hidden = true;
      get('.fallback-screen').hidden = false;
    } finally {
      window.clearTimeout(timer);
    }
  }
  get('.retry').addEventListener('click', () => void loadWorld());
  const stopViewport = watchViewport(portrait => {
    get('.portrait-screen').hidden = !portrait;
    if (portrait) suspend('portrait');
    else release('portrait');
  }, () => world?.resize());
  const unsubscribe = controller.subscribe(render);
  render(controller.getState());
  void loadWorld();
  return () => {
    loadGeneration += 1;
    unsubscribe();
    stopViewport();
    document.removeEventListener('visibilitychange', visibility);
    document.removeEventListener('keydown', keyboard);
    root.removeEventListener('pointerdown', unlockAudio, { capture: true });
    root.removeEventListener('pointerdown', pointerDown);
    root.removeEventListener('pointerup', pointerUp);
    root.removeEventListener('pointercancel', pointerCancel);
    world?.dispose();
    audio.dispose();
    root.replaceChildren();
  };
}
