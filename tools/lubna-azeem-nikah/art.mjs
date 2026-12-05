/* Lubna Kaiser & Sahebzada Mir Azeem Ali Khan — Nikah invitation (client brief 5 Dec 2026): the page's pictures.
 *
 *   node tools/lubna-azeem-nikah/art.mjs
 *
 * Deep-red and ivory rose bouquets, a red-rose garland, a gold lantern and a rose petal, taken from the studio's own
 * element packs (read only):
 *   public/muslim-premium-red/assets/layers/*.png   (bouquets, rose, petal) — these were cut from a sheet, so each still
 *       carries its file label and slivers of its neighbours; only the picture's large connected pieces are kept
 *   invites/src/red-wedding/red wedding temp/elements/9/*.png   (garland, lantern)
 * Everything is written to public/lubna-azeem-nikah/assets/ as WebP (alpha kept). Nothing is taken from the reference
 * invitation /nikah-rayees-2/. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'public', 'lubna-azeem-nikah', 'assets');
const LAYERS = path.join(ROOT, 'public', 'muslim-premium-red', 'assets', 'layers');
const RED = path.join(ROOT, 'invites', 'src', 'red-wedding', 'red wedding temp', 'elements', '9');
fs.mkdirSync(OUT, { recursive: true });

/* keep only the connected pieces of the picture (alpha > 24) whose area is at least `keep` of the largest one;
   this drops baked-in file labels and slivers of neighbouring elements */
async function clean(file, keep = 0.04) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H;
  const lab = new Int32Array(N).fill(-1), sizes = [];
  const stack = new Int32Array(N);
  for (let p = 0; p < N; p++) {
    if (lab[p] !== -1 || data[p * 4 + 3] <= 24) continue;
    const id = sizes.length; let n = 0, top = 0; stack[top++] = p; lab[p] = id;
    while (top) {
      const q = stack[--top]; n++;
      const x = q % W, y = (q - x) / W;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {   // 2-px reach joins hairline stems
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const r = yy * W + xx; if (lab[r] !== -1 || data[r * 4 + 3] <= 24) continue;
        lab[r] = id; stack[top++] = r;
      }
    }
    sizes.push(n);
  }
  const max = Math.max(...sizes);
  const ok = sizes.map((s) => s >= max * keep);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let p = 0; p < N; p++) {
    const l = lab[p];
    if (l === -1 || !ok[l]) { data[p * 4 + 3] = 0; continue; }
    const x = p % W, y = (p - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  // also clear faint pixels (alpha <= 24) that are not next to a kept piece: they were label anti-aliasing
  return sharp(data, { raw: info }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 });
}

const out = async (img, name, width) => {
  const buf = await img.resize({ width, withoutEnlargement: true, kernel: 'lanczos3' }).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toBuffer();
  fs.writeFileSync(path.join(OUT, name), buf);
  const m = await sharp(buf).metadata();
  console.log(`  ${name.padEnd(18)} ${m.width}x${m.height}  ${(buf.length / 1024).toFixed(0)} KB`);
};

await out(await clean(path.join(LAYERS, 'corner-l.png')), 'bouquet-a.webp', 820);
await out(await clean(path.join(LAYERS, 'corner-r.png')), 'bouquet-b.webp', 820);
await out(await clean(path.join(LAYERS, 'rose-a.png'), 0.3), 'rose.webp', 520);
await out(await clean(path.join(LAYERS, 'petal.png'), 0.3), 'petal.webp', 96);
await out(await clean(path.join(RED, '10_red_rose_floral_garland.png'), 0.2), 'garland.webp', 900);
await out(sharp(path.join(RED, '07_gold_lantern_left.png')).trim(), 'lantern.webp', 240);
console.log('✓ pictures in', path.relative(ROOT, OUT));
