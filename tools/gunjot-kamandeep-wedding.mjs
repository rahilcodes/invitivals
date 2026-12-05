/* Gunjot Singh & Kamandeep Kour on the Sikh Heritage Sage design (public/gunjot-kamandeep-wedding, client 5 Dec 2026).
 *
 *   node tools/gunjot-kamandeep-wedding.mjs        after any change to config.js or a client picture, before every deploy
 *
 * 1. the client's first-slide picture (invites/src/gunjot-kamandeep-wedding/hero-anand-karaj-original.webp), re-encoded
 *    only (whole, never cropped or retouched) → assets/Couple/hero-anand-karaj.webp;
 * 2. this page's calendar files (assets/cal/<id>.ics + all.ics): start times only (an entry starts and ends at the
 *    stated time, no invented length); the wedding has no time and is a whole-day entry;
 * 3. the link preview: if the client's own preview picture is in invites/src/gunjot-kamandeep-wedding/ as
 *    og-supplied.(jpg|jpeg|png|webp), it IS the preview (only fitted to 1200×630, never redrawn); until then the card is
 *    drawn from the first-slide picture by tools/gunjot-kamandeep-wedding-og.mjs; then the static share tags;
 * 4. the content-hash import map: tools/sikh-heritage-sage-version.mjs <folder> (run last: it stamps every module). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FOLDER = 'gunjot-kamandeep-wedding';
const SITE = path.join(ROOT, 'public', FOLDER);
const SRC = path.join(ROOT, 'invites', 'src', FOLDER);
const { config } = await import(pathToFileURL(path.join(SITE, 'config.js')).href + '?t=' + Date.now());
const w = config.wedding;

/* 1. the first-slide picture */
fs.mkdirSync(path.join(SITE, 'assets', 'Couple'), { recursive: true });
const heroOut = path.join(SITE, w.hero.image);
await sharp(fs.readFileSync(path.join(SRC, 'hero-anand-karaj-original.webp'))).webp({ quality: 90 }).toFile(heroOut);
const hm = await sharp(fs.readFileSync(heroOut)).metadata();
console.log('✓ first-slide picture', path.relative(ROOT, heroOut), hm.width + 'x' + hm.height);

/* 2. calendar files */
const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const dayOf = (iso, plus = 0) => new Date(new Date(iso).getTime() + 5.5 * 36e5 + plus * 864e5).toISOString().slice(0, 10).replace(/-/g, '');
const txt = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
const slug = (s) => String(s).replace(/\W+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const short = [w.couple.groom.short, w.couple.bride.short];   // the groom first, as in the brief
const vevent = (ev) => {
  const title = ev.name + ' — ' + short.join(' & ');
  return [
    'BEGIN:VEVENT', 'UID:' + stamp(ev.start) + '-' + slug(title) + '@invitivals.com', 'DTSTAMP:' + stamp(new Date().toISOString()),
    ...(ev.allDay ? ['DTSTART;VALUE=DATE:' + dayOf(ev.start), 'DTEND;VALUE=DATE:' + dayOf(ev.start, 1)] : ['DTSTART:' + stamp(ev.start), 'DTEND:' + stamp(ev.end || ev.start)]),
    'SUMMARY:' + txt(title), 'DESCRIPTION:' + txt([ev.subtitle, ev.time, ev.note].filter(Boolean).join(' · ')),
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
console.log('✓', events.length + 1, 'calendar files (start times only; whole-day for the wedding)');

/* 3. the link preview and the static tags */
const run = (t, ...args) => {
  const r = spawnSync(process.execPath, ['--experimental-websocket', path.join(ROOT, 'tools', t), ...args], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout || ''); if (r.status) { process.stderr.write(r.stderr || ''); throw new Error(t + ' failed'); }
};
run('gunjot-kamandeep-wedding-og.mjs', FOLDER);   // the card + title/description/og tags (always: it also sets the tags)
const supplied = ['jpg', 'jpeg', 'png', 'webp'].map((x) => path.join(SRC, 'og-supplied.' + x)).find((p) => fs.existsSync(p));
if (supplied) {
  await sharp(fs.readFileSync(supplied)).rotate().resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(SITE, 'assets', 'og.jpg'));
  console.log('✓ link preview = the client’s own picture', path.basename(supplied), '→ assets/og.jpg 1200x630');
} else console.log('• link preview drawn from the first-slide picture (the client’s preview picture has not arrived)');

const IDX = path.join(SITE, 'index.html');
let html = fs.readFileSync(IDX, 'utf8').split('https://invitivals.com/arshleen-manbir-wedding-sikh-heritage/').join(config.site.siteUrl);
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const setTag = (re, value) => { if (!re.test(html)) throw new Error('tag not found: ' + re); html = html.replace(re, (m, a, b) => a + attr(value) + b); };
setTag(/(<meta property="og:image:alt" content=")[^"]*(")/, `${w.couple.groom.full} & ${w.couple.bride.full} — wedding invitation: Wednesday, 13 January 2027; reception Thursday, 14 January 2027, 7:00 PM onwards, Fortune Palace, Miran Sahib, Jammu`);
setTag(/(<meta name="twitter:title" content=")[^"]*(")/, config.site.title);
setTag(/(<meta name="twitter:description" content=")[^"]*(")/, config.site.shareText);
setTag(/(<meta name="twitter:image" content=")[^"]*(")/, config.site.siteUrl + 'assets/og.jpg');
html = html.replace(/<link rel="preload" as="image" href="assets\/(?:Couple|Events)\/[^"]*">/, `<link rel="preload" as="image" href="${w.hero.image}">`);
fs.writeFileSync(IDX, html);
const leftover = html.match(/Arshleen|Manbir|Bhullar|Bamrah|Amritsar|Amandeep|Ishpreet|Sidhu|Sandhu|New Delhi|sikh-heritage-sage\/|client-couple-sofa/);
if (leftover) throw new Error('index.html still carries another invitation: ' + leftover[0]);
const cfgText = fs.readFileSync(path.join(SITE, 'config.js'), 'utf8');
const cfgLeft = cfgText.match(/Arshleen|Manbir|Bhullar|Amritsar|Kaur\b/);
if (cfgLeft) throw new Error('config.js carries another invitation’s word or a misspelling: ' + cfgLeft[0]);
console.log('✓ canonical + og:url →', config.site.siteUrl);

/* 4. stamps (last) */
run('sikh-heritage-sage-version.mjs', FOLDER);
const stamped = fs.readFileSync(IDX, 'utf8');
if (stamped.includes('wishes.js') || !stamped.includes('sections/rsvp.js?v=')) throw new Error('import map: wishes.js still listed or rsvp.js missing');
console.log('✓ import map lists rsvp.js, not wishes.js');
