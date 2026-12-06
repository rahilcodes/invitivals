/* The last page: a compact closing card. The sunset terrace in an arch; over
   it, on a ruled ivory panel, the emblem, the names, the date, the closing lines
   and the sign-off, with WhatsApp and Copy Link side by side and a quiet credit. */
import { emblem, button, ruled, ornament } from '../../decor.js';
import { couple, initials, copyText, toast } from '../util.js';

export const name = 'finale';

/* Ishmeet & Sukhbir (client, 7 Dec 2026): the client's own monogram (config couple.monogram) wherever the design drew
   the initials emblem; the drawn emblem remains only when no monogram is configured */
const monogram = (el, w, cls, label) => el('img', { class: 'emblem emblem--mono ' + cls, src: w.couple.monogram, alt: label, decoding: 'async', width: 588, height: 720 });

export function mount(root, ctx) {
  const { config, el, when } = ctx;
  const w = config.wedding, f = w.finale;
  if (!f) return null;
  const L = Object.assign({ whatsapp: 'Share on WhatsApp', copy: 'Copy Link', copied: 'Link copied.', copyFailed: 'Could not copy the link.' }, f.labels);
  const [a, b] = couple(w, true);
  const [ia, ib] = initials(w);
  const d = when(w.couple.weddingDate);
  const art = config.assets.elements;
  const url = () => location.origin + location.pathname;

  const scene = el('div', { class: 'finale__arch', 'data-reveal': true }, [el('img', { src: config.assets.backgrounds.finale, alt: '', loading: 'lazy', decoding: 'async' })]);
  const panel = ruled([
    el('div', { 'data-reveal': true }, [w.couple.monogram ? monogram(el, w, 'finale__emblem', a + ' and ' + b + ' monogram') : emblem(ia, ib, { cls: 'finale__emblem', label: a + ' and ' + b })]),
    el('p', { class: 'finale__names', 'data-reveal': true, html: esc(a) + ' <i>&amp;</i> ' + esc(b) }),
    d ? el('p', { class: 'finale__date', 'data-reveal': true, text: d.day + ' · ' + d.month + ' · ' + d.year }) : null,
    f.title ? el('h2', { id: 'finale-h', 'data-reveal': true, html: [].concat(f.title).map(esc).join('<br>') }) : null,
    f.lines && f.lines.length ? el('div', { class: 'finale__lines', 'data-reveal': true }, f.lines.map((t) => el('p', { text: t }))) : null,
    f.signoff ? el('p', { class: 'finale__signoff', 'data-reveal': true, text: f.signoff }) : null,
    el('div', { class: 'finale__share', 'data-reveal': true }, [
      button({ label: L.whatsapp, icon: 'whatsapp', cls: 'btn--whatsapp btn--sm', onclick: () => window.open('https://wa.me/?text=' + encodeURIComponent(config.site.shareText + '\n' + url()), '_blank', 'noopener') }),
      button({ label: L.copy, icon: 'copy', cls: 'btn--ghost btn--sm', onclick: async () => toast((await copyText(url())) ? L.copied : L.copyFailed) }),
    ]),
  ], 'finale__panel');

  const node = el('section', { class: 'section finale', id: name, 'aria-labelledby': 'finale-h' }, [
    art.branch ? ornament(art.branch, 'finale__branch') : null,
    scene, panel,
    config.site.credit ? el('p', { class: 'finale__credit' }, [config.site.creditUrl ? el('a', { href: config.site.creditUrl, target: '_blank', rel: 'noopener', text: config.site.credit }) : config.site.credit]) : null,
  ]);
  root.appendChild(node);
  return node;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
