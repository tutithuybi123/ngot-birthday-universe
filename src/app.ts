import type { CharacterId, GameAction, GameState, ToyId, World, WorldCue, WorldReaction } from './contracts';
import { createWorld } from './world/index';
import { createGameController, createInitialState, validateWorldCue } from './story/progression';
import { checkpointKey, decodeCheckpoint, encodeCheckpoint } from './story/checkpoint';
import { characterNames, scripts } from './story/script';
import { birthdayContent } from './content';
import { watchViewport } from './platform/viewport';
import { createAudio } from './platform/audio';

function restore() {
  try { return decodeCheckpoint(localStorage.getItem(checkpointKey)); } catch { return null; }
}

function keyboardAction(state: Readonly<GameState>): { label: string; action: GameAction } | null {
  if (state.phase === 'dialogue') return { label: 'Đọc tiếp', action: { type: 'next' } };
  if (state.animation) return null;
  switch (state.scene) {
    case 'orbit': return { label: 'Ghé thăm hành tinh', action: { type: 'primary' } };
    case 'forest': case 'trail': case 'meadow': return { label: 'Đi tiếp cùng các bạn', action: { type: 'primary' } };
    case 'waterfall': return state.leaf === 'shore' ? { label: 'Chọn chiếc lá', action: { type: 'leafSelect' } } : state.leaf === 'selected' ? { label: 'Đặt lá lên đá', action: { type: 'leafPlace' } } : { label: 'Bước qua cầu lá', action: { type: 'leafCross' } };
    case 'cottage': return { label: 'Dùng xẻng đào gò đất', action: { type: 'digStart' } };
    case 'dig': return state.cakeRevealed ? { label: 'Trải chiếc khăn picnic', action: { type: 'picnicStart' } } : { label: 'Dùng xẻng đào gò đất', action: { type: 'digStart' } };
    case 'picnic': return !state.picnicPrepared ? { label: 'Trải chiếc khăn picnic', action: { type: 'picnicStart' } } : state.candleBlown ? { label: 'Ở lại chơi', action: { type: 'primary' } } : { label: 'Thổi ngọn nến trên bánh', action: { type: 'candleBlow' } };
    case 'freeplay': return state.letter === 'hidden' ? { label: 'Mở chiếc hộp bánh', action: { type: 'tinOpen' } } : { label: 'Đọc bức thư trong hộp', action: { type: 'letterRead' } };
  }
}

const guidance: Record<GameState['scene'], string> = {
  orbit: 'Một hành tinh nhỏ đang chờ Ngọt. Chạm để ghé chơi nhé.',
  forest: 'Theo ba người bạn, mình cùng tới căn nhà bên kia rừng nhé.',
  trail: 'Theo những vụn nhỏ về phía tiếng nước, cũng là lối tới căn nhà.',
  waterfall: 'Ngọt chạm vào chiếc lá bên bờ để chọn nhé.',
  meadow: 'Men theo lối nhỏ qua đồng cỏ để tới căn nhà nhé.',
  cottage: 'Chiếc xẻng cạnh gò đất đã sẵn sàng. Ngọt chạm vào xẻng để cùng đào nhé.',
  dig: 'Ngọt chạm vào chiếc xẻng để cùng xem bên dưới có gì nhé.',
  picnic: 'Ngọt ước một điều rồi chạm vào ngọn nến trên bánh nhé.',
  freeplay: 'Trong hộp còn gì kìa… Ngọt thử chạm vào hộp nhé?',
};

export function mountApp(root: HTMLElement) {
  root.innerHTML = `<main class="game" aria-label="Chuyến đi của Ngọt">
    <div id="world" class="world" role="img" aria-label="Thế giới phiêu lưu của ba người bạn"></div>
    <header class="hud"><button class="menu-button quiet" aria-label="Mở menu" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button></header>
    <section class="story-area" aria-label="Hội thoại"><div class="speech"><span class="speaker"></span><p class="line" aria-live="polite" aria-atomic="true"></p></div></section>
    <nav class="keyboard-controls" aria-label="Tương tác trong cảnh"><button class="keyboard-action"></button><div class="keyboard-toys" hidden><button data-toy="chiikawa">Chiikawa</button><button data-toy="hachiware">Hachiware</button><button data-toy="usagi">Usagi</button><button data-toy="stars">Sao giấy</button><button data-toy="leaf">Lá nhỏ</button></div></nav>
    <div class="loading-screen"><span class="loading-orbit" aria-hidden="true"></span><p role="status">Đang mở một thế giới nho nhỏ…</p></div>
    <section class="fallback-screen" hidden><h1>Thế giới đang nghỉ một chút</h1><p class="error-copy">Chưa mở được khung cảnh. Ngọt thử mở lại nhé.</p><button class="retry primary">Thử mở lại</button></section>
    <section class="portrait-screen" hidden><svg class="rotate-icon" viewBox="0 0 64 64" aria-hidden="true"><rect x="21" y="12" width="23" height="40" rx="5"/><path d="M12 29a22 22 0 0 1 36-15m0-7v8h-8M52 35a22 22 0 0 1-36 15m0 7v-8h8"/></svg><h1>Xoay ngang để cùng đi nhé</h1><p>Chuyến đi vẫn chờ Ngọt ở đúng chỗ vừa dừng.</p></section>
    <section class="resume-screen" hidden><h1>Mình đi tiếp nhé?</h1><p>Ba người bạn vẫn đang đợi Ngọt.</p><button class="resume primary">Tiếp tục</button></section>
    <dialog class="menu-dialog"><h2>Một chút nghỉ chân</h2><button class="continue primary">Tiếp tục</button><button class="orbit">Quay lại từ hành tinh</button></dialog>
    <dialog class="letter-dialog"><button class="close-letter quiet" aria-label="Đóng lời chúc">Đóng</button><article><h1></h1><div class="letter-copy"></div></article></dialog>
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
    const dialogue = state.phase === 'dialogue' ? scripts[state.scene][state.dialogueIndex] : undefined;
    const animationText = state.animation?.kind === 'enter' ? 'Mây mở lối vào khu rừng…' : state.animation?.kind === 'placeLeaf' ? 'Các bạn đưa chiếc lá tới hai hòn đá. Chờ lá tựa vững nhé.' : state.animation?.kind === 'cross' ? 'Các bạn lần lượt bước lên cầu lá.' : state.animation?.kind === 'dig' ? 'Cả nhóm nhẹ nhàng gạt từng lớp đất.' : state.animation?.kind === 'preparePicnic' ? 'Các bạn mở khăn trên bãi cỏ, rồi nhẹ nhàng đặt bánh xuống.' : state.animation?.kind === 'celebrate' ? 'Một điều ước nhỏ dành riêng cho Ngọt…' : state.animation?.kind === 'openTin' ? 'Hachiware mở hộp… bên trong còn một phong thư nhỏ.' : state.animation ? 'Cả nhóm đang đi cùng nhau…' : undefined;
    const leafText = state.scene === 'waterfall' && state.phase === 'ready' ? state.leaf === 'selected' ? 'Chạm lại chiếc lá nhé. Tụi mình sẽ đặt hai đầu lá lên đá.' : state.leaf === 'placed' ? 'Cầu lá đã vững rồi. Ngọt chạm vào lá để cùng bước qua nhé!' : undefined : undefined;
    const reaction = state.scene === 'freeplay' && !state.animation ? activeReaction : null;
    const speaker: CharacterId | undefined = reaction?.speaker ?? cue?.speaker ?? dialogue?.speaker;
    const letterText = state.scene === 'freeplay' && state.letter !== 'hidden' ? state.letter === 'revealed' ? 'Có một bức thư trong hộp! Ngọt chạm vào phong thư để mở nhé.' : 'Lời nhắn vẫn ở trong phong thư. Ngọt có thể đọc lại, hoặc ở đây chơi cùng tụi mình.' : undefined;
    const text = reaction?.text ?? cue?.text ?? animationText ?? dialogue?.text ?? leafText ?? letterText ?? (state.scene === 'dig' && state.cakeRevealed ? 'Chiếc khăn gấp ở bên cạnh. Ngọt chạm vào khăn để cùng dọn tiệc nhé.' : state.scene === 'picnic' && !state.picnicPrepared ? 'Ngọt chạm vào chiếc khăn gấp để mở nó ra nhé.' : state.scene === 'picnic' && state.candleBlown ? 'Điều ước đã được gửi đi. Chúc mừng sinh nhật Ngọt!' : guidance[state.scene]);
    get('.speaker').textContent = speaker ? characterNames[speaker] : state.scene === 'freeplay' ? 'Thật vui vì có Ngọt' : '';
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
    actionButton.textContent = keyboardAction(state)?.label ?? 'Các bạn đang chuẩn bị';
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
    get('.error-copy').textContent = 'Khung cảnh vừa bị gián đoạn. Ngọt thử mở lại nhé, chuyến đi vẫn được giữ nguyên.';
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
