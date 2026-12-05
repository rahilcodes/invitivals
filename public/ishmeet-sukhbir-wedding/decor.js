/* Decorative components for the Heritage Courtyard invitation: line icons and the
   Khanda in deep brass, the page frame and its corner ornaments, section
   furniture, the couple's emblem, carved-frame photographs, the pack's ornaments
   used whole. Every function returns a DOM node. */
import { el } from './js/util.js';

/* one shared deep-brass gradient for every line icon (stroke="url(#foil)"): dark enough to read
   on ivory. User-space units so a straight line (the minus) keeps a bounding box. */
export const goldDefs = () => el('div', { 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden', html:
  '<svg width="0" height="0"><defs><linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="48" y2="48">'
  + '<stop offset="0" stop-color="#6b4f1f"/><stop offset=".4" stop-color="#8d6a2f"/><stop offset=".6" stop-color="#a98340"/><stop offset="1" stop-color="#6b4f1f"/>'
  + '</linearGradient></defs></svg>' });

const svg = (body, vb, cls, sw = 1.5) => el('span', { class: 'svgwrap', html: '<svg class="' + cls + '" viewBox="' + vb + '" fill="none" stroke="url(#foil)" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>' }).firstChild;

const KHANDA = '<circle cx="50" cy="58" r="19"/><path d="M50 6 L55 30 L53 72 L47 72 L45 30 Z"/><path d="M50 10 V70" stroke-width="1"/><ellipse cx="50" cy="78" rx="9" ry="3.4"/><path d="M50 81 V92"/><circle cx="50" cy="95" r="3"/><path d="M50 92 C30 90 15 70 21 44 C24 32 32 25 41 22"/><path d="M50 92 C70 90 85 70 79 44 C76 32 68 25 59 22"/>';
export const khanda = (cls = '') => el('span', { class: 'khanda ' + cls, 'aria-hidden': 'true' }, [svg(KHANDA, '0 0 100 104', 'ico ico-khanda', 1.8)]);
export const kmark = (cls = '') => el('div', { class: 'kmark ' + cls, 'aria-hidden': 'true' }, [el('i'), svg(KHANDA, '0 0 100 104', 'ico ico-kmark', 2.4), el('i')]);

const ICONS = {
  pin: '<path d="M24 43s-12-13-12-22a12 12 0 0124 0c0 9-12 22-12 22z"/><circle cx="24" cy="21" r="4.5"/>',
  directions: '<path d="M24 5l19 19-19 19L5 24z"/><path d="M18 27v-5h9"/><path d="M24 19l3 3-3 3"/>',
  calendar: '<rect x="7" y="10" width="34" height="31" rx="2"/><path d="M7 18h34M15 6v8M33 6v8"/><path d="M14 25h6M21 25h6M28 25h6M14 32h6M21 32h6"/>',
  download: '<path d="M24 7v24"/><path d="M15 22l9 9 9-9"/><path d="M9 38h30"/>',
  clock: '<circle cx="24" cy="24" r="17"/><path d="M24 13v11l8 5"/>',
  send: '<path d="M42 6L6 21l14 6 6 14z"/><path d="M42 6L20 27"/>',
  music: '<path d="M18 36V12l20-5v24"/><circle cx="13" cy="36" r="5"/><circle cx="33" cy="31" r="5"/>',
  check: '<path d="M10 25l9 9 19-21"/>',
  faith: '<circle cx="24" cy="27" r="9"/><path d="M24 6 L26.5 16 L25.5 36 L22.5 36 L21.5 16 Z"/><path d="M24 40 C14 39 8 29 11 18M24 40 C34 39 40 29 37 18" stroke-width="1"/>',
  copy: '<rect x="15" y="15" width="24" height="26" rx="2"/><path d="M33 15V9a2 2 0 00-2-2H11a2 2 0 00-2 2v22a2 2 0 002 2h4"/>',
  whatsapp: '<path d="M8 41l2.5-8A17 17 0 1117 39z"/><path d="M18 16c-1 1-2 3-1 6 2 5 6 9 11 10 3 1 4 0 5-1l1-3-4-2-2 2c-3-1-6-4-7-7l2-2-2-4z"/>',
  up: '<path d="M12 28l12-12 12 12"/>',
  down: '<path d="M12 20l12 12 12-12"/>',
  plus: '<path d="M24 14v20M14 24h20"/>',
  minus: '<path d="M14 24h20"/>',
  close: '<path d="M12 12l24 24M36 12L12 36"/>',
  photos: '<rect x="6" y="12" width="36" height="28" rx="2"/><path d="M6 33l10-9 8 7 6-5 12 10"/><circle cx="33" cy="20" r="3"/>',
  hand: '<path d="M20 26V10a3 3 0 016 0v12"/><path d="M26 22v-4a3 3 0 016 0v6"/><path d="M32 24v-2a3 3 0 016 0v10c0 7-5 12-12 12h-2c-5 0-8-2-11-6l-6-8a3 3 0 015-3l4 4V14a3 3 0 016 0"/>',
  /* chapter emblems */
  dhol: '<ellipse cx="12" cy="24" rx="5" ry="11"/><ellipse cx="36" cy="24" rx="5" ry="11"/><path d="M12 13h24M12 35h24"/><path d="M18 14l6 20M24 14l6 20M30 14l-6 20M18 34l6-20" stroke-width="1"/><path d="M38 8l6 6M44 8l-6 6" stroke-width="1.2"/>',
  laavan: '<circle cx="24" cy="26" r="10"/><path d="M24 7 L26.5 17 L25.5 36 L22.5 36 L21.5 17 Z"/><path d="M24 40 C14 39 8 29 11 18M24 40 C34 39 40 29 37 18" stroke-width="1"/><circle cx="24" cy="43" r="1.6"/>',
  lantern: '<path d="M24 5v4M18 9h12l2 4H16z"/><path d="M16 13l-3 14c0 4 5 8 11 8s11-4 11-8l-3-14"/><path d="M24 13v22M17 20h14" stroke-width="1"/><path d="M19 35l-2 6h14l-2-6"/>',
  hall: '<path d="M24 5v3m-1 1.4a1 1 0 1 0 2 0a1 1 0 1 0-2 0"/><path d="M16.5 16c0-4 3.2-6.4 7.5-7 4.3.6 7.5 3 7.5 7"/><path d="M8 16h32M8 19.5h32"/><path d="M9.5 19.5V39M38.5 19.5V39"/><path d="M20 39v-8.5a4 4 0 0 1 8 0V39"/><path d="M6 39h36"/>',
  heart: '<path d="M24 40S7 29 7 17a9 9 0 0117-4 9 9 0 0117 4c0 12-17 23-17 23z"/>',
};
export const icon = (name, cls = 'ico') => svg(ICONS[name] || ICONS.pin, '0 0 48 48', cls);

/* ── the page frame: thin double lines around the viewport with carved corners ── */
const CORNER = '<path d="M2 40 V12 Q2 2 12 2 H40" /><path d="M8 40 V14 Q8 8 14 8 H40" stroke-width="1"/><path d="M2 2 l9 9" stroke-width="1"/><circle cx="14" cy="14" r="1.6"/><path d="M20 8 q6 0 10 -4 M8 20 q0 6 -4 10" stroke-width="1"/>';
export const pageFrame = () => el('div', { class: 'pframe', 'aria-hidden': 'true' }, ['tl', 'tr', 'bl', 'br'].map((c) => el('span', { class: 'pframe__corner pframe__corner--' + c }, [svg(CORNER, '0 0 44 44', 'ico ico-corner', 1.3)])));

/* a ruled panel: thin double rule with corner marks */
export const ruled = (children, cls = '') => el('div', { class: 'ruled ' + cls }, [
  el('span', { class: 'ruled__c ruled__c--tl' }), el('span', { class: 'ruled__c ruled__c--tr' }), el('span', { class: 'ruled__c ruled__c--bl' }), el('span', { class: 'ruled__c ruled__c--br' }),
  ...[].concat(children),
]);

/* ── the pack's ornaments ── */
export const divider = (src, cls = '') => el('img', { class: 'divider ' + cls, src, alt: '', loading: 'lazy', decoding: 'async' });
export const ornament = (src, cls = '', attrs = {}) => el('div', Object.assign({ class: 'orn ' + cls, 'aria-hidden': 'true' }, attrs), [el('img', { src, alt: '', loading: attrs.eager ? null : 'lazy', decoding: 'async' })]);

/* ── section furniture ── */
export const heading = (title, sub = '', { tag = 'h2', eyebrow = '', id } = {}) => el('header', { class: 'sec-head', 'data-reveal': true }, [
  eyebrow ? el('p', { class: 'eyebrow', text: eyebrow }) : null,
  el(tag, { class: 'sec-title', id, text: title }),
  kmark('head-mark'),
  sub ? el('p', { class: 'sec-sub', text: sub }) : null,
]);

export const detailRow = (name, main, sub = '') => el('div', { class: 'drow' }, [
  icon(name, 'ico ico-row'),
  el('div', {}, [el('span', { class: 'd-main', text: main }), sub ? el('span', { class: 'd-sub', text: sub }) : null]),
]);

export const button = ({ label, icon: ic, href, id, cls = 'btn--primary', onclick, attrs = {} }) => {
  const inner = [ic ? icon(ic, 'ico ico-btn') : null, el('span', { text: label })];
  return href
    ? el('a', Object.assign({ class: 'btn ' + cls, href, id, target: '_blank', rel: 'noopener' }, attrs), inner)
    : el('button', Object.assign({ class: 'btn ' + cls, type: 'button', id, onclick }, attrs), inner);
};

/* ── the couple's emblem: initials in the serif inside a double ring, diamond marks on
   the compass points, an ampersand between; laid out in SVG units so it centres at any size ── */
export const emblem = (a, b, { cls = '', label = '' } = {}) => {
  const d = (x, y) => '<path d="M' + x + ' ' + (y - 5) + ' l3.2 5 -3.2 5 -3.2 -5 z"/>';
  const body =
    '<circle cx="100" cy="100" r="92"/>'
    + '<circle cx="100" cy="100" r="84" stroke-width=".9" stroke-dasharray="1 3.2"/>'
    + '<circle cx="100" cy="100" r="78" stroke-width=".6"/>'
    + d(100, 8) + d(100, 192) + d(8, 100) + d(192, 100)
    + '<text x="66" y="112" text-anchor="middle" class="emblem__letter">' + esc(a) + '</text>'
    + '<text x="134" y="112" text-anchor="middle" class="emblem__letter">' + esc(b) + '</text>'
    + '<text x="100" y="106" text-anchor="middle" class="emblem__amp">&amp;</text>'
    + '<path d="M62 140 h76" stroke-width=".8"/><path d="M96 140 l4 -3 4 3 -4 3 z" stroke-width=".8"/>'
    + '<path d="M62 60 h76" stroke-width=".8"/><path d="M96 60 l4 -3 4 3 -4 3 z" stroke-width=".8"/>';
  return el('div', { class: 'emblem ' + cls, role: 'img', 'aria-label': label || (a + ' and ' + b), html:
    '<svg viewBox="0 0 200 200" fill="none" stroke="url(#foil)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>' });
};


export const scrollCue = (href, label = 'Scroll') => el('a', { class: 'scroll-cue', href, 'aria-label': 'Scroll to the invitation' }, [el('span', { text: label }), el('i')]);

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
