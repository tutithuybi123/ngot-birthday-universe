export function watchViewport(onPortrait: (portrait: boolean) => void, onResize: () => void) {
  const coarse = matchMedia('(pointer: coarse)');
  const update = () => {
    document.documentElement.style.setProperty('--game-height', `${window.visualViewport?.height ?? innerHeight}px`);
    onPortrait(coarse.matches && innerHeight > innerWidth);
    onResize();
  };
  window.addEventListener('resize', update);
  window.visualViewport?.addEventListener('resize', update);
  coarse.addEventListener('change', update);
  update();
  return () => {
    window.removeEventListener('resize', update);
    window.visualViewport?.removeEventListener('resize', update);
    coarse.removeEventListener('change', update);
  };
}
