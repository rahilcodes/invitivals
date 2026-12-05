/* Gulzar — lighter copies of the pack artwork for the scroll (phones load these; wide screens the originals).
 *   node tools/gulzar-art.mjs [folder under public/]   (default showcase/gulzar)
 * Writes <folder>/assets/webp/m/<name>.webp at the widths below. The entrance art is never resized.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(ROOT, 'public', process.argv[2] || 'showcase/gulzar', 'assets/webp');
const out = path.join(dir, 'm');
fs.mkdirSync(out, { recursive: true });
const plan = { 'arch-crown': 1000, 'closing-garden': 1000, 'floral-urn': 420, 'mehndi-tray': 820, 'nikah-pavilion': 960, 'peacock': 480, 'rose-spray': 560, 'venue-palace': 1000, 'walima-table': 1000, 'lantern': 240, 'monogram-medallion': 420 };
// the gold flourish is a small ornament in a wide transparent canvas: trimmed to its own bounds
await sharp(path.join(dir, 'gold-flourish.webp')).trim({ threshold: 1 }).resize({ width: 520, withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 95 }).toFile(path.join(out, 'gold-flourish.webp'));
for (const [name, width] of Object.entries(plan)) {
  const info = await sharp(path.join(dir, name + '.webp')).resize({ width }).webp({ quality: 80, alphaQuality: 90, effort: 6 }).toFile(path.join(out, name + '.webp'));
  console.log(name.padEnd(20), `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
