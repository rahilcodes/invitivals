#!/usr/bin/env node
/* Kumar Abhishek & Manisha — the calendar files and the link preview of /kumar-abhishek-manisha-wedding/
   (the page itself renders from public/kumar-abhishek-manisha-wedding/config.js).

     node tools/kumar-abhishek-manisha-wedding.mjs          assets/cal/*.ics (one per entry + all.ics)
     node tools/kumar-abhishek-manisha-wedding.mjs og       + assets/og.jpg from tools/kumar-abhishek-manisha-wedding-og.html
     node tools/kumar-abhishek-manisha-wedding.mjs links    + print every Google Calendar link (the page builds the same)

   Only start times were supplied: no entry has a DTEND (and the Google links use start = end). Ten entries: the nine
   celebrations, with the Janev Sanskar and the Traditional Feast as two. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const D = path.join(ROOT, 'public/kumar-abhishek-manisha-wedding');
const { weddingConfig: cfg } = await import(pathToFileURL(path.join(D, 'config.js')).href);
const { googleCalendarUrl, calDetails, calLocation } = await import(pathToFileURL(path.join(D, 'js/cal.js')).href);
const URL_ = `https://invitivals.com/${cfg.slug}/`;

const icsText = (t) => String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => '\\' + c);
const fold = (l) => { const out = []; let s = l; while (Buffer.byteLength(s) > 73) { let n = 73; while (Buffer.byteLength(s.slice(0, n)) > 73) n--; out.push(s.slice(0, n)); s = ' ' + s.slice(n); } out.push(s); return out.join('\r\n'); };
const local = (iso) => iso.slice(0, 19).replace(/[-:]/g, '');   // config times are written in India time

const entries = cfg.events.flatMap((e) => e.cal.map((c) => ({ e, c })));
const vevent = ({ e, c }) => ['BEGIN:VEVENT', `UID:${cfg.slug}-${c.id}@invitivals.com`, 'DTSTAMP:20261129T000000Z', `DTSTART;TZID=Asia/Kolkata:${local(c.start)}`,
  `SUMMARY:${icsText(`${c.title} · ${cfg.groomName} & ${cfg.brideName}`)}`, `LOCATION:${icsText(calLocation(e))}`,
  `DESCRIPTION:${icsText(calDetails(cfg, e, c))}`, `URL:${URL_}`,
  'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(c.title)}`, 'END:VALARM', 'END:VEVENT'];
const ics = (list) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Kumar Abhishek & Manisha Wedding//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'X-WR-CALNAME:Kumar Abhishek & Manisha · Wedding', 'X-WR-TIMEZONE:Asia/Kolkata',
  'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
  ...list.flatMap(vevent), 'END:VCALENDAR', ''].map(fold).join('\r\n');

fs.mkdirSync(path.join(D, 'assets/cal'), { recursive: true });
for (const x of entries) fs.writeFileSync(path.join(D, `assets/cal/${x.c.id}.ics`), ics([x]));
fs.writeFileSync(path.join(D, 'assets/cal/all.ics'), ics(entries));
console.log('✓', entries.length, 'calendar entries + all.ics');
if (process.argv[2] === 'links') for (const { e, c } of entries) console.log(c.id.padEnd(18), googleCalendarUrl(cfg, e, c));

if (process.argv[2] === 'og') {
  const CH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const out = path.join(D, 'assets/og.png');
  const url = pathToFileURL(path.join(ROOT, 'tools/kumar-abhishek-manisha-wedding-og.html')).href;
  await new Promise((ok, no) => { const p = spawn(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'og-'))}`, '--window-size=1200,630', '--virtual-time-budget=6000', `--screenshot=${out}`, url], { stdio: 'ignore' }); p.on('exit', (c) => (c === 0 ? ok() : no(new Error('chrome ' + c)))); });
  const { default: sharp } = await import('sharp');
  await sharp(out).jpeg({ quality: 86, progressive: true, mozjpeg: true }).toFile(path.join(D, 'assets/og.jpg'));
  fs.rmSync(out);
  console.log('✓ og.jpg');
}
