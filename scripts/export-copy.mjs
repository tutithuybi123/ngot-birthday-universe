import { mkdir, writeFile } from 'node:fs/promises';
import * as content from '../src/content.ts';

const lines = ['# Toàn bộ lời trong game', '', 'Sửa tại `src/content.ts`, rồi chạy `npm run copy:export` để cập nhật bản đọc này.', ''];

function collect(value, path) {
  if (typeof value === 'string') {
    if (!path.endsWith('.musicUrl')) lines.push(`- \`${path}\`: ${value}`);
    return;
  }
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value) && value.length && value.every(item => item && typeof item.text === 'string' && typeof item.speaker === 'string')) {
    lines.push('', `## ${path}`, '');
    value.forEach((line, index) => lines.push(`${index + 1}. ${content.gameCopy.characterNames[line.speaker]}: ${line.text}`));
    lines.push('');
    return;
  }
  for (const [key, item] of Object.entries(value)) collect(item, `${path}.${key}`);
}

for (const [key, value] of Object.entries(content)) collect(value, key);
await mkdir(new URL('../docs/', import.meta.url), { recursive: true });
await writeFile(new URL('../docs/COPY-ALL.md', import.meta.url), `${lines.join('\n')}\n`, 'utf8');
await writeFile(new URL('../docs/LETTER.txt', import.meta.url), `${content.birthdayContent.title}\n\n${content.birthdayContent.paragraphs.join('\n\n')}\n`, 'utf8');
console.log('Updated docs/COPY-ALL.md and docs/LETTER.txt');
