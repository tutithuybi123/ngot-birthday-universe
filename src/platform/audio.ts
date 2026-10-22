export function createAudio() {
  let context: AudioContext | undefined;
  return {
    async play(enabled: boolean) {
      if (!enabled) return;
      try {
        context ??= new AudioContext();
        await context.resume();
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(523.25, context.currentTime);
        gain.gain.setValueAtTime(0, context.currentTime);
        gain.gain.linearRampToValueAtTime(0.035, context.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.28);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.3);
      } catch {
        return;
      }
    },
    pause() { void context?.suspend(); },
    dispose() { void context?.close(); },
  };
}
