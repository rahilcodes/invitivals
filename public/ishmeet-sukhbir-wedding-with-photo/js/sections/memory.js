/* "These kids are getting married." (client, 7 Dec 2026: the photo link only). The couple's childhood photo, taken
   from the client's own poster, shown as a mounted print with its words set in the page's type: a script line with a
   heart, then the capitals. As it scrolls into view the print develops — from a pale, warm wash into full colour —
   while it drops into place at a slight angle; a soft sheen crosses it once, and the photo then breathes very slowly.
   Guests who prefer less motion see the finished print at once. */
export const name = 'memory';

const HEART = '<svg viewBox="0 0 32 28" aria-hidden="true" class="mem__heart"><path d="M16 26.5C9 21.3 2.5 16.4 2.5 9.4 2.5 5.3 5.6 2.5 9.2 2.5c2.9 0 5.2 1.7 6.8 4.3 1.6-2.6 3.9-4.3 6.8-4.3 3.6 0 6.7 2.8 6.7 6.9 0 7-6.5 11.9-13.5 17.1z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

export function mount(root, ctx) {
  const { config, el } = ctx;
  const m = config.wedding.memory;
  if (!m || !m.image) return null;
  const [a, b] = m.script || ['these', 'kids'];
  const photo = el('img', { class: 'mem__img', src: m.image, alt: m.alt || '', loading: 'lazy', decoding: 'async', width: '812', height: '904' });
  const print = el('figure', { class: 'mem__print' }, [
    el('div', { class: 'mem__photo' }, [photo, el('span', { class: 'mem__sheen', 'aria-hidden': 'true' })]),
    ['tl', 'tr', 'bl', 'br'].map((c) => el('i', { class: 'mem__corner mem__corner--' + c, 'aria-hidden': 'true' })),
    m.caption ? el('figcaption', { class: 'mem__caption', text: m.caption }) : null,
  ].flat().filter(Boolean));
  const node = el('section', { class: 'section mem', id: name, 'aria-label': [a, b, m.line].join(' ') }, [
    el('header', { class: 'mem__head', 'data-reveal': true }, [
      el('p', { class: 'mem__script', html: `<span>${a}</span>${HEART}<span>${b}</span>` }),
      el('p', { class: 'mem__line', text: m.line || 'are getting married.' }),
    ]),
    el('div', { class: 'mem__stage' }, [print]),
  ]);
  root.appendChild(node);

  /* develop the print once it is well in view (its own observer: the effect needs a later trigger than the reveals) */
  const done = () => print.classList.add('is-developed');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { print.classList.add('is-still'); done(); }
  else {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); requestAnimationFrame(done); }
    }, { threshold: 0.35 });
    io.observe(print);
  }
  return node;
}
