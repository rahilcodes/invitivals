/* Jitendar & Neha (9 – 10 February 2027, Hotel Shree Maruti, Gandhidham): a separate copy of the Dr. Snehal &
   Dr. Rushikesh design (never edited for this). Scroll order: 1 the invitation, 2 the date, 3 our functions (two
   days, each opening its own page), the countdown, Save the Date, our memories (the couple's four photographs),
   the little ones' Mamu page, RSVP, the closing. Every function has its own Add to Google Calendar link. */
import { config as C } from '../config.js';
import './layout.js';
import { h, observePages } from './util.js';
import { spr, control, pic, butterfly, box } from './page.js';
import { live, sprAt, Page } from './parts.js';
import { OpeningScreen } from './opening.js';
import { AudioControl } from './audio.js';
import { SparkleOverlay } from './sparkle.js';
import { DateReveal } from './date-reveal.js';
import { openDetail, openMaps } from './event-detail.js';
import { gcalHref } from './gcal.js';
import { Memories } from './memories.js';

const app = document.getElementById('app');
const audio = AudioControl(C.opening);
const sparkle = SparkleOverlay();
const H = C.hero, W = C.wedding;
const COUPLE = `${C.couple.groom} & ${C.couple.bride}`;
const PLACE = `${W.venue}, ${W.address.join(' ')}`;

/* ── 1 · the invitation: Ganesha, the shloka, the blessing, the couple with their parents ── */
const page1 = Page(1, [
  spr('p1-flowers-a', { still: true, motion: 'sway soft', origin: '0% 45%', z: 1 }),
  spr('p1-flowers-b', { still: true, motion: 'sway soft alt', origin: '0% 50%', z: 1 }),
  butterfly('p1-butterfly', { z: 2 }),
  h('div', { class: 's reveal', style: { ...box('h-ganesha'), zIndex: 3, '--d': '0.1s' } }, h('img', { src: H.ganesha, alt: 'Lord Ganesha', decoding: 'async', draggable: 'false' })),
  live('h-hindi', H.hindi, { size: 2.3, cls: 'deva burgundy', delay: 0.25, lang: 'sa', wrap: false }),
  sprAt('h-rule1', 'p1-rule1', { delay: 0.4 }),
  live('h-bless-k', H.blessings.label, { size: 2.3, cls: 'serif caps soft', delay: 0.5, wrap: false }),
  live('h-bless', H.blessings.lines, { size: 2.85, cls: 'serif semibold deep lines', delay: 0.58, wrap: false }),
  live('h-groom', H.groom.name, { size: 7.4, cls: 'name burgundy', delay: 0.7, slow: true, wrap: false }),
  live('h-groom-par', H.groom.parents, { size: 2.4, cls: 'serif semibold deep', delay: 0.8, wrap: false }),
  live('h-with', H.with, { size: 4.4, cls: 'name soft', delay: 0.88, wrap: false }),
  live('h-bride', H.bride.name, { size: 7.4, cls: 'name burgundy', delay: 0.96, slow: true, wrap: false }),
  live('h-bride-par', H.bride.parents, { size: 2.4, cls: 'serif semibold deep', delay: 1.06, wrap: false }),
  sprAt('h-rule2', 'p1-rule1', { delay: 1.12 }),
  live('h-dates', H.dates, { size: 3.3, cls: 'serif caps bold deep', delay: 1.2, wrap: false }),
  live('h-place', H.place, { size: 2.8, cls: 'serif italic', delay: 1.28, wrap: false }),
  h('div', { class: 'hint', 'aria-hidden': 'true' }, h('span', {}, 'Scroll'), h('i')),
], { id: 'page-1' });

/* ── 2 · reveal our date ── */
const page2 = Page(2, [
  spr('p2-flowers-a', { still: true, motion: 'sway soft', origin: '0% 45%', z: 1 }),
  spr('p2-flowers-b', { still: true, motion: 'sway soft alt', origin: '100% 20%', z: 1 }),
  spr('p2-flowers-c', { still: true, motion: 'sway soft alt', origin: '0% 60%', z: 1 }),
  spr('p2-flowers-d', { still: true, motion: 'sway soft', origin: '100% 60%', z: 1 }),
  butterfly('p2-butterfly-a', { z: 2 }),
  butterfly('p2-butterfly-b', { z: 2 }),
  spr('p2-title', { delay: 0.2, alt: 'Reveal Our Date' }),
  spr('p2-rule', { delay: 0.45 }),
  spr('p2-click', { delay: 0.6, alt: 'Click the button' }),
  ...DateReveal(C.date),
], { id: 'page-2' });

/* ── the two days: detail views on plate 4 (title over the arch, the date in its gold frame, the programme in
      one solid card below; the wedding's day ends with the venue's map button) ── */
const rowCal = (day, [t, what, note, start, atVenue]) => gcalHref({
  title: `${what} · ${COUPLE}`, start, place: atVenue ? PLACE : '',
  details: [`${what} – ${t}, ${day.weekday} ${day.date}`, note, `${day.title}`, atVenue ? `Map: ${W.mapsUrl}` : ''].filter(Boolean).join('\n'),
});
const schedule = (day) => h('ol', { class: 'timeline' }, ...day.schedule.map((row) => {
  const [t, what, note, , atVenue] = row;
  return h('li', {}, h('time', {}, t), h('span', {}, what, note ? h('em', {}, note) : null, atVenue ? h('em', { class: 'at' }, `${W.venue}, Gandhidham`) : null),
    h('a', { class: 'gcal', href: rowCal(day, row), target: '_blank', rel: 'noopener', 'aria-label': `Add ${what} to Google Calendar` }, 'Add to Google Calendar'));
}));
const atVenue = (day) => day.schedule.some((r) => r[4]);
const actions = (day) => (atVenue(day) ? h('div', { class: 'actions' },
  h('div', { class: 'img-wrap' }, openMaps(W, pic('p4-maps', `Open ${W.venue} in Google Maps`)))) : null);

const dayPage = (day) => () => Page(4, [
  live('d4-title', day.titleLines || day.title, { size: 3.8, cls: 'serif caps burgundy', delay: 0.15 }),
  sprAt('d4-rule', 'p4-rule', { delay: 0.3 }),
  live('d4-date', day.date, { size: 2.4, cls: 'serif caps deep', delay: 0.45, wrap: false }),
  live('d4-weekday', day.weekday, { size: 2.2, cls: 'serif caps soft', delay: 0.5, wrap: false }),
], { id: `detail-${day.key}`, tall: true, flow: h('div', { class: 'flow reveal', style: { '--d': '0.6s', '--top': '91.8cqw' } },
  h('div', { class: 'panel' }, schedule(day)), actions(day)) });

/* ── 3 · our functions: the two days as two cards, each listing its four functions with their times; a tap
      opens the day with a calendar link for every function ── */
const card = (id, day, n, delay) => control(id,
  h('button', { class: 'fn fn-big', type: 'button', 'aria-label': `${day.title}, ${day.weekday} ${day.date}: ${day.schedule.map(([t, w]) => `${w} at ${t}`).join(', ')}. View the programme`, onclick: () => openDetail(day.title, 4, dayPage(day)) },
    h('span', { class: 'fn-day', 'aria-hidden': 'true' }, h('b', {}, day.date.split(' ')[0]), h('small', {}, day.date.split(' ')[1].slice(0, 3))),
    h('span', { class: 'fn-body' },
      h('small', { class: 'fn-when' }, `${day.weekday} · ${day.date}`),
      h('b', { class: 'fn-title' }, day.title),
      h('span', { class: 'fn-list' }, ...day.schedule.map(([t, what, note]) => h('span', { class: 'fn-row' },
        h('span', { class: 'fn-t' }, t), h('span', { class: 'fn-w' }, what, note ? h('i', {}, note) : null)))),
      h('span', { class: 'fn-tap' }, 'Tap to view', h('i', { 'aria-hidden': 'true' }))),
    h('span', { class: 'fn-n', 'aria-hidden': 'true' }, n)),
  { delay, cls: 'fn-wrap', z: 5 });

const page3 = Page(3, [
  spr('p3-flowers-a', { motion: 'sway', origin: '0% 30%', delay: 0.1, z: 2 }),
  spr('p3-flowers-b', { motion: 'sway alt', origin: '0% 50%', delay: 0.2, z: 2 }),
  spr('p3-flowers-c', { motion: 'sway', origin: '0% 50%', delay: 0.3, z: 2 }),
  spr('p3-flowers-d', { motion: 'sway alt', origin: '100% 50%', delay: 0.2, z: 2 }),
  spr('p3-flowers-e', { motion: 'sway', origin: '100% 50%', delay: 0.3, z: 2 }),
  ...C.days.map((day, i) => card(`f-card-${'ab'[i]}`, day, ['I', 'II'][i], 0.4 + i * 0.2)),
], { id: 'page-3' });

/* ── the countdown: the plain upper half of plate 8, four light tiles ── */
const CD = C.countdown;
const tiles = h('div', { class: 'cd', id: 'countdown', role: 'timer', 'aria-live': 'off' },
  ...CD.units.map((u) => h('div', {}, h('b', { 'data-u': u[0].toLowerCase() }, '--'), h('span', {}, u))));
const done = h('p', { class: 'cd-done script', hidden: true }, CD.done);
const tray = h('div', { class: 's cd-tray reveal', style: { ...box('c-tray'), zIndex: 5, '--d': '0.6s' } }, tiles, done);
const pageCountdown = Page(8, [
  live('c-title', CD.title, { size: 7, cls: 'script burgundy', delay: 0.15 }),
  sprAt('c-rule', 'p4-rule', { delay: 0.3 }),
  live('c-lines', CD.lines, { size: 2.7, cls: 'serif italic', delay: 0.45 }),
  tray,
  live('c-date', W.dateLine, { size: 2.6, cls: 'serif caps deep', delay: 0.8, wrap: false }),
  live('c-weekday', `${W.weekday} · ${W.time}`, { size: 2.1, cls: 'serif caps tight soft', delay: 0.85, wrap: false }),
], { id: 'page-countdown', crop: { bottom: 0.5 } });

/* the countdown: worked out every second from the real moment, never below zero */
(() => {
  const target = new Date(W.start).getTime();
  const cell = (u) => tiles.querySelector(`[data-u="${u}"]`);
  const D = cell('d'), Hh = cell('h'), M = cell('m'), S = cell('s');
  const pad = (n) => String(n).padStart(2, '0');
  let timer = 0;
  const tick = () => {
    const left = Math.max(0, Math.floor((target - Date.now()) / 1000));
    if (left === 0) { clearInterval(timer); tiles.hidden = true; done.hidden = false; return; }
    D.textContent = Math.floor(left / 86400); Hh.textContent = pad(Math.floor(left / 3600) % 24);
    M.textContent = pad(Math.floor(left / 60) % 60); S.textContent = pad(left % 60);
  };
  tick(); timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
})();

/* ── Save the Date (plate 5): the title in the arch, the couple, the wedding, the venue and its address; the
      date and time card; the wedding on Google Calendar and the venue on Google Maps ── */
const SD = C.saveTheDate;
const glyph = (d) => { const i = h('i', { class: 'ico', 'aria-hidden': 'true' }); i.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}" fill="currentColor"/></svg>`; return i; };
const CAL = 'M7 2h2v2h6V2h2v2h3v18H4V4h3V2zm-1 8v10h12V10H6zm2 2h3v3H8v-3z';
const PIN = 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z';
const PHONE = 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1L6.6 10.8z';
const sdCard = h('div', { class: 's sd-card reveal', style: { ...box('sd-card'), zIndex: 5, '--d': '0.6s' } },
  h('small', {}, SD.labels[0]), h('b', {}, `${W.weekday}, ${W.dateLine}`),
  h('i', { class: 'sd-rule', 'aria-hidden': 'true' }),
  h('small', {}, SD.labels[1]), h('b', {}, W.time));
const sdButton = (id, node, delay) => { node.classList.add('sd-btn'); return control(id, node, { delay, z: 6 }); };
const pageSave = Page(5, [
  spr('p5-lantern-a', { still: true, motion: 'sway hang', origin: '50% 0%', z: 2 }),
  spr('p5-lantern-b', { still: true, motion: 'sway hang alt', origin: '50% 0%', z: 2 }),
  spr('p5-lantern-c', { still: true, motion: 'sway hang', origin: '50% 0%', z: 2 }),
  butterfly('p5-butterfly-a', { z: 3 }),
  butterfly('p5-butterfly-b', { z: 3 }),
  butterfly('p5-butterfly-c', { z: 3 }),
  live('sd-title', SD.title, { size: 8.6, cls: 'script burgundy', delay: 0.15, wrap: false }),
  sprAt('sd-rule', 'p4-rule', { delay: 0.3 }),
  live('sd-couple', COUPLE, { size: 4.5, cls: 'name burgundy', delay: 0.35, wrap: false }),
  live('sd-names', W.title, { size: 2.25, cls: 'serif caps deep', delay: 0.4, wrap: false }),
  live('sd-venue', W.venue, { size: 2.9, cls: 'serif bold deep', delay: 0.5, wrap: false }),
  live('sd-addr', W.address, { size: 2.25, cls: 'serif soft lines', delay: 0.55, wrap: false }),
  sdCard,
  sdButton('sd-save', h('a', { class: 'img-btn', href: gcalHref({ title: SD.calendarTitle, start: W.start, place: PLACE, details: `${W.title} – ${W.time}, ${W.weekday} ${W.dateLine}\n${W.venue}, ${W.address.join(' ')}\nMap: ${W.mapsUrl}` }), target: '_blank', rel: 'noopener', 'aria-label': `Add the wedding of ${COUPLE} to Google Calendar` }, glyph(CAL), h('span', {}, SD.button)), 0.85),
  sdButton('sd-maps', openMaps(W, [glyph(PIN), h('span', {}, SD.maps)]), 0.95),
], { id: 'page-save' });

/* ── Our Memories (plate 8, whole): the couple's four photographs ── */
const MM = C.memories;
const pageMemories = Page(8, [
  live('m-title', MM.title, { size: 8.2, cls: 'script burgundy', delay: 0.15, wrap: false }),
  sprAt('m-rule', 'p4-rule', { delay: 0.3 }),
  Memories(MM.photos, box('m-grid')),
  live('m-hint', MM.hint, { size: 2.05, cls: 'serif caps soft hint-pill', delay: 1.1, wrap: false }),
], { id: 'page-memories' });

/* ── the little ones' page (plate 7): Mamu, from Ruhani & Ekansh ── */
const K = C.mamu;
const pageMamu = Page(7, [
  live('k-title', K.title, { size: 7, cls: 'script burgundy', delay: 0.15, wrap: false }),
  sprAt('k-rule1', 'p4-rule', { delay: 0.3 }),
  live('k-lines', K.lines, { size: 3.5, cls: 'serif italic deep lines', delay: 0.45, wrap: false }),
  sprAt('k-heart', 'p8-heart', { delay: 0.65 }),
  live('k-from', K.from, { size: 3.0, cls: 'serif italic soft', delay: 0.75, wrap: false }),
  live('k-names', K.names, { size: 5.3, cls: 'name burgundy', delay: 0.85, slow: true, wrap: false }),
], { id: 'page-mamu' });

/* ── RSVP (plate 7, mirrored): the two hosts, one number as a call link, the special request, the welcome ── */
const R = C.rsvp;
const pageRsvp = Page(7, [
  live('r-title', R.title, { size: 7.4, cls: 'script burgundy', delay: 0.15, wrap: false }),
  sprAt('r-rule1', 'p4-rule', { delay: 0.3 }),
  live('r-names', R.names, { size: 3.6, cls: 'serif semibold deep lines', delay: 0.42, wrap: false }),
  control('r-call', h('a', { class: 'call-btn', href: `tel:+91${R.phone}`, 'aria-label': `Call ${R.names.join(' or ')} on ${R.phone}` }, glyph(PHONE), h('span', {}, R.phone)), { delay: 0.55, z: 6 }),
  sprAt('r-heart', 'p8-heart', { delay: 0.65 }),
  live('r-special-k', R.special.label, { size: 2.6, cls: 'serif caps soft', delay: 0.75, wrap: false }),
  live('r-special', R.special.names, { size: 3.7, cls: 'name burgundy', delay: 0.85, wrap: false }),
  live('r-welcome', R.welcome, { size: 3.4, cls: 'serif italic deep lines', delay: 0.95, wrap: false }),
], { id: 'page-rsvp' });
pageRsvp.classList.add('mirror');

/* ── the closing (the plate's empty top is cut) ── */
const Z = C.closing;
const pageClosing = Page(8, [
  live('z-title', Z.title, { size: 4.4, cls: 'serif caps burgundy', delay: 0.2 }),
  sprAt('z-rule', 'p8-rule', { delay: 0.5 }),
  live('z-lines', Z.lines, { size: 3.6, cls: 'serif italic', delay: 0.65, wrap: false }),
  sprAt('z-heart', 'p8-heart', { delay: 0.95 }),
  h('a', { class: 'created', href: 'https://invitivals.com/', target: '_blank', rel: 'noopener' }, 'Created by ', h('b', {}, 'INVITIVALS')),
], { id: 'page-closing', crop: { top: 0.26 } });

const invitation = h('main', { class: 'invitation column', id: 'invitation' }, page1, page2, page3, pageCountdown, pageSave, pageMemories, pageMamu, pageRsvp, pageClosing);
app.append(invitation);

OpeningScreen(C.opening, {
  audio,
  onStart() { invitation.classList.add('shown'); },
  onOpened() {
    sparkle.show();
    observePages(invitation);
    window.scrollTo(0, 0);
  },
});
