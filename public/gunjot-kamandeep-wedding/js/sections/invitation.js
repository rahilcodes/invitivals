/* The blessing and the invitation: the title lines, Ik Onkar, the courtyard
   held inside a sandstone arch with the floral crown and the Gurbani written
   into its sky, the family's own words in their language on a ruled panel, then
   the invitation. A common invitation: no guest name anywhere. */
import { kmark, ornament, khanda, ruled } from '../../decor.js';

export const name = 'invitation';

export function mount(root, ctx) {
  const { config, el } = ctx;
  const w = config.wedding, inv = w.invitation;
  if (!inv) return null;
  const art = config.assets.elements;
  const ik = w.invocation, q = inv.quote;

  const scene = el('div', { class: 'arch', 'data-reveal': true }, [
    art.floral ? ornament(art.floral, 'arch__crown') : null,
    el('div', { class: 'arch__frame' }, [
      el('img', { class: 'arch__img', src: config.assets.backgrounds.ceremony, alt: 'The courtyard framed by carved pillars at golden hour', loading: 'lazy', decoding: 'async', 'data-parallax': '-0.03' }),
      q && q.lines ? el('blockquote', { class: 'arch__sky' + (q.ref ? ' arch__sky--gurbani' : ''), lang: q.lang || null }, [
        kmark('arch__mark'),
        el('p', { class: 'arch__text' }, q.lines.map((l) => el('span', { class: 'arch__line', text: l }))),
        q.source ? el('cite', { class: 'arch__src', text: q.source }) : null,
        q.ref ? el('small', { class: 'arch__ref', text: q.ref }) : null,
      ]) : null,
    ]),
  ]);

  const node = el('section', { class: 'section blessing', id: name }, [
    inv.title ? el('p', { class: 'blessing__title', 'data-reveal': true, html: [].concat(inv.title).map(esc).join('<br>') }) : null,
    ik ? el('p', { class: 'blessing__ik', 'data-reveal': true, lang: 'pa' }, [ik.text, el('small', { text: ik.meaning })]) : null,
    scene,
    inv.lines && inv.lines.length ? el('div', { 'data-reveal': true }, [ruled(el('div', { class: 'words__lines' + (inv.linesLang ? ' words__lines--' + inv.linesLang : ''), lang: inv.linesLang || null }, inv.lines.map((l) => el('p', { text: l }))), 'words')]) : null,
    el('div', { class: 'invite' }, [
      el('div', { 'data-reveal': true }, [khanda('invite__khanda')]),
      inv.eyebrow ? el('p', { class: 'invite__eyebrow', 'data-reveal': true, html: [].concat(inv.eyebrow).map(esc).join('<br>') }) : null,
      inv.line ? el('p', { class: 'invite__line', 'data-reveal': true, text: inv.line }) : null,
      /* who the invitation is from (Arshleen & Manbir: the bride's parents, as on the family's own invitation) */
      inv.from ? el('div', { class: 'invite__from', 'data-reveal': true }, [
        el('p', { class: 'invite__eyebrow', text: inv.from.label || 'Invitation From' }),
        el('p', { class: 'invite__fromNames' }, inv.from.lines.map((l) => el('span', { text: l }))),
      ]) : null,
    ]),
  ]);
  root.appendChild(node);
  return node;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
