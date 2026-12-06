/* Ishmeet Kaur & Sukhbir Singh on the Sikh Heritage Sage design (public/ishmeet-sukhbir-wedding, client brief 6 Dec 2026).
 *
 *   node tools/ishmeet-sukhbir-wedding.mjs [folder]   after any change to config.js or a client picture, before every deploy
 *     folder: ishmeet-sukhbir-wedding (default; no photo, Bhai Harjinder Singh)
 *             ishmeet-sukhbir-wedding-with-photo (client, 7 Dec: the same invitation plus their childhood photo, Lakh Khushiyan)
 *   Neither link has an RSVP (client, 7 Dec 2026); the dashboard keeps the replies received before.
 *
 * Sources in invites/src/ishmeet-sukhbir-wedding/ (not deployed):
 *   hero-couple-original.webp        the client's couple picture → the first slide AND the link preview card
 *   monogram-original.jpg            the client's I S monogram    → every monogram place (hero, closing card, scratch card)
 *   rabb-ne-banaiyan-design.mp3      the design's song, as shipped with the design (no longer used, 7 Dec)
 *   bhai-harjinder-singh-original.mp3 the client's song for the first link (7 Dec): played from 0:21, as the client asked
 *   lakh-khushiyan-original.mp3      the client's song for the photo link (7 Dec): Lakh Khushiyan Patshahiyan
 *   kids-photo-original.jpg          the client's "these kids are getting married" poster (7 Dec): only its photo is used
 *
 * 1. the couple picture, re-encoded only (whole, never cropped or retouched) → assets/Couple/hero-couple.webp;
 * 2. the monogram: the cream paper keyed out into transparency (colour un-mixed from the paper, lines untouched)
 *    → assets/Elements/monogram-is.webp;
 * 3. the music fix: the design's file ends with 10.8 s of digital silence after the song fades out (sound ends at
 *    111.7 s of 122.6 s), so the song seemed to stop and the loop came back only after a long gap. The page plays a
 *    copy cut where the sound ends → assets/Audio/rabb-ne-banaiyan-full.mp3 (needs ffmpeg: FFMPEG=<path> or ffmpeg on
 *    PATH; skipped with a note when the file is already there and no ffmpeg is found);
 * 4. calendar files (assets/cal/<id>.ics + all.ics): start times only, an entry starts and ends at the stated time;
 * 5. the link preview (1200×630): the design's drawn card (tools/ishmeet-sukhbir-wedding-og.mjs: names, date, both events,
 *    the couple picture in the floral arch), then the share tags with a ?v stamp;
 * 6. checks (no other invitation's names, every date in March 2027), then tools/sikh-heritage-sage-version.mjs (last). */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FOLDER = process.argv[2] || 'ishmeet-sukhbir-wedding';
const SITE = path.join(ROOT, 'public', FOLDER);
const SRC = path.join(ROOT, 'invites', 'src', 'ishmeet-sukhbir-wedding');   // one sources folder for both links
const { config } = await import(pathToFileURL(path.join(SITE, 'config.js')).href + '?t=' + Date.now());
const w = config.wedding;

/* 1. the couple picture */
fs.mkdirSync(path.join(SITE, 'assets', 'Couple'), { recursive: true });
const heroIn = fs.readFileSync(path.join(SRC, 'hero-couple-original.webp'));
const heroOut = path.join(SITE, w.hero.image);
await sharp(heroIn).webp({ quality: 90 }).toFile(heroOut);
const hm = await sharp(fs.readFileSync(heroOut)).metadata();
console.log('✓ first-slide picture', path.relative(ROOT, heroOut), hm.width + 'x' + hm.height);

/* 2. the monogram, keyed (used wherever the design had a monogram) */
{
  const { data, info } = await sharp(fs.readFileSync(path.join(SRC, 'monogram-original.jpg'))).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const BG = [253, 246, 227], INK_B = 19;                  // the paper and the ink's blue channel, sampled from the file
  const out = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    let a = (BG[2] - data[i + 2]) / (BG[2] - INK_B);
    a = Math.max(0, Math.min(1, (a - 0.04) / 0.92));         // paper speckle → 0, solid ink → 1
    for (let c = 0; c < 3; c++) out[j + c] = a > 0.02 ? Math.max(0, Math.min(255, Math.round((data[i + c] - (1 - a) * BG[c]) / a))) : 0;
    out[j + 3] = Math.round(a * 255);
  }
  const mono = path.join(SITE, w.saveTheDate.monogram);
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ threshold: 1 }).resize({ height: 720, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 }).toFile(mono);
  const mm = await sharp(fs.readFileSync(mono)).metadata();
  console.log('✓ monogram (hero, closing card, scratch card)', path.relative(ROOT, mono), mm.width + 'x' + mm.height, mm.hasAlpha ? 'transparent' : 'NO ALPHA');
}

/* 3. the client's songs (7 Dec 2026), cut so the page's track starts where the client wants the music to begin.
      The first link: Bhai Harjinder Singh from 0:21 (the client: "music should start from 0:21"). The photo link:
      Lakh Khushiyan Patshahiyan from its first sound (0.55 s of leading silence skipped) to where it ends (636.5 s;
      the file's last 6 s are silent, which would hold up the loop). A short fade at each end so nothing clicks. */
const SONGS = {
  'ishmeet-sukhbir-wedding':            { file: 'bhai-harjinder-singh-original.mp3', from: 21, to: null, fadeIn: 0.4, fadeOut: 2.5 },
  'ishmeet-sukhbir-wedding-with-photo': { file: 'lakh-khushiyan-original.mp3', from: 0.55, to: 636.5, fadeIn: 0.15, fadeOut: 2.5 },
};
{
  const song = SONGS[FOLDER];
  if (!song) throw new Error('no song set for ' + FOLDER);
  const outMp3 = path.join(SITE, config.music.src);
  const ff = process.env.FFMPEG || 'ffmpeg';
  const probe = spawnSync(ff, ['-version'], { encoding: 'utf8' });
  if (probe.status === 0) {
    const input = path.join(SRC, song.file);
    const dur = parseFloat((spawnSync(ff, ['-hide_banner', '-i', input], { encoding: 'utf8' }).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/) || []).slice(1).reduce((a, v) => a * 60 + +v, 0));
    const end = song.to || dur, len = end - song.from;
    const r = spawnSync(ff, ['-y', '-v', 'error', '-ss', String(song.from), '-i', input, '-t', len.toFixed(3),
      '-af', `afade=t=in:st=0:d=${song.fadeIn},afade=t=out:st=${(len - song.fadeOut).toFixed(2)}:d=${song.fadeOut}`,
      '-map_metadata', '-1', '-vn', '-c:a', 'libmp3lame', '-b:a', '128k', outMp3], { encoding: 'utf8' });
    if (r.status) throw new Error('ffmpeg failed: ' + r.stderr);
    console.log('✓ song', song.file, 'from', song.from + ' s to', end.toFixed(1) + ' s →', path.relative(ROOT, outMp3), (fs.statSync(outMp3).size / 1e6).toFixed(1) + ' MB');
  } else if (fs.existsSync(outMp3)) console.log('• ffmpeg not found: kept the existing', path.relative(ROOT, outMp3));
  else throw new Error('ffmpeg is needed once to make ' + config.music.src + ' (set FFMPEG=<path to ffmpeg>)');
  for (const f of fs.readdirSync(path.join(SITE, 'assets', 'Audio')))   // older songs are not used by this page
    if (f !== path.basename(config.music.src) && f !== path.basename(config.intro.soundtrack)) fs.rmSync(path.join(SITE, 'assets', 'Audio', f));
}

/* 3b. the photo link: the photo from the client's poster, cut exactly at its edges (no retouching) */
if (w.memory && w.memory.image) {
  const out = path.join(SITE, w.memory.image);
  await sharp(fs.readFileSync(path.join(SRC, 'kids-photo-original.jpg'))).extract({ left: 167, top: 283, width: 812, height: 904 })
    .webp({ quality: 90 }).toFile(out);
  console.log('✓ childhood photo', path.relative(ROOT, out), '812x904');
}

/* 4. calendar files */
const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const txt = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
const slug = (s) => String(s).replace(/\W+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const short = [w.couple.bride.short, w.couple.groom.short];   // the bride first (the Bal family invites)
const vevent = (ev) => {
  const title = ev.name + ' — ' + short.join(' & ');
  return [
    'BEGIN:VEVENT', 'UID:' + stamp(ev.start) + '-' + slug(title) + '@invitivals.com', 'DTSTAMP:' + stamp(new Date().toISOString()),
    'DTSTART:' + stamp(ev.start), 'DTEND:' + stamp(ev.start),
    'SUMMARY:' + txt(title), 'DESCRIPTION:' + txt([ev.time, `${w.couple.bride.full} & ${w.couple.groom.full}`].filter(Boolean).join(' · ')),
    'LOCATION:' + txt([ev.venue, ev.address].filter(Boolean).join(', ')),
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(title), 'END:VALARM', 'END:VEVENT',
  ].join('\r\n');
};
const file = (items) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Wedding Invitation//EN', ...items.map(vevent), 'END:VCALENDAR'].join('\r\n') + '\r\n';
const dir = path.join(SITE, 'assets', 'cal');
fs.mkdirSync(dir, { recursive: true });
for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f));
const events = (w.events || []).filter((e) => e && e.name && e.enabled !== false);
for (const ev of events) fs.writeFileSync(path.join(dir, ev.id + '.ics'), file([ev]));
fs.writeFileSync(path.join(dir, 'all.ics'), file(events));
console.log('✓', events.length + 1, 'calendar files (start times only)');

/* 5. the link preview (client, 7 Dec: the design's drawn card, not the bare photo) + tags */
{
  const r = spawnSync(process.execPath, ['--experimental-websocket', path.join(ROOT, 'tools', 'ishmeet-sukhbir-wedding-og.mjs'), FOLDER], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout || ''); if (r.status) { process.stderr.write(r.stderr || ''); throw new Error('ishmeet-sukhbir-wedding-og failed'); }
}
const IDX = path.join(SITE, 'index.html');
let html = fs.readFileSync(IDX, 'utf8');
const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const og = config.site.siteUrl + 'assets/og.jpg?v=' + Date.now().toString(36);
const alt = `${w.couple.bride.full} & ${w.couple.groom.full} — wedding invitation: Sagan & Ring Ceremony Friday, 5 March 2027; Anand Karaj Sunday, 7 March 2027, Amritsar`;
const set = (re, value) => { if (!re.test(html)) throw new Error('tag not found: ' + re); html = html.replace(re, (m, a, b) => a + attr(value) + b); };
set(/(<title>)[^<]*(<\/title>)/, config.site.title);
set(/(<meta name="description" content=")[^"]*(")/, config.site.description);
set(/(<meta property="og:title" content=")[^"]*(")/, config.site.title);
set(/(<meta property="og:description" content=")[^"]*(")/, config.site.shareText);
set(/(<link rel="canonical" href=")[^"]*(")/, config.site.siteUrl);
set(/(<meta property="og:url" content=")[^"]*(")/, config.site.siteUrl);
set(/(<meta property="og:image" content=")[^"]*(")/, og);
set(/(<meta property="og:image:alt" content=")[^"]*(")/, alt);
set(/(<meta name="twitter:title" content=")[^"]*(")/, config.site.title);
set(/(<meta name="twitter:description" content=")[^"]*(")/, config.site.shareText);
set(/(<meta name="twitter:image" content=")[^"]*(")/, og);
if (!html.includes('twitter:image:alt')) html = html.replace(/(<meta name="twitter:image" content="[^"]*">)/, `$1\n<meta name="twitter:image:alt" content="${attr(alt)}">`);
else set(/(<meta name="twitter:image:alt" content=")[^"]*(")/, alt);
html = html.replace(/<link rel="preload" as="image" href="assets\/(?:Couple|Events)\/[^"]*">/, `<link rel="preload" as="image" href="${w.hero.image}">`);
fs.writeFileSync(IDX, html);
console.log('✓ title, description, canonical, og + twitter →', config.site.siteUrl);

/* 6. checks, then stamps */
const OTHER = /Gunjot|Kamandeep|Fatehjot|Arshleen|Manbir|Siddhi|Fortune Palace|Jammu|Bhullar|gunjot-kamandeep|hero-anand-karaj/;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'data' ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]);
const ADMIN = path.join(ROOT, 'public', 'admin', 'ishmeet-sukhbir-rsvp');
for (const f of [...walk(SITE), ...(FOLDER === 'ishmeet-sukhbir-wedding' ? walk(ADMIN) : [])].filter((f) => /\.(js|html|css|php|ics)$/.test(f))) {
  const m = fs.readFileSync(f, 'utf8').match(OTHER);
  if (m) throw new Error(path.relative(ROOT, f) + ' still carries another invitation: ' + m[0]);
}
for (const ev of events) if (!/^2027-03-0[57]T/.test(ev.start)) throw new Error('date outside 5/7 March 2027: ' + ev.id);
if (events.find((e) => e.id === 'doli')?.venue) throw new Error('the Doli must have no venue');
console.log('✓ no other invitation’s names; every date on 5 or 7 March 2027; Doli without a venue');
const r = spawnSync(process.execPath, ['--experimental-websocket', path.join(ROOT, 'tools', 'sikh-heritage-sage-version.mjs'), FOLDER], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(r.stdout || ''); if (r.status) { process.stderr.write(r.stderr || ''); throw new Error('sikh-heritage-sage-version failed'); }
