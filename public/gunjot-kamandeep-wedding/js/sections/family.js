/* Both families, with equal weight, on one ruled panel either side of a
   sandstone rule: the host's family first in reading order. The floral cluster
   rests on the panel's keystone; two botanical sprays sit in the section's
   corners, placed inside its bounds so nothing is ever clipped. */
import { heading, ornament, ruled, kmark } from '../../decor.js';

export const name = 'family';

export function mount(root, ctx) {
  const { config, el } = ctx;
  const w = config.wedding, f = w.family;
  if (!f || (!f.bride && !f.groom)) return null;
  const art = config.assets.elements;
  const sides = w.couple.hostSide === 'bride' ? [f.bride, f.groom] : [f.groom, f.bride];

  const house = (s) => s ? el('div', { class: 'house', 'data-reveal': true }, [
    el('p', { class: 'house__label', text: s.label || '' }),
    s.house ? el('p', { class: 'house__name', text: s.house }) : null,
    s.relation ? el('p', { class: 'house__rel', text: s.relation }) : null,   // "Daughter of" / "Son of" (Arshleen & Manbir)
    el('p', { class: 'house__parents' }, [
      el('span', { class: 'house__parent', text: s.parents[0] || '' }),
      s.parents[1] ? el('span', { class: 'house__amp', 'aria-hidden': 'true', text: '&' }) : null,
      s.parents[1] ? el('span', { class: 'house__parent', text: s.parents[1] }) : null,
    ]),
    s.note ? el('p', { class: 'house__note', text: s.note }) : null,
  ]) : null;

  const node = el('section', { class: 'section families', id: name }, [
    art.branch ? ornament(art.branch, 'families__spray families__spray--tl', { 'data-parallax': '0.03' }) : null,
    art.branch ? ornament(art.branch, 'families__spray families__spray--br', { 'data-parallax': '-0.02' }) : null,
    heading(f.heading || 'Our Families', f.sub || ''),
    el('div', { class: 'families__panelWrap', 'data-reveal': true }, [
      art.floral ? ornament(art.floral, 'families__crown') : null,
      ruled(el('div', { class: 'houses' }, [house(sides[0]), el('span', { class: 'houses__rule', 'aria-hidden': 'true' }), house(sides[1])]), 'families__panel'),
    ]),
    /* Gunjot & Kamandeep: the blessings of the elders (late grandparents), names and relations exactly as supplied */
    f.elders && f.elders.people && f.elders.people.length ? el('div', { class: 'elders', 'data-reveal': true }, [
      el('p', { class: 'elders__title', text: f.elders.title || 'Blessings of Elders' }),
      kmark('elders__mark'),
      ...f.elders.people.map((p) => el('p', { class: 'elders__pair' }, [el('span', { class: 'elders__names', text: p.names }), p.relation ? el('span', { class: 'elders__rel', text: '(' + p.relation + ')' }) : null])),
    ]) : null,
  ]);
  root.appendChild(node);
  return node;
}
