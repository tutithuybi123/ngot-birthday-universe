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

function label(state: Readonly<GameState>) {
  if (state.phase === 'dialogue') return 'Tiếp';
  if (state.animation) return state.animation.kind === 'placeLeaf' ? 'Đang đặt lá…' : 'Các bạn đang chuẩn bị…';
  switch (state.scene) {
    case 'orbit': return 'Ghé thăm';
    case 'forest': return 'Đi cùng các bạn';
    case 'trail': return 'Theo dấu';
    case 'waterfall': return state.leaf === 'shore' ? 'Chọn lá' : state.leaf === 'selected' ? 'Đặt lá' : 'Qua thôi';
    case 'meadow': return 'Đi tiếp tới nhà';
    case 'cottage': return 'Đào cùng nhau';
    case 'dig': return state.cakeRevealed ? 'Trải khăn picnic' : 'Đào cùng nhau';
    case 'picnic': return !state.picnicPrepared ? 'Trải khăn picnic' : state.candleBlown ? 'Ở lại chơi' : 'Thổi nến';
    case 'freeplay': return 'Đọc lời nhắn';
  }
}

const guidance: Record<GameState['scene'], string> = {
  orbit: 'Một hành tinh nhỏ đang chờ Ngọt ghé chơi.',
  forest: 'Theo ba người bạn, mình cùng tới căn nhà bên kia rừng nhé.',
  trail: 'Theo những vụn nhỏ về phía tiếng nước, cũng là lối tới căn nhà.',
  waterfall: 'Chọn chiếc lá, đặt lên hai hòn đá rồi cùng qua.',
  meadow: 'Men theo lối nhỏ qua đồng cỏ để tới căn nhà nhé.',
  cottage: 'Đã có xẻng bên gò đất. Ngọt cùng các bạn nhẹ tay đào thử nhé?',
  dig: 'Chiếc xẻng đã sẵn sàng. Cùng gạt đất để xem bên dưới có gì nhé.',
  picnic: 'Dành một chút thời gian cho điều ước của Ngọt nhé.',
  freeplay: 'Cứ ở lại chơi. Chạm các bạn hoặc những món đồ bên khăn nhé.',
};

export function mountApp(root: HTMLElement) {
  root.innerHTML = `<main class="game" aria-label="Chuyến đi của Ngọt">
    <div id="world" class="world" role="img" aria-label="Thế giới phiêu lưu của ba người bạn"></div>
    <header class="hud"><button class="menu-button quiet" aria-label="Mở menu" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg></button></header>
    <section class="story-area" aria-label="Hội thoại"><div class="speech"><span class="speaker"></span><p class="line" aria-live="polite" aria-atomic="true"></p></div><div class="action-row"><span class="hint"></span><button class="skip quiet" hidden>Bỏ qua</button><button class="primary"></button></div></section>
    <div class="toys" aria-label="Đồ chơi" hidden><button data-toy="chiikawa">Chiikawa</button><button data-toy="hachiware">Hachiware</button><button data-toy="usagi">Usagi</button><button data-toy="stars">Sao giấy</button><button data-toy="leaf">Lá nhỏ</button><button data-toy="tin">Hộp bánh</button></div>
    <div class="loading-screen"><span class="loading-orbit" aria-hidden="true"></span><p role="status">Đang mở một thế giới nho nhỏ…</p><button class="loading-letter quiet">Đọc lời chúc</button></div>
    <section class="fallback-screen" hidden><h1>Thế giới đang nghỉ một chút</h1><p class="error-copy">Chưa mở được khung cảnh. Lời chúc của Ngọt vẫn ở đây.</p><button class="retry primary">Thử mở lại</button><button class="fallback-letter quiet">Đọc lời chúc</button></section>
    <section class="portrait-screen" hidden><svg class="rotate-icon" viewBox="0 0 64 64" aria-hidden="true"><rect x="21" y="12" width="23" height="40" rx="5"/><path d="M12 29a22 22 0 0 1 36-15m0-7v8h-8M52 35a22 22 0 0 1-36 15m0 7v-8h8"/></svg><h1>Xoay ngang để cùng đi nhé</h1><p>Chuyến đi vẫn chờ Ngọt ở đúng chỗ vừa dừng.</p><button class="portrait-letter primary">Đọc lời chúc</button></section>
    <section class="resume-screen" hidden><h1>Mình đi tiếp nhé?</h1><p>Ba người bạn vẫn đang đợi Ngọt.</p><button class="resume primary">Tiếp tục</button><button class="resume-letter quiet">Đọc lời chúc</button></section>
    <dialog class="menu-dialog"><h2>Một chút nghỉ chân</h2><button class="continue primary">Tiếp tục</button><button class="open-letter">Đọc lời chúc</button><button class="quick">Xem nhanh lời thoại cảnh này</button><label class="setting"><span>Âm thanh nhẹ</span><input class="sound" type="checkbox" /></label><label class="setting"><span>Giảm chuyển động</span><input class="motion" type="checkbox" /></label><div class="replay-options"><button class="replay">Chơi lại chuyến đi</button><button class="orbit">Xem lại hành tinh</button></div><p class="keyboard-help">Enter / Space: tiếp · Esc: menu</p></dialog>
    <dialog class="letter-dialog"><button class="close-letter quiet" aria-label="Đóng lời chúc">Đóng</button><article><h1></h1><div class="letter-copy"></div></article></dialog>
  </main>`;
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const initial = restore() ?? { ...createInitialState(), reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const controller = createGameController(initial);
  const audio = createAudio();
  const worldContainer = get('#world');
  const menu = get<HTMLDialogElement>('.menu-dialog');
  const letter = get<HTMLDialogElement>('.letter-dialog');
  const primary = get<HTMLButtonElement>('.story-area .primary');
  const pauses = new Set<string>();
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
  audio.setEnabled(initial.sound);

  get('.letter-dialog h1').textContent = birthdayContent.title;
  for (const paragraph of birthdayContent.paragraphs) {
    const element = document.createElement('p');
    element.textContent = paragraph;
    get('.letter-copy').append(element);
  }

  function syncPause() {
    controller.dispatch({ type: pauses.size ? 'pause' : 'resume' });
    if (pauses.size) audio.pause();
    get('.resume-screen').hidden = !pauses.has('resume') || pauses.has('portrait') || pauses.has('hidden') || pauses.has('context') || menu.open || letter.open || !loaded;
  }

  function suspend(reason: string) {
    pauses.add(reason);
    syncPause();
  }

  function release(reason: string, explicit = false) {
    if (!pauses.delete(reason)) return;
    if (!explicit) pauses.add('resume');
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
    lastInput = now;
    controller.dispatch(action);
  }

  function paintStory(state: Readonly<GameState>) {
    const cue = activeCue && validateWorldCue(state, activeCue);
    const dialogue = state.phase === 'dialogue' ? scripts[state.scene][state.dialogueIndex] : undefined;
    const animationText = state.animation?.kind === 'enter' ? 'Mây mở lối vào khu rừng…' : state.animation?.kind === 'placeLeaf' ? 'Các bạn đưa chiếc lá tới hai hòn đá. Chờ lá tựa vững nhé.' : state.animation?.kind === 'cross' ? 'Các bạn lần lượt bước lên cầu lá.' : state.animation?.kind === 'dig' ? 'Cả nhóm nhẹ nhàng gạt từng lớp đất.' : state.animation?.kind === 'preparePicnic' ? 'Ngay bên gốc cây, các bạn trải khăn và đặt bánh xuống.' : state.animation?.kind === 'celebrate' ? 'Một điều ước nhỏ dành riêng cho Ngọt…' : state.animation ? 'Cả nhóm đang đi cùng nhau…' : undefined;
    const leafText = state.scene === 'waterfall' && state.phase === 'ready' ? state.leaf === 'selected' ? 'Ngọt đã chọn chiếc lá. Đặt hai đầu lá lên hai hòn đá nhé.' : state.leaf === 'placed' ? 'Hai đầu lá đã tựa vững trên đá. Mình cùng qua thôi!' : undefined : undefined;
    const reaction = state.scene === 'freeplay' ? activeReaction : null;
    const speaker: CharacterId | undefined = reaction?.speaker ?? cue?.speaker ?? dialogue?.speaker;
    const text = reaction?.text ?? cue?.text ?? animationText ?? dialogue?.text ?? leafText ?? (state.scene === 'dig' && state.cakeRevealed ? 'Mình trải khăn ngay đây, đặt bánh xuống rồi cùng mừng sinh nhật nhé.' : state.scene === 'picnic' && !state.picnicPrepared ? 'Khăn và bánh đã ở bên cạnh. Cùng chuẩn bị chỗ ngồi nhé.' : state.scene === 'picnic' && state.candleBlown ? 'Điều ước đã được gửi đi. Chúc mừng sinh nhật Ngọt!' : guidance[state.scene]);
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
    if (state.scene !== 'freeplay') activeReaction = null;
    audio.setEnabled(state.sound);
    if (state.paused) audio.pause();
    lastAnimation = state.animation?.token;
    root.dataset.scene = state.scene;
    paintStory(state);
    primary.textContent = label(state);
    primary.disabled = state.phase === 'animating' || state.paused || !loaded;
    get('.skip').hidden = state.animation?.kind !== 'dig';
    get<HTMLButtonElement>('.skip').disabled = state.paused;
    get('.hint').textContent = state.animation ? 'Đợi các bạn một chút nhé' : state.scene === 'waterfall' && state.leaf === 'selected' ? 'Đặt lá lên hai điểm tựa' : state.phase === 'dialogue' ? 'Một lần chạm, một câu chuyện nhỏ' : '';
    get('.toys').hidden = state.scene !== 'freeplay';
    get<HTMLButtonElement>('.quick').disabled = state.phase !== 'dialogue';
    get<HTMLInputElement>('.sound').checked = state.sound;
    get<HTMLInputElement>('.motion').checked = state.reducedMotion;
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

  primary.addEventListener('click', () => {
    if (controller.getState().scene === 'freeplay') openLetter();
    else send({ type: controller.getState().phase === 'dialogue' ? 'next' : 'primary' });
  });
  get('.menu-button').addEventListener('click', openMenu);
  get('.continue').addEventListener('click', closeMenu);
  menu.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); });
  get('.skip').addEventListener('click', () => send({ type: 'skipAnimation' }));
  for (const selector of ['.open-letter', '.portrait-letter', '.fallback-letter', '.loading-letter', '.resume-letter']) get(selector).addEventListener('click', openLetter);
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
  get('.quick').addEventListener('click', () => {
    closeMenu();
    controller.dispatch({ type: 'skipDialogue' });
  });
  get<HTMLInputElement>('.sound').addEventListener('change', event => {
    const enabled = (event.target as HTMLInputElement).checked;
    controller.dispatch({ type: 'setSound', enabled });
    if (enabled) void audio.unlock();
  });
  get<HTMLInputElement>('.motion').addEventListener('change', event => controller.dispatch({ type: 'setMotion', reduced: (event.target as HTMLInputElement).checked }));
  for (const [selector, orbit] of [['.replay', false], ['.orbit', true]] as const) get(selector).addEventListener('click', () => {
    closeMenu();
    controller.dispatch({ type: 'replay', orbit });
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
    else if (!['BUTTON', 'INPUT'].includes((event.target as HTMLElement)?.tagName) && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); primary.click(); }
  }
  document.addEventListener('keydown', keyboard);
  function unlockAudio() {
    if (controller.getState().sound) void audio.unlock();
  }
  root.addEventListener('pointerdown', unlockAudio, { capture: true });
  worldContainer.addEventListener('worldcontextlost', () => {
    loaded = false;
    suspend('context');
    get('.error-copy').textContent = 'Khung cảnh vừa bị gián đoạn. Ngọt có thể mở lại hoặc đọc lời chúc trong lúc chờ.';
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
    audio.pause();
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
    world?.dispose();
    audio.dispose();
    root.replaceChildren();
  };
}
