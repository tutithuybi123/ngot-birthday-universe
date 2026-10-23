import musicKeyText from './music-key.json?raw';

const musicKey = JSON.parse(musicKeyText) as { key: string };

function base64Bytes(value: unknown): Uint8Array<ArrayBuffer> {
  if (typeof value !== 'string' || value.length % 4 !== 0 || /[^A-Za-z0-9+/=]/.test(value)) throw new Error('Invalid packaged music encoding');
  const padding = value.indexOf('=');
  if (padding !== -1 && (padding < value.length - 2 || !/^={1,2}$/.test(value.slice(padding)))) throw new Error('Invalid packaged music padding');
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

export async function unpackMusicAsset(value: unknown, cryptoProvider: Crypto = globalThis.crypto): Promise<ArrayBuffer> {
  if (!value || typeof value !== 'object') throw new Error('Invalid packaged music');
  const asset = value as Record<string, unknown>;
  if (asset.format !== 'ngot-birthday-music' || asset.version !== 1) throw new Error('Unsupported packaged music');
  const iv = base64Bytes(asset.iv);
  const ciphertext = base64Bytes(asset.ciphertext);
  if (iv.length !== 12 || ciphertext.length < 16) throw new Error('Invalid packaged music data');
  const key = await cryptoProvider.subtle.importKey('raw', base64Bytes(musicKey.key), 'AES-GCM', false, ['decrypt']);
  return cryptoProvider.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
}
