/* Save the Date as a scratch card. The cover is a sandstone surface painted on a
   canvas with the couple's own monogram pressed into it (config saveTheDate.monogram)
   and a short instruction; nothing of the date shows
   until it is scratched. Finger, mouse or stylus wears the surface away; past
   the configured threshold the card completes itself and the day, time, Gurdwara
   and address rise into place with one Add to Google Calendar action. A visible
   "Reveal the date" button and Enter or Space on the card do the same for anyone
   who cannot scratch. touch-action: none keeps scratching from scrolling. */
import { icon, kmark, ruled, button } from '../../decor.js';
import { googleCalendarLink } from '../calendar.js';

export const name = 'savethedate';

export function mount(root, ctx) {
  const { config, el, when, events } = ctx;
  const w = config.wedding, s = w.saveTheDate;
  const main = events.find((e) => e.main) || events[0];
  if (!s || !main) return null;
  const d = when(main.start);
  const mono = s.monogram ? new Image() : null;   // the client's monogram for the cover (this card only)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const threshold = Math.min(0.9, Math.max(0.15, Number(s.threshold) || 0.4));

  const details = el('div', { class: 'std__reveal', 'aria-hidden': 'true' }, [
    el('p', { class: 'std__dow', text: d.weekday }),
    el('p', { class: 'std__day', text: d.day }),
    el('p', { class: 'std__month', text: d.month + ' ' + d.year }),
    el('div', { class: 'std__rule', 'aria-hidden': 'true' }, [el('i'), icon('laavan', 'ico ico-mini'), el('i')]),
    el('p', { class: 'std__event', html: esc(main.name) + (main.time ? ' <em>· ' + esc(main.time) + '</em>' : '') }),
    main.venue ? el('p', { class: 'std__venue', text: main.venue }) : null,
    main.address ? el('p', { class: 'std__address', text: main.address }) : null,
    el('div', { class: 'std__actions' }, [googleCalendarLink(w, main, { label: s.calendarLabel || 'Add to Google Calendar', cls: 'btn btn--primary', tz: config.site.timeZone })]),
  ]);
  const canvas = el('canvas', { class: 'std__canvas', tabindex: '0', role: 'button', 'aria-label': (s.hint || 'Scratch to reveal') + ': ' + (s.tapLabel || 'Reveal the date') });
  const hint = el('div', { class: 'std__hint', 'aria-hidden': 'true' }, [icon('hand', 'ico ico-hand'), el('span', { text: s.hint || 'Scratch to reveal' })]);
  const card = el('div', { class: 'std__card' }, [details, canvas, hint]);
  const tap = button({ label: s.tapLabel || 'Reveal the date', icon: 'hand', cls: 'btn--text std__tap' });
  const status = el('p', { class: 'std__status', role: 'status', 'aria-live': 'polite' });
  const node = el('section', { class: 'section std', id: name }, [
    el('header', { class: 'sec-head sec-head--tight', 'data-reveal': true }, [
      s.eyebrow ? el('p', { class: 'eyebrow', text: s.eyebrow }) : null,
      s.heading ? el('h2', { class: 'sec-title', text: s.heading }) : null,
      kmark('head-mark'),
    ]),
    el('div', { 'data-reveal': true }, [ruled([card, el('div', { class: 'std__fallback' }, [tap, status])], 'std__panel')]),
  ]);
  root.appendChild(node);

  /* ── the cover ── */
  const g = canvas.getContext('2d', { willReadFrequently: true });
  let done = false, started = false, cw = 0, ch = 0, dpr = 1, strokes = 0;
  const paint = () => {
    const r = card.getBoundingClientRect();
    if (!r.width) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    cw = canvas.width = Math.round(r.width * dpr); ch = canvas.height = Math.round(r.height * dpr);
    const u = dpr;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    const grad = g.createLinearGradient(0, 0, cw, ch);
    grad.addColorStop(0, '#d8c3a3'); grad.addColorStop(.5, '#c9af8c'); grad.addColorStop(1, '#bda27c');
    g.fillStyle = grad; g.fillRect(0, 0, cw, ch);
    g.strokeStyle = 'rgba(255,250,236,.16)'; g.lineWidth = 1 * u;                 // fine grain
    for (let x = -ch; x < cw; x += 12 * u) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + ch, ch); g.stroke(); }
    g.strokeStyle = 'rgba(107,79,31,.5)'; g.lineWidth = 1 * u;                   // double rule
    g.strokeRect(12 * u, 12 * u, cw - 24 * u, ch - 24 * u); g.strokeRect(17 * u, 17 * u, cw - 34 * u, ch - 34 * u);
    /* Ishmeet & Sukhbir (client brief 2026-12-06): the couple's own I S monogram (config saveTheDate.monogram, the
       cream ground keyed out, lines untouched) replaces the drawn initials emblem ON THIS CARD ONLY. Contained whole and
       centred in the space above the hint, never stretched or cropped; a soft ivory lift and a faint brown shadow press
       it into the sandstone like the old emblem. Drawn once the picture has loaded (the plain cover shows until then). */
    if (mono && mono.complete && mono.naturalWidth) {
      const boxW = cw * 0.7, boxH = ch - 128 * u;                  // above the "Scratch to reveal" pill, inside the rules
      const k = Math.min(boxW / mono.naturalWidth, boxH / mono.naturalHeight);
      const mw = mono.naturalWidth * k, mh = mono.naturalHeight * k;
      const mx = (cw - mw) / 2, my = 26 * u + (boxH - mh) / 2;
      g.save();
      g.shadowColor = 'rgba(255,250,236,.75)'; g.shadowOffsetX = -1 * u; g.shadowOffsetY = -1 * u; g.shadowBlur = 0;
      g.drawImage(mono, mx, my, mw, mh);
      g.shadowColor = 'rgba(70,45,15,.35)'; g.shadowOffsetX = 1.2 * u; g.shadowOffsetY = 1.4 * u; g.shadowBlur = 1.5 * u;
      g.drawImage(mono, mx, my, mw, mh);
      g.restore();
    }
    g.globalCompositeOperation = 'destination-out';
  };
  const cleared = () => {
    const step = 8 * dpr; let hit = 0, total = 0;
    const data = g.getImageData(0, 0, cw, ch).data;
    for (let y = 0; y < ch; y += step) for (let x = 0; x < cw; x += step) { total++; if (data[(y * cw + x) * 4 + 3] < 40) hit++; }
    return total ? hit / total : 0;
  };
  const complete = () => {
    if (done) return;
    done = true;
    node.classList.add('is-revealed');
    details.setAttribute('aria-hidden', 'false');
    canvas.setAttribute('aria-hidden', 'true'); canvas.tabIndex = -1;
    tap.hidden = true;
    status.textContent = s.revealedLabel || 'Revealed';
    if (navigator.vibrate) navigator.vibrate(16);
  };
  let last = null;
  const scratch = (x, y) => {
    const r = canvas.getBoundingClientRect();
    const px = (x - r.left) * dpr, py = (y - r.top) * dpr, rad = (s.brush || 24) * dpr;   // a broad brush (config brush)
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = rad * 2;
    if (last) { g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(px, py); g.stroke(); }
    g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill();
    last = { x: px, y: py };
    if (++strokes % 2 === 0 && cleared() >= threshold) complete();   // checked every other move so the reveal comes the moment enough is scratched
  };
  canvas.addEventListener('pointerdown', (e) => { if (done) return; started = true; node.classList.add('is-scratching'); try { canvas.setPointerCapture(e.pointerId); } catch {} last = null; scratch(e.clientX, e.clientY); e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => { if (done || !started) return; if (e.pointerType === 'mouse' && !(e.buttons & 1)) return; scratch(e.clientX, e.clientY); });
  const lift = () => { last = null; if (!done && started && cleared() >= threshold) complete(); };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); complete(); } });
  tap.addEventListener('click', complete);
  paint();
  if (mono) { mono.decoding = 'async'; mono.onload = () => { if (!started && !done) paint(); }; mono.src = s.monogram; }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!started && !done) paint(); });
  new ResizeObserver(() => { if (!started && !done) paint(); }).observe(card);
  if (reduced) tap.classList.add('is-primary');
  return node;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
