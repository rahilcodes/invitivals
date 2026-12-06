/* The first slide. Ik Onkar at the crown; the couple's photograph held in a tall
   sandstone arch with the floral cluster on its keystone; beneath, the emblem,
   the motto, the names, the date and one line. On wide screens the words take
   the left column and the arch stands on the right. Nothing is hardcoded. */
import { emblem, kmark, scrollCue, ornament } from '../../decor.js';
import { couple, initials } from '../util.js';

export const name = 'hero';

/* Ishmeet & Sukhbir (client, 7 Dec 2026): the client's own monogram (config couple.monogram) wherever the design drew
   the initials emblem; the drawn emblem remains only when no monogram is configured */
const monogram = (el, w, cls, label) => el('img', { class: 'emblem emblem--mono ' + cls, src: w.couple.monogram, alt: label, decoding: 'async', width: 588, height: 720 });

export function mount(root, ctx) {
  const { config, el, when, coupleNames } = ctx;
  const w = config.wedding, h = w.hero || {};
  const [first, second] = couple(w);
  const [ia, ib] = initials(w);
  const d = when(w.couple.weddingDate);
  const art = config.assets.elements;
  const next = (config.sections.find((s) => s.enabled !== false && s.key !== 'intro' && s.key !== 'hero') || { key: 'invitation' }).key;

  const arch = el('div', { class: 'hero__arch h-in', style: '--h:1' }, [
    el('div', { class: 'hero__archFrame' }, [
      el('img', { class: 'hero__img', src: h.image, alt: h.imageAlt || '', fetchpriority: 'high', decoding: 'async', style: h.imagePosition ? 'object-position:' + h.imagePosition : null }),
    ]),
    art.floral ? ornament(art.floral, 'hero__crown', { eager: true }) : null,
  ]);
  const words = el('div', { class: 'hero__words' }, [
    el('div', { class: 'h-in', style: '--h:2' }, [w.couple.monogram ? monogram(el, w, 'hero__emblem', first + ' and ' + second + ' monogram') : emblem(ia, ib, { cls: 'hero__emblem', label: first + ' and ' + second })]),
    h.motto && h.motto.length ? el('p', { class: 'motto h-in', style: '--h:3', html: h.motto.map(esc).join(' <i>·</i> ') }) : null,
    h.eyebrow ? el('p', { class: 'eyebrow h-in', style: '--h:4', text: h.eyebrow }) : null,
    coupleNames({ first, second, and: 'and', size: 'xl', cls: 'h-in', style: '--h:5' }),
    d ? el('p', { class: 'hero__date h-in', style: '--h:6', text: d.long }) : null,
    el('div', { class: 'h-in', style: '--h:7' }, [kmark('hero__mark')]),
    h.line ? el('p', { class: 'hero__line h-in', style: '--h:8', text: h.line }) : null,
  ]);
  const node = el('section', { class: 'hero', id: 'top', 'aria-labelledby': 'hero-names' }, [
    el('div', { class: 'hero__stage' }, [
      art.branch ? ornament(art.branch, 'hero__spray hero__spray--l', { eager: true }) : null,
      art.branch ? ornament(art.branch, 'hero__spray hero__spray--r', { eager: true }) : null,
      w.invocation ? el('p', { class: 'hero__ik h-in', style: '--h:0', lang: 'pa', title: w.invocation.meaning, text: w.invocation.text }) : null,
      arch, words,
      scrollCue('#' + next, h.scrollLabel || 'Scroll'),
    ]),
  ]);
  node.querySelector('.names').id = 'hero-names';
  root.appendChild(node);
  /* Design copy: on phones the cue is pinned to the screen (the first slide is taller than it) and fades away
     once the guest has started scrolling; it comes back at the top. */
  const cue = node.querySelector('.scroll-cue');
  const cueCheck = () => cue.classList.toggle('is-gone', window.scrollY > window.innerHeight * 0.25);
  window.addEventListener('scroll', cueCheck, { passive: true });
  cueCheck();
  return node;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
