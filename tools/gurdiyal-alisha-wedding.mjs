/* Calendar files, link-preview picture and sharing tags of public/gurdiyal-alisha-wedding (Dr. Gurdyal & Dr. Alisha; the address keeps its first spelling, the names read Gurdyal).

     node tools/sikh-finish.mjs public/gurdiyal-alisha-wedding      (first: meta tags and cache stamps)
     delete assets/cal/all-with-mehndi.ics and assets/cal/reception.ics, which sikh-finish writes
     node tools/gurdiyal-alisha-wedding.mjs                          (then this)

   tools/sikh-finish.mjs writes calendar files that end three hours after they start. This tool writes every calendar
   file again with each event's own end from config.js (`end`: the supplied range for the Dham, otherwise a length
   the client asked us to choose — those carry "The finishing time is approximate" in their description):
     assets/cal/<event>.ics                    one event each
     assets/cal/gurdyal-alisha-wedding.ics     every timed event ("Add All to Calendar"); all.ics, which the
                                               finishing tool leaves behind, is made the same file
   Titles: "Anand Karaj – Dr. Gurdyal & Dr. Alisha" and so on; places are config.js `cal`. The Reception (no time
   supplied, `noCal`) gets no calendar entry. Times are in Asia/Kolkata (TZID with its VTIMEZONE); lines folded at 75 octets.
   It also draws assets/og.jpg (1200 x 630) on the invitation's own Gurudwara scene, and sets the sharing tags. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLUG = 'gurdiyal-alisha-wedding';
const DIR = path.join(ROOT, 'public', SLUG);
const { weddingConfig: cfg } = await import(pathToFileURL(path.join(DIR, 'config.js')).href + '?t=' + Date.now());
const URL_ = `https://invitivals.com/${SLUG}/`;
const ICS = "gurdyal-alisha-wedding.ics";   // the Add All file guests save: named with the correct spelling
const TZ = 'Asia/Kolkata';
const PAIR = `${cfg.shortGroom} & ${cfg.shortBride}`;
const NAMES_TXT = `${cfg.groomName} & ${cfg.brideName}`;   // the groom first: the groom's family invites

/* ── calendar files ─────────────────────────────────────────── */
const esc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fold = (l) => { const out = []; let b = Buffer.from(l, 'utf8'), lim = 75;
  while (b.length > lim) { let cut = lim; while ((b[cut] & 0xC0) === 0x80) cut--; out.push(b.subarray(0, cut).toString('utf8')); b = b.subarray(cut); lim = 74; }
  out.push(b.toString('utf8')); return out.join('\r\n '); };
const wall = (iso) => { if (!/\+05:30$/.test(iso)) throw new Error('expected an India-time date: ' + iso); return iso.slice(0, 19).replace(/[-:]/g, ''); };
const nextDay = (iso) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + 1)).toISOString().slice(0, 10).replace(/-/g, '');
const vevent = (ev) => {
  const title = `${ev.name} – ${NAMES_TXT}`;
  const where = ev.cal ? [ev.cal] : [ev.venue, ev.venueLocal, ev.address].filter(Boolean);
  const desc = [`${NAMES_TXT} · Wedding`, ev.time ? `Time: ${ev.time}` : '',
    ev.endEstimated ? 'The finishing time is approximate (not given on the invitation).' : '', [ev.venue, ev.address].filter(Boolean).join(', '), ev.allDay ? 'Time to be announced.' : '', ev.maps ? `Map: ${ev.maps}` : '', URL_].filter(Boolean).join('\n');
  return [
    'BEGIN:VEVENT', `UID:${wall(ev.date)}-${ev.id}@gurdiyal-alisha.invitivals.com`, 'DTSTAMP:20261201T000000Z',
    ...(ev.allDay
      ? [`DTSTART;VALUE=DATE:${wall(ev.date).slice(0, 8)}`, `DTEND;VALUE=DATE:${nextDay(ev.date)}`]   // the day itself
      : [`DTSTART;TZID=${TZ}:${wall(ev.date)}`, ...(ev.end ? [`DTEND;TZID=${TZ}:${wall(ev.end)}`] : [])]),   // the event's own end (config.js)
    `SUMMARY:${esc(title)}`, ...(where.length ? [`LOCATION:${esc(where.join(', '))}`] : []), `DESCRIPTION:${esc(desc)}`, `URL:${URL_}`,
    'STATUS:CONFIRMED',
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM',
    'END:VEVENT'];
};
const wrap = (events) => [
  'BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//Invitivals//${PAIR} Wedding//EN`, 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  `X-WR-CALNAME:${esc(`${PAIR} · Wedding`)}`, `X-WR-TIMEZONE:${TZ}`,
  'BEGIN:VTIMEZONE', `TZID:${TZ}`, 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
  ...events.flatMap(vevent), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
const CAL = path.join(DIR, 'assets', 'cal');
fs.mkdirSync(CAL, { recursive: true });
const CAL_EVENTS = cfg.events.filter((e) => !e.noCal);
for (const ev of CAL_EVENTS) fs.writeFileSync(path.join(CAL, `${ev.id}.ics`), wrap([ev]));
for (const f of [ICS, 'all.ics']) fs.writeFileSync(path.join(CAL, f), wrap(CAL_EVENTS));
console.log(`✓ assets/cal — ${CAL_EVENTS.map((e) => e.id).join(', ')} + ${ICS} (with end times)`);

/* ── link preview ───────────────────────────────────────────── */
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const bg = await sharp(path.join(DIR, 'assets', 'anand-karaj.webp')).resize({ width: 1200, height: 630, fit: 'cover', position: 'top' }).toBuffer();
const svg = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1b2a52" stop-opacity="0.2"/><stop offset="0.3" stop-color="#1b2a52" stop-opacity="0.08"/>
    <stop offset="0.52" stop-color="#0f1a38" stop-opacity="0.62"/><stop offset="1" stop-color="#0b1430" stop-opacity="0.95"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#v)"/>
  <radialGradient id="w" cx="600" cy="430" r="470" gradientUnits="userSpaceOnUse" gradientTransform="translate(600 430) scale(1 .5) translate(-600 -430)"><stop offset="0" stop-color="#0b1430" stop-opacity="0.62"/><stop offset="1" stop-color="#0b1430" stop-opacity="0"/></radialGradient>
  <rect width="1200" height="630" fill="url(#w)"/>
  <g transform="translate(550 22)" fill="none" stroke="#e7c87a" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="50" cy="58" r="17"/><path d="M50 12 L54 32 L52 70 L48 70 L46 32 Z"/><ellipse cx="50" cy="76" rx="7" ry="2.6"/>
    <path d="M50 79 V88"/><circle cx="50" cy="90" r="2.4"/>
    <path d="M50 88 C33 86 20 68 25 46 C28 36 35 30 42 27"/><path d="M50 88 C67 86 80 68 75 46 C72 36 65 30 58 27"/>
  </g>
  <g text-anchor="middle" font-family="Georgia, 'Times New Roman', serif">
    <text x="600" y="302" font-size="22" letter-spacing="9" fill="#e7c87a">WEDDING INVITATION</text>
    <text x="600" y="378" font-size="60" font-style="italic" fill="#f8f0df">${x(cfg.groomName)}</text>
    <text x="600" y="430" font-size="34" font-style="italic" fill="#e7c87a">weds</text>
    <text x="600" y="498" font-size="60" font-style="italic" fill="#f8f0df">${x(cfg.brideName)}</text>
    <line x1="430" y1="530" x2="770" y2="530" stroke="#e7c87a" stroke-opacity="0.7" stroke-width="1.5"/>
    <text x="600" y="576" font-size="24" letter-spacing="5" fill="#f1e6cf">8 – 13 DECEMBER 2026 · ANAND KARAJ 12 DECEMBER</text>
  </g></svg>`);
const info = await sharp(bg).composite([{ input: svg }]).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(DIR, 'assets', 'og.jpg'));
console.log('✓ assets/og.jpg', info.width + 'x' + info.height, info.size, 'bytes');

/* ── sharing tags ─────────── */
const ix = path.join(DIR, 'index.html');
let html = fs.readFileSync(ix, 'utf8');
const set = (re, val) => { if (!re.test(html)) throw new Error('tag not found: ' + re); html = html.replace(re, val); };
const NAMES = `${cfg.groomName} &amp; ${cfg.brideName}`;
const WEDS = `${cfg.groomName} weds ${cfg.brideName}`;
set(/<title>[^<]*<\/title>/, `<title>${WEDS} | Wedding Invitation</title>`);
set(/(<meta property="og:title" content=")[^"]*(")/, `$1${WEDS} | Wedding Invitation$2`);
set(/(<meta name="description" content=")[^"]*(")/, `$1Sardarni Dhanwant Kaur &amp; Sardar Santokh Singh invite you to the wedding of their son ${cfg.groomName} with ${cfg.brideName}, 8 – 13 December 2026: Ring Ceremony at Hotel The Lamp, Zirakpur; Anand Karaj on Saturday, 12 December 2026 at 9:00 AM; Reception at Exotica Farms, Zirakpur; Dham at Hotel Pristine Garden, Mandi.$2`);
set(/(<meta property="og:description" content=")[^"]*(")/, `$1Anand Karaj · Saturday, 12 December 2026 · 9:00 AM. Tap to open the invitation.$2`);
set(/(<meta property="og:image:alt" content=")[^"]*(")/, `$1${WEDS} — Wedding Invitation, 8 – 13 December 2026$2`);
set(/(<meta name="author" content=")[^"]*(")/, `$1Invitivals$2`);
set(/(<meta property="og:site_name" content=")[^"]*(")/, `$1Invitivals$2`);
if (!/rel="canonical"/.test(html)) set(/(<meta property="og:url"[^>]*>)/, `<link rel="canonical" href="${URL_}">\n$1`);
html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${URL_}$2`);
html = html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${URL_}assets/og.jpg?v=2$2`);
html = html.replace(/\n<meta name="twitter:title"[^>]*>\n<meta name="twitter:description"[^>]*>\n<meta name="twitter:image"[^>]*>/, '');   // rewritten every time (names can change)
html = html.replace(/(<meta name="twitter:card"[^>]*>)/, `$1
<meta name="twitter:title" content="${WEDS} | Wedding Invitation">
<meta name="twitter:description" content="Anand Karaj · Saturday, 12 December 2026 · 9:00 AM. Tap to open the invitation.">
<meta name="twitter:image" content="${URL_}assets/og.jpg?v=2">`);
html = html.replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]*(")/, `$1${cfg.shortGroom} &amp; ${cfg.shortBride}$2`);
if (/tejal|jasneet|kakkar|sareen|grover|navdeep|simerpreet|kahlon|brar|fatehabad|manbir|arshleen|amritsar|balram|anushka|guru granth|waheguru/i.test(html) || /gurdiyal|sardarmi|sardani/i.test(html.split(SLUG).join(''))) throw new Error('index.html still carries an earlier couple or religious wording');
fs.writeFileSync(ix, html);
console.log('✓ index.html sharing tags');
