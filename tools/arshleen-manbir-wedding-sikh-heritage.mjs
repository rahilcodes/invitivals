/* Arshleen & Manbir on the Sikh Heritage Sage design (public/arshleen-manbir-wedding-sikh-heritage, client 4 Dec 2026).
 *
 *   node tools/arshleen-manbir-wedding-sikh-heritage.mjs        after any change to config.js, before every deploy
 *
 * 1. writes this page's calendar files (assets/cal/<id>.ics + all.ics) — its OWN version of
 *    tools/sikh-heritage-sage-cal.mjs (left as it is), because the family supplied start times only: an entry starts and
 *    ends at the stated time (no invented length), and an event with no time is a whole-day entry;
 * 2. the link preview and static tags: tools/arshleen-manbir-wedding-sikh-heritage-og.mjs (a copy of the Sage og tool);
 * 3. the content-hash import map: tools/sikh-heritage-sage-version.mjs <folder> (run last: it stamps every module). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FOLDER = 'arshleen-manbir-wedding-sikh-heritage';
const SITE = path.join(ROOT, 'public', FOLDER);
const { config } = await import(pathToFileURL(path.join(SITE, 'config.js')).href + '?t=' + Date.now());
const w = config.wedding;

const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const dayOf = (iso, plus = 0) => new Date(new Date(iso).getTime() + 5.5 * 36e5 + plus * 864e5).toISOString().slice(0, 10).replace(/-/g, '');
const txt = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
const slug = (s) => String(s).replace(/\W+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const short = [w.couple.bride.short, w.couple.groom.short];   // the bride's family invites: the bride first

const vevent = (ev) => {
  const title = ev.name + ' — ' + short.join(' & ');
  return [
    'BEGIN:VEVENT', 'UID:' + stamp(ev.start) + '-' + slug(title) + '@invitivals.com', 'DTSTAMP:' + stamp(new Date().toISOString()),
    ...(ev.allDay ? ['DTSTART;VALUE=DATE:' + dayOf(ev.start), 'DTEND;VALUE=DATE:' + dayOf(ev.start, 1)] : ['DTSTART:' + stamp(ev.start), 'DTEND:' + stamp(ev.end || ev.start)]),
    'SUMMARY:' + txt(title), 'DESCRIPTION:' + txt([ev.subtitle, ev.note].filter(Boolean).join(' ')),
    'LOCATION:' + txt([ev.venue, ev.address].filter(Boolean).join(', ')),
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(title), 'END:VALARM', 'END:VEVENT',
  ].join('\r\n');
};
const file = (items) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Wedding Invitation//EN', ...items.map(vevent), 'END:VCALENDAR'].join('\r\n') + '\r\n';
const dir = path.join(SITE, 'assets', 'cal');
fs.mkdirSync(dir, { recursive: true });
const events = (w.events || []).filter((e) => e && e.name && e.enabled !== false);
for (const ev of events) fs.writeFileSync(path.join(dir, ev.id + '.ics'), file([ev]));
fs.writeFileSync(path.join(dir, 'all.ics'), file(events));
console.log('✓', events.length + 1, 'calendar files (start times only; whole-day where no time)');

const run = (t) => {
  const r = spawnSync(process.execPath, ['--experimental-websocket', path.join(ROOT, 'tools', t), FOLDER], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout || ''); if (r.status) { process.stderr.write(r.stderr || ''); throw new Error(t + ' failed'); }
};
run('arshleen-manbir-wedding-sikh-heritage-og.mjs');
/* the og tool leaves the canonical link and og:url as the design's: point them at this page; then make sure nothing of
   the design's demo couple is left in the page's static HTML */
const IDX = path.join(SITE, 'index.html');
let html = fs.readFileSync(IDX, 'utf8').split('https://invitivals.com/sikh-heritage-sage/').join(config.site.siteUrl);
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const setTag = (re, value) => { if (!re.test(html)) throw new Error('tag not found: ' + re); html = html.replace(re, (m, a, b) => a + attr(value) + b); };
setTag(/(<meta property="og:image:alt" content=")[^"]*(")/, `${config.wedding.couple.bride.full} & ${config.wedding.couple.groom.full} — Anand Karaj, Tuesday, 19 January 2027, Amritsar`);
setTag(/(<meta name="twitter:title" content=")[^"]*(")/, config.site.title);
setTag(/(<meta name="twitter:description" content=")[^"]*(")/, config.site.shareText);
setTag(/(<meta name="twitter:image" content=")[^"]*(")/, config.site.siteUrl + 'assets/og.jpg');
fs.writeFileSync(IDX, html);
html = html.replace(/<link rel="preload" as="image" href="assets\/(?:Couple|Events)\/[^"]*">/, `<link rel="preload" as="image" href="${config.wedding.hero.image}">`);   // the hero is the client's portrait
fs.writeFileSync(IDX, html);
const leftover = html.match(/Amandeep|Ishpreet|Sidhu|Sandhu|New Delhi|sikh-heritage-sage\//);
if (leftover) throw new Error('index.html still carries the demo: ' + leftover[0]);
console.log('✓ canonical + og:url →', config.site.siteUrl);
run('sikh-heritage-sage-version.mjs');
