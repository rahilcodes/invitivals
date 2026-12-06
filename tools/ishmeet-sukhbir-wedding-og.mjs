/* Ishmeet & Sukhbir (client, 7 Dec 2026): copy of tools/gunjot-kamandeep-wedding-og.mjs (left as it is), so the link
 * preview is the design's drawn card: names, date, the two events (site.ogLines), the couple in the floral arch.
 * Called by tools/ishmeet-sukhbir-wedding.mjs (which then sets the share tags with a ?v stamp).
 * choose the picture in the card's arch, so the floral crown never covers the couple's faces.
 * Sikh Heritage Sage: the WhatsApp / Open Graph share image and the static share
 * tags, both from config.js.
 *
 *   node --experimental-websocket tools/sikh-heritage-sage-og.mjs [folder]
 *
 * Renders a 1200x630 card in headless Chrome (names, date, Anand Karaj line, the
 * couple in an arch with the floral crown, the Invitivals credit) and writes it to
 * public/<folder>/assets/og.jpg. Then rewrites index.html's static <title>,
 * description and og:/twitter: tags so crawlers that run no JavaScript see the
 * real wording. Re-run after any change to the names, date or hero image. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const folder = process.argv[2] || 'ishmeet-sukhbir-wedding';
const SITE = path.join(ROOT, 'public', folder);
const { config } = await import(pathToFileURL(path.join(SITE, 'config.js')).href);
const w = config.wedding, site = config.site;
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9399;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const main = w.events.find((e) => e.main) || w.events[0];
const names = w.couple.hostSide === 'bride' ? [w.couple.bride.full, w.couple.groom.full] : [w.couple.groom.full, w.couple.bride.full];
const d = new Date(w.couple.weddingDate);
const f = (o) => new Intl.DateTimeFormat(site.locale || 'en-IN', Object.assign({ timeZone: site.timeZone || 'Asia/Kolkata' }, o)).format(d);
const dateLine = f({ weekday: 'long' }) + ', ' + f({ day: 'numeric' }) + ' ' + f({ month: 'long' }) + ' ' + f({ year: 'numeric' });
const abs = (p) => pathToFileURL(path.join(SITE, p)).href;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;1,500&family=Playfair+Display:wght@500&family=DM+Sans:wght@500;600&family=Noto+Serif+Gurmukhi:wght@600&display=swap" rel="stylesheet">
<style>
  html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#F5F0E5;font-family:'DM Sans',sans-serif;color:#393B32}
  .frame{position:absolute;inset:18px;border:1px solid rgba(196,169,135,.9);outline:1px solid rgba(196,169,135,.45);outline-offset:4px}
  .c{position:absolute;width:16px;height:16px;border:1px solid #8d6a2f}
  .tl{top:30px;left:30px;border-right:0;border-bottom:0}.tr{top:30px;right:30px;border-left:0;border-bottom:0}.bl{bottom:30px;left:30px;border-right:0;border-top:0}.br{bottom:30px;right:30px;border-left:0;border-top:0}
  .left{position:absolute;left:82px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:10px}
  .ik{font-family:'Noto Serif Gurmukhi',serif;font-size:42px;color:#59664C;line-height:1}
  .eye{font-size:13px;font-weight:600;letter-spacing:.3em;text-transform:uppercase;color:#8d6a2f}
  .name{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:66px;line-height:1.02;color:#393B32;white-space:nowrap}
  .and{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;font-size:24px;color:#59664C;display:flex;align-items:center;gap:14px}
  .and i{display:block;width:40px;height:1px;background:linear-gradient(90deg,transparent,#C4A987)}.and i+i{background:linear-gradient(90deg,#C4A987,transparent)}
  .date{margin-top:6px;font-size:15px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#393B32}
  .ev{font-family:'Playfair Display',serif;font-weight:500;font-size:15px;letter-spacing:.24em;text-transform:uppercase;color:#393B32;margin-top:8px}
  .venue{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;font-size:22px;color:#59664C}
  .rule{width:200px;height:1px;background:linear-gradient(90deg,transparent,#C4A987,transparent);margin:6px 0}
  .credit{position:absolute;left:0;right:0;bottom:36px;text-align:center;font-size:11px;font-weight:600;letter-spacing:.3em;text-transform:uppercase;color:#59664C}
  .arch{position:absolute;right:92px;top:62px;width:384px;height:506px;border-radius:999px 999px 12px 12px;overflow:hidden;border:1px solid rgba(196,169,135,.9);outline:1px solid rgba(196,169,135,.45);outline-offset:7px;box-shadow:0 30px 60px -24px rgba(57,59,50,.45);background:#ebe2d2}
  .arch img{width:100%;height:100%;object-fit:cover;object-position:${w.hero.ogPosition || '50% 60%'}}
  .crown{position:absolute;right:52px;top:8px;width:460px;filter:drop-shadow(0 8px 12px rgba(57,59,50,.22))}
  .spray{position:absolute;left:-14px;bottom:-14px;width:230px;opacity:.42;z-index:0}
</style></head><body>
<div class="frame"></div><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i>
<img class="spray" src="${abs(config.assets.elements.branch)}" alt="">
<div class="left">
  ${w.invocation ? `<div class="ik">${esc(w.invocation.text)}</div>` : ''}
  <div class="eye">${esc((w.hero && w.hero.eyebrow) || 'The Wedding of')}</div>
  <div class="name">${esc(names[0])}</div>
  <div class="and"><i></i>and<i></i></div>
  <div class="name">${esc(names[1])}</div>
  <div class="date">${esc(dateLine)}</div>
  <div class="rule"></div>
  ${site.ogLines ? site.ogLines.map((l, i) => `<div class="${i ? 'venue' : 'ev'}">${esc(l)}</div>`).join('') : `<div class="ev">${esc(main.name)}${main.time ? ' · ' + esc(main.time) : ''}</div>
  <div class="venue">${esc([main.venue, w.couple.city].filter(Boolean).join(', '))}</div>`}
</div>
<div class="arch"><img src="${abs(w.hero.ogImage || w.hero.image)}" alt=""></div>
<img class="crown" src="${abs(config.assets.elements.floral)}" alt="">
<div class="credit">${esc(site.credit || 'Invitivals')}</div>
</body></html>`;

const tmp = path.join(os.tmpdir(), 'shs-og-' + Date.now() + '.html');
fs.writeFileSync(tmp, html);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'shs-og-'));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, '--remote-allow-origins=*', `--user-data-dir=${profile}`, '--allow-file-access-from-files', '--hide-scrollbars', '--window-size=1200,630', 'about:blank'], { stdio: 'ignore' });
try {
  let target;
  for (let i = 0; i < 60 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
  if (!target) throw new Error('Chrome did not start');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const pending = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result); pending.delete(d.id); } };
  const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: pathToFileURL(tmp).href });
  await sleep(2500);
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true });
  await sleep(600);
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
  ws.close();
  const out = path.join(SITE, 'assets', 'og.jpg');
  await sharp(Buffer.from(data, 'base64')).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  const meta = await sharp(out).metadata();
  console.log('wrote', path.relative(ROOT, out), meta.width + 'x' + meta.height, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
} finally {
  chrome.kill(); await sleep(400);
  try { fs.rmSync(profile, { recursive: true, force: true }); fs.rmSync(tmp); } catch {}
}

/* static share tags from config, for crawlers that run no JavaScript */
const idx = path.join(SITE, 'index.html');
let h = fs.readFileSync(idx, 'utf8');
const url = site.siteUrl || '';
const img = url ? new URL('assets/og.jpg', url).href : 'assets/og.jpg';
const set = (re, line) => { if (!re.test(h)) throw new Error('tag not found: ' + re); h = h.replace(re, line); };
set(/<title>[^<]*<\/title>/, `<title>${esc(site.title)}</title>`);
set(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(site.description)}">`);
set(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(site.title)}">`);
set(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(site.shareText || site.description)}">`);
set(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(img)}">`);
if (!/og:image:alt/.test(h)) h = h.replace('<meta property="og:image:type"', `<meta property="og:image:alt" content="${esc(names.join(' & ') + ' — ' + main.name + ', ' + dateLine)}">\n<meta property="og:image:type"`);
if (!/twitter:title/.test(h)) h = h.replace('<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="${esc(site.title)}">\n<meta name="twitter:description" content="${esc(site.shareText || site.description)}">\n<meta name="twitter:image" content="${esc(img)}">`);
fs.writeFileSync(idx, h);
console.log('index.html share tags set from config');
