/* GallerySection — the couple's own photographs (client, 2026-11-29). Every picture is shown WHOLE, in its own
   proportions: never cropped, never stretched. Rows come from config (`gallery.rows`): pictures sharing a row are
   sized so their heights match (each takes width in proportion to its own shape), so two portraits sit side by side
   and the wide family pictures take a row each. A tap opens the picture large in a viewer (close with ×, Escape, the
   phone's Back gesture or a tap outside; arrows or a swipe move between pictures). */
import { Heading, Icon, RestingPetals } from '../decor.js';
import { $, $$, esc } from '../util.js';

export const GallerySection = (cfg) => {
  const g = cfg.gallery, rows = g.rows || g.images.map((_, i) => [i]);
  return `
<section class="section gallery" id="gallery">
  ${RestingPetals(8)}
  ${Heading(g.title, g.sub)}
  <div class="gal-rows">
    ${rows.map((row) => `
    <div class="gal-row" data-reveal>
      ${row.map((i) => { const im = g.images[i]; return `
      <button class="gal-item" type="button" data-lb="${i}" style="flex:${(im.w / im.h).toFixed(4)} 1 0;aspect-ratio:${im.w} / ${im.h}" aria-label="View photo: ${esc(im.alt)}">
        <img src="${im.sm || im.src}" width="${im.w}" height="${im.h}" alt="${esc(im.alt)}" loading="lazy" decoding="async">
        <span class="gal-zoom" aria-hidden="true">${Icon('photos', 'ico ico-xs')}</span>
      </button>`; }).join('')}
    </div>`).join('')}
  </div>
  ${g.note ? `<p class="gal-note">${esc(g.note)}</p>` : ''}
</section>`;
};

export function initGallery(cfg) {
  const imgs = cfg.gallery.images;
  const box = document.createElement('div');
  box.className = 'lightbox'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Photo viewer');
  box.innerHTML = `
    <button class="lb-close" type="button" aria-label="Close">×</button>
    <button class="lb-nav lb-prev" type="button" aria-label="Previous photo">‹</button>
    <figure><img alt=""></figure>
    <button class="lb-nav lb-next" type="button" aria-label="Next photo">›</button>
    <p class="lb-count"></p>`;
  document.body.appendChild(box);
  const imgEl = $('img', box), count = $('.lb-count', box);
  let cur = 0, lastFocus, pushed = false;
  const show = (i) => {
    cur = (i + imgs.length) % imgs.length;
    imgEl.src = imgs[cur].src; imgEl.alt = imgs[cur].alt;
    count.textContent = `${cur + 1} / ${imgs.length}`;
    [cur + 1, cur - 1].forEach((k) => { const p = new Image(); p.src = imgs[(k + imgs.length) % imgs.length].src; });   // the neighbours, ready
  };
  const hide = () => {
    if (box.hidden) return;
    box.classList.remove('is-on');
    document.documentElement.classList.remove('lb-open');
    setTimeout(() => { box.hidden = true; lastFocus?.focus?.({ preventScroll: true }); }, 300);
  };
  const open = (i) => {
    lastFocus = document.activeElement; show(i); box.hidden = false;
    document.documentElement.classList.add('lb-open');
    requestAnimationFrame(() => { box.classList.add('is-on'); $('.lb-close', box).focus({ preventScroll: true }); });
    try { history.pushState({ lb: 1 }, ''); pushed = true; } catch (e) { pushed = false; }   // the phone's Back closes the viewer
  };
  const close = () => { if (pushed) { pushed = false; history.back(); } else hide(); };
  window.addEventListener('popstate', () => { pushed = false; hide(); });

  $$('.gal-item').forEach((b) => b.addEventListener('click', () => open(+b.dataset.lb)));
  $('.lb-close', box).addEventListener('click', close);
  $('.lb-prev', box).addEventListener('click', () => show(cur - 1));
  $('.lb-next', box).addEventListener('click', () => show(cur + 1));
  box.addEventListener('click', (e) => { if (e.target === box || e.target.tagName === 'FIGURE') close(); });
  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  let x0 = null;                                     // swipe between pictures on touch screens
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
}
