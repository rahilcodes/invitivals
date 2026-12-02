/* node tools/laya-sandeep-wedding.mjs — link preview for public/laya-sandeep-wedding (Dr. Laya Bitla & Chi. Sandeep
   Kumar Pathi, bride side): renders tools/laya-sandeep-wedding-og.html in headless Chrome to assets/og.jpg (1200×630),
   then checks that index.html carries this invitation's own sharing tags (and nobody else's names). */
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn } from 'node:child_process'; import { pathToFileURL, fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const D = path.join(ROOT, 'public/laya-sandeep-wedding');
const CH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const png = path.join(os.tmpdir(), `laya-og-${Date.now()}.png`);
const url = pathToFileURL(path.join(ROOT, 'tools/laya-sandeep-wedding-og.html')).href;
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'og-'));
await new Promise((ok, no) => {
  const p = spawn(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${prof}`,
    '--window-size=1200,630', '--virtual-time-budget=8000', `--screenshot=${png}`, url], { stdio: 'ignore' });
  p.on('exit', (c) => (c === 0 ? ok() : no(new Error('chrome exited ' + c))));
});
const info = await sharp(png).resize(1200, 630).jpeg({ quality: 86, progressive: true, mozjpeg: true }).toFile(path.join(D, 'assets/og.jpg'));
fs.rmSync(png, { force: true }); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
console.log('✓ assets/og.jpg', `${info.width}x${info.height}`, info.size, 'bytes');

const html = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
const need = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type', 'twitter:card', 'twitter:image', 'rel="canonical"'];
const missing = need.filter((k) => !html.includes(k));
if (missing.length) throw new Error('index.html is missing: ' + missing.join(', '));
if (/Anirudh|Sreya|Ghaziabad|anirudh-sreya/i.test(html)) throw new Error('index.html still carries the reference invitation’s details');
if (!html.includes('https://invitivals.com/laya-sandeep-wedding/assets/og.jpg')) throw new Error('og:image is not this invitation’s');
console.log('✓ index.html sharing tags');
