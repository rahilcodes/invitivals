/* The Khanda, drawn in fine gold line (the same drawing as the Sikh Heritage Sage design), for the Gurbani page, the
   Groom's page and the closing. It is only ever an ornament that stays whole: never on the seal that breaks. */
import { h } from './util.js';

const KHANDA = '<circle cx="50" cy="58" r="19"/><path d="M50 6 L55 30 L53 72 L47 72 L45 30 Z"/><path d="M50 10 V70" stroke-width="1"/><ellipse cx="50" cy="78" rx="9" ry="3.4"/><path d="M50 81 V92"/><circle cx="50" cy="95" r="3"/><path d="M50 92 C30 90 15 70 21 44 C24 32 32 25 41 22"/><path d="M50 92 C70 90 85 70 79 44 C76 32 68 25 59 22"/>';
let n = 0;
export function khanda() {
  const id = `kg${n++}`;
  const el = h('span', { class: 'khanda', 'aria-hidden': 'true' });
  el.innerHTML = `<svg viewBox="0 0 100 104" fill="none" stroke="url(#${id})" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">`
    + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c99a4b"/><stop offset=".5" stop-color="#8a5a22"/><stop offset="1" stop-color="#b98a3e"/></linearGradient></defs>${KHANDA}</svg>`;
  return el;
}
