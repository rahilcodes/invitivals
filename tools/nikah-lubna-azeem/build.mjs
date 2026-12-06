/* /nikah-lubna-azeem/ (Nikah of Lubna Kauser & Sahebzada Mir Azeem Ali Khan on the nikah-rayees-2 design): link preview + checks.
 *
 *   node --experimental-websocket tools/nikah-lubna-azeem/build.mjs        after any change to the page
 *
 * 1. renders tools/nikah-lubna-azeem/og.html (1200 × 630) with headless Chrome → public/nikah-lubna-azeem/assets/og.jpg
 *    (skip with --no-og);
 * 2. stamps ?v=<md5> on the og:image / twitter:image URLs in index.html (the page is one self-contained file) and writes
 *    save-the-date.ics (the Apple Calendar choice) from CONFIG.saveTheDate, so
 *    WhatsApp fetches the new picture;
 *    (7 Dec revision: the page now plays the chosen design's song, assets/music.mp3 — no longer a leftover.)
 * 3. checks: every detail of /lubna-azeem-nikah/ present and spelled as supplied, nothing of the Rayees reference left,
 *    no secret file referenced, no data/ folder next to the page (never deploy one). */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PAGE = path.join(ROOT, 'public', 'nikah-lubna-azeem');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);

if (!process.argv.includes('--no-og')) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'nla-og-')), port = 9700 + Math.floor(Math.random() * 90);
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, '--remote-allow-origins=*', `--user-data-dir=${work}`, '--hide-scrollbars', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  try {
    let t; for (let i = 0; i < 40 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch {} }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let id = 0; const pend = new Map();
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d.result || d); pend.delete(d.id); } };
    const send = (method, params = {}) => new Promise((r) => { pend.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(path.join(ROOT, 'tools', 'nikah-lubna-azeem', 'og.html')).href });
    await sleep(1500);
    await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().catch(() => 0))))', awaitPromise: true });
    await sleep(400);
    const s = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
    const jpg = await sharp(Buffer.from(s.data, 'base64')).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
    fs.writeFileSync(path.join(PAGE, 'assets', 'og.jpg'), jpg);
    console.log(`✓ assets/og.jpg 1200x630 ${(jpg.length / 1024).toFixed(0)} KB`);
  } finally { chrome.kill(); }
}

let html = fs.readFileSync(path.join(PAGE, 'index.html'), 'utf8');
html = html.replace(/assets\/og\.jpg\?v=[^"]*/g, 'assets/og.jpg?v=' + md5(path.join(PAGE, 'assets', 'og.jpg')));
fs.writeFileSync(path.join(PAGE, 'index.html'), html);

/* Apple Calendar (and any calendar app): save-the-date.ics, from the very words in CONFIG.saveTheDate */
const cfg = html.match(/saveTheDate:\s*\{\s*title:\s*'([^']*)',\s*allDay:\s*'(\d{8})',\s*venue:\s*'([^']*)',\s*details:\s*'([^']*)'/);
if (!cfg) throw new Error('CONFIG.saveTheDate not found in index.html');
const [, title, day, venue, detailsRaw] = cfg;
const details = detailsRaw.split('\\n').join('\n');
const next = new Date(Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6, 8) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (line) => { const out = []; let cur = ''; for (const ch of line) { if (Buffer.byteLength(cur + ch) > (out.length ? 74 : 75)) { out.push(cur); cur = ''; } cur += ch; } out.push(cur); return out.join('\r\n '); };
const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Nikah of Lubna & Azeem//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'BEGIN:VEVENT', `UID:nikah-lubna-azeem-${day}@invitivals.com`, 'DTSTAMP:20261206T000000Z', `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`,
  `SUMMARY:${esc(title)}`, `LOCATION:${esc(venue)}`, `DESCRIPTION:${esc(details)}`, 'URL:https://invitivals.com/nikah-lubna-azeem/', 'TRANSP:TRANSPARENT',
  'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
fs.writeFileSync(path.join(PAGE, 'save-the-date.ics'), ics);
console.log(`✓ save-the-date.ics (${day}, all day, ${ics.length} bytes)`);

const must = ['Lubna Kauser', 'B.Tech in Information Technology', 'Sahebzada Mir<br>Azeem Ali&nbsp;Khan', 'MGBM (London, United Kingdom)',
  'S/o Mr. Sahebzada Mir Hashmat Ali Khan Sahab', 'Late Mrs. &amp; Mr. Mohammed Abdul Aziz Sahab', 'Mrs. &amp; Mr. Mohammed Jahangir Baba',
  'solicit your gracious presence on the auspicious occasion of the marriage ceremony of their daughter',
  '24 December 2026', '14th Rajab-ul-Murajjab 1448 H', 'NIKAH AFTER NAMAZ-E-ASAR', 'Nikah after Namaz-e-Asar', 'Insha Allah', 'Jama Masjid',
  'Hasnabad, Qalandar Nagar, Santosh Nagar, Hyderabad', '<h3 class="ev-name">VENUE</h3>', 'DINNER AT 9:00 PM', 'Dinner at 9:00 PM', 'Minerva Garden Function Hall',
  'Garden Street, Sagar Road, Champapet, Hyderabad', 'https://maps.app.goo.gl/PSKkxSrbiUF6Mc5b6', 'https://maps.app.goo.gl/mULRdSdkRagzCb4x5',
  "pin: '17.344097,78.5046637'", "pin: '17.347754,78.5182599'", 'dir_action=navigate',
  'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'In the Name of Allah, the Most Beneficent, the Most Merciful.',
  'With best compliments from', 'Awaiting your gracious presence', 'Created by <b>Invitivals</b>', "musicFile: 'assets/music.mp3'", 'id="leafScratch"', 'Scratch to Reveal the Date', 'floral-corner-l.webp', 'floral-corner-r.webp',
  '&ctz=Asia/Kolkata', "allDay: '20261224'", 'href="save-the-date.ics"', 'id="optGoogle"', 'id="saveBtn"', "invitation: 'nikah-lubna-azeem'"];
const missing = must.filter((s) => !html.includes(s));
if (missing.length) throw new Error('index.html is missing: ' + missing.join(' | '));
const left = html.replace(/<!--[\s\S]*?-->/g, '').match(/Rayees|Thanisha|Valima|Walima|Udyavara|Thekkatte|Halima|whatsapp|wa\.me|og-cover|credit\.js/gi);
if (left) throw new Error('index.html still carries the reference: ' + [...new Set(left)].join(', '));
if (/secret/i.test(html) || /OGV/.test(html)) throw new Error('index.html still has a placeholder or mentions a secret');
if (fs.existsSync(path.join(PAGE, 'data'))) console.warn('! public/nikah-lubna-azeem/data/ exists locally (test Duas) — never deploy it');
console.log('✓ index.html: og version stamped, every supplied name, date, time, venue, address and map pin present, nothing of the reference left');
