/* Prabhdeep & Manpreet — the Sikh invitation on the design of public/dr-snehal-dr-rushikesh-wedding (read only).
   Scroll order: 1 the cover (the client's first-slide picture: Ik Onkar, the occasion, the couple, the date),
   the Gurbani Shabad, the family's invitation, the Bride, the Groom, 2 the date on the parchment, 3 the programme
   cards (each opens its own page with Add to Google Calendar per event and the venue's map), the countdown, Save
   the Date, the closing with the family's contacts. The same file serves both Prabhdeep & Manpreet pages; what
   differs (the Sangeet link: the Sangeet only, one card; the wedding link: three cards; the songs) is in each page's config.js. */
import { config as C } from '../config.js';
import './layout.js';
import { h, observePages } from './util.js';
import { spr, control, pic, butterfly, box } from './page.js';
import { live, sprAt, Page } from './parts.js';
import { art } from './art.js';
import { khanda } from './sikh.js';
import { cover } from './cover.js';
import { OpeningScreen } from './opening.js';
import { AudioControl } from './audio.js';
import { SparkleOverlay } from './sparkle.js';
import { DateReveal } from './date-reveal.js';
import { openDetail, openMaps } from './event-detail.js';
import { gcalHref } from './gcal.js';

const app = document.getElementById('app');
const audio = AudioControl(C.opening);
const sparkle = SparkleOverlay();
const H = C.hero, CP = C.couple;
const pair = `${CP.brideShort} & ${CP.groomShort}`;

/* a gold Khanda in a box of its own, drawn in line (never on anything that breaks or is thrown) */
const khandaAt = (id, delay = 0) => h('div', { class: 's reveal khanda-at', style: { ...box(id), zIndex: 3, '--d': `${delay}s` } }, khanda());

/* ── 1 · the cover ── */
const page1 = Page(1, [
  /* the design's swaying flower sprites over the cover's left flowers (they also hide the soft patch the picture has there) */
  ...(!cover.sprites ? [] : [
    spr('p1-flowers-a', { still: true, motion: 'sway soft', origin: '0% 45%', z: 1 }),
    spr('p1-flowers-b', { still: true, motion: 'sway soft alt', origin: '0% 50%', z: 1 }),
    butterfly('p1-butterfly', { z: 2 }),
  ]),
  live('h-ik', H.ik, { size: 9.5, cls: 'gurmukhi gold-ink', delay: 0.1, lang: 'pa', wrap: false }),
  live('h-eyebrow', H.eyebrow, { size: 2.4, cls: 'serif caps tight deep', delay: 0.3, wrap: false }),
  sprAt('h-rule1', 'p1-rule1', { delay: 0.4 }),
  live('h-bride', H.bride, { size: 6.6, cls: 'name burgundy lines', delay: 0.55, slow: true }),
  live('h-with', '&', { size: 5, cls: 'name soft', delay: 0.7, wrap: false }),
  live('h-groom', H.groom, { size: 6.6, cls: 'name burgundy lines', delay: 0.85, slow: true }),
  sprAt('h-rule2', 'p1-rule1', { delay: 1 }),
  live('h-dates', H.dates, { size: 3.3, cls: 'serif caps bold deep', delay: 1.1, wrap: false }),
  live('h-place', H.place, { size: 2.8, cls: 'serif italic deep', delay: 1.2, wrap: false }),
  h('button', { class: 'hint hint--cover', type: 'button', 'aria-label': 'Scroll to the invitation', onclick: () => pageGurbani.scrollIntoView({ behavior: 'smooth' }) }, h('span', {}, 'Scroll'), h('i')),
], { id: 'page-1' });
page1.style.setProperty('--axis', `${cover.axis}%`);

/* ── the Gurbani Shabad, in the design's gold frame (plate 7) ── */
const pageGurbani = Page(7, [
  khandaAt('g-khanda', 0.15),
  h('div', { class: 's live gurmukhi deep gurbani reveal', lang: 'pa', style: { ...box('g-lines'), zIndex: 3, fontSize: '4.1cqw', '--d': '0.35s' } }, ...C.gurbani.map((l, i) => h('span', { class: i ? '' : 'g-first' }, l))),
  sprAt('g-rule', 'p4-rule', { delay: 0.6 }),
], { id: 'page-gurbani' });

/* ── the family's invitation, on the plain upper wall of plate 8 ── */
const I = C.invite;
const pageInvite = Page(8, [
  live('i-eyebrow', I.eyebrow, { size: 6.2, cls: 'script burgundy', delay: 0.15, wrap: false }),
  khandaAt('i-khanda', 0.3),
  live('i-line', I.line, { size: 3.35, cls: 'serif italic', delay: 0.45 }),
  live('i-bride', CP.bride, { size: 5.6, cls: 'name burgundy', delay: 0.65, slow: true, wrap: false }),
  live('i-with', I.join, { size: 3.2, cls: 'serif italic soft', delay: 0.75, wrap: false }),
  live('i-groom', CP.groom, { size: 5.6, cls: 'name burgundy', delay: 0.85, slow: true, wrap: false }),
], { id: 'page-invite', crop: { bottom: 0.5 } });

/* ── the Bride and the Groom (plate 7, the Groom's mirrored) ── */
const familyPage = (f) => {
  const id = (k) => `fam-${k}`;
  const flip = (k) => { if (!f.mirror) return id(k); const a = art[id(k)], m = `${id(k)}-m`; art[m] = { ...a, x: 100 - a.x - a.w }; return m; };
  const two = f.name.length > 1;
  const p = Page(7, [
    live(flip('label'), f.label, { size: 7.4, cls: 'script burgundy', delay: 0.15, wrap: false }),
    sprAt(flip('rule1'), 'p4-rule', { delay: 0.3 }),
    live(flip(two ? 'name2' : 'name'), f.name, { size: two ? 5.6 : 6.4, cls: 'name burgundy lines', delay: 0.45, slow: true }),
    live(flip(two ? 'parents2' : 'parents'), f.parents, { size: 3.3, cls: 'serif semibold deep lines', delay: 0.6 }),
    f.elders ? sprAt(flip('rule2'), 'p8-heart', { delay: 0.75 }) : khandaAt(flip(two ? 'khanda2' : 'khanda'), 0.75),
    f.elders ? live(flip('elders-k'), f.elders.label, { size: 3.1, cls: 'serif italic soft', delay: 0.85, wrap: false }) : null,
    f.elders ? live(flip('elders'), f.elders.lines, { size: 3.3, cls: 'serif semibold deep lines', delay: 0.95 }) : null,
  ], { id: `page-${f.key}` });
  if (f.mirror) p.classList.add('mirror');
  return p;
};
const familyPages = (C.families || []).map(familyPage);

/* ── 2 · reveal our date (the Sangeet's on the Sangeet link, the Anand Karaj's on the wedding link) ── */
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

/* ── a function's own page (plate 4): title over the arch, the date in the plate's gold frame, the programme in
      one solid card with Add to Google Calendar on every timed row, the venue, and the venue's map ── */
const calTitle = (day, what) => `${day.schedule.length === 1 && day.title !== what ? `${day.title} – ${what}` : what} · ${pair}`;
const schedule = (day) => h('ol', { class: 'timeline' }, ...day.schedule.map(([t, what, note, start]) => h('li', { class: t ? '' : 'no-time' },
  t ? h('time', {}, t) : null, h('span', {}, what, note ? h('em', {}, note) : null),
  start ? h('a', { class: 'gcal', href: gcalHref({ title: calTitle(day, what), start, place: [day.venue, ...day.address].join(' '), details: [`${what} – ${t}`, day.calDetails, `${day.venue}, ${day.address.join(' ')}`, `Map: ${day.mapsUrl}`].filter(Boolean).join('\n') }), target: '_blank', rel: 'noopener', 'aria-label': `Add ${what} (${day.weekday}, ${day.date}, ${t}) to Google Calendar` }, 'Add to Google Calendar') : null)));
const venue = (day) => h('div', { class: 'venue' }, h('p', { class: 'venue-k' }, 'Venue'), h('p', { class: 'venue-name' }, day.venue), day.address.length ? h('p', { class: 'venue-addr' }, ...day.address.flatMap((l, i) => (i ? [h('br'), l] : [l]))) : null);
const actions = (day) => h('div', { class: 'actions' },
  h('div', { class: 'img-wrap' }, openMaps(day, pic('p4-maps', `Open ${day.venue} in Google Maps`))));

const dayPage = (day) => () => Page(4, [
  live('d4-title', day.titleLines || day.title, { size: 3.8, cls: 'serif caps burgundy', delay: 0.15 }),
  day.sub ? live('d4-sub', day.sub, { size: 3, cls: 'serif italic soft', delay: 0.22, wrap: false }) : null,
  sprAt('d4-rule', 'p4-rule', { delay: 0.3 }),
  live('d4-date', day.date, { size: 2.4, cls: 'serif caps deep', delay: 0.45, wrap: false }),
  live('d4-weekday', day.weekday, { size: 2.2, cls: 'serif caps soft', delay: 0.5, wrap: false }),
], { id: `detail-${day.key}`, tall: true, flow: h('div', { class: 'flow reveal', style: { '--d': '0.6s', '--top': '91.8cqw' } },
  h('div', { class: 'panel' }, day.intro ? h('p', { class: 'panel-intro' }, day.intro) : null, schedule(day), venue(day)), actions(day)) });

/* ── 3 · the programme: one card per function, each a button that opens its page ── */
const firstTime = (day) => day.schedule.find(([, , , s]) => s)?.[0] || day.schedule[0][0];
const monthShort = (date) => date.split(' ')[1].slice(0, 3);
const card = (id, day, n, delay) => control(id,
  h('button', { class: 'fn', type: 'button', 'aria-label': `${day.title}${day.sub ? ` (${day.sub})` : ''}, ${day.weekday} ${day.date}: view the programme`, onclick: () => openDetail(day.title, 4, dayPage(day)) },
    h('span', { class: 'fn-day', 'aria-hidden': 'true' }, h('b', {}, day.date.split(' ')[0]), h('small', {}, monthShort(day.date))),
    h('span', { class: 'fn-body' },
      h('small', { class: 'fn-when' }, `${day.weekday} · ${day.date.replace(/ \d{4}$/, '')}`),
      h('b', { class: 'fn-title' }, day.title),
      day.sub ? h('em', { class: 'fn-sub' }, day.sub) : null,
      h('span', { class: 'fn-meta' }, `${firstTime(day)} · ${day.venue}`),
      h('span', { class: 'fn-tap' }, 'Tap to view', h('i', { 'aria-hidden': 'true' }))),
    h('span', { class: 'fn-n', 'aria-hidden': 'true' }, n)),
  { delay, cls: 'fn-wrap', z: 5 });

const page3 = Page(3, [
  spr('p3-flowers-a', { motion: 'sway', origin: '0% 30%', delay: 0.1, z: 2 }),
  spr('p3-flowers-b', { motion: 'sway alt', origin: '0% 50%', delay: 0.2, z: 2 }),
  spr('p3-flowers-c', { motion: 'sway', origin: '0% 50%', delay: 0.3, z: 2 }),
  spr('p3-flowers-d', { motion: 'sway alt', origin: '100% 50%', delay: 0.2, z: 2 }),
  spr('p3-flowers-e', { motion: 'sway', origin: '100% 50%', delay: 0.3, z: 2 }),
  ...C.days.map((day, i) => card(`f-card-${C.days.length}-${i}`, day, ['I', 'II', 'III', 'IV'][i], 0.4 + i * 0.15)),
], { id: 'page-3', crop: C.days.length === 1 ? { bottom: 0.44 } : null });   // one function (the Sangeet link): the page ends under its card

/* ── the countdown (config.wedding: the Sangeet or the Anand Karaj; the plain upper half of plate 8) ── */
const CD = C.countdown, W = C.wedding;
const tiles = h('div', { class: 'cd', id: 'countdown', role: 'timer', 'aria-live': 'off' },
  ...CD.units.map((u) => h('div', {}, h('b', { 'data-u': u[0].toLowerCase() }, '--'), h('span', {}, u))));
const done = h('p', { class: 'cd-done script', hidden: true }, CD.done);
const tray = h('div', { class: 's cd-tray reveal', style: { ...box('c-tray'), zIndex: 5, '--d': '0.6s' } }, tiles, done);
const pageCountdown = Page(8, [
  live('c-title', CD.title, { size: 6.2, cls: 'script burgundy', delay: 0.15 }),
  sprAt('c-rule', 'p4-rule', { delay: 0.3 }),
  tray,
  live('c-date', CD.lines[0], { size: 2.6, cls: 'serif caps deep', delay: 0.8, wrap: false }),
  live('c-weekday', CD.lines[1], { size: 2.6, cls: 'serif italic deep', delay: 0.85, wrap: false }),
], { id: 'page-countdown', crop: { bottom: 0.5 } });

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

/* ── Save the Date (plate 5): config.wedding on Google Calendar and its venue on Google Maps ── */
const SD = C.saveTheDate;
const glyph = (d) => { const i = h('i', { class: 'ico', 'aria-hidden': 'true' }); i.innerHTML = `<svg viewBox="0 0 24 24"><path d="${d}" fill="currentColor"/></svg>`; return i; };
const CAL = 'M7 2h2v2h6V2h2v2h3v18H4V4h3V2zm-1 8v10h12V10H6zm2 2h3v3H8v-3z';
const PIN = 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z';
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
  live('sd-couple', pair, { size: 4.5, cls: 'name burgundy', delay: 0.35, wrap: false }),
  live('sd-names', W.title, { size: 2.25, cls: 'serif caps deep', delay: 0.4, wrap: false }),
  live('sd-venue', W.venue, { size: 2.9, cls: 'serif bold deep', delay: 0.5, wrap: false }),
  live('sd-addr', W.addrShort, { size: 2.4, cls: 'serif soft', delay: 0.55, wrap: false }),
  sdCard,
  sdButton('sd-save', h('a', { class: 'img-btn', href: gcalHref({ title: `${W.title} · ${pair}`, start: W.start, place: [W.venue, ...W.address].join(' '), details: `${W.title} of ${CP.bride} & ${CP.groom} – ${W.time}\n${W.venue}, ${W.address.join(' ')}\nMap: ${W.mapsUrl}` }), target: '_blank', rel: 'noopener', 'aria-label': `Add the ${W.title} to Google Calendar` }, glyph(CAL), h('span', {}, SD.button)), 0.85),
  sdButton('sd-maps', openMaps(W, [glyph(PIN), h('span', {}, SD.maps)]), 0.95),
], { id: 'page-save' });

/* ── the closing, in the family's words, with their contacts (plate 8 from 26 % down) ── */
const Z = C.closing;
const contacts = Z.contacts ? h('div', { class: 's z-contacts reveal', style: { ...box('z-contacts'), zIndex: 5, '--d': '1.1s' } },
  h('p', {}, Z.contacts.label),
  h('div', { class: 'z-people' }, ...Z.contacts.people.map((p) => h('a', { href: `tel:${p.tel}`, 'aria-label': `Call ${p.name}, ${p.label}` }, h('b', {}, p.name), h('span', {}, p.label))))) : null;
const pageClosing = Page(8, [
  h('div', { class: 's z-panel reveal', style: { ...box('z-panel'), zIndex: 2, '--d': '0.1s' }, 'aria-hidden': 'true' }),
  live('z-title', Z.title, { size: 4.4, cls: 'serif caps burgundy', delay: 0.2 }),
  sprAt('z-rule', 'p8-rule', { delay: 0.5 }),
  live('z-lines', Z.lines, { size: 3.1, cls: 'serif italic', delay: 0.65 }),
  live('z-sign', Z.signoff, { size: 4.6, cls: 'script burgundy', delay: 0.8, wrap: false }),
  live('z-date', Z.date, { size: 2.5, cls: 'serif caps soft', delay: 0.9, wrap: false }),
  khandaAt('z-khanda', 1),
  contacts,
  h('a', { class: 'created', href: 'https://invitivals.com/', target: '_blank', rel: 'noopener' }, 'Created by ', h('b', {}, 'INVITIVALS')),
], { id: 'page-closing', crop: { top: 0.26 } });

const invitation = h('main', { class: 'invitation column', id: 'invitation' }, page1, pageGurbani, pageInvite, ...familyPages, page2, page3, pageCountdown, pageSave, pageClosing);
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
