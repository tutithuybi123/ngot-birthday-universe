import { describe, expect, it, vi } from 'vitest';
import { unpackMusicAsset } from '../src/platform/music-asset';
import { createAudio } from '../src/platform/audio';
import musicKeyText from '../src/platform/music-key.json?raw';

function base64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function packaged(bytes: Uint8Array<ArrayBuffer>) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const keyBytes = Uint8Array.from(atob(JSON.parse(musicKeyText).key), character => character.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['encrypt']);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return { format: 'ngot-birthday-music', version: 1, iv: base64(iv), ciphertext: base64(new Uint8Array(ciphertext)) };
}

describe('packaged birthday music', () => {
  it('roundtrips original bytes through native WebCrypto and the browser-compatible decoder', async () => {
    const original = Uint8Array.from({ length: 1027 }, (_, index) => index % 256);
    const asset = await packaged(original);
    expect(new Uint8Array(await unpackMusicAsset(asset))).toEqual(original);
    expect(JSON.stringify(asset)).not.toContain('original.mp3');
  });

  it('rejects unknown formats, versions, malformed IV/base64 and authentication failures', async () => {
    const asset = await packaged(Uint8Array.from([73, 68, 51, 0, 254]));
    const ciphertext = String(asset.ciphertext);
    const tampered = `${ciphertext[0] === 'A' ? 'B' : 'A'}${ciphertext.slice(1)}`;
    for (const invalid of [null, {}, { ...asset, format: 'raw-mp3' }, { ...asset, version: 2 }, { ...asset, iv: 'AA==' }, { ...asset, ciphertext: 'not base64!' }, { ...asset, ciphertext: 'AA==' }, { ...asset, ciphertext: tampered }]) {
      await expect(unpackMusicAsset(invalid)).rejects.toThrow();
    }
  });

  it('preserves a full-size music asset without decoder stack overflow', async () => {
    const original = Uint8Array.from({ length: 3_700_001 }, (_, index) => index % 251);
    const restored = new Uint8Array(await unpackMusicAsset(await packaged(original)));
    expect(restored.byteLength).toBe(original.byteLength);
    expect(restored.every((byte, index) => byte === original[index])).toBe(true);
  });

  it('unwraps the music container before audio decode and leaves local voice MP3 bytes unchanged', async () => {
    const original = Uint8Array.from([73, 68, 51, 12, 254]);
    const voice = Uint8Array.from([73, 68, 51, 25, 253]);
    const asset = await packaged(original);
    const decode = vi.fn(async (_bytes: ArrayBuffer) => ({ duration: 30 }) as AudioBuffer);
    const context = { resume: async () => undefined, decodeAudioData: decode } as unknown as AudioContext;
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url === '/assets/audio/birthday-music.json' ? Response.json(asset) : new Response(voice)));
    try {
      const audio = createAudio({ contextFactory: () => context, clips: { usagi: '/assets/audio/usagi-yaha.mp3' }, musicUrl: '/assets/audio/birthday-music.json' });
      audio.setEnabled(true);
      await audio.unlock();
      await vi.waitFor(() => expect(decode).toHaveBeenCalledTimes(2));
      const decoded = decode.mock.calls.map(([bytes]) => new Uint8Array(bytes));
      expect(decoded).toContainEqual(original);
      expect(decoded).toContainEqual(voice);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
