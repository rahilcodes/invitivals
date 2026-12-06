#!/usr/bin/env node
/* Priya & Archis — the page's own art (client brief, 6 Dec 2026): the fort / temple pieces drawn here, the client's
   Ganesh made see-through, the papers of the chosen design (public/lokesh-akansha-wedding, only READ) warmed to
   ivory-sandstone, and the couple-name font (a Bookman clone, as the client asked).

     node tools/priya-archis-wedding-art.mjs          (run by `node tools/priya-archis-wedding.mjs init`)

   Writes into public/priya-archis-wedding/assets/:
     bg/p1, p2, p4, p6.webp   the design's papers, hue +8° and saturation .95 (ivory-sandstone instead of blush)
     el/fort.webp             a sandstone fort on its hill: walls, four bastions with chhatris, the gateway and a temple
                              shikhara with its saffron flag, in the papers' embossed look (drawn below as SVG)
     el/arch-top.webp         the top of a temple niche (cusped arch on two pillars, under a carved eave) — the event cards
     el/arch-base.webp        the niche's plinth (the niche's stone is one flat sandstone, #e4cea6, so its CSS sides match)
     el/ganesh.webp           the client's Ganesh (with its own "श्री गणेशाय नमः"), its white-and-peach ground made
                              see-through: every pixel keeps the drawing's own red with an alpha from how red it is
   and fonts/bonum-bi.woff2   TeX Gyre Bonum Bold Italic (GUST Font License; the source .otf is kept in
                              invites/src/priya-archis-wedding/fonts), cut to Latin. */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const REF = path.join(ROOT, 'public/lokesh-akansha-wedding');
const SRC = path.join(ROOT, 'invites/src/priya-archis-wedding');
const D = path.join(ROOT, 'public/priya-archis-wedding');
export const GRADE = { hue: 8, saturation: .95 };
for (const d of ['assets/bg', 'assets/el', 'fonts']) fs.mkdirSync(path.join(D, d), { recursive: true });

/* ── the papers ── */
for (const f of ['p1', 'p2', 'p4', 'p6']) await sharp(path.join(REF, `assets/bg/${f}.webp`)).modulate(GRADE).webp({ quality: 86 }).toFile(path.join(D, `assets/bg/${f}.webp`));

/* ── shared paint ── */
const GOLD = '#a1742a', LINE = '#b48a4e';
const DEFS = `
  <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e4c6"/><stop offset="1" stop-color="#dcc39a"/></linearGradient>
  <linearGradient id="tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8bd92"/><stop offset=".45" stop-color="#f4e6ca"/><stop offset="1" stop-color="#d3b688"/></linearGradient>
  <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2cba3"/><stop offset="1" stop-color="#d2b58a" stop-opacity="0"/></linearGradient>
  <linearGradient id="goldf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7c56f"/><stop offset="1" stop-color="#b88a35"/></linearGradient>
  <filter id="emboss" x="-5%" y="-5%" width="110%" height="120%">
    <feGaussianBlur in="SourceAlpha" stdDeviation="2.4"/><feOffset dy="2.6" result="b"/>
    <feFlood flood-color="#6b4416" flood-opacity=".30"/><feComposite in2="b" operator="in" result="s"/>
    <feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;
const merlons = (x0, x1, y, w = 12, gap = 8, h = 11) => { let s = ''; for (let x = x0; x + w <= x1 + .1; x += w + gap) s += `<rect x="${x.toFixed(1)}" y="${y - h}" width="${w}" height="${h}" rx="1.5"/>`; return s; };
const chhatri = (cx, y, s = 1) => {   // a small domed pavilion on four pillars, its base at y
  const w = 34 * s, h = 22 * s;
  return `<g fill="url(#stone)" stroke="${GOLD}" stroke-width="1.3">
    <rect x="${cx - w / 2 - 3 * s}" y="${y - 4 * s}" width="${w + 6 * s}" height="${4 * s}"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${(cx - w / 2 + i * (w - 4 * s) / 3).toFixed(1)}" y="${y - 4 * s - h}" width="${4 * s}" height="${h}"/>`).join('')}
    <rect x="${cx - w / 2 - 4 * s}" y="${y - 8 * s - h}" width="${w + 8 * s}" height="${4 * s}"/>
    <path d="M${cx - w / 2} ${y - 8 * s - h} C${cx - w / 2} ${y - 30 * s - h} ${cx + w / 2} ${y - 30 * s - h} ${cx + w / 2} ${y - 8 * s - h}Z"/>
    <path d="M${cx} ${y - 24 * s - h}v-${7 * s}" fill="none"/><circle cx="${cx}" cy="${y - 32 * s - h}" r="${2.2 * s}" fill="url(#goldf)"/></g>`;
};
const bastion = (cx, top, base, wTop, wBase, withChhatri) => `
  <g filter="url(#emboss)">
    <path d="M${cx - wBase / 2} ${base} L${cx - wTop / 2} ${top + 10} L${cx + wTop / 2} ${top + 10} L${cx + wBase / 2} ${base}Z" fill="url(#tower)" stroke="${GOLD}" stroke-width="1.6"/>
    <rect x="${cx - wTop / 2 - 6}" y="${top}" width="${wTop + 12}" height="10" fill="url(#stone)" stroke="${GOLD}" stroke-width="1.4"/>
    <g fill="url(#stone)" stroke="${GOLD}" stroke-width="1.3">${merlons(cx - wTop / 2 - 4, cx + wTop / 2 + 4, top, 10, 7, 10)}</g>
    <g stroke="${LINE}" stroke-width="1" opacity=".6" fill="none">${[1, 2, 3, 4, 5].map((k) => { const y = top + 10 + k * (base - top - 10) / 6, t = (y - top - 10) / (base - top - 10), w = wTop + (wBase - wTop) * t; return `<path d="M${(cx - w / 2 + 2).toFixed(1)} ${y.toFixed(1)}Q${cx} ${(y + 5).toFixed(1)} ${(cx + w / 2 - 2).toFixed(1)} ${y.toFixed(1)}"/>`; }).join('')}
      <path d="M${cx - 5} ${top + 34}v14a5 5 0 0 0 10 0v-14a5 5 0 0 0-10 0z" fill="#c9a76f" opacity=".7"/></g>
  </g>${withChhatri ? chhatri(cx, top - 10, .9) : ''}`;

/* ── the fort on its hill (1200 × 330) ── */
function fortSvg() {
  const W = 1200, G = 330;   // G: the ground line at the bottom
  /* the temple shikhara behind the gateway, curving in as it rises, its bands, amalaka, kalash and flag */
  const sx = 600, sBase = 172, sTop = 74, wB = 158, wT = 46;
  const bands = Array.from({ length: 6 }, (_, k) => { const y = sBase - (k + 1) * (sBase - sTop) / 7, t = (sBase - y) / (sBase - sTop), w = wB - (wB - wT) * Math.pow(t, .8); return `<path d="M${(sx - w / 2).toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}"/>`; }).join('');
  const shikhara = `
  <g filter="url(#emboss)">
    <path d="M${sx - wB / 2} ${sBase} C${sx - wB / 2 + 4} ${sBase - 50} ${sx - wT / 2 - 10} ${sTop + 30} ${sx - wT / 2} ${sTop} L${sx + wT / 2} ${sTop} C${sx + wT / 2 + 10} ${sTop + 30} ${sx + wB / 2 - 4} ${sBase - 50} ${sx + wB / 2} ${sBase}Z" fill="url(#tower)" stroke="${GOLD}" stroke-width="1.7"/>
    <g stroke="${LINE}" stroke-width="1.1" opacity=".75" fill="none">${bands}<path d="M${sx} ${sBase}V${sTop + 2}"/></g>
    <ellipse cx="${sx}" cy="${sTop - 5}" rx="${wT / 2 + 9}" ry="7.5" fill="url(#stone)" stroke="${GOLD}" stroke-width="1.5"/>
    <path d="M${sx - 9} ${sTop - 12}c0-10 18-10 18 0z" fill="url(#goldf)" stroke="${GOLD}" stroke-width="1.2"/>
    <path d="M${sx - 6} ${sTop - 13}c-2-9 14-9 12 0" fill="url(#goldf)" stroke="${GOLD}" stroke-width="1"/>
    <path d="M${sx} ${sTop - 21}V${sTop - 74}" stroke="#7a5418" stroke-width="2"/>
    <path d="M${sx + 1} ${sTop - 74}L${sx + 52} ${sTop - 64}L${sx + 36} ${sTop - 57}L${sx + 50} ${sTop - 49}L${sx + 1} ${sTop - 46}Z" fill="#e8892a" stroke="#b5561a" stroke-width="1.3" stroke-linejoin="round"/>
  </g>`;
  /* the walls with their merlons and courses */
  const wallTop = 218, wallBase = G - 46;
  const wall = `
  <g filter="url(#emboss)">
    <rect x="70" y="${wallTop}" width="${W - 140}" height="${wallBase - wallTop}" fill="url(#stone)" stroke="${GOLD}" stroke-width="1.6"/>
    <g fill="url(#stone)" stroke="${GOLD}" stroke-width="1.3">${merlons(74, W - 74, wallTop)}</g>
    <g stroke="${LINE}" stroke-width="1" opacity=".55">${[1, 2, 3].map((k) => `<path d="M72 ${wallTop + k * (wallBase - wallTop) / 4}H${W - 72}"/>`).join('')}
      ${Array.from({ length: 27 }, (_, i) => { const x = 96 + i * 38 + ((i % 2) * 19); const y = wallTop + ((i % 3) + .5) * (wallBase - wallTop) / 4; return `<path d="M${x} ${(y - 7).toFixed(0)}v13"/>`; }).join('')}</g>
  </g>`;
  /* the gateway: a tall block with a pointed arch, its doors, two little chhatris on its corners */
  const gx0 = 540, gx1 = 660, gTop = 172;
  const gate = `
  <g filter="url(#emboss)">
    <rect x="${gx0}" y="${gTop}" width="${gx1 - gx0}" height="${wallBase - gTop}" fill="url(#tower)" stroke="${GOLD}" stroke-width="1.7"/>
    <rect x="${gx0 - 6}" y="${gTop - 9}" width="${gx1 - gx0 + 12}" height="9" fill="url(#stone)" stroke="${GOLD}" stroke-width="1.4"/>
    <g fill="url(#stone)" stroke="${GOLD}" stroke-width="1.3">${merlons(gx0 - 2, gx1 + 2, gTop - 9, 10, 7, 9)}</g>
    <path d="M${sx - 30} ${wallBase} V${gTop + 62} Q${sx - 30} ${gTop + 26} ${sx} ${gTop + 16} Q${sx + 30} ${gTop + 26} ${sx + 30} ${gTop + 62} V${wallBase}Z" fill="#b8925a" fill-opacity=".55" stroke="${GOLD}" stroke-width="1.6"/>
    <path d="M${sx - 38} ${wallBase} V${gTop + 60} Q${sx - 38} ${gTop + 18} ${sx} ${gTop + 6} Q${sx + 38} ${gTop + 18} ${sx + 38} ${gTop + 60} V${wallBase}" fill="none" stroke="${GOLD}" stroke-width="1.1" opacity=".8"/>
    <g stroke="#8a6326" stroke-width="1" opacity=".55"><path d="M${sx} ${gTop + 17}V${wallBase}"/>${[0, 1, 2, 3].map((k) => `<path d="M${sx - 28} ${gTop + 70 + k * 18}H${sx + 28}"/>`).join('')}</g>
    ${[sx - 18, sx + 18].map((x) => `<circle cx="${x}" cy="${gTop + 88}" r="2.6" fill="url(#goldf)"/>`).join('')}
  </g>${chhatri(gx0 + 4, gTop - 9, .62)}${chhatri(gx1 - 4, gTop - 9, .62)}`;
  /* the hill and its strata */
  const hill = `
  <path d="M0 ${G} L0 ${G - 30} C120 ${G - 50} 260 ${G - 62} 420 ${G - 58} C520 ${G - 56} 560 ${G - 64} 600 ${G - 64} C640 ${G - 64} 690 ${G - 56} 790 ${G - 58} C950 ${G - 62} 1080 ${G - 50} ${W} ${G - 30} L${W} ${G}Z" fill="url(#rock)"/>
  <g fill="none" stroke="${LINE}" stroke-width="1" opacity=".45">
    <path d="M60 ${G - 30} C220 ${G - 46} 380 ${G - 44} 520 ${G - 40}"/><path d="M680 ${G - 40} C820 ${G - 44} 980 ${G - 46} 1140 ${G - 30}"/>
    <path d="M200 ${G - 18} C330 ${G - 26} 460 ${G - 24} 560 ${G - 22}"/><path d="M640 ${G - 22} C740 ${G - 24} 870 ${G - 26} 1000 ${G - 18}"/></g>`;
  const birds = `<g fill="none" stroke="#8a6326" stroke-width="1.6" stroke-linecap="round" opacity=".7">
    <path d="M250 60q8-7 14 0q6-7 14 0"/><path d="M286 44q6-5 10 0q4-5 10 0"/><path d="M905 70q8-7 14 0q6-7 14 0"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${G}" width="${W}" height="${G}"><defs>${DEFS}</defs>
  ${birds}${hill}${shikhara}${wall}
  ${bastion(150, 168, wallBase, 78, 96, false)}${bastion(390, 146, wallBase, 84, 104, true)}${bastion(810, 146, wallBase, 84, 104, true)}${bastion(1050, 168, wallBase, 78, 96, false)}
  ${gate}</svg>`;
}

/* ── the temple niche: the top (600 × 236) and the plinth (600 × 46); the sides in between are CSS (the same
   percentages: pillars 0–4.5% and 95.5–100%) ── */
export const NICHE = { w: 600, pillar: 27, top: 236, base: 46 };
function nicheTopSvg() {
  const { w, pillar: p, top: H } = NICHE, spring = 168, apex = 74;
  /* the cusped arch: a pointed arch (two curves meeting at the apex) traced as scallops */
  const curve = (t, side) => {   // t 0 (springing) → 1 (apex)
    const x0 = side < 0 ? p + 2 : w - p - 2, y0 = spring;
    const cx1 = x0, cy1 = spring - 70, cx2 = w / 2 + side * 70, cy2 = apex + 18, x3 = w / 2, y3 = apex;
    const u = 1 - t;
    return [u ** 3 * x0 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t ** 3 * x3, u ** 3 * y0 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t ** 3 * y3];
  };
  const N = 6;
  const pts = (side) => Array.from({ length: N + 1 }, (_, i) => curve(i / N, side));
  const L = pts(-1), R = pts(1).reverse();
  const ring = [...L, ...R.slice(1)];
  let d = `M${p} ${H} V${spring + 6} L${ring[0][0].toFixed(1)} ${spring}`;
  for (let i = 1; i < ring.length; i++) { const [x, y] = ring[i], [px, py] = ring[i - 1], r = Math.hypot(x - px, y - py) * .58; d += ` A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`; }
  d += ` L${w - p} ${spring + 6} V${H} Z`;
  /* a plain moulding just outside the scallops: the same pointed curve, lifted */
  const outline = (s) => `M${p - 1} ${spring - s} C${p - 1} ${spring - 70 - s} ${w / 2 - 70} ${apex + 18 - s} ${w / 2} ${apex - s} C${w / 2 + 70} ${apex + 18 - s} ${w - p + 1} ${spring - 70 - s} ${w - p + 1} ${spring - s}`;
  const lotus = (cx, cy, s) => `<g transform="translate(${cx} ${cy}) scale(${s})" fill="url(#goldf)" stroke="${GOLD}" stroke-width="1"><path d="M0 8C-4 2-4-6 0-12C4-6 4 2 0 8z"/><path d="M0 8C-8 6-13 0-14-6C-6-5-2 0 0 8z"/><path d="M0 8C8 6 13 0 14-6C6-5 2 0 0 8z"/><path d="M-12 10h24" stroke-width="1.4"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${H}" width="${w}" height="${H}"><defs>${DEFS}
    <mask id="open"><rect width="${w}" height="${H}" fill="#fff"/><path d="${d}" fill="#000"/></mask></defs>
  <g filter="url(#emboss)">
    <!-- the carved eave and its kalash crown -->
    <path d="M${w / 2 - 22} 26 c0-16 44-16 44 0z" fill="url(#goldf)" stroke="${GOLD}" stroke-width="1.3"/>
    <path d="M${w / 2} 10 v-8" stroke="${GOLD}" stroke-width="1.6"/><circle cx="${w / 2}" cy="2.5" r="2.5" fill="url(#goldf)"/>
    <path d="M${w / 2 - 14} 12c4-6 24-6 28 0" fill="none" stroke="${GOLD}" stroke-width="1.2"/>
    <rect x="0" y="26" width="${w}" height="16" rx="2" fill="#e4cea6" stroke="${GOLD}" stroke-width="1.6"/>
    <g fill="#c9a66c" opacity=".75">${Array.from({ length: 29 }, (_, i) => `<rect x="${12 + i * 20.2}" y="44" width="9" height="6" rx="1"/>`).join('')}</g>
    <!-- the stone face with the arch cut through it -->
    <rect x="0" y="42" width="${w}" height="${H - 42}" fill="#e4cea6" mask="url(#open)"/>
    <path d="M0 42H${w}M0 42V${H}M${w} 42V${H}" fill="none" stroke="${GOLD}" stroke-width="1.6"/>
    <path d="${d}" fill="rgba(253,246,232,.80)" stroke="${GOLD}" stroke-width="2"/>

    <!-- the pillars' capitals at the springing -->
    ${[0, w - p].map((x) => `<rect x="${x - 2}" y="${spring - 8}" width="${p + 4}" height="12" rx="2" fill="url(#goldf)" stroke="${GOLD}" stroke-width="1.2"/>
    <path d="M${x + 5} ${spring + 10}V${H}M${x + p - 5} ${spring + 10}V${H}" stroke="${LINE}" stroke-width="1" opacity=".7"/>`).join('')}
    ${lotus(70, 92, 1.5)}${lotus(w - 70, 92, 1.5)}
  </g></svg>`;
}
function nicheBaseSvg() {
  const { w, pillar: p, base: H } = NICHE;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${H}" width="${w}" height="${H}"><defs>${DEFS}</defs>
  <g filter="url(#emboss)">
    <path d="M${p} 0H${w - p}V6H${p}Z" fill="#c9a66c" opacity=".55"/>
    <path d="M0 0H${p}V8H${w - p}V0H${w}V${H - 22}H0Z" fill="#e4cea6" stroke="${GOLD}" stroke-width="1.6"/>
    <rect x="0" y="${H - 22}" width="${w}" height="10" fill="url(#goldf)" stroke="${GOLD}" stroke-width="1.2"/>
    <rect x="0" y="${H - 12}" width="${w}" height="9" fill="#e4cea6" stroke="${GOLD}" stroke-width="1.4"/>
    <g fill="#c9a66c" opacity=".8">${Array.from({ length: 24 }, (_, i) => `<circle cx="${15 + i * 25}" cy="${H - 17}" r="2.2"/>`).join('')}</g>
  </g></svg>`;
}

const svgTo = async (svg, out, width) => {
  const img = sharp(Buffer.from(svg), { density: Math.round(96 * width / Number(svg.match(/width="(\d+)"/)[1])) }).resize({ width });
  await img.webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(path.join(D, out));
};
await svgTo(fortSvg(), 'assets/el/fort.webp', 1560);
await svgTo(nicheTopSvg(), 'assets/el/arch-top.webp', 1200);
await svgTo(nicheBaseSvg(), 'assets/el/arch-base.webp', 1200);
if (process.argv.includes('--svg')) { fs.writeFileSync(path.join(SRC, 'fort.svg'), fortSvg()); fs.writeFileSync(path.join(SRC, 'arch-top.svg'), nicheTopSvg()); }

/* ── the client's Ganesh, see-through ── */
{
  const { data, info } = await sharp(path.join(SRC, 'ganesh-original.jpg')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const N = info.width * info.height, out = Buffer.alloc(N * 4);
  const INK = [190, 32, 31];                          // the drawing's own red (median of its solid strokes)
  for (let i = 0; i < N; i++) {
    const r = data[i * 3], g = data[i * 3 + 1];
    const a = Math.max(0, Math.min(1, (r - g - 52) / 100));     // the peach ground reaches r−g ≈ 50; strokes ≈ 150+
    const sm = a * a * (3 - 2 * a);
    for (let c = 0; c < 3; c++) out[i * 4 + c] = a > .9 ? data[i * 3 + c] : INK[c];
    out[i * 4 + 3] = Math.round(sm * 255);
  }
  const keyed = await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  await sharp(keyed).trim({ threshold: 1 }).resize({ width: 760 }).webp({ quality: 92, alphaQuality: 100, effort: 6 }).toFile(path.join(D, 'assets/el/ganesh.webp'));
  const m = await sharp(path.join(D, 'assets/el/ganesh.webp')).metadata();
  console.log('✓ el/ganesh.webp', m.width, '×', m.height);
}

/* ── the couple-name font: the Bookman clone, Latin only ── */
{
  const { createRequire } = await import('node:module');
  const req = createRequire(process.env.FONTWORK || path.join(ROOT, 'package.json'));
  let subset;
  try { subset = req('subset-font'); } catch { console.log('· subset-font not found (set FONTWORK=<folder with node_modules/subset-font>/x): font left as it is'); }
  if (subset) {
    const text = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '’‘“”–—·&';
    for (const [src, out] of [['texgyrebonum-bolditalic.otf', 'bonum-bi.woff2']]) {
      const buf = await subset(fs.readFileSync(path.join(SRC, 'fonts', src)), text, { targetFormat: 'woff2' });
      fs.writeFileSync(path.join(D, 'fonts', out), buf);
      console.log('✓ fonts/' + out, buf.length, 'bytes');
    }
  }
}
console.log('✓ art', path.relative(ROOT, D));
