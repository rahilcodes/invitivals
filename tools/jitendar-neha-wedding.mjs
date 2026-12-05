/* Jitendar & Neha (public/jitendar-neha-wedding), a separate copy of the Dr. Snehal & Dr. Rushikesh design
   (public/dr-snehal-dr-rushikesh-wedding is never touched by this). After any change to the page:

     node --experimental-websocket tools/jitendar-neha-wedding.mjs        (--no-og to skip the preview)

   1. the couple's four photographs (invites/src/jitendar-neha-wedding/282–285.jpg, the client's own, untouched
      apart from size): photo-N.webp, a 3:4 print for the gallery (600 × 800), and photo-N-full.webp, the whole
      picture for the viewer (at most 1440 tall). 282 is cut to 3:4 from the top (only city sky goes); 284 is a phone
      screenshot, so its black bars (rows 0–321 and 1279–1599) are cut away; 283 and 285 are 3:4 already.
   2. the link preview: tools/jitendar-neha-wedding-og.html → assets/cover-jitendar-neha.jpg (1200 × 630), and
      ?v=<md5> on its og:image / twitter:image URLs and on the page's scripts and styles;
   3. checks: every supplied name, function, time and date present and spelled as given, every date in 2027,
      nothing of the reference left (names, venues, 2026), no "Bua". */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = path.join(ROOT, 'public', 'jitendar-neha-wedding'), A = path.join(PAGE, 'assets');
const SRC = path.join(ROOT, 'invites', 'src', 'jitendar-neha-wedding');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);

/* ── 1 · photographs ── */
const PHOTOS = [
  { n: 1, file: '282.jpg', print: { left: 0, top: 352, width: 768, height: 1024 } },
  { n: 2, file: '283.jpg' },
  { n: 3, file: '284.jpg', crop: { left: 0, top: 322, width: 720, height: 957 } },
  { n: 4, file: '285.jpg' },
];
for (const p of PHOTOS) {
  const base = () => { const s = sharp(path.join(SRC, p.file)).rotate(); return p.crop ? s.extract(p.crop) : s; };
  const print = p.print ? base().extract(p.print) : base();
  await print.resize(600, 800, { fit: 'cover', position: 'attention' }).webp({ quality: 84 }).toFile(path.join(A, `photo-${p.n}.webp`));
  await base().resize({ height: 1440, withoutEnlargement: true }).webp({ quality: 86 }).toFile(path.join(A, `photo-${p.n}-full.webp`));
  const m = await sharp(path.join(A, `photo-${p.n}-full.webp`)).metadata();
  console.log(`✓ photo-${p.n}.webp 600x800, photo-${p.n}-full.webp ${m.width}x${m.height} (from ${p.file})`);
}

/* ── 2 · the link preview ── */
if (!process.argv.includes('--no-og')) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'jn-og-')), port = 9700 + Math.floor(Math.random() * 90);
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--user-data-dir=${work}`, '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  try {
    let t; for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let id = 0; const pend = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result || d); pend.delete(d.id); } };
    const send = (method, params = {}) => new Promise((r) => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(path.join(ROOT, 'tools', 'jitendar-neha-wedding-og.html')).href });
    await sleep(2000);
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))))', awaitPromise: true });
    await sleep(500);
    const s = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
    const jpg = await sharp(Buffer.from(s.data, 'base64')).jpeg({ quality: 86, mozjpeg: true, progressive: true }).toBuffer();
    fs.writeFileSync(path.join(A, 'cover-jitendar-neha.jpg'), jpg);
    console.log(`✓ assets/cover-jitendar-neha.jpg 1200x630 ${(jpg.length / 1024).toFixed(0)} KB`);
  } finally { chrome.kill(); }
}

/* ── 3 · version stamps ── */
let html = fs.readFileSync(path.join(PAGE, 'index.html'), 'utf8');
const jsHash = crypto.createHash('md5').update(fs.readdirSync(path.join(PAGE, 'js')).sort().map((f) => fs.readFileSync(path.join(PAGE, 'js', f))).concat(fs.readFileSync(path.join(PAGE, 'config.js'))).reduce((a, b) => Buffer.concat([a, b]), Buffer.alloc(0))).digest('hex').slice(0, 8);
html = html.replace(/cover-jitendar-neha\.jpg(\?v=[0-9a-f]*)?/g, 'cover-jitendar-neha.jpg?v=' + md5(path.join(A, 'cover-jitendar-neha.jpg')))
  .replace(/js\/app\.js(\?v=[0-9a-z]*)?/g, 'js/app.js?v=' + jsHash)
  .replace(/css\/client\.css(\?v=[0-9a-z]*)?/g, 'css/client.css?v=' + md5(path.join(PAGE, 'css', 'client.css')));
fs.writeFileSync(path.join(PAGE, 'index.html'), html);
console.log('✓ index.html: og image, app.js and client.css stamped');

/* ── 4 · checks ── */
const cfg = fs.readFileSync(path.join(PAGE, 'config.js'), 'utf8'), app = fs.readFileSync(path.join(PAGE, 'js', 'app.js'), 'utf8');
const all = cfg + app + html;
const must = ['वक्रतुंड', 'With blessings of', 'Late Smt. Hemidevi Adwani', 'Late Sh. Gagandas Adwani', "'Jitendar'", 'S/o. Mrs. Meera Adwani & Mr. Suresh Adwani',
  "with: 'with'", "'Neha'", 'D/o. Mrs. Ritu Jetwani & Mr. Kanhiyalal Jetwani', "day: '10', suffix: 'th', month: 'February', year: '2027', time: '05:15 PM'",
  "'9 February 2027', weekday: 'Tuesday', title: 'The Sparkle, Swag & Sagai'", "['10:15 AM', 'Haldi Carnival', 'Dress Code: Rust Orange', '2027-02-09T10:15:00+05:30'",
  "['04:15 PM', 'Pujya Behrana Sahib'", "'2027-02-09T16:15:00+05:30'", "['07:15 PM', 'Sangeet Symphony'", "'2027-02-09T19:15:00+05:30'", "['08:15 PM', 'The Ring Affair'", "'2027-02-09T20:15:00+05:30'",
  "'10 February 2027', weekday: 'Wednesday', title: 'Shringar & Saptapadi'", "['04:15 AM', 'Dikh'", "'2027-02-10T04:15:00+05:30'", "['01:15 PM', 'The Grand Procession'", "'2027-02-10T13:15:00+05:30'",
  `['05:15 PM', "Soulmates' Saga"`, "'2027-02-10T17:15:00+05:30'", "['08:15 PM', 'Eternal Evening'", "'2027-02-10T20:15:00+05:30'",
  "start: '2027-02-10T17:15:00+05:30'", "venue: 'Hotel Shree Maruti'", '8, Rabindranath Tagore Rd,', 'opposite Punjab National Bank, Sector 8,', 'Gandhidham, Gujarat 370201, India',
  '23.0634614,70.1358891', 'Wedding of Jitendar & Neha', 'Mamu', 'Ruhani & Ekansh', "'Suresh Adwani', 'Vijay Adwani'", "phone: '7568273087'", 'tel:+91',
  'Special Request', 'Kavita & Pankaj Datwani', "'The Adwani Family', 'cordially welcomes you'", 'Your presence is our greatest gift',
  'photo-1.webp', 'photo-2.webp', 'photo-3.webp', 'photo-4.webp', 'opening-jn.mp4', 'opening-jn.webp',
  'https://invitivals.com/jitendar-neha-wedding/', 'og:image" content="https://invitivals.com/jitendar-neha-wedding/assets/cover-jitendar-neha.jpg?v='];
const missing = must.filter((s) => !all.includes(s));
if (missing.length) throw new Error('missing: ' + missing.join(' | '));
const left = all.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').match(/Snehal|Rushikesh|IKON|Nandini|Sambhajinagar|Varmala|Chavan|Jagtap|\bBua\b|opening-sr|cover-snehal|2026-|20261|wa\.me|whatsapp/gi);
if (left) throw new Error('reference left in the page: ' + [...new Set(left)].join(', '));
for (const [, y] of cfg.matchAll(/'(\d{4})-\d\d-\d\dT/g)) if (y !== '2027') throw new Error('a date outside 2027: ' + y);
for (let n = 1; n <= 4; n++) for (const f of [`photo-${n}.webp`, `photo-${n}-full.webp`]) if (!fs.existsSync(path.join(A, f))) throw new Error('no ' + f);
console.log('✓ checks: every supplied name, function, time and date present, all dates in 2027, nothing of the reference left');
