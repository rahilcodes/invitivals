/* Prabhdeep & Manpreet: the two Sikh invitations of 5 Dec 2026 on the Dr. Snehal & Dr. Rushikesh design.
 *
 *   node tools/prabhdeep-manpreet-sikh.mjs        after any change to either config.js, the engine or a client file
 *
 *   public/prabhdeep-manpreet-sangeet-and-wedding   the Sangeet + the wedding (the engine is edited HERE)
 *   public/prabhdeep-manpreet-wedding-only          the wedding only (its own config.js; the engine is copied in)
 *   The client's earlier pages (prabhdeep-manpreet-sangeet / -wedding) and the reference are never touched.
 *
 * 1. the engine (js/, css/, the design's pictures, the P M seal film) is copied from the first page to the second;
 *    each page keeps its own config.js and its own song (Sangeet: the client's song cut to begin at 00:37;
 *    wedding only: Pehli Lavaan, the song of the earlier wedding page, byte for byte);
 * 2. the first-slide picture: the client's own, from invites/src/prabhdeep-manpreet-sikh/cover.(jpg|jpeg|png|webp),
 *    is used whole (only scaled; never cropped or retouched) as assets/plate1.webp. Until it is there, the design's
 *    own cover, mirrored, stands in and the tool says so loudly. js/cover.js gets the picture's size and where the
 *    words go (COVER below: the arch's axis, where the words start and the line they must stay above, in %);
 * 3. the link preview assets/og.jpg (1200 × 630): the first-slide picture whole in the middle of a soft, blurred
 *    copy of itself; then each page's index.html (title, description, canonical, Open Graph, Twitter);
 * 4. checks: no old spelling (Sabharwal, Shaili), nothing of the reference's couple or Hindu wording, every config's
 *    calendar dates valid, both songs present. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const SRC = path.join(ROOT, 'invites', 'src', 'prabhdeep-manpreet-sikh');
const MAIN = 'prabhdeep-manpreet-sangeet-and-wedding', ONLY = 'prabhdeep-manpreet-wedding-only';
const REF = path.join(PUB, 'dr-snehal-dr-rushikesh-wedding', 'assets', 'plate1.webp');      // read only
const LAVAAN = path.join(PUB, 'prabhdeep-manpreet-wedding', 'assets', 'audio', 'music.mp3'); // read only
/* where the words sit on the client's picture (% of its width / height): set from the picture once it is here */
/* measured on the client's picture of 5 Dec (900 × 1600, a re-render of the design's cover with a Sikh couple): the same
   arch as the design (words on its axis 52.4 %), the turban's plume from ~52 % down on the right. It keeps the design's
   soft patch on the left, so the design's swaying flower sprites are laid over it, as on the reference (sprites: true). */
const COVER = { axis: 52.4, top: 12.2, bottom: 52, sprites: true };
const STAND_IN = { axis: 52.4, top: 12.2, bottom: 57, sprites: true };   // the design's own cover (arch axis 52.4 %, the couple's heads from ~57 % on the right)

const read = (p) => fs.readFileSync(p);
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));

/* 1. the engine → the wedding-only page */
const A = path.join(PUB, MAIN), B = path.join(PUB, ONLY);
fs.mkdirSync(B, { recursive: true });
const SONGS = /assets[\\/](sangeet-song|pehli-lavaan)\.mp3$/;
const shared = walk(A).filter((f) => { const r = path.relative(A, f); return r !== 'config.js' && r !== 'index.html' && !SONGS.test(r) && !r.startsWith('data'); });
for (const f of shared) copy(f, path.join(B, path.relative(A, f)));
for (const f of walk(B)) { const r = path.relative(B, f); if (r !== 'config.js' && r !== 'index.html' && !SONGS.test(r) && !fs.existsSync(path.join(A, r))) { fs.unlinkSync(f); console.log('  removed stale', ONLY + '/' + r); } }
copy(LAVAAN, path.join(B, 'assets', 'pehli-lavaan.mp3'));
const stale = path.join(B, 'assets', 'sangeet-song.mp3'); if (fs.existsSync(stale)) fs.unlinkSync(stale);
console.log('✓ engine copied to', ONLY, `(${shared.length} files); Pehli Lavaan = the earlier wedding page's song`);

/* 2. the first-slide picture */
const supplied = ['jpg', 'jpeg', 'png', 'webp'].map((x) => path.join(SRC, 'cover.' + x)).find((p) => fs.existsSync(p));
let img = supplied ? sharp(read(supplied)).rotate() : sharp(read(REF));
const meta = await sharp(await img.toBuffer()).metadata();
const width = Math.min(1080, meta.width), height = Math.round(meta.height * width / meta.width);
const plate = await (supplied ? sharp(read(supplied)).rotate() : sharp(read(REF))).resize(width, height, { kernel: 'lanczos3' }).webp({ quality: 88 }).toBuffer();
const spot = supplied ? COVER : STAND_IN;
for (const dir of [A, B]) {
  fs.writeFileSync(path.join(dir, 'assets', 'plate1.webp'), plate);
  fs.writeFileSync(path.join(dir, 'js', 'cover.js'), `/* written by tools/prabhdeep-manpreet-sikh.mjs: the first-slide picture's size and where its words go (%) */\nexport const cover = ${JSON.stringify({ px: [width, height], ...spot, supplied: !!supplied })};\n`);
}
if (supplied) console.log('✓ first slide = the client’s picture', path.basename(supplied), `${width}x${height}`);
else console.log('\n  !!! THE CLIENT’S FIRST-SLIDE PICTURE IS NOT HERE: the design’s own cover stands in.\n  !!! Save it as invites/src/prabhdeep-manpreet-sikh/cover.jpg, set COVER in this tool, run again.\n');

/* 3. the link preview and the pages' heads */
const og = await sharp(plate).resize(1200, 630, { fit: 'cover', position: 'centre' }).blur(28).modulate({ brightness: 0.82 }).composite([
  { input: await sharp(plate).resize(null, 630).toBuffer(), gravity: 'centre' },
]).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
for (const dir of [A, B]) fs.writeFileSync(path.join(dir, 'assets', 'og.jpg'), og);
console.log('✓ link preview assets/og.jpg 1200x630 (the first-slide picture whole)');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const hash = (dir, rel) => crypto.createHash('md5').update(read(path.join(dir, rel))).digest('hex').slice(0, 8);
for (const dir of [A, B]) {
  const { config: c } = await import(pathToFileURL(path.join(dir, 'config.js')).href + '?t=' + Date.now());
  const ogImg = c.siteUrl + 'assets/og.jpg?v=' + crypto.createHash('md5').update(og).digest('hex').slice(0, 8);
  const alt = `${c.couple.bride} & ${c.couple.groom} — ${c.ogDescription.replace(/ Tap to open the invitation\.$/, '')}`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<meta name="author" content="Invitivals">
<meta name="theme-color" content="#3b2214">
<link rel="canonical" href="${c.siteUrl}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Invitivals">
<meta property="og:locale" content="en_IN">
<meta property="og:url" content="${c.siteUrl}">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.ogDescription)}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:secure_url" content="${ogImg}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.title)}">
<meta name="twitter:description" content="${esc(c.ogDescription)}">
<meta name="twitter:image" content="${ogImg}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="${c.opening.poster}" fetchpriority="high">
<link rel="preload" as="image" href="assets/plate1.webp?v=${hash(dir, 'assets/plate1.webp')}">
<link rel="modulepreload" href="js/app.js?v=${hash(dir, 'js/app.js')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Great+Vibes&family=Playfair+Display:ital,wght@1,500&family=Noto+Serif+Gurmukhi:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/invite.css?v=${hash(dir, 'css/invite.css')}">
<link rel="stylesheet" href="css/client.css?v=${hash(dir, 'css/client.css')}">
</head>
<body>
<div id="app" class="app"></div>
<noscript><p style="padding:40px 24px;text-align:center;font-family:Georgia,serif;color:#f3e3c3">Please enable JavaScript to open this invitation.</p></noscript>
<script type="module" src="js/app.js?v=${hash(dir, 'js/app.js')}"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(dir, 'index.html'), html);

  /* 4. checks */
  const texts = [path.join(dir, 'config.js'), path.join(dir, 'index.html'), ...walk(path.join(dir, 'js')), ...walk(path.join(dir, 'css'))].map((f) => [f, fs.readFileSync(f, 'utf8')]);
  for (const [f, t] of texts) {
    const bad = t.replace(/dr-snehal-dr-rushikesh-wedding/g, "").match(/Sabharwal|Shaili|Snehal|Rushikesh|IKON|Ganesh|Ganpati|Saptpadi|Saptapadi|Varmala|pheras?\b|mandap|[ऀ-ॣ०-ॿ]/i);   // Devanagari, except the dandas Gurbani uses too
    if (bad) throw new Error(`${path.relative(ROOT, f)}: "${bad[0]}" does not belong on this invitation`);
  }
  if (!/Sardarni Shashi Sabarwal/.test(fs.readFileSync(path.join(dir, 'config.js'), 'utf8').replace(/',\s*'/g, ' ').replace(/\s+/g, ' '))) throw new Error(ONLY + ': the groom\'s mother is not "Sardarni Shashi Sabarwal"');
  for (const d of c.days) for (const r of d.schedule) if (r[3] && Number.isNaN(Date.parse(r[3]))) throw new Error(`${d.key}: bad start ${r[3]}`);
  if (!fs.existsSync(path.join(dir, c.opening.music))) throw new Error(`${path.basename(dir)}: song ${c.opening.music} missing`);
  console.log(`✓ ${path.basename(dir)}: index.html, ${c.days.length} functions, song ${c.opening.music}, no old spelling or reference wording`);
}
