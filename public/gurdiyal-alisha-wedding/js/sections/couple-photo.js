/* CouplePhotoSection — the couple's own photograph (supplied by the family, 2026-12-01), one still picture in an
   arched gold frame that echoes the blessing arch: the whole photograph at its own proportions (nothing cropped,
   nothing stretched), a cream mat with a fine gold line, and the names beneath. It rises in with the page's usual
   gentle reveal; the photograph itself never moves. */
import { Heading } from '../decor.js';
import { esc } from '../util.js';

export const CouplePhotoSection = (cfg) => {
  const p = cfg.couplePhoto;
  return `
<section class="section couple-photo" id="couple">
  ${Heading(esc(p.heading))}
  <figure class="cp-frame" data-reveal>
    <div class="cp-mat"><img src="${p.src}" width="${p.width}" height="${p.height}" alt="${esc(p.alt)}" loading="lazy" decoding="async"></div>
    <figcaption class="cp-names">${esc(cfg.groomName)}<span class="cp-amp">&amp;</span>${esc(cfg.brideName)}</figcaption>
  </figure>
</section>`;
};
