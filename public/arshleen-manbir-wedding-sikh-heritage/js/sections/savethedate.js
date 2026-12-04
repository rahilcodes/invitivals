/* Save the Date as a scratch card. The cover is a sandstone surface painted on a
   canvas with the couple's emblem embossed into it (initials from config, so the
   component is reusable) and a short instruction; nothing of the date shows
   until it is scratched. Finger, mouse or stylus wears the surface away; past
   the configured threshold the card completes itself and the day, time, Gurdwara
   and address rise into place with one Add to Google Calendar action. A visible
   "Reveal the date" button and Enter or Space on the card do the same for anyone
   who cannot scratch. touch-action: none keeps scratching from scrolling. */
import { icon, kmark, ruled, button } from '../../decor.js';
import { initials } from '../util.js';
import { googleCalendarLink } from '../calendar.js';

export const name = 'savethedate';

export function mount(root, ctx) {
  const { config, el, when, events } = ctx;
  const w = config.wedding, s = w.saveTheDate;
  const main = events.find((e) => e.main) || events[0];
  if (!s || !main) return null;
  const d = when(main.start);
  const [ia, ib] = initials(w);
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
    /* the emblem, embossed: a light pass offset up-left, a dark pass offset down-right, then the brass line */
    const cx = cw / 2, cy = ch / 2 - 10 * u, R = Math.min(cw, ch) * 0.26;
    const draw = (color, dx, dy, lw) => {
      g.save(); g.translate(dx, dy); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
      g.save(); g.setLineDash([1 * u, 3 * u]); g.lineWidth = lw * .7; g.beginPath(); g.arc(cx, cy, R * .905, 0, Math.PI * 2); g.stroke(); g.restore();
      g.lineWidth = lw * .5; g.beginPath(); g.arc(cx, cy, R * .84, 0, Math.PI * 2); g.stroke();
      for (const [px, py] of [[cx, cy - R], [cx, cy + R], [cx - R, cy], [cx + R, cy]]) { g.beginPath(); g.moveTo(px, py - 5 * u); g.lineTo(px + 3.2 * u, py); g.lineTo(px, py + 5 * u); g.lineTo(px - 3.2 * u, py); g.closePath(); g.stroke(); }
      g.lineWidth = lw * .6;
      for (const yy of [cy - R * .43, cy + R * .43]) { g.beginPath(); g.moveTo(cx - R * .41, yy); g.lineTo(cx + R * .41, yy); g.stroke(); g.beginPath(); g.moveTo(cx - 4 * u, yy); g.lineTo(cx, yy - 3 * u); g.lineTo(cx + 4 * u, yy); g.lineTo(cx, yy + 3 * u); g.closePath(); g.stroke(); }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '600 ' + Math.round(R * .62) + 'px "Cormorant Garamond", Georgia, serif';
      g.fillText(ia, cx - R * .36, cy + R * .04); g.fillText(ib, cx + R * .36, cy + R * .04);
      g.font = 'italic 500 ' + Math.round(R * .24) + 'px "Cormorant Garamond", Georgia, serif';
      g.fillText('&', cx, cy + R * .02);
      g.restore();
    };
    draw('rgba(255,250,236,.55)', -1 * u, -1 * u, 1.6 * u);
    draw('rgba(80,58,24,.45)', 1.2 * u, 1.2 * u, 1.6 * u);
    draw('#7a5a24', 0, 0, 1.4 * u);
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
    const px = (x - r.left) * dpr, py = (y - r.top) * dpr, rad = (s.brush || 24) * dpr;   // Arshleen & Manbir: a broader brush (config brush)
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
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!started && !done) paint(); });
  new ResizeObserver(() => { if (!started && !done) paint(); }).observe(card);
  if (reduced) tap.classList.add('is-primary');
  return node;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
