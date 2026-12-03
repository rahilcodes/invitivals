#!/usr/bin/env node
/* Siddhi & Yash is a Jain wedding: the design's envelope has a gold Ganesha embossed above the flap. This takes it off —
   the paper ground is REBUILT where it was (tools/lib/inpaint.mjs: harmonic tone + the paper's own grain), never patched;
   the floral scroll under it and the three pearls above it stay.

     node tools/siddhi-yash-wedding-noganesha.mjs
   after tools/saicharan-lakshmi-cl.mjs and tools/saicharan-lakshmi-film.mjs (SLUG=siddhi-yash-wedding MARK=ys), BEFORE
   the -t 4.0 cut. Reads and rewrites public/siddhi-yash-wedding/assets/bg/opening-ys.webp and media/opening-ys.mp4.

   The film: see step 2 below (each frame in which the emblem shows is rebuilt on its own, at its tracked place). */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import sharp from 'sharp';
import { inpaint } from './lib/inpaint.mjs';
sharp.cache(false);

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const FF = process.env.FFMPEG || 'C:/Program Files/DownloadHelper CoApp/ffmpeg.exe';
const A = path.join(ROOT, 'public/siddhi-yash-wedding/assets');
const DESIGNER = path.join(ROOT, 'public/saicharan-lakshmi-engagement/assets/media/opening.mp4');
const TRACK = path.join(ROOT, 'invites/src/saicharan-lakshmi-engagement/opening-ys.track.txt');
const W = 720, H = 1280, C0 = { x: 362, y: 649 }, CUT = 48, XF = 12;

/* the emblem in each picture: an ellipse round it, minus the floral scroll beneath, kept out in two steps — its two
   branches' top leaves (outside x0…x1 below y), then its pink buds (outside the narrower x0…x1 below a lower y). The
   emblem's lower curls sit between the two, so they fall inside the hole. */
const hole = (w, h, e, steps) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#000"/>
  <ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="#fff"/>${steps.map((s) => `
  <rect x="0" y="${s.y}" width="${s.x0}" height="${h}" fill="#000"/><rect x="${s.x1}" y="${s.y}" width="${w}" height="${h}" fill="#000"/>`).join('')}</svg>`;
const STILL = { e: { cx: 470, cy: 302, rx: 96, ry: 108 }, steps: [{ y: 367, x0: 406, x1: 534 }, { y: 393, x0: 431, x1: 512 }], donors: [[336, 160, 38, 190], [576, 160, 38, 190]] };
const FILM = { e: { cx: 361, cy: 217, rx: 76, ry: 86 }, steps: [{ y: 268, x0: 312, x1: 410 }, { y: 288, x0: 331, x1: 393 }], donors: [[246, 100, 36, 150], [442, 100, 36, 150]] };

/* 1 · the still */
{
  const f = path.join(A, 'bg/opening-ys.webp'), src = fs.readFileSync(f), meta = await sharp(src).metadata();   // read into memory: Windows locks files sharp has open
  const png = await inpaint(src, Buffer.from(hole(meta.width, meta.height, STILL.e, STILL.steps)), { donors: STILL.donors, feather: 10 });
  fs.writeFileSync(f, await sharp(png).webp({ quality: 90 }).toBuffer());
  console.log('✓ still', path.relative(ROOT, f));
}

/* 2 · the film: every frame in which the emblem shows gets its own rebuild (the light on the paper changes as the film
   plays, so one frame's repair cannot be carried to the next). Frames 0–47 are the tracked zoom: the emblem's place is
   frame 0's, moved and scaled with the seal (the film tool's track). Frames 48–59 are the film tool's cross-dissolve
   of that zoom (weight 1−w) into the designer's footage at JUMP+i (weight w), where the flap has lifted and the
   emblem is out of shot: the zoom frame is recovered from the mix, rebuilt, and mixed again, so the designer's
   footage is never touched. Every later frame is left exactly as it is. */
const decode = (file) => new Promise((ok, no) => {
  const p = spawn(FF, ['-v', 'error', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']), parts = [];
  p.stdout.on('data', (d) => parts.push(d)); p.on('close', (c) => (c ? no(new Error('decode ' + c)) : ok(Buffer.concat(parts))));
});
const JUMP = 104, FR = W * H * 3;
const track = fs.readFileSync(TRACK, 'utf8').trim().split(/\r?\n/).slice(1).map((l) => { const [t, x, y, sx, sy] = l.trim().split(/\s+/).map(Number); return { x, y, sx, sy }; });
const IN = path.join(A, 'media/opening-ys.mp4'), OUT = path.join(A, 'media/opening-ys-ng.mp4');
const film = await decode(IN), designer = await decode(DESIGNER), N = film.length / FR;
const wOf = (j) => { if (j < CUT) return 0; const u = (j - CUT + 1) / (XF + 1); return u * u * (3 - 2 * u); };
const rebuild = async (frame, p) => {
  const M = (X, Y) => [p.x + (X - C0.x) * p.sx, p.y + (Y - C0.y) * p.sy];
  const [cx, cy] = M(FILM.e.cx, FILM.e.cy);
  const steps = FILM.steps.map((s) => { const [x0, y] = M(s.x0, s.y), [x1] = M(s.x1, s.y); return { y: y.toFixed(1), x0: x0.toFixed(1), x1: x1.toFixed(1) }; });
  const mask = hole(W, H, { cx: cx.toFixed(1), cy: cy.toFixed(1), rx: (FILM.e.rx * p.sx).toFixed(1), ry: (FILM.e.ry * p.sy).toFixed(1) }, steps);
  const donors = FILM.donors.map(([dx, dy, dw, dh]) => { const [a, b] = M(dx, dy); return [Math.max(0, Math.round(a)), Math.max(0, Math.round(b)), Math.round(dw * p.sx), Math.round(dh * p.sy)]; });
  const png = await inpaint(await sharp(frame, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer(), Buffer.from(mask), { donors, feather: 8, seed: 7 });
  return sharp(png).removeAlpha().raw().toBuffer();
};
const enc = spawn(FF, ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', '24', '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', OUT]);
const write = (b) => new Promise((ok) => (enc.stdin.write(b) ? ok() : enc.stdin.once('drain', ok)));
for (let j = 0; j < N; j++) {
  const f = film.subarray(j * FR, (j + 1) * FR), p = track[j];
  if (j >= CUT + XF || !p) { await write(Buffer.from(f)); continue; }
  const w = wOf(j);
  if (w === 0) { await write(await rebuild(Buffer.from(f), p)); continue; }
  const dsg = designer.subarray((JUMP + j - CUT) * FR, (JUMP + j - CUT + 1) * FR), held = Buffer.alloc(FR);
  for (let k = 0; k < FR; k++) held[k] = Math.max(0, Math.min(255, Math.round((f[k] - dsg[k] * w) / (1 - w))));
  const fixed = await rebuild(held, p), out = Buffer.alloc(FR);
  /* only the emblem's surroundings take the rebuilt mix; everywhere else the frame stays exactly as it was */
  for (let k = 0; k < FR; k++) out[k] = fixed[k] === held[k] ? f[k] : Math.max(0, Math.min(255, Math.round(fixed[k] * (1 - w) + dsg[k] * w)));
  await write(out);
}
enc.stdin.end();
await new Promise((ok, no) => enc.on('close', (c) => (c ? no(new Error('encode ' + c)) : ok())));
fs.renameSync(OUT, IN);
console.log('✓ film', path.relative(ROOT, IN), N, 'frames (emblem rebuilt in the first', CUT + XF, ')');
