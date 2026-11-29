#!/usr/bin/env node
/* Deepanshu Sangwan & Anushia Sharma — wedding invitation (client brief 2026-11-29) at /deepanshu-anushia-wedding/, on the
   design the client chose: the Lokesh & Akansha page (public/lokesh-akansha-wedding), which is only ever READ here.
   Same engine and approach as tools/archika-sandeep.mjs (also only read).

   Build (in this order):
     node tools/deepanshu-anushia-wedding.mjs init        papers, ornaments, stylesheet, page script, song (from the reference)
     SLUG=deepanshu-anushia-wedding MARK=da node tools/saicharan-lakshmi-cl.mjs                 the envelope's seal + el/da-logo.webp
     SLUG=deepanshu-anushia-wedding MARK=da FFMPEG=… node tools/saicharan-lakshmi-film.mjs      then cut -t 4.0 → opening-da-v2.mp4
     node tools/deepanshu-anushia-wedding.mjs             index.html, config.js, assets/cal/*.ics (after every change of words)
     node tools/deepanshu-anushia-wedding.mjs cover       the link-preview picture (tools/deepanshu-anushia-wedding-og.html)

   The client's monogram (invites/src/deepanshu-anushia-wedding/da-monogram-original.jpg, gold DA in a laurel ring with a
   lotus, on black — no transparency came with it) is copied as invites/src/saicharan-lakshmi-engagement/da-logo.jpg for
   the seal tool, which keys the black out by brightness; the artwork itself is never redrawn.
   Five events, all at Brahamaputra Jungle Resort, Guwahati. Only start times were supplied: no calendar entry carries an
   invented end (Google links use start = end, .ics files have no DTEND). The reception has no dress code (none given).
   The groom and his family are named first, as in the brief. No RSVP, no venue photograph (none supplied). */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const REF = path.join(ROOT, 'public/lokesh-akansha-wedding');
const SLUG = 'deepanshu-anushia-wedding', D = path.join(ROOT, 'public', SLUG), URL_ = `https://invitivals.com/${SLUG}/`;
const V = 1;
const COVER = 'cover-deepanshu-anushia.jpg';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ── the wedding ─────────────────────────────────────────────── */
const VENUE = { name: 'Brahamaputra Jungle Resort', addr: 'Guwahati, Assam, India',
  /* the family's link, exactly as supplied; checked in the browser on 2026-11-29 (see the report) */
  mapsUrl: 'https://maps.app.goo.gl/q4nBHz42TRfcHokXA?g_st=iw' };
VENUE.full = `${VENUE.name}, ${VENUE.addr}`;
const D13 = { key: 'd13', weekday: 'Saturday', date: '13 February 2027' };
const D14 = { key: 'd14', weekday: 'Sunday', date: '14 February 2027' };
const EVENTS = [
  { id: 'haldi', name: 'Haldi', time: '9:00 AM', start: '20270213T090000', day: D13, icon: 'haldi', dress: 'Yellow or White' },
  { id: 'mehendi', name: 'Mehendi', time: '12:00 PM', small: 'Noon', start: '20270213T120000', day: D13, icon: 'mehndi', dress: 'Green' },
  { id: 'sangeet', name: 'Sangeet', time: '6:00 PM', start: '20270213T180000', day: D13, icon: 'sangeet', dress: 'Western or Indo-Western' },
  { id: 'wedding', name: 'Wedding', sub: 'Pheras & Shaadi', cal: 'Wedding — Pheras & Shaadi', time: '11:00 AM', start: '20270214T110000', day: D14, icon: 'fire', dress: 'Pastel' },
  { id: 'reception', name: 'Reception', time: '3:00 PM', start: '20270214T150000', day: D14, icon: 'rings' },
];
const FAM = {
  groom: { name: 'Deepanshu Sangwan', father: 'Dalbir Singh', mother: 'Rajbala' },
  bride: { name: 'Anushia Sharma', father: 'BN Sharma', mother: 'Devika Baral' },
};
const TITLE = 'Deepanshu & Anushia | Wedding Invitation';
const OGD = 'The wedding of Deepanshu Sangwan & Anushia Sharma · 13 – 14 February 2027 · Haldi, Mehendi, Sangeet, the Pheras & Shaadi and the Reception · Brahamaputra Jungle Resort, Guwahati.';
const COUNTDOWN = { at: '2027-02-14T11:00:00+05:30', label: 'Pheras & Shaadi · 11:00 AM', small: 'Sunday, 14 February 2027' };

const CSS = `

/* ═════════ Deepanshu & Anushia: this page's own pieces (tools/deepanshu-anushia-wedding.mjs) ═════════ */
/* the couple's DA monogram, the client's own artwork keyed off its black: by itself, its own glow on the paper */
.mono { display: block; flex: none; width: calc(var(--cq) * var(--w, 28)); height: auto; aspect-ratio: 1; margin: calc(var(--cq) * 2.4) auto calc(var(--cq) * 1);
  filter: drop-shadow(0 calc(var(--cq) * .8) calc(var(--cq) * 1.3) rgba(96, 58, 12, .32)); }
/* the families: the groom's first, then the bride's */
.fam__p span { display: block; }
.fam-weds { margin: calc(var(--cq) * 3.4) 0; display: flex; align-items: center; gap: calc(var(--cq) * 2.4); width: calc(var(--cq) * 44); font-family: var(--caps); font-weight: 600; color: var(--gold); font-size: calc(var(--cq) * 3.3); letter-spacing: .3em; padding-left: .3em; }
.fam-weds::before, .fam-weds::after { content: ''; flex: 1; height: 1px; background: linear-gradient(to right, transparent, var(--gold), transparent); }
/* each event: its name, its time, its dress code and its own Google Calendar link */
.tl li { align-items: start; }
.tl .medal { margin-top: calc(var(--cq) * .6); }
.ev__name small { display: block; margin-top: calc(var(--cq) * .4); font-weight: 600; font-style: italic; font-size: .66em; color: var(--ink); }
.ev__time small { font-family: var(--serif); font-style: italic; font-weight: 600; letter-spacing: .02em; text-transform: none; }
.ev__dress { margin-top: calc(var(--cq) * .8); font-family: var(--serif); font-weight: 600; color: var(--ink); font-size: calc(var(--cq) * 3.7); line-height: 1.3; }
.ev__dress span { font-family: var(--caps); font-size: .78em; letter-spacing: .12em; color: var(--soft); text-transform: uppercase; }
.ev__cal { display: inline-flex; align-items: center; gap: calc(var(--cq) * 1.2); margin-top: calc(var(--cq) * 1.6); min-height: 36px; padding: calc(var(--cq) * 1.2) calc(var(--cq) * 3.2);
  border-radius: 999px; background: #f8ecd6; box-shadow: inset 0 0 0 1px rgba(160, 110, 40, .55); text-decoration: none;
  font-family: var(--caps); font-weight: 600; font-size: calc(var(--cq) * 2.9); letter-spacing: .08em; color: var(--maroon); white-space: nowrap; }
.ev__cal svg { width: calc(var(--cq) * 3.6); height: calc(var(--cq) * 3.6); fill: var(--gold); flex: none; }
.ev__cal:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
/* one day's venue and its two buttons */
.venue-chip { display: inline-flex; align-items: center; gap: calc(var(--cq) * 1.6); margin-top: calc(var(--cq) * 3); font-family: var(--serif); font-weight: 700; font-size: calc(var(--cq) * 4); color: var(--maroon); }
.venue-chip svg { width: calc(var(--cq) * 4.4); height: calc(var(--cq) * 4.4); fill: var(--gold); flex: none; }
.day-btns { display: flex; flex-direction: column; align-items: center; gap: calc(var(--cq) * 2.4); margin-top: calc(var(--cq) * 3); }
.day-btns .maps { margin-top: 0; width: calc(var(--cq) * 48); justify-content: center; padding-left: 0; padding-right: 0; letter-spacing: .06em; font-size: calc(var(--cq) * 3.2); }
.maps--wide { padding: 0 calc(var(--cq) * 5); letter-spacing: .14em; }
.cal-btn { margin-top: calc(var(--cq) * 4); }
/* the calendar sheet: every event its own two choices */
.sheet__card { max-height: calc(100dvh - 24px); overflow: auto; }
.sheet__day { margin: 14px 0 4px; text-align: center; font: 600 12px/1.4 var(--caps); letter-spacing: .18em; text-transform: uppercase; color: var(--gold); }
.sheet__row { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 8px; padding: 10px 2px; border-top: 1px solid rgba(160, 110, 40, .22); }
.sheet__row:first-of-type { border-top: 0; }
.sheet__ev { font-family: var(--serif); font-weight: 700; font-size: 17px; line-height: 1.2; color: var(--maroon); text-align: left; }
.sheet__ev small { display: block; font-weight: 600; font-size: 14px; color: var(--ink); }
.sheet__pill { display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 8px 12px; border-radius: 999px; text-decoration: none; font: 600 12px/1 var(--caps); letter-spacing: .08em; white-space: nowrap; }
.sheet__pill--g { background: linear-gradient(#80203b, var(--maroon-deep)); color: #f8e9c9; }
.sheet__pill--f { background: #f6e6c6; color: var(--maroon); box-shadow: inset 0 0 0 1px rgba(160, 110, 40, .55); }
.sheet__pill:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.sheet__hint { margin: 10px 0 0; text-align: center; font-family: var(--serif); font-style: italic; font-size: 14px; color: var(--soft); }
@media (max-width: 360px) { .sheet__pill { padding: 8px 9px; font-size: 11px; } .sheet__ev { font-size: 16px; } }
/* the last page: "Thank You" in the painted arch */
.thanks { font-family: var(--script); color: var(--maroon); font-size: calc(var(--cq) * 10.4); line-height: 1.1; white-space: nowrap; }
`;

/* ── init: the folder from the reference ─────────────── */
if (process.argv[2] === 'init') {
  for (const d of ['assets/bg', 'assets/el', 'assets/media', 'assets/cal', 'css', 'js']) fs.mkdirSync(path.join(D, d), { recursive: true });
  for (const f of ['bg/p1', 'bg/p2', 'bg/p4', 'bg/p6', 'el/bell', 'el/bell2', 'el/garland', 'el/bird', 'el/tasselA', 'el/tasselB', 'el/ganesha'])
    fs.copyFileSync(path.join(REF, `assets/${f}.webp`), path.join(D, `assets/${f}.webp`));
  for (const f of ['favicon.svg', 'assets/media/music.mp3']) fs.copyFileSync(path.join(REF, f), path.join(D, f));
  fs.writeFileSync(path.join(D, '.htaccess'), fs.readFileSync(path.join(REF, '.htaccess'), 'utf8').replace(/\r\n/g, '\n').replace('|svg)$"', '|svg|ics)$"') + '<IfModule mod_mime.c>\n  AddType text/calendar .ics\n</IfModule>\n');
  fs.writeFileSync(path.join(D, 'css/invite.css'), fs.readFileSync(path.join(REF, 'css/invite.css'), 'utf8').replace(/\r\n/g, '\n')
    .replace('Lokesh & Akansha — the wedding, groom side (shared by lokesh-akansha-wedding and lokesh-akansha-wedding-day;\n   written by tools/lokesh-akansha-wedding.mjs from this file).', 'Deepanshu & Anushia — the wedding (set up by tools/deepanshu-anushia-wedding.mjs init; this copy is this page\'s own).') + CSS);
  /* the page script: the same opening, music, scroll cue, petals, scratch card and countdown; every "Add to Calendar"
     button opens its own sheet (data-sheet) */
  let js = fs.readFileSync(path.join(REF, 'js/app.js'), 'utf8').replace(/\r\n/g, '\n');
  const sw = (a, b) => { if (js.split(a).length !== 2) throw new Error('app.js: ' + a.slice(0, 50)); js = js.replace(a, () => b); };
  sw('Lokesh & Akansha — the wedding, groom side.', 'Deepanshu & Anushia — the wedding.');
  sw("const sheet = $('#sheet'), calBtn = $('#calBtn');\nif (sheet && calBtn) {\n  calBtn.addEventListener('click', () => { sheet.hidden = false; sheet.querySelector('a').focus(); });\n  for (const el of sheet.querySelectorAll('[data-close]')) el.addEventListener('click', () => { sheet.hidden = true; calBtn.focus(); });\n  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { sheet.hidden = true; calBtn.focus(); } });",
    "/* every button names its own sheet (data-sheet): one day's events, or all of them */\nlet calBtn = null;\nconst closeSheets = () => { for (const s of document.querySelectorAll('.sheet')) s.hidden = true; if (calBtn) calBtn.focus(); };\nfor (const b of document.querySelectorAll('.cal-btn[data-sheet]')) b.addEventListener('click', () => { const s = document.getElementById(b.dataset.sheet); if (!s) return; calBtn = b; s.hidden = false; s.querySelector('a').focus(); });\nfor (const el of document.querySelectorAll('.sheet [data-close]')) el.addEventListener('click', closeSheets);\ndocument.addEventListener('keydown', (e) => { if (e.key === 'Escape' && [...document.querySelectorAll('.sheet')].some((s) => !s.hidden)) closeSheets(); });\n{");
  sw("'../config.js?v=3'", `'../config.js?v=${V}'`);
  sw("'assets/el/la-logo.webp'", "'assets/el/da-logo.webp'");
  fs.writeFileSync(path.join(D, 'js/app.js'), js);
  console.log('✓ init', SLUG);
  process.exit(0);
}

/* ── cover: the 1200×630 link preview (headless Chrome) ── */
if (process.argv[2] === 'cover') {
  const CH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const out = path.join(D, 'assets', COVER.replace('.jpg', '.png'));
  const url = 'file:///' + path.join(ROOT, 'tools/deepanshu-anushia-wedding-og.html').replace(/\\/g, '/');
  await new Promise((ok, no) => { const p = spawn(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'og-'))}`, '--window-size=1200,630', '--virtual-time-budget=6000', `--screenshot=${out}`, url], { stdio: 'ignore' }); p.on('exit', (c) => (c === 0 ? ok() : no(new Error('chrome ' + c)))); });
  const { default: sharp } = await import('sharp');
  await sharp(out).jpeg({ quality: 86, progressive: true, mozjpeg: true }).toFile(path.join(D, 'assets', COVER));
  fs.rmSync(out);
  console.log('✓ cover', COVER);
  process.exit(0);
}

/* ── the page ───────────────────────────────────────────────── */
const ICON = {
  haldi: '<path d="M8 26h32c0 8-7 14-16 14S8 34 8 26z"/><path d="M13 26c1-5 5-8 11-8s10 3 11 8"/><path d="M30 18l9-10"/><circle cx="18" cy="23" r=".8"/><circle cx="25" cy="21" r=".8"/><circle cx="29" cy="24" r=".8"/><path d="M18 40l-2 4h16l-2-4"/>',
  mehndi: '<path d="M17 42V24c0-2 3-2 3 0v-11c0-2 3-2 3 0v10-13c0-2 3-2 3 0v13-10c0-2 3-2 3 0v13-5c0-2 3-2 3 0v13c0 6-4 10-9 10s-9-3-9-6z"/><circle cx="25" cy="31" r="3"/><path d="M25 25v3M25 34v3M19 31h3M28 31h3"/>',
  /* two music notes over a dhol: the songs and dances of the Sangeet */
  sangeet: '<path d="M11 30c-2 0-3 2-3 5s1 5 3 5M37 30c2 0 3 2 3 5s-1 5-3 5"/><path d="M11 30c5-2 21-2 26 0M11 40c5 2 21 2 26 0"/><path d="M11 30v10M37 30v10M19 29.500v11.500M29 29.500v11.500"/><path d="M19 22V8l12-3v14"/><ellipse cx="16.500" cy="22" rx="2.800" ry="2.200"/><ellipse cx="28.500" cy="19" rx="2.800" ry="2.200"/>',
  /* the sacred fire of the pheras */
  fire: '<path d="M8 40h32M11 40v-6h26v6"/><path d="M14 34v-4h20v4"/><path d="M24 29c-6-3-6-9-1-14 0 4 2 5 3 6 1-3 0-6-1-9 5 3 9 9 4 17"/><path d="M18 29c-2-2-2-5 0-7M30 29c2-2 2-5 0-7"/>',
  /* two wedding rings with a stone: the reception of the newly-weds */
  rings: '<circle cx="19" cy="29" r="9"/><circle cx="29" cy="29" r="9"/><path d="M25 16l4-5 4 5-4 4z"/><path d="M25 16h8"/>',
};
const PIN = '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>';
const CAL = '<path d="M7 2h2v2h6V2h2v2h3v18H4V4h3zm-1 7v11h12V9zm2 2h3v3H8z"/>';
const at = (pct, H) => `calc(var(--cq) * ${(pct * H / 100).toFixed(1)})`;
const GARLAND = (w = 18, d = '.1s', m = '') => `<img class="orn rise" style="width:calc(var(--cq) * ${w});${m}--d:${d}" src="assets/el/garland.webp" alt="" loading="lazy">`;
const MONO = (w, d = '.1s', lazy = true) => `<img class="mono pop" style="--w:${w};--d:${d}" src="assets/el/da-logo.webp" alt="The couple's monogram: the letters D and A in gold, in a ring of laurel with a lotus" width="900" height="900"${lazy ? ' loading="lazy"' : ''} decoding="async">`;
const TASSELS = `<img class="el swing" style="left:5.5%;top:${at(36, 169.29)};width:8%;--d:.6s" src="assets/el/tasselB.webp" alt="" loading="lazy">
      <img class="el swing" style="right:5.5%;top:${at(38, 169.29)};width:7%;--d:.8s" src="assets/el/tasselA.webp" alt="" loading="lazy">`;
const bells = (lazy) => [['left:12%', 5.5, 5, .9], ['left:6%', 11.5, 5.6, 1.1], ['right:12%', 5.5, 5, 1], ['right:6%', 11.5, 5.6, 1.2]].map(([side, y, w, d]) => `
      <img class="el swing" style="${side};top:${at(y, 177.68)};width:${w}%;--d:${d}s" src="assets/el/bell.webp" alt=""${lazy ? ' loading="lazy"' : ''}>`).join('');
const P4BELLS = `<img class="el swing" style="left:12%;top:${at(15, 177.68)};width:5.5%;--d:.5s" src="assets/el/bell.webp" alt="" loading="lazy">
      <img class="el swing" style="right:11%;top:${at(20, 177.68)};width:5.5%;--d:.6s" src="assets/el/bell.webp" alt="" loading="lazy">`;

/* calendar text */
const icsText = (t) => String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => '\\' + c);
const fold = (l) => { const out = []; let s = l; while (Buffer.byteLength(s) > 73) { let n = 73; while (Buffer.byteLength(s.slice(0, n)) > 73) n--; out.push(s.slice(0, n)); s = ' ' + s.slice(n); } out.push(s); return out.join('\r\n'); };

const days = [D13, D14].map((d) => ({ ...d, events: EVENTS.filter((e) => e.day === d) }));
const entries = EVENTS.map((e) => ({ id: e.id, name: e.cal || `${e.name} — Deepanshu & Anushia`, start: e.start, loc: VENUE.full,
  desc: [`${e.day.weekday}, ${e.day.date} · ${e.time}${e.small ? ` (${e.small})` : ''}`, `The wedding celebrations of Deepanshu & Anushia`,
    ...(e.dress ? [`Dress code: ${e.dress}`] : []), `Venue: ${VENUE.full}`, `Map: ${VENUE.mapsUrl}`].join('\n') }));
const entryOf = (e) => entries.find((c) => c.id === e.id);
const vevent = (c) => ['BEGIN:VEVENT', `UID:${SLUG}-${c.id}@invitivals.com`, 'DTSTAMP:20261129T000000Z', `DTSTART;TZID=Asia/Kolkata:${c.start}`,
  `SUMMARY:${icsText(c.name)}`, `LOCATION:${icsText(c.loc)}`, `DESCRIPTION:${icsText(`${c.desc}\n\n${URL_}`)}`, `URL:${URL_}`,
  'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(c.name)}`, 'END:VALARM', 'END:VEVENT'];
const ics = (list) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Deepanshu & Anushia Wedding//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'X-WR-CALNAME:Deepanshu & Anushia · Wedding', 'X-WR-TIMEZONE:Asia/Kolkata',
  'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
  ...list.flatMap(vevent), 'END:VCALENDAR', ''].map(fold).join('\r\n');
const gcalUrl = (c) => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: c.name,
  dates: `${c.start}/${c.start}`, ctz: 'Asia/Kolkata', location: c.loc, details: `${c.desc}\n\n${URL_}` }).toString();
const gcal = (c) => esc(gcalUrl(c));
fs.mkdirSync(path.join(D, 'assets/cal'), { recursive: true });
for (const c of entries) fs.writeFileSync(path.join(D, `assets/cal/${c.id}.ics`), ics([c]));
fs.writeFileSync(path.join(D, 'assets/cal/all.ics'), ics(entries));
for (const d of days) fs.writeFileSync(path.join(D, `assets/cal/all-${d.key}.ics`), ics(d.events.map(entryOf)));

/* the sheets: "all" (from Save the Date), and one per day */
const row = (c, label, time) => `
      <div class="sheet__row"><p class="sheet__ev">${esc(label)}${time ? `<small>${esc(time)}</small>` : ''}</p>
        <a class="sheet__pill sheet__pill--g" href="${gcal(c)}" target="_blank" rel="noopener" data-gcal="${c.id}" aria-label="${esc(label)}: add to Google Calendar">Google</a>
        <a class="sheet__pill sheet__pill--f" href="assets/cal/${c.id}.ics" download="${c.id}.ics" data-ics="${c.id}" aria-label="${esc(label)}: calendar file for Apple Calendar or Outlook">Apple · Outlook</a></div>`;
const sheet = (id, kicker, list, file = 'all') => `
<div class="sheet" id="${id}" hidden>
  <div class="sheet__veil" data-close></div>
  <div class="sheet__card" role="dialog" aria-modal="true" aria-labelledby="${id}-t">
    <p class="sheet__kicker">${esc(kicker)}</p>
    <h2 class="sheet__title" id="${id}-t">Add to Calendar</h2>
    <a class="sheet__btn sheet__btn--primary" href="assets/cal/${file}.ics" download="deepanshu-anushia-${file}.ics"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg>All ${list.length} events · Apple / Outlook (.ics)</a>${list.map((x) => (x.dayHead ? `
    <p class="sheet__day">${esc(x.dayHead)}</p>` : '') + row(x.c, x.label, x.time)).join('')}
    <p class="sheet__hint">Each event is added on its own, at its start time (India time).</p>
    <button class="sheet__close" type="button" data-close>Close</button>
  </div>
</div>`;
const listOf = (dd) => dd.flatMap((d) => d.events.map((e, i) => ({ c: entryOf(e), label: e.cal || e.name, time: e.time, dayHead: dd.length > 1 && i === 0 ? `${d.weekday}, ${d.date}` : '' })));
const SHEETS = sheet('sheet-all', '13 – 14 February 2027 · Guwahati', listOf(days))
  + days.map((d) => sheet(`sheet-${d.key}`, `${d.weekday} · ${d.date}`, listOf([d]), `all-${d.key}`)).join('');
const calBtn = (sid, d = '.4s', cls = '') => `<button class="maps cal-btn rise${cls}" type="button" data-sheet="${sid}" style="--d:${d}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg><span>Add to Calendar</span></button>`;
const mapsBtn = (label = 'Google Maps', d = '.3s', cls = '') => `<a class="maps rise${cls}" data-maps="venue" target="_blank" rel="noopener" style="--d:${d}"><svg viewBox="0 0 24 24" aria-hidden="true">${PIN}</svg><span>${label}</span></a>`;

const cover = `
  <!-- 1 · the cover: Ganesha, the shloka, the couple's DA monogram, the couple (the groom first) -->
  <section class="page page--1" id="p1">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672" decoding="async">${bells(false)}
      <div class="flow" style="--top:13.5;--side:13;--bottom:2">
        <img class="orn drop" style="width:calc(var(--cq) * 11);margin-top:0;--d:.2s" src="assets/el/ganesha.webp" alt="Ganesha">
        <img class="orn rise" style="width:calc(var(--cq) * 22);margin:calc(var(--cq) * 1.6) auto calc(var(--cq) * 1.6);--d:.4s" src="assets/el/garland.webp" alt="">
        <p class="shloka shloka--2 rise" lang="sa" style="--d:.55s"><span>शिवशक्त्यात्मरूपाय दम्पत्योः प्रीतये सदा।</span><span>दाम्पत्यं सफलं भूयात् मङ्गलम् च दिने दिने॥</span></p>
        ${MONO(26, '.7s', false)}
        <p class="caps caps--sm gap-s rise" style="--d:.85s">The Wedding of</p>
        <h1 class="couple-names">
          <span class="script script--xl rise" style="--d:1s">Deepanshu</span>
          <span class="amp rise" style="--d:1.15s" aria-label="and"><span class="amp__line" aria-hidden="true"></span><span class="amp__and" aria-hidden="true">&amp;</span><span class="amp__line" aria-hidden="true"></span></span>
          <span class="script script--xl rise" style="--d:1.3s">Anushia</span>
        </h1>
        ${GARLAND(18, '1.45s', '')}
        <p class="datebar rise" style="--d:1.6s">13 – 14 February 2027<small>Guwahati, Assam</small></p>
        <button class="cue rise" id="cue" type="button" style="--d:1.9s" aria-label="Scroll down to the rest of the invitation">Scroll to explore<svg viewBox="0 0 22 20" aria-hidden="true"><path d="M4 3l7 6 7-6"/><path d="M4 10l7 6 7-6"/></svg></button>
      </div>
    </div>
  </section>`;

const save = `
  <!-- Save the Date: the design's gold-foil scratch card; underneath, the dates -->
  <section class="page" id="p-save">
    <div class="art art--fit" style="--h:169.29">
      <img class="bg" src="assets/bg/p2.webp" alt="" width="964" height="1632" loading="lazy" decoding="async">
      ${TASSELS}
      <div class="flow" style="--top:33;--side:14">
        <h2 class="script script--lg rise">Save the Date</h2>
        <div class="scard rise" id="scard" style="--d:.3s">
          <div class="scard__face" id="scardFace">
            <p class="scard__kicker">Our Wedding</p>
            <p class="scard__day">Saturday &amp; Sunday</p>
            <p class="scard__num">13<span>–</span>14</p>
            <p class="scard__month">February <span>2027</span></p>
            <img class="scard__orn" src="assets/el/garland.webp" alt="" loading="lazy">
            <p class="scard__place">Guwahati</p>
          </div>
          <canvas class="scard__foil" id="foil" role="button" tabindex="0" aria-label="Scratch card: rub it with your finger or the mouse to reveal our wedding dates. Press Enter to reveal." aria-describedby="scardNote"></canvas>
          <span class="scard__hint" id="scardHint" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11.2V5.5a1.5 1.5 0 0 1 3 0v4.7l.1-1.2a1.5 1.5 0 0 1 3 .1v1.3a1.5 1.5 0 0 1 3 .2V12a1.5 1.5 0 0 1 2.9.3v3.4c0 3.5-2.6 6.3-6.2 6.3h-1.3c-2 0-3.4-.8-4.7-2.4L5.7 15.6a1.6 1.6 0 0 1 2.3-2.2z"/></svg></span>
          <p class="sr-only" id="scardNote" aria-live="polite">Scratch the card to reveal the dates.</p>
        </div>
        ${calBtn('sheet-all')}
      </div>
    </div>
  </section>`;

const families = `
  <!-- the families: the groom's first, then the bride's, exactly as the family gave the names -->
  <section class="page" id="p-fam">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">${bells(true)}
      <div class="flow" style="--top:24;--side:12">
        <h2 class="script script--lg rise">Our Families</h2>
        ${GARLAND(18, '.15s')}
        <div class="fam rise" style="--d:.25s">
          <p class="fam__l">The Groom</p>
          <h3 class="fam__n">${esc(FAM.groom.name)}</h3>
          <p class="fam__k">Son of</p>
          <p class="fam__p"><span>${esc(FAM.groom.father)}</span><span>&amp; ${esc(FAM.groom.mother)}</span></p>
        </div>
        <p class="fam-weds rise" style="--d:.1s">WEDS</p>
        <div class="fam rise" style="--d:.1s">
          <p class="fam__l">The Bride</p>
          <h3 class="fam__n">${esc(FAM.bride.name)}</h3>
          <p class="fam__k">Daughter of</p>
          <p class="fam__p"><span>${esc(FAM.bride.father)}</span><span>&amp; ${esc(FAM.bride.mother)}</span></p>
        </div>
      </div>
    </div>
  </section>`;

const dayPage = (d) => {
  const wedding = d.key === D14.key;
  const bg = wedding ? `<img class="bg" src="assets/bg/p4.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">
      <img class="el swing" style="left:12%;top:${at(15, 177.68)};width:5.5%;--d:.5s" src="assets/el/bell.webp" alt="" loading="lazy">
      <img class="el swing" style="right:11%;top:${at(20, 177.68)};width:5.5%;--d:.6s" src="assets/el/bell.webp" alt="" loading="lazy">
      <img class="el swing" style="left:2.5%;top:${at(57, 177.68)};width:5%;--d:.9s" src="assets/el/bell2.webp" alt="" loading="lazy">
      <img class="el swing" style="right:3%;top:${at(59, 177.68)};width:5%;--d:1s" src="assets/el/bell2.webp" alt="" loading="lazy">`
    : `<img class="bg" src="assets/bg/p2.webp" alt="" width="964" height="1632" loading="lazy" decoding="async">
      ${TASSELS}`;
  return `
  <!-- ${d.weekday}, ${d.date}: ${d.events.map((e) => e.name).join(', ')} — all at ${VENUE.name} -->
  <section class="page" id="p-${d.key}">
    <div class="art art--fit" style="--h:${wedding ? 177.68 : 169.29}">
      ${bg}
      <div class="flow" style="--top:${wedding ? 24 : 31};--side:14">
        <h2 class="script script--${wedding ? 'md' : 'lg'} rise">${wedding ? 'The Wedding Day' : 'Pre-Wedding<br>Celebrations'}</h2>
        <p class="datebar gap-m rise" style="--d:.15s">${d.weekday}<small>${d.date}</small></p>
        <ol class="tl">${d.events.map((e, k) => `
          <li class="rise" id="ev-${e.id}" style="--d:${(.15 + k * .12).toFixed(2)}s"><span class="medal" aria-hidden="true"><svg viewBox="0 0 48 48">${ICON[e.icon]}</svg></span>
            <div><h3 class="ev__name">${esc(e.name)}${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</h3>
              <p class="ev__time">${esc(e.time)}${e.small ? ` <small>(${esc(e.small)})</small>` : ''}</p>${e.dress ? `
              <p class="ev__dress"><span>Dress code</span><br>${esc(e.dress)}</p>` : ''}
              <a class="ev__cal" href="${gcal(entryOf(e))}" target="_blank" rel="noopener" data-gcal="${e.id}" aria-label="Add ${esc(e.cal || e.name)} to Google Calendar"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg>Google Calendar</a></div></li>`).join('')}
        </ol>
        <p class="venue-chip rise" style="--d:.3s"><svg viewBox="0 0 24 24" aria-hidden="true">${PIN}</svg>${esc(VENUE.name)}</p>
        <div class="day-btns">${mapsBtn('Google Maps', '.35s')}${calBtn(`sheet-${d.key}`, '.4s')}</div>
      </div>
    </div>
  </section>`;
};

const venue = `
  <!-- the venue: the name, the place and the family's map link (no photograph was supplied) -->
  <section class="page" id="p-venue">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p4.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">
      ${P4BELLS}
      <div class="flow" style="--top:30;--side:13">
        <h2 class="script script--lg rise">Wedding Venue</h2>
        ${GARLAND(18, '.1s')}
        <span class="medal medal--lg pop" style="--d:.15s" aria-hidden="true"><svg viewBox="0 0 24 24">${PIN}</svg></span>
        <p class="venue venue--caps gap-m rise" style="--d:.2s">${esc(VENUE.name)}</p>
        <p class="addr rise" style="--d:.3s">${esc(VENUE.addr)}</p>
        <p class="venue-for rise" style="--d:.25s">for all five celebrations</p>
        ${mapsBtn('View on Google Maps', '.35s', ' maps--wide')}
      </div>
    </div>
  </section>`;

const countdown = `
  <!-- the countdown (${COUNTDOWN.at}), worked out live -->
  <section class="page" id="p-countdown">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">${bells(true)}
      <div class="flow" style="--top:26;--side:14">
        <p class="caps caps--sm rise">Counting down to</p>
        <h2 class="script script--lg gap-s rise" style="--d:.1s">Our Big Day</h2>
        ${GARLAND(18, '.2s')}
        <div class="cd rise" id="countdown" data-target="${COUNTDOWN.at}" style="--d:.3s" role="timer" aria-live="off">
          <div class="cd__u"><b data-cd="d">--</b><span>Days</span></div>
          <div class="cd__u"><b data-cd="h">--</b><span>Hours</span></div>
          <div class="cd__u"><b data-cd="m">--</b><span>Minutes</span></div>
          <div class="cd__u"><b data-cd="s">--</b><span>Seconds</span></div>
        </div>
        <p class="script script--md cd__done" id="cdDone" hidden>The Big Day Is Here!</p>
        <p class="datebar gap-m rise" style="--d:.4s">${esc(COUNTDOWN.label)}<small>${esc(COUNTDOWN.small)}</small></p>
      </div>
    </div>
  </section>`;

const end = `
  <!-- the last page: With Love; "Thank You" in the painted arch -->
  <section class="page page--end" id="p-end">
    <div class="art" style="--h:150">
      <img class="bg" src="assets/bg/p6.webp" alt="" width="1024" height="1536" loading="lazy" decoding="async">
      <img class="el glide" style="left:6%;top:12%;width:15%;--d:.4s" src="assets/el/bird.webp" alt="" loading="lazy">
      <div class="flow" style="--top:6;--side:20;--bottom:0">
        <h2 class="script script--xl rise">With Love</h2>
        ${GARLAND(18, '.2s', 'margin:calc(var(--cq) * 1.2) auto calc(var(--cq) * 2);')}
        <p class="message rise" style="--d:.3s">Your gracious presence and blessings will make this joyous occasion truly memorable.</p>
      </div>
      <div class="arch-words"><p class="thanks rise" style="--d:.3s">Thank You</p>${GARLAND(13, '.45s', 'margin:calc(var(--cq) * .6) auto 0;')}</div>
      <p class="credit">Created by <a href="https://invitivals.com/?utm_source=invitation&amp;utm_medium=footer&amp;utm_campaign=${SLUG}" target="_blank" rel="noopener">Invitivals</a></p>
    </div>
  </section>`;

const PAGES = [cover, save, families, ...days.map(dayPage), venue, countdown, end];
const OGI = `${URL_}assets/${COVER}?v=${V}`;
const html = `<!DOCTYPE html>
<!-- written by tools/deepanshu-anushia-wedding.mjs — edit the tool, not this file -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(OGD)}">
<meta name="author" content="Invitivals">
<meta name="theme-color" content="#eacfb3">
<link rel="canonical" href="${URL_}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Invitivals">
<meta property="og:locale" content="en_IN">
<meta property="og:url" content="${URL_}">
<meta property="og:title" content="${esc(TITLE)}">
<meta property="og:description" content="${esc(OGD)}">
<meta property="og:image" content="${OGI}">
<meta property="og:image:secure_url" content="${OGI}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Deepanshu &amp; Anushia · Wedding Invitation · 13 – 14 February 2027 · Guwahati">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(TITLE)}">
<meta name="twitter:description" content="${esc(OGD)}">
<meta name="twitter:image" content="${OGI}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="assets/bg/opening-da.webp" fetchpriority="high">
<link rel="modulepreload" href="js/app.js?v=${V}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Noto+Serif+Devanagari:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/invite.css?v=${V}">
</head>
<body class="is-closed">

<!-- opening: the sealed envelope with the couple's gold DA monogram on its wax seal; one tap plays the film, which fades into the cover -->
<div class="opening" id="opening">
  <img class="opening__art" src="assets/bg/opening-da.webp" alt="A sealed cream envelope with the couple's gold D A monogram on its wax seal" width="941" height="1672" decoding="async" fetchpriority="high">
  <video class="opening__film" id="film" playsinline webkit-playsinline muted preload="auto" src="assets/media/opening-da-v2.mp4" aria-hidden="true"></video>
  <button class="tap" id="tap" type="button"><span class="tap__ring" aria-hidden="true"></span><span>Tap to Open</span></button>
</div>

<audio id="music" loop preload="none"></audio>
<button class="mute" id="mute" type="button" aria-pressed="false" aria-label="Pause music" hidden>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path class="mute__note" d="M9 18.5a2.5 2.5 0 1 1-2-2.45V6l10-2v11.5a2.5 2.5 0 1 1-2-2.45V7.4l-6 1.2z"/><path class="mute__bar" d="M4 4l16 16"/></svg>
</button>
<canvas class="petals" id="petals" aria-hidden="true"></canvas>

<main class="stage" id="stage" aria-label="Wedding invitation: Deepanshu and Anushia">
${PAGES.join('\n')}
</main>
${SHEETS}
<noscript><p style="padding:40px 24px;text-align:center;font-family:Georgia,serif;color:#5a3a30">Please enable JavaScript to open this invitation.</p></noscript>
<script type="module" src="js/app.js?v=${V}"></script>
</body>
</html>
`;
const config = `/* written by tools/deepanshu-anushia-wedding.mjs — edit the tool, not this file.
   Deepanshu & Anushia — the wedding. The words are in index.html; this holds what the page script needs. */
export const invite = {
  slug: '${SLUG}',
  /* the song of the design the client chose; null = no music and no music button */
  music: 'assets/media/music.mp3',
  /* the family's own link for the venue, exactly as supplied */
  venues: ${JSON.stringify({ venue: { name: VENUE.name, address: VENUE.addr, mapsUrl: VENUE.mapsUrl } }, null, 2).replace(/\n/g, '\n  ')},
  /* give up on the opening film after this long and go straight to the invitation */
  videoTimeoutMs: 20000,
};
`;
fs.writeFileSync(path.join(D, 'index.html'), html);
fs.writeFileSync(path.join(D, 'config.js'), config);
if (process.argv[2] === 'links') for (const c of entries) console.log(c.id, gcalUrl(c));
console.log('✓', SLUG, '—', EVENTS.length, 'events ·', entries.length, 'calendar entries');
