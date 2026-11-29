/* Rebuilds painted ground (parchment, velvet) where lettering or a shape has to go, from the clean
   ground around it — NOT a patch laid over it:

     1. the tone: a smooth (harmonic) surface solved from the surrounding ground pixels only, on an image
        pyramid, so gradients and vignettes carry straight through the hole. Pixels around the hole
        that are NOT ground (tassels, roses, gold frames: `isGround` says no) are walls: they neither
        feed the solution nor bleed their colour into it.
     2. the texture: the ground's own fine grain (high-pass), copied in overlapping, softly windowed
        blocks from clean "donor" rectangles of the same painting.

     const png = await inpaint(src, holeMask, { donors: [[x, y, w, h], …], isGround })
       src       image path or buffer
       holeMask  SVG string or buffer the size of src: white = rebuild, black = keep
       returns a PNG buffer the size of src */
import sharp from 'sharp';

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
export const parchment = (r, g, b) => lum(r, g, b) > 165 && Math.max(r, g, b) - Math.min(r, g, b) < 95;   // light, unsaturated paper
export const velvet = (r, g, b) => lum(r, g, b) < 90;

function boxBlur(src, W, H, r) {                     // 3 passes of a separable box ≈ gaussian
  let a = Float32Array.from(src), b = new Float32Array(a.length);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < H; y++) for (let c = 0; c < 3; c++) {
      let acc = 0, n = 0;
      for (let x = -r; x <= r; x++) if (x >= 0 && x < W) { acc += a[(y * W + x) * 3 + c]; n++; }
      for (let x = 0; x < W; x++) {
        b[(y * W + x) * 3 + c] = acc / n;
        const xo = x - r, xi = x + r + 1;
        if (xo >= 0) { acc -= a[(y * W + xo) * 3 + c]; n--; }
        if (xi < W) { acc += a[(y * W + xi) * 3 + c]; n++; }
      }
    }
    for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) {
      let acc = 0, n = 0;
      for (let y = -r; y <= r; y++) if (y >= 0 && y < H) { acc += b[(y * W + x) * 3 + c]; n++; }
      for (let y = 0; y < H; y++) {
        a[(y * W + x) * 3 + c] = acc / n;
        const yo = y - r, yi = y + r + 1;
        if (yo >= 0) { acc -= b[(yo * W + x) * 3 + c]; n--; }
        if (yi < H) { acc += b[(yi * W + x) * 3 + c]; n++; }
      }
    }
  }
  return a;
}

/* harmonic fill on a pyramid. st: 0 known ground (fixed), 1 unknown (solve), 2 wall (ignored) */
function solve(val, st, W, H) {
  if (W > 24 && H > 24) {
    const w2 = Math.ceil(W / 2), h2 = Math.ceil(H / 2), v2 = new Float32Array(w2 * h2 * 3), s2 = new Uint8Array(w2 * h2);
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
      let n = 0, u = 0; const acc = [0, 0, 0];
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
        const X = 2 * x + dx, Y = 2 * y + dy; if (X >= W || Y >= H) continue;
        const i = Y * W + X;
        if (st[i] === 0) { n++; for (let c = 0; c < 3; c++) acc[c] += val[i * 3 + c]; } else if (st[i] === 1) u++;
      }
      const j = y * w2 + x;
      if (n && !u) { s2[j] = 0; for (let c = 0; c < 3; c++) v2[j * 3 + c] = acc[c] / n; }
      else if (u || n) { s2[j] = n ? 0 : 1; if (n) for (let c = 0; c < 3; c++) v2[j * 3 + c] = acc[c] / n; }
      else s2[j] = 2;
    }
    solve(v2, s2, w2, h2);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {           // coarse answer as the start
      const i = y * W + x; if (st[i] !== 1) continue;
      const j = Math.min(h2 - 1, y >> 1) * w2 + Math.min(w2 - 1, x >> 1);
      for (let c = 0; c < 3; c++) val[i * 3 + c] = v2[j * 3 + c];
    }
  } else {
    let acc = [0, 0, 0], n = 0;
    for (let i = 0; i < W * H; i++) if (st[i] === 0) { n++; for (let c = 0; c < 3; c++) acc[c] += val[i * 3 + c]; }
    for (let i = 0; i < W * H; i++) if (st[i] === 1) for (let c = 0; c < 3; c++) val[i * 3 + c] = n ? acc[c] / n : 200;
  }
  const iters = W * H < 4000 ? 400 : 60;
  for (let k = 0; k < iters; k++) {
    for (let pass = 0; pass < 2; pass++) for (let y = 0; y < H; y++) for (let x = (y + pass) & 1; x < W; x += 2) {   // red-black Gauss-Seidel
      const i = y * W + x; if (st[i] !== 1) continue;
      let n = 0, r = 0, g = 0, b = 0;
      const nb = (X, Y) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return; const j = Y * W + X; if (st[j] === 2) return; n++; r += val[j * 3]; g += val[j * 3 + 1]; b += val[j * 3 + 2]; };
      nb(x - 1, y); nb(x + 1, y); nb(x, y - 1); nb(x, y + 1);
      if (n) { val[i * 3] = r / n; val[i * 3 + 1] = g / n; val[i * 3 + 2] = b / n; }
    }
  }
}

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* soft cloudy noise (value noise over a few octaves), zero mean, unit spread */
function fbm(w, h, seed, tex) {
  const out = new Float32Array(w * h), rand = rng(seed * 7919 + 13);
  const octaves = [[tex * 4, .55], [tex * 2, .7], [tex, .75], [Math.max(2, tex / 2), .55], [2, .4]];
  for (const [cell, amp] of octaves) {
    const gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, g = new Float32Array(gw * gh);
    for (let i = 0; i < g.length; i++) g[i] = rand() * 2 - 1;
    const sm = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < h; y++) {
      const fy = y / cell, iy = Math.floor(fy), ty = sm(fy - iy);
      for (let x = 0; x < w; x++) {
        const fx = x / cell, ix = Math.floor(fx), tx = sm(fx - ix);
        const a = g[iy * gw + ix], b = g[iy * gw + ix + 1], c = g[(iy + 1) * gw + ix], d = g[(iy + 1) * gw + ix + 1];
        out[y * w + x] += amp * ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty);
      }
    }
  }
  let m = 0, v = 0; for (const x of out) m += x; m /= out.length; for (const x of out) v += (x - m) ** 2; v = Math.sqrt(v / out.length) || 1;
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - m) / v;
  return out;
}

export async function inpaint(src, holeMask, { donors = [], isGround = parchment, grain = 1, block = 40, seed = 7, margin = 40, tex = 8, texAmp = 1, feather = 18, keep = null, keepGrow = 2 } = {}) {
  const img = sharp(src).removeAlpha();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const mask = await sharp(typeof holeMask === 'string' ? Buffer.from(holeMask) : holeMask).resize(W, H, { fit: 'fill' }).greyscale().raw().toBuffer();

  /* work only on the holes' bounding box (plus a margin of ground) */
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mask[y * W + x] > 127) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < x0) return sharp(src).png().toBuffer();
  x0 = Math.max(0, x0 - margin); y0 = Math.max(0, y0 - margin); x1 = Math.min(W - 1, x1 + margin); y1 = Math.min(H - 1, y1 + margin);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const val = new Float32Array(w * h * 3), st = new Uint8Array(w * h);
  /* with a `keep` test (r,g,b,x,y), ornaments the hole's outline happens to cross (grown by keepGrow px, to keep their soft
     edges) stay untouched, as walls; everything else inside the hole (lettering, rules, paper) is rebuilt */
  let keepD = null;
  if (keep) {
    const k0 = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const I = (y + y0) * W + x + x0; if (keep(data[I * 3], data[I * 3 + 1], data[I * 3 + 2], x + x0, y + y0)) k0[y * w + x] = 1; }
    keepD = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!k0[y * w + x]) continue;
      for (let dy = -keepGrow; dy <= keepGrow; dy++) for (let dx = -keepGrow; dx <= keepGrow; dx++) {
        const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && dx * dx + dy * dy <= keepGrow * keepGrow) keepD[Y * w + X] = 1;
      }
    }
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const I = (y + y0) * W + x + x0, i = y * w + x, r = data[I * 3], g = data[I * 3 + 1], b = data[I * 3 + 2];
    val[i * 3] = r; val[i * 3 + 1] = g; val[i * 3 + 2] = b;
    st[i] = mask[I] > 127 ? (keepD && keepD[i] ? 2 : 1) : isGround(r, g, b) ? 0 : 2;
  }
  /* the tone of the ground pixels themselves (their mottling smoothed away), so the solution is texture-free;
     the ground's own texture strength is measured on the way (what the smoothing removed) */
  /* a blur of the ground ALONE (ink inside the hole and tassels outside it never darken the paper's tone) */
  const gm = new Float32Array(w * h * 3), gv = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) if (st[i] === 0) for (let c = 0; c < 3; c++) { gm[i * 3 + c] = 1; gv[i * 3 + c] = val[i * 3 + c]; }
  const bv = boxBlur(gv, w, h, tex), bm = boxBlur(gm, w, h, tex), smooth = new Float32Array(w * h * 3);
  for (let i = 0; i < smooth.length; i++) smooth[i] = bm[i] > 1e-3 ? bv[i] / bm[i] : val[i];
  const dev = [];                                    // relative brightness deviations of clean ground (robust: median)
  for (let i = 0; i < w * h; i++) if (st[i] === 0) {
    let ok = true; for (const d of [-2 * tex * w, 2 * tex * w, -2 * tex, 2 * tex]) { const j = i + d; if (j < 0 || j >= w * h || st[j] !== 0) { ok = false; break; } }
    if (ok) { const L = lum(val[i * 3], val[i * 3 + 1], val[i * 3 + 2]), Ls = lum(smooth[i * 3], smooth[i * 3 + 1], smooth[i * 3 + 2]); dev.push(Math.abs(L / Ls - 1)); }
    for (let c = 0; c < 3; c++) val[i * 3 + c] = smooth[i * 3 + c];
  }
  dev.sort((a, b) => a - b);
  const sigma = dev.length ? 1.4826 * dev[dev.length >> 1] : 0;
  solve(val, st, w, h);
  /* the paper's mottling, re-made: soft fractal noise in brightness at the measured strength (no copied blocks, no seams) */
  const noise = sigma && !donors.length ? fbm(w, h, seed, tex) : null;
  if (noise) for (let i = 0; i < w * h; i++) if (st[i] !== 2) { const k = 1 + noise[i] * sigma * texAmp; for (let c = 0; c < 3; c++) val[i * 3 + c] *= k; }
  /* how far each ground pixel lies from the hole (chamfer), for the soft outward blend */
  const dist = new Float32Array(w * h).fill(1e9);
  for (let i = 0; i < w * h; i++) if (st[i] === 1) dist[i] = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (x) dist[i] = Math.min(dist[i], dist[i - 1] + 1); if (y) dist[i] = Math.min(dist[i], dist[i - w] + 1); if (x && y) dist[i] = Math.min(dist[i], dist[i - w - 1] + 1.414); if (y && x < w - 1) dist[i] = Math.min(dist[i], dist[i - w + 1] + 1.414); }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (x < w - 1) dist[i] = Math.min(dist[i], dist[i + 1] + 1); if (y < h - 1) dist[i] = Math.min(dist[i], dist[i + w] + 1); if (x < w - 1 && y < h - 1) dist[i] = Math.min(dist[i], dist[i + w + 1] + 1.414); if (y < h - 1 && x) dist[i] = Math.min(dist[i], dist[i + w - 1] + 1.414); }

  /* the grain: high-pass of the whole painting, copied from the donor rectangles */
  const full = new Float32Array(W * H * 3); for (let i = 0; i < full.length; i++) full[i] = data[i];
  const hp = boxBlur(full, W, H, 3); for (let i = 0; i < full.length; i++) hp[i] = full[i] - hp[i];
  const gr = new Float32Array(w * h * 3), wt = new Float32Array(w * h), rand = rng(seed), B = block, step = B / 2;
  if (donors.length) for (let by = -step; by < h; by += step) for (let bx = -step; bx < w; bx += step) {
    const d = donors[Math.floor(rand() * donors.length)];
    const sx = d[0] + Math.floor(rand() * Math.max(1, d[2] - B)), sy = d[1] + Math.floor(rand() * Math.max(1, d[3] - B));
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
      const X = bx + x, Y = by + y; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
      const win = Math.sin(Math.PI * (x + .5) / B) ** 2 * Math.sin(Math.PI * (y + .5) / B) ** 2;
      const S = ((sy + y) * W + sx + x) * 3, i = Y * w + X;
      for (let c = 0; c < 3; c++) gr[i * 3 + c] += hp[S + c] * win;
      wt[i] += win;
    }
  }
  /* soft edge: the solved tone meets the painting exactly; only the grain is blended over 2 px */
  const out = Buffer.from(data);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (st[i] === 2) continue;
    const I = (y + y0) * W + x + x0;
    if (st[i] === 1) {
      for (let c = 0; c < 3; c++) out[I * 3 + c] = Math.max(0, Math.min(255, Math.round(val[i * 3 + c] + (wt[i] ? gr[i * 3 + c] / wt[i] : 0) * grain)));
    } else if (dist[i] < feather) {                  // ground near the hole: its own detail fades out softly into the rebuilt paper
      const t = dist[i] / feather, a = 1 - t * t * (3 - 2 * t);
      for (let c = 0; c < 3; c++) out[I * 3 + c] = Math.round(data[I * 3 + c] * (1 - a) + Math.max(0, Math.min(255, val[i * 3 + c])) * a);
    }
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
}
