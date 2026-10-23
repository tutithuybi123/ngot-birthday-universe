import { webcrypto } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import musicKey from '../src/platform/music-key.json' with { type: 'json' };

const [input, output, ...extra] = process.argv.slice(2);
if (!input || !output || extra.length) throw new Error('Usage: node tools/pack-music.mjs INPUT OUTPUT');
if (resolve(input) === resolve(output)) throw new Error('Music source and packaged output must differ');
const original = await readFile(input);
const iv = webcrypto.getRandomValues(new Uint8Array(12));
const key = await webcrypto.subtle.importKey('raw', Buffer.from(musicKey.key, 'base64'), 'AES-GCM', false, ['encrypt']);
const ciphertext = await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, original);
const asset = { format: 'ngot-birthday-music', version: 1, iv: Buffer.from(iv).toString('base64'), ciphertext: Buffer.from(ciphertext).toString('base64') };
await mkdir(dirname(resolve(output)), { recursive: true });
await writeFile(output, `${JSON.stringify(asset)}\n`);
