import type { CharacterId } from '../contracts';

export const syntheticVoices = {
  chiikawa: { source: 'synthetic', frequency: 740, endFrequency: 620, duration: 0.22, wave: 'sine' },
  hachiware: { source: 'synthetic', frequency: 520, endFrequency: 680, duration: 0.3, wave: 'triangle' },
  usagi: { source: 'synthetic', frequency: 940, endFrequency: 1260, duration: 0.18, wave: 'triangle' },
} as const;

export const localVoiceClips: Partial<Record<CharacterId, string[]>> = {
  usagi: ['/assets/audio/usagi-yaha.mp3', '/assets/audio/usagi-una.mp3', '/assets/audio/usagi-haiyaha.mp3'],
  hachiware: ['/assets/audio/hachiware-oi.mp3', '/assets/audio/hachiware-nani.mp3'],
};

interface AudioOptions {
  clips?: Partial<Record<CharacterId, string | string[]>>;
  contextFactory?: () => AudioContext;
  loadBuffer?: (context: AudioContext, url: string) => Promise<AudioBuffer>;
}

async function loadLocalBuffer(context: AudioContext, url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Audio clip unavailable');
  return context.decodeAudioData(await response.arrayBuffer());
}

export function createAudio(options: AudioOptions = {}) {
  const clips = options.clips ?? localVoiceClips;
  const buffers = new Map<string, Promise<AudioBuffer | null>>();
  let context: AudioContext | undefined;
  let enabled = false;
  let unlocked = false;
  let disposed = false;
  let pendingUnlock: Promise<void> | undefined;
  let generation = 0;
  let active: OscillatorNode | AudioBufferSourceNode | undefined;

  function cancel() {
    generation += 1;
    if (!active) return;
    const source = active;
    active = undefined;
    try { source.stop(); } catch { source.disconnect(); }
  }

  function buffer(url: string): Promise<AudioBuffer | null> {
    if (!context || !url.startsWith('/assets/audio/')) return Promise.resolve(null);
    if (!buffers.has(url)) buffers.set(url, (options.loadBuffer ?? loadLocalBuffer)(context, url).catch(() => null));
    return buffers.get(url)!;
  }

  async function unlock() {
    if (disposed || !enabled) return;
    if (pendingUnlock) return pendingUnlock;
    try {
      context ??= options.contextFactory?.() ?? new AudioContext();
      unlocked = true;
      pendingUnlock = context.resume().then(() => undefined).catch(() => { unlocked = false; }).finally(() => { pendingUnlock = undefined; });
      for (const entry of Object.values(clips)) for (const url of typeof entry === 'string' ? [entry] : entry ?? []) void buffer(url);
      await pendingUnlock;
    } catch {
      unlocked = false;
    }
  }

  function clipFor(character: CharacterId, text: string) {
    const entry = clips[character];
    if (typeof entry === 'string') return entry;
    if (!entry?.length) return undefined;
    if (character === 'hachiware' && /có gì|gì nhỉ|thế nào|gì đấy|dấu lạ/i.test(text)) return entry[1] ?? entry[0];
    if (character === 'usagi' && /ura|una/i.test(text)) return entry[1] ?? entry[0];
    if (character === 'usagi' && /yaha!!|haiyaha/i.test(text)) return entry[2] ?? entry[0];
    return entry[0];
  }

  async function speak(character: CharacterId, text = '') {
    if (disposed || !enabled || !unlocked || !context) return;
    cancel();
    const request = generation;
    await pendingUnlock;
    if (disposed || !enabled || !unlocked || request !== generation) return;
    const url = clipFor(character, text);
    const decoded = url ? await buffer(url) : null;
    if (disposed || !enabled || request !== generation) return;
    const gain = context.createGain();
    const start = context.currentTime;
    let source: OscillatorNode | AudioBufferSourceNode;
    if (decoded) {
      const sample = context.createBufferSource();
      sample.buffer = decoded;
      gain.gain.setValueAtTime(0.38, start);
      source = sample;
    } else {
      const voice = syntheticVoices[character];
      const note = context.createOscillator();
      note.type = voice.wave;
      note.frequency.setValueAtTime(voice.frequency, start);
      note.frequency.setValueAtTime(voice.endFrequency, start + voice.duration * 0.55);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.025, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, start + voice.duration);
      source = note;
    }
    active = source;
    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => { if (active === source) active = undefined; source.disconnect(); gain.disconnect(); };
    source.start();
    if (!decoded) source.stop(start + syntheticVoices[character].duration);
  }

  return {
    unlock,
    speak,
    cancel,
    setEnabled(value: boolean) { if (enabled === value) return; enabled = value; if (!value) cancel(); },
    pause() { cancel(); void context?.suspend().catch(() => undefined); },
    dispose() { disposed = true; cancel(); buffers.clear(); void context?.close().catch(() => undefined); },
  };
}
