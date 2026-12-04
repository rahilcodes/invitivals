#!/usr/bin/env node
/* Siddhi & Yash — wedding invitation (client brief 2026-12-03) at /siddhi-yash-wedding/, on the design the client chose:
   the Lokesh & Akansha page (public/lokesh-akansha-wedding), which is only ever READ here. Same engine and approach as
   tools/deepanshu-anushia-wedding.mjs (also only read).

   Build (in this order):
     node tools/siddhi-yash-wedding.mjs init        papers, ornaments, stylesheet, page script, song (from the reference),
                                                    the client's logo and couple photograph
     SLUG=siddhi-yash-wedding MARK=ys node tools/saicharan-lakshmi-cl.mjs                   the envelope's seal + el/ys-logo.webp
     SLUG=siddhi-yash-wedding MARK=ys FFMPEG=… node tools/saicharan-lakshmi-film.mjs        then cut -t 4.0 → opening-ys-v3.mp4
     node tools/siddhi-yash-wedding.mjs             index.html, config.js, assets/cal/*.ics (after every change of words)
     node tools/siddhi-yash-wedding.mjs cover       the link-preview picture (tools/siddhi-yash-wedding-og.html)

   Client assets (invites/src/siddhi-yash-wedding/):
     logo-original.jpg            the couple's logo (YŚ in a ring, flowers, mountains, the Royal Enfield, #SiddhisaidYass),
                                  shown whole on the cover — only resized; its white ground melts into the paper (multiply)
     ys-gold-monogram-original.jpg the client's golden Y S monogram in its laurel ring, on black (client, 3 Dec) — ONLY on the
                                  wax seal (opening still + film) and the Save the Date scratch foil; the seal tool keys the black
                                  out (copied as invites/src/saicharan-lakshmi-engagement/ys-logo.jpg). Nowhere else on the page.
     ys-letters-on-black.jpg      the first seal's blue YŚ (cut from the logo); replaced by the golden monogram on 3 Dec
     couple-photo-original.jpg    the couple's photograph, whole (2:3), only resized
   Jain wedding: "|| Shri Mahaviraya Namah ||" opens the cover; no Ganesha anywhere.
   Every name, event, time, venue, description and dress code is the client's. Hathdaan and Ghodi Banna have no venue
   (none supplied): no place line and no map. Calendar: start times as supplied; each entry is given a plain 2-hour length
   (CAL_HOURS) because calendars need an end — that length is never shown on the invitation. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const REF = path.join(ROOT, 'public/lokesh-akansha-wedding');
const SRC = path.join(ROOT, 'invites/src/siddhi-yash-wedding');
const SLUG = 'siddhi-yash-wedding', D = path.join(ROOT, 'public', SLUG), URL_ = `https://invitivals.com/${SLUG}/`;
const V = 1;
const COVER = 'cover-siddhi-yash.jpg';
const CAL_HOURS = 2;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ── the wedding ─────────────────────────────────────────────── */
/* the family's two map links, exactly as supplied */
const VENUES = {
  mewara: { name: 'Mewara Palace', place: 'Bijainagar', mapsUrl: 'https://maps.app.goo.gl/6AsjwR3FV7FzAh7J6?g_st=ic' },
  kogta: { name: 'Kogta Paradise', place: 'Bijainagar', mapsUrl: 'https://maps.app.goo.gl/TpWXavNxFeP4FQCV7' },
};
const day = (d) => ({ key: `d${d}`, d, weekday: new Date(Date.UTC(2027, 0, d)).toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' }), date: `${d} January 2027` });
const [D5, D6, D7, D8, D9] = [5, 6, 7, 8, 9].map(day);
/* venueText: the venue exactly as the brief writes it for that event */
const EVENTS = [
  { id: 'hathdaan', name: 'Hathdaan', time: '11:15 AM', start: '20270105T111500', day: D5, icon: 'hand' },
  { id: 'ghodi-banna', name: 'Ghodi Banna', time: '1:15 PM', start: '20270106T131500', day: D6, icon: 'horseshoe' },
  { id: 'bonfire-bhangra', name: 'The Bonfire Bhangra', time: '6:00 PM onwards', start: '20270107T180000', day: D7, icon: 'bonfire',
    venue: 'mewara', venueText: 'Mewara Palace, Bijainagar',
    desc: 'As the bonfire lights up and the dhol takes over, get ready to dance and celebrate the Punjabi way! An evening filled with bhangra, laughter, warmth and unforgettable desi celebrations.',
    dress: 'Farshi salwar & Punjabi suits for the ladies; Kurta, Patiala & shawl for the gentlemen.' },
  { id: 'mangal-kalash', name: 'Mangal Kalash', time: '8:15 AM', start: '20270108T081500', day: D8, icon: 'kalash', venue: 'kogta', venueText: 'Kogta Paradise' },
  { id: 'petal-party', name: 'The Petal Party', time: '11:15 AM onwards', start: '20270108T111500', day: D8, icon: 'petals', venue: 'mewara', venueText: 'Mewara Palace',
    desc: 'A shower of petals, a splash of haldi and a whole lot of happiness! Celebrate our phoolon ki haldi with sunshine, laughter, vibrant colours and beautiful flower-filled moments.',
    dress: 'Subtle florals and soft festive hues — yellow, orange, pink and golden-white.' },
  { id: 'filmy-edit', name: 'The Filmy Edit', sub: 'Aaye haaye kya scene hai!', time: '7:00 PM onwards', start: '20270108T190000', day: D8, icon: 'clapper',
    venue: 'kogta', venueText: 'Kogta Paradise, Bijainagar',
    desc: 'Lights, camera, shaadi! From dramatic entries to iconic hook steps, get ready for an evening of dance, dhamaka and filmi flair. Groove, cheer and make memories worthy of the big screen!',
    dress: 'Glitter & Glam.' },
  { id: 'nanihaal-ka-pitaara', name: 'Nanihaal Ka Pitaara', time: '9:15 AM', start: '20270109T091500', day: D9, icon: 'gift', venue: 'mewara', venueText: 'Mewara Palace' },
  { id: 'band-baaja-baraat', name: 'Band, Baaja, Baraat', time: '12:15 PM', start: '20270109T121500', day: D9, icon: 'dhol', venue: 'kogta', venueText: 'Kogta Paradise',
    desc: 'Get ready for a celebration on wheels, packed with music, madness, dancing and unstoppable baraati energy!' },
  { id: 'kalyaanam', name: 'Kalyaanam', sub: 'The Eternal Knot', time: '2:15 PM', start: '20270109T141500', day: D9, icon: 'fire', venue: 'mewara', venueText: 'Mewara Palace', main: true,
    desc: 'Join us for a soulful yet joyous celebration of the varmala and musical pheras, as two hearts come together to begin their forever.' },
  { id: 'jashn-e-shaam', name: 'Jashn-e-shaam', sub: 'Happily ever after!', time: '5:00 PM onwards', start: '20270109T170000', day: D9, icon: 'rings', venue: 'kogta', venueText: 'Kogta Paradise' },
];
const fullName = (e) => (e.sub ? `${e.name}: ${e.sub}` : e.name);
/* the blessings (brief §2), the bride's side first, as supplied */
const BLESSINGS = [
  { side: "Bride's Family", rows: [['Grandparents', 'Shri Bhawarlal ji & Pushpa Devi ji Mehta'], ['Parents', 'Ajay - Snehlata Mehta']] },
  { side: "Groom's Family", rows: [['Grandparents', 'Late Shri Kansingh ji - Premlata ji Chhajed'], ['Parents', 'Jitendra - Preeti Chhajed']] },
];
/* the family section (brief §4), every group, name and line exactly as supplied; the honorific is "ji" in lower case
   throughout (client, 4 Dec 2026: "Subhash Kumar Ji" → "Subhash Kumar ji" and so on) */
const FAMILY = [
  { h: 'Warm Regards', lines: ['Jeevan Singh, Pradeep, Dilip, Parakram, Avni, Mahendra, Hemant, Manoj, Sanjeev, Shrey, Chirag & Chhajed Family.'] },
  { h: 'Looking Forward to Your Presence', list: ['Hemlata - Rajendra,', 'Rekha Mehta,', 'Sunita - Jitendra ji Gugalia', 'Virendra Kumar Chhajed.'] },
  { h: 'Awaiting you at the celebration', lines: ['Geetika - Harshit, Vaibhav, Soumya, Princy, Shruti, Bhavya'] },
  { h: 'Maternal Family', lines: ['Late Shri Subhash Kumar ji, Prabhash Kumar ji, Ashok Kumar ji, Komal Singh ji, Sanjay ji, Dharamveer ji, Amit ji, Deepak ji, Sumit ji, Kuldeep ji, Manish ji & Choudhary Family.'], place: 'Bhilwara' },
  { h: 'Samdhi Family', lines: ['Shri Bhawarlal ji, Parasmal ji, Thansingh ji, Pukhraj ji, Ganpat ji, Mahaveer ji, Anil ji, Mahendra ji, Pradeep ji, Ajay ji, Narendra ji, Sanjay ji, Ajay ji (Sonu), Amit ji, Siddharth ji & Mehta Family.'], place: 'Bhilwara - Jabarkiya.' },
];
const PHONES = ['9460111038', '9929166149'];
const TITLE = 'Siddhi & Yash | Wedding Invitation';
const OGD = 'The wedding celebrations of Siddhi & Yash · 5 – 9 January 2027 · Mewara Palace & Kogta Paradise, Bijainagar.';
const COUNTDOWN = { at: '2027-01-09T14:15:00+05:30', label: 'Kalyaanam · 2:15 PM', small: 'Saturday, 9 January 2027' };

const CSS = `

/* ═════════ Siddhi & Yash: this page's own pieces (tools/siddhi-yash-wedding.mjs) ═════════ */
/* the opening words, as the family wrote them */
.invoc { font-family: var(--caps); font-weight: 600; color: var(--maroon); font-size: calc(var(--cq) * 3.9); letter-spacing: .08em; line-height: 1.4; white-space: nowrap; }
/* the client's logo, whole: its white ground is see-through (tools init), so the art lies on the paper */
.logo { display: block; width: calc(var(--cq) * var(--w, 50)); height: auto; aspect-ratio: 1; margin: calc(var(--cq) * 1) auto 0;
  /* only the empty margin round the artwork fades (the artwork itself spans 8.5–87% across, 12–92% down) */
  -webkit-mask-image: linear-gradient(to right, transparent 0, #000 7.5%, #000 92.5%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 10%, #000 93%, transparent 100%); -webkit-mask-composite: source-in; mask-image: linear-gradient(to right, transparent 0, #000 7.5%, #000 92.5%, transparent 100%), linear-gradient(to bottom, transparent 0, #000 10%, #000 93%, transparent 100%); mask-composite: intersect; }
/* the blessings: each side's grandparents and parents */
.bless { display: grid; gap: calc(var(--cq) * 1.2); justify-items: center; width: 100%; }
.bless__side { font-family: var(--caps); font-weight: 600; text-transform: uppercase; letter-spacing: .26em; padding-left: .26em; color: var(--gold); font-size: calc(var(--cq) * 3); margin-bottom: calc(var(--cq) * .6); }
.bless__row { display: grid; gap: calc(var(--cq) * .3); }
.bless__k { font-family: var(--serif); font-style: italic; font-weight: 500; color: var(--soft); font-size: calc(var(--cq) * 3.6); }
.bless__v { font-family: var(--serif); font-weight: 700; color: var(--ink); font-size: calc(var(--cq) * 4.5); line-height: 1.25; text-wrap: balance; }
/* both sides' grandparents each on one line, in the same size (client, 4 Dec 2026); the size is the one at which the
   longer line (Late Shri Kansingh ji - Premlata ji Chhajed) fits between the flowers on every screen (cq scales with it) */
.bless__v--one { white-space: nowrap; font-size: calc(var(--cq) * 4.1); }
.bless-sep { margin: calc(var(--cq) * 3.4) 0; width: calc(var(--cq) * 30); height: 1px; background: linear-gradient(to right, transparent, var(--gold-light), transparent); }
.pair { margin-top: calc(var(--cq) * 3); }
.pair .caps { margin-bottom: calc(var(--cq) * .4); }
.pair .script { white-space: nowrap; }
.pair .script span { color: var(--gold); font-family: var(--serif); font-style: italic; font-size: .62em; padding: 0 .2em; }
/* the couple's photograph, whole, in the design's frame, with a soft warm vignette so it sits in the paper */
.frame.frame--couple { width: calc(var(--cq) * 64); margin-top: calc(var(--cq) * 3); box-shadow: 0 calc(var(--cq) * 2) calc(var(--cq) * 5) rgba(96, 58, 12, .22); }
.frame--couple .ph { position: relative; display: block; margin: calc(var(--cq) * 1.1); border-radius: calc(var(--cq) * .4); overflow: hidden; }
.frame--couple .ph img { width: 100%; margin: 0; border-radius: 0; }
.frame--couple .ph::after { content: ''; position: absolute; inset: 0; pointer-events: none; box-shadow: inset 0 0 calc(var(--cq) * 6) rgba(70, 40, 10, .28); background: radial-gradient(ellipse 80% 70% at 50% 45%, transparent 60%, rgba(236, 212, 186, .22)); }
/* each event: its name, time, place, words, dress code, and its own Google Calendar and Google Maps */
.tl li { align-items: start; }
.tl .medal { margin-top: calc(var(--cq) * .6); }
.ev__name small { display: block; margin-top: calc(var(--cq) * .4); font-weight: 600; font-style: italic; font-size: .66em; color: var(--ink); }
.ev__venue { display: flex; align-items: flex-start; gap: calc(var(--cq) * 1.2); margin-top: calc(var(--cq) * .9); font-family: var(--serif); font-weight: 700; color: var(--maroon); font-size: calc(var(--cq) * 3.9); line-height: 1.25; }
.ev__venue svg { width: calc(var(--cq) * 3.8); height: calc(var(--cq) * 3.8); fill: var(--gold); flex: none; margin-top: calc(var(--cq) * .3); }
.ev__desc { margin-top: calc(var(--cq) * 1.2); font-family: var(--serif); font-style: italic; font-weight: 500; color: var(--ink); font-size: calc(var(--cq) * 3.75); line-height: 1.42; }
.ev__dress { margin-top: calc(var(--cq) * 1.2); font-family: var(--serif); font-weight: 600; color: var(--ink); font-size: calc(var(--cq) * 3.7); line-height: 1.3; }
.ev__dress span { font-family: var(--caps); font-size: .76em; letter-spacing: .12em; color: var(--gold); text-transform: uppercase; }
.ev__acts { display: flex; flex-wrap: wrap; gap: calc(var(--cq) * 1.6); margin-top: calc(var(--cq) * 1.8); }
.ev__pill { display: inline-flex; align-items: center; gap: calc(var(--cq) * 1.2); min-height: 36px; padding: calc(var(--cq) * 1.2) calc(var(--cq) * 2.8);
  border-radius: 999px; background: #f8ecd6; box-shadow: inset 0 0 0 1px rgba(160, 110, 40, .55); text-decoration: none;
  font-family: var(--caps); font-weight: 600; font-size: calc(var(--cq) * 2.8); letter-spacing: .07em; color: var(--maroon); white-space: nowrap; }
.ev__pill--map { background: linear-gradient(#80203b, var(--maroon-deep)); color: #f8e9c9; box-shadow: none; }
.ev__pill svg { width: calc(var(--cq) * 3.5); height: calc(var(--cq) * 3.5); fill: var(--gold); flex: none; }
.ev__pill--map svg { fill: #f2d9a6; }
.ev__pill:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
.dayhead { margin-top: calc(var(--cq) * 5); }
.dayhead:first-of-type { margin-top: calc(var(--cq) * 2.4); }
.tl + .dayhead { margin-top: calc(var(--cq) * 3); }
.tl--day { margin-top: calc(var(--cq) * 1); }
.cal-btn { margin-top: calc(var(--cq) * 4); }
/* the two venues */
.venues { display: grid; gap: calc(var(--cq) * 5); margin-top: calc(var(--cq) * 2); }
.venues .maps { margin-top: calc(var(--cq) * 2.4); }
.venue-of { font-family: var(--serif); font-style: italic; font-weight: 500; color: var(--soft); font-size: calc(var(--cq) * 3.5); line-height: 1.4; margin-top: calc(var(--cq) * .8); text-wrap: balance; }
.maps--wide { padding: 0 calc(var(--cq) * 5); letter-spacing: .14em; }
/* the family section: every group, its heading, its names */
.kin { display: grid; gap: calc(var(--cq) * 1); justify-items: center; width: 100%; }
.kin + .kin { margin-top: calc(var(--cq) * 4.4); }
.kin__h { font-family: var(--caps); font-weight: 600; text-transform: uppercase; letter-spacing: .2em; padding-left: .2em; color: var(--gold); font-size: calc(var(--cq) * 3.1); line-height: 1.4; }
.kin__t { font-family: var(--serif); font-weight: 700; color: var(--ink); font-size: calc(var(--cq) * 4.15); line-height: 1.45; text-wrap: balance; }
.kin__list { list-style: none; margin: 0; padding: 0; display: grid; gap: calc(var(--cq) * .5); }
.kin__place { font-family: var(--serif); font-style: italic; font-weight: 600; color: var(--maroon); font-size: calc(var(--cq) * 3.9); }
.kin__tel { display: flex; flex-wrap: wrap; justify-content: center; gap: calc(var(--cq) * 2); }
.kin__tel a { display: inline-flex; align-items: center; gap: calc(var(--cq) * 1.2); min-height: 40px; padding: calc(var(--cq) * 1.2) calc(var(--cq) * 3.4); border-radius: 999px; background: #f8ecd6;
  box-shadow: inset 0 0 0 1px rgba(160, 110, 40, .55); text-decoration: none; font-family: var(--serif); font-weight: 700; color: var(--maroon); font-size: calc(var(--cq) * 4.2); letter-spacing: .04em; }
.kin__tel svg { width: calc(var(--cq) * 3.6); height: calc(var(--cq) * 3.6); fill: var(--gold); }
/* the calendar sheet: every event its own two choices */
.sheet__card { max-height: calc(100dvh - 24px); overflow: auto; }
.sheet__day { margin: 14px 0 4px; text-align: center; font: 600 12px/1.4 var(--caps); letter-spacing: .18em; text-transform: uppercase; color: var(--gold); }
.sheet__row { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 8px; padding: 10px 2px; border-top: 1px solid rgba(160, 110, 40, .22); }
.sheet__row:first-of-type { border-top: 0; }
.sheet__ev { font-family: var(--serif); font-weight: 700; font-size: 17px; line-height: 1.2; color: var(--maroon); text-align: left; }
.sheet__ev small { display: block; font-weight: 600; font-size: 14px; color: var(--ink); }
.sheet__pill { display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 8px 12px; border-radius: 999px; text-decoration: none; font: 600 12px/1 var(--caps); letter-spacing: .08em; white-space: nowrap; }
.sheet__pill--g { background: linear-gradient(#80203b, var(--maroon-deep)); color: #f8e9c9; }
.sheet__pill--f { background: #f6e6c6; color: var(--maroon); box-shadow: inset 0 0 0 1px rgba(160, 110, 40, .55); }
.sheet__pill:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
.sheet__hint { margin: 10px 0 0; text-align: center; font-family: var(--serif); font-style: italic; font-size: 14px; color: var(--soft); }
@media (max-width: 360px) { .sheet__pill { padding: 8px 9px; font-size: 11px; } .sheet__ev { font-size: 16px; } }
/* the scratch card's dates: five days */
.scard__num span { margin: 0 .08em; }
/* RSVP (client, 4 Dec 2026): the guest's name and one of two answers, in the invitation's own maroon, ivory and gold */
.rsvp { width: 100%; display: grid; gap: calc(var(--cq) * 2); justify-items: center; margin-top: calc(var(--cq) * 1.6); }
.rsvp__label { font-family: var(--caps); font-weight: 600; text-transform: uppercase; letter-spacing: .22em; padding-left: .22em; color: var(--gold); font-size: calc(var(--cq) * 2.9); }
.rsvp__input { width: 100%; min-height: 48px; padding: calc(var(--cq) * 2.2) calc(var(--cq) * 3); border: 0; border-bottom: 1.5px solid rgba(160, 110, 40, .6);
  background: rgba(255, 250, 238, .55); border-radius: calc(var(--cq) * 1.4) calc(var(--cq) * 1.4) 0 0; text-align: center;
  font-family: var(--serif); font-weight: 600; color: var(--ink); font-size: max(16px, calc(var(--cq) * 4.6)); }
.rsvp__input::placeholder { color: rgba(90, 58, 48, .5); font-style: italic; font-weight: 500; }
.rsvp__input:focus { outline: none; border-bottom-color: var(--maroon); background: rgba(255, 250, 238, .85); }
.rsvp__choice { border: 0; margin: calc(var(--cq) * 1.6) 0 0; padding: 0; width: 100%; display: grid; gap: calc(var(--cq) * 2); justify-items: center; }
.rsvp__choice legend { margin: 0 auto calc(var(--cq) * 1.2); }
.rsvp__opt { width: 100%; cursor: pointer; }
.rsvp__opt input { position: absolute; opacity: 0; pointer-events: none; }
.rsvp__opt span { display: flex; align-items: center; justify-content: center; gap: calc(var(--cq) * 2); min-height: 48px; padding: calc(var(--cq) * 2.4) calc(var(--cq) * 4);
  border-radius: 999px; background: #f8ecd6; box-shadow: inset 0 0 0 1.5px rgba(160, 110, 40, .55);
  font-family: var(--serif); font-weight: 700; color: var(--maroon); font-size: calc(var(--cq) * 4.6); transition: background .25s ease, color .25s ease, box-shadow .25s ease; }
.rsvp__opt span::before { content: ''; flex: none; width: calc(var(--cq) * 3.4); height: calc(var(--cq) * 3.4); border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--gold); background: #fffaf0; transition: background .25s ease, box-shadow .25s ease; }
.rsvp__opt input:checked + span { background: linear-gradient(#80203b, var(--maroon-deep)); color: #f8e9c9; box-shadow: inset 0 0 0 1.5px #cfa64f; }
.rsvp__opt input:checked + span::before { background: #e7c268; box-shadow: inset 0 0 0 3px #f8e9c9; }
.rsvp__opt input:focus-visible + span { outline: 2px solid var(--gold); outline-offset: 3px; }
.rsvp__send { margin-top: calc(var(--cq) * 2.4); }
.rsvp__send:disabled, .rsvp.is-busy .rsvp__send { opacity: .65; }
.rsvp__msg { font-family: var(--serif); font-style: italic; font-weight: 600; color: var(--maroon); font-size: calc(var(--cq) * 3.9); }
.rsvp__thanks { margin-top: calc(var(--cq) * 2); }
.rsvp__thanks:focus { outline: none; }
#p-rsvp .bless-sep { margin: calc(var(--cq) * 6) 0 calc(var(--cq) * 4); }
/* the couple's names (client, 4 Dec 2026: the script's S was hard to read): an elegant, crystal-clear invitation serif,
   Playfair Display italic, in the same maroon, on the cover and the blessings page; every other heading keeps the script */
.nm { font-family: 'Playfair Display', var(--serif); font-style: italic; font-weight: 500; letter-spacing: .01em; }
.couple-names .script--xl.nm { font-size: calc(var(--cq) * 12.2); line-height: 1.22; }
.pair .script.nm { font-size: calc(var(--cq) * 8.4); line-height: 1.3; }
/* the last page: "Thank You" in the painted arch */
.thanks { font-family: var(--script); color: var(--maroon); font-size: calc(var(--cq) * 10.4); line-height: 1.1; white-space: nowrap; }
`;

/* ── the tall paper for the 8 January page (client, 3 Dec: its floral side borders must not curve in mid-page) ──
   That page's words run far below the bottom of the design's painting p4, whose two vine borders end in sprays curling
   inwards. bg/p4-tall.webp is the same painting made taller: its own top (rows 0–1148: top sprays and the straight
   vines), then the straight stretch of vine (rows 676–1148) again and again, each repeat cross-faded into the one before
   over 14 rows at a point where the vine meets itself, so no seam shows — and no curling bottom sprays at all. The page cuts it where its words end. */
const TALL = { top: 1148, from: 676, to: 1148, xf: 14, height: 3300 };   // the joins: rows where the vine lines up with itself best (searched)
async function buildTall() {
  const { default: sharp } = await import('sharp');
  const { data, info } = await sharp(path.join(REF, 'assets/bg/p4.webp')).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, row = W * 3, out = Buffer.alloc(row * TALL.height);
  data.copy(out, 0, 0, row * TALL.top);
  let y = TALL.top;
  while (y < TALL.height) {
    /* the repeat starts xf rows early, cross-fading from what is already there into the straight stretch */
    const start = y - TALL.xf;
    for (let k = 0; start + k < TALL.height && k < TALL.to - TALL.from; k++) {
      const dst = (start + k) * row, src = (TALL.from + k) * row, w = k < TALL.xf ? (k + 1) / (TALL.xf + 1) : 1;
      for (let i = 0; i < row; i++) out[dst + i] = Math.round(out[dst + i] * (1 - w) + data[src + i] * w);
    }
    y = start + (TALL.to - TALL.from);
  }
  await sharp(out, { raw: { width: W, height: TALL.height, channels: 3 } }).webp({ quality: 86 }).toFile(path.join(D, 'assets/bg/p4-tall.webp'));
  console.log('✓ bg/p4-tall.webp', W, '×', TALL.height);
}
if (process.argv[2] === 'tall') { await buildTall(); process.exit(0); }

/* ── init: the folder from the reference, and the client's two pictures ─────────────── */
if (process.argv[2] === 'init') {
  await buildTall();
  const { default: sharp } = await import('sharp');
  for (const d of ['assets/bg', 'assets/el', 'assets/media', 'assets/cal', 'css', 'js']) fs.mkdirSync(path.join(D, d), { recursive: true });
  for (const f of ['bg/p1', 'bg/p2', 'bg/p4', 'bg/p6', 'el/bell', 'el/bell2', 'el/garland', 'el/bird', 'el/tasselA', 'el/tasselB'])
    fs.copyFileSync(path.join(REF, `assets/${f}.webp`), path.join(D, `assets/${f}.webp`));
  for (const f of ['favicon.svg', 'assets/media/music.mp3']) fs.copyFileSync(path.join(REF, f), path.join(D, f));
  fs.writeFileSync(path.join(D, '.htaccess'), fs.readFileSync(path.join(REF, '.htaccess'), 'utf8').replace(/\r\n/g, '\n').replace('|svg)$"', '|svg|ics)$"') + '<IfModule mod_mime.c>\n  AddType text/calendar .ics\n</IfModule>\n'
    /* the RSVP's storage helper and its test key are never served (rsvp.php is the only script guests reach) */
    + '<FilesMatch "^(_store\\.php|store\\.secret\\.php)$">\n  <IfModule mod_authz_core.c>\n    Require all denied\n  </IfModule>\n  <IfModule !mod_authz_core.c>\n    Deny from all\n  </IfModule>\n</FilesMatch>\n');
  fs.writeFileSync(path.join(D, 'css/invite.css'), fs.readFileSync(path.join(REF, 'css/invite.css'), 'utf8').replace(/\r\n/g, '\n')
    .replace('Lokesh & Akansha — the wedding, groom side (shared by lokesh-akansha-wedding and lokesh-akansha-wedding-day;\n   written by tools/lokesh-akansha-wedding.mjs from this file).', 'Siddhi & Yash — the wedding (set up by tools/siddhi-yash-wedding.mjs init; this copy is this page\'s own).') + CSS);
  /* the page script: the same opening, music, scroll cue, petals, scratch card and countdown; every "Add to Calendar"
     button opens its own sheet (data-sheet) */
  let js = fs.readFileSync(path.join(REF, 'js/app.js'), 'utf8').replace(/\r\n/g, '\n');
  const sw = (a, b) => { if (js.split(a).length !== 2) throw new Error('app.js: ' + a.slice(0, 50)); js = js.replace(a, () => b); };
  sw('Lokesh & Akansha — the wedding, groom side.', 'Siddhi & Yash — the wedding.');
  sw("const sheet = $('#sheet'), calBtn = $('#calBtn');\nif (sheet && calBtn) {\n  calBtn.addEventListener('click', () => { sheet.hidden = false; sheet.querySelector('a').focus(); });\n  for (const el of sheet.querySelectorAll('[data-close]')) el.addEventListener('click', () => { sheet.hidden = true; calBtn.focus(); });\n  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { sheet.hidden = true; calBtn.focus(); } });",
    "/* every button names its own sheet (data-sheet) */\nlet calBtn = null;\nconst closeSheets = () => { for (const s of document.querySelectorAll('.sheet')) s.hidden = true; if (calBtn) calBtn.focus(); };\nfor (const b of document.querySelectorAll('.cal-btn[data-sheet]')) b.addEventListener('click', () => { const s = document.getElementById(b.dataset.sheet); if (!s) return; calBtn = b; s.hidden = false; s.querySelector('a').focus(); });\nfor (const el of document.querySelectorAll('.sheet [data-close]')) el.addEventListener('click', closeSheets);\ndocument.addEventListener('keydown', (e) => { if (e.key === 'Escape' && [...document.querySelectorAll('.sheet')].some((s) => !s.hidden)) closeSheets(); });\n{");
  sw("'../config.js?v=3'", `'../config.js?v=${V}'`);
  sw("'assets/el/la-logo.webp'", "'assets/el/ys-logo.webp'");
  fs.writeFileSync(path.join(D, 'js/app.js'), js);
  /* the client's pictures: whole, only resized */
  /* the logo: its white ground made see-through so the artwork lies on the paper as if printed on it. Each pixel L
     becomes colour C with opacity a such that, over the cover's paper P (measured behind it: 237,216,192), it shows
     exactly P·L (a multiply): a = 1 − min(L)/255, C = (P·L/255 − P·(1−a)) / a. White → clear; the art keeps its colours. */
  {
    const P = [237, 216, 192];
    const { data, info } = await sharp(path.join(SRC, 'logo-original.jpg')).resize(900, 900).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const out = Buffer.alloc(info.width * info.height * 4);
    for (let i = 0; i < info.width * info.height; i++) {
      const L = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]], a = 1 - Math.min(...L) / 255;
      for (let c = 0; c < 3; c++) out[i * 4 + c] = a < .004 ? 0 : Math.max(0, Math.min(255, Math.round((P[c] * L[c] / 255 - P[c] * (1 - a)) / a)));
      out[i * 4 + 3] = Math.round(a * 255);
    }
    await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 90, alphaQuality: 100 }).toFile(path.join(D, 'assets/el/logo.webp'));
  }
  await sharp(path.join(SRC, 'couple-photo-original.jpg')).resize(1000, 1500).webp({ quality: 86 }).toFile(path.join(D, 'assets/el/couple.webp'));
  fs.copyFileSync(path.join(SRC, 'ys-gold-monogram-original.jpg'), path.join(ROOT, 'invites/src/saicharan-lakshmi-engagement/ys-logo.jpg'));
  console.log('✓ init', SLUG);
  process.exit(0);
}

/* ── cover: the 1200×630 link preview (headless Chrome) ── */
if (process.argv[2] === 'cover') {
  const CH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const out = path.join(D, 'assets', COVER.replace('.jpg', '.png'));
  const url = 'file:///' + path.join(ROOT, 'tools/siddhi-yash-wedding-og.html').replace(/\\/g, '/');
  await new Promise((ok, no) => { const p = spawn(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'og-'))}`, '--window-size=1200,630', '--virtual-time-budget=6000', `--screenshot=${out}`, url], { stdio: 'ignore' }); p.on('exit', (c) => (c === 0 ? ok() : no(new Error('chrome ' + c)))); });
  const { default: sharp } = await import('sharp');
  await sharp(out).jpeg({ quality: 86, progressive: true, mozjpeg: true }).toFile(path.join(D, 'assets', COVER));
  fs.rmSync(out);
  console.log('✓ cover', COVER);
  process.exit(0);
}

/* ── the page ───────────────────────────────────────────────── */
const ICON = {
  /* a hand with a mehndi bloom: the Hathdaan */
  hand: '<path d="M17 42V24c0-2 3-2 3 0v-11c0-2 3-2 3 0v10-13c0-2 3-2 3 0v13-10c0-2 3-2 3 0v13-5c0-2 3-2 3 0v13c0 6-4 10-9 10s-9-3-9-6z"/><circle cx="25" cy="31" r="3"/><path d="M25 25v3M25 34v3M19 31h3M28 31h3"/>',
  /* a horseshoe with a little garland: the Ghodi */
  horseshoe: '<path d="M14 40c-4-5-6-11-6-17 0-9 7-15 16-15s16 6 16 15c0 6-2 12-6 17"/><path d="M14 40h6M34 40h-6"/><path d="M20 40c-3-4-5-10-5-16 0-6 4-10 9-10s9 4 9 10c0 6-2 12-5 16"/><circle cx="12" cy="24" r="1"/><circle cx="36" cy="24" r="1"/><circle cx="14" cy="16" r="1"/><circle cx="34" cy="16" r="1"/>',
  /* the bonfire */
  bonfire: '<path d="M24 34c-6-2-8-8-4-14 0 4 2 5 3 6 0-5 1-9 5-13 1 6 6 9 5 15-1 4-4 6-9 6z"/><path d="M10 42l28-6M38 42L10 36"/>',
  /* the mangal kalash */
  kalash: '<path d="M14 30c0 8 4.5 13 10 13s10-5 10-13c0-4-3-7-6-8h-8c-3 1-6 4-6 8z"/><path d="M18 19h12M19 22h10"/><ellipse cx="24" cy="12" rx="4.5" ry="6"/><path d="M19.5 18c-4-1-8-4-9.5-8 4 0 8 2 9.5 6M28.5 18c4-1 8-4 9.5-8-4 0-8 2-9.5 6M17 30c4 2 10 2 14 0M20 35h8"/>',
  /* falling petals over a bowl of haldi */
  petals: '<path d="M8 30h32c0 7-7 12-16 12S8 37 8 30z"/><path d="M13 30c1-4 5-6 11-6s10 2 11 6"/><path d="M16 8c3 0 4 3 2 6-3 0-4-3-2-6zM30 5c3 1 3 4 0 6-2-1-2-4 0-6zM24 14c2 2 1 5-2 5-1-2 0-4 2-5zM36 15c3 0 3 3 1 5-2 0-3-3-1-5z"/>',
  /* a film clapperboard */
  clapper: '<rect x="8" y="20" width="32" height="20" rx="2"/><path d="M8 20l2-9 30-3-1 9"/><path d="M15 10.5l4 8M23 9.7l4 8M31 8.9l4 8"/><path d="M14 27h20M14 33h14"/>',
  /* a gift box tied with a bow: the Pitaara */
  gift: '<rect x="9" y="20" width="30" height="21" rx="1"/><path d="M6 14h36v6H6zM24 14v27"/><path d="M24 14c-3-6-10-8-10-3 0 3 6 3 10 3zM24 14c3-6 10-8 10-3 0 3-6 3-10 3z"/>',
  /* a dhol with its sticks: the band baaja */
  dhol: '<path d="M10 18c-2 0-3 3-3 6s1 6 3 6M38 18c2 0 3 3 3 6s-1 6-3 6"/><path d="M10 18c6-3 22-3 28 0M10 30c6 3 22 3 28 0"/><path d="M10 18v12M38 18v12M17 17v14M24 16.5v15M31 17v14"/><path d="M16 12l3-4M30 12l-3-4"/>',
  /* the sacred fire of the pheras */
  fire: '<path d="M8 40h32M11 40v-6h26v6"/><path d="M14 34v-4h20v4"/><path d="M24 29c-6-3-6-9-1-14 0 4 2 5 3 6 1-3 0-6-1-9 5 3 9 9 4 17"/><path d="M18 29c-2-2-2-5 0-7M30 29c2-2 2-5 0-7"/>',
  /* two rings: happily ever after */
  rings: '<circle cx="19" cy="29" r="9"/><circle cx="29" cy="29" r="9"/><path d="M25 16l4-5 4 5-4 4z"/><path d="M25 16h8"/>',
};
const PIN = '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>';
const CAL = '<path d="M7 2h2v2h6V2h2v2h3v18H4V4h3zm-1 7v11h12V9zm2 2h3v3H8z"/>';
const TEL = '<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/>';
const at = (pct, H) => `calc(var(--cq) * ${(pct * H / 100).toFixed(1)})`;
const GARLAND = (w = 18, d = '.1s', m = '') => `<img class="orn rise" style="width:calc(var(--cq) * ${w});${m}--d:${d}" src="assets/el/garland.webp" alt="" loading="lazy">`;
const TASSELS = `<img class="el swing" style="left:5.5%;top:${at(36, 169.29)};width:8%;--d:.6s" src="assets/el/tasselB.webp" alt="" loading="lazy">
      <img class="el swing" style="right:5.5%;top:${at(38, 169.29)};width:7%;--d:.8s" src="assets/el/tasselA.webp" alt="" loading="lazy">`;
const bells = (lazy) => [['left:12%', 5.5, 5, .9], ['left:6%', 11.5, 5.6, 1.1], ['right:12%', 5.5, 5, 1], ['right:6%', 11.5, 5.6, 1.2]].map(([side, y, w, d]) => `
      <img class="el swing" style="${side};top:${at(y, 177.68)};width:${w}%;--d:${d}s" src="assets/el/bell.webp" alt=""${lazy ? ' loading="lazy"' : ''}>`).join('');
const P4BELLS = `<img class="el swing" style="left:12%;top:${at(15, 177.68)};width:5.5%;--d:.5s" src="assets/el/bell.webp" alt="" loading="lazy">
      <img class="el swing" style="right:11%;top:${at(20, 177.68)};width:5.5%;--d:.6s" src="assets/el/bell.webp" alt="" loading="lazy">`;

/* calendar text */
const icsText = (t) => String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => '\\' + c);
const fold = (l) => { const out = []; let s = l; while (Buffer.byteLength(s) > 73) { let n = 73; while (Buffer.byteLength(s.slice(0, n)) > 73) n--; out.push(s.slice(0, n)); s = ' ' + s.slice(n); } out.push(s); return out.join('\r\n'); };
const plus = (s, h) => { const d = new Date(Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(9, 11) + h, +s.slice(11, 13))); return d.toISOString().replace(/[-:]/g, '').slice(0, 15); };

const days = [D5, D6, D7, D8, D9].map((d) => ({ ...d, events: EVENTS.filter((e) => e.day === d) }));
const entries = EVENTS.map((e) => { const v = e.venue && VENUES[e.venue];
  return { id: e.id, name: `${fullName(e)} — Siddhi & Yash`, start: e.start, end: plus(e.start, CAL_HOURS), loc: v ? `${e.venueText}${/Bijainagar/.test(e.venueText) ? '' : `, ${v.place}`}` : '',
    desc: [`${e.day.weekday}, ${e.day.date} · ${e.time}`, 'The wedding celebrations of Siddhi & Yash', ...(e.dress ? [`Dress code: ${e.dress}`] : []),
      ...(v ? [`Venue: ${e.venueText}`, `Map: ${v.mapsUrl}`] : [])].join('\n') }; });
const entryOf = (e) => entries.find((c) => c.id === e.id);
const vevent = (c) => ['BEGIN:VEVENT', `UID:${SLUG}-${c.id}@invitivals.com`, 'DTSTAMP:20261203T000000Z', `DTSTART;TZID=Asia/Kolkata:${c.start}`, `DTEND;TZID=Asia/Kolkata:${c.end}`,
  `SUMMARY:${icsText(c.name)}`, ...(c.loc ? [`LOCATION:${icsText(c.loc)}`] : []), `DESCRIPTION:${icsText(`${c.desc}\n\n${URL_}`)}`, `URL:${URL_}`,
  'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(c.name)}`, 'END:VALARM', 'END:VEVENT'];
const ics = (list) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Siddhi & Yash Wedding//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'X-WR-CALNAME:Siddhi & Yash · Wedding', 'X-WR-TIMEZONE:Asia/Kolkata',
  'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
  ...list.flatMap(vevent), 'END:VCALENDAR', ''].map(fold).join('\r\n');
const gcalUrl = (c) => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: c.name,
  dates: `${c.start}/${c.end}`, ctz: 'Asia/Kolkata', ...(c.loc ? { location: c.loc } : {}), details: `${c.desc}\n\n${URL_}` }).toString();
const gcal = (c) => esc(gcalUrl(c));
fs.mkdirSync(path.join(D, 'assets/cal'), { recursive: true });
for (const c of entries) fs.writeFileSync(path.join(D, `assets/cal/${c.id}.ics`), ics([c]));
fs.writeFileSync(path.join(D, 'assets/cal/all.ics'), ics(entries));

/* the sheet (from Save the Date): every event, Google or a calendar file */
const row = (c, label, time) => `
      <div class="sheet__row"><p class="sheet__ev">${esc(label)}${time ? `<small>${esc(time)}</small>` : ''}</p>
        <a class="sheet__pill sheet__pill--g" href="${gcal(c)}" target="_blank" rel="noopener" data-gcal="${c.id}" aria-label="${esc(label)}: add to Google Calendar">Google</a>
        <a class="sheet__pill sheet__pill--f" href="assets/cal/${c.id}.ics" download="${c.id}.ics" data-ics="${c.id}" aria-label="${esc(label)}: calendar file for Apple Calendar or Outlook">Apple · Outlook</a></div>`;
const SHEET = `
<div class="sheet" id="sheet-all" hidden>
  <div class="sheet__veil" data-close></div>
  <div class="sheet__card" role="dialog" aria-modal="true" aria-labelledby="sheet-all-t">
    <p class="sheet__kicker">5 – 9 January 2027 · Bijainagar</p>
    <h2 class="sheet__title" id="sheet-all-t">Add to Calendar</h2>
    <a class="sheet__btn sheet__btn--primary" href="assets/cal/all.ics" download="siddhi-yash-all.ics"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg>All ${EVENTS.length} events · Apple / Outlook (.ics)</a>${days.map((d) => `
    <p class="sheet__day">${esc(`${d.weekday}, ${d.date}`)}</p>` + d.events.map((e) => row(entryOf(e), fullName(e), e.time)).join('')).join('')}
    <p class="sheet__hint">Each event is added on its own, at its start time (India time).</p>
    <button class="sheet__close" type="button" data-close>Close</button>
  </div>
</div>`;
const calBtn = (d = '.4s') => `<button class="maps cal-btn rise" type="button" data-sheet="sheet-all" style="--d:${d}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg><span>Add to Calendar</span></button>`;

const cover = `
  <!-- 1 · the cover: the family's opening words, the couple's own logo, Siddhi & Yash, the five days, the scroll cue -->
  <section class="page page--1" id="p1">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672" decoding="async">${bells(false)}
      <div class="flow" style="--top:18;--side:13;--bottom:3">
        <p class="invoc rise" style="--d:.2s">|| Shri Mahaviraya Namah ||</p>
        <img class="orn rise" style="width:calc(var(--cq) * 22);margin:calc(var(--cq) * 1.6) auto 0;--d:.35s" src="assets/el/garland.webp" alt="">
        <img class="logo pop" style="--w:54;--d:.5s" src="assets/el/logo.webp" alt="The couple's logo: the letters Y and S in a blue ring with flowers, mountains, the sea, a Royal Enfield motorcycle and #SiddhisaidYass" width="900" height="900" decoding="async">
        <p class="caps caps--sm gap-s rise" style="--d:.7s">The Wedding of</p>
        <h1 class="couple-names">
          <span class="script script--xl nm rise" style="--d:.85s">Siddhi</span>
          <span class="amp rise" style="--d:1s" aria-label="and"><span class="amp__line" aria-hidden="true"></span><span class="amp__and" aria-hidden="true">&amp;</span><span class="amp__line" aria-hidden="true"></span></span>
          <span class="script script--xl nm rise" style="--d:1.15s">Yash</span>
        </h1>
        ${GARLAND(18, '1.3s', '')}
        <p class="datebar rise" style="--d:1.45s">5 – 9 January 2027<small>Bijainagar</small></p>
        <button class="cue rise" id="cue" type="button" style="--d:1.8s" aria-label="Scroll down to the rest of the invitation">Scroll to explore<svg viewBox="0 0 22 20" aria-hidden="true"><path d="M4 3l7 6 7-6"/><path d="M4 10l7 6 7-6"/></svg></button>
      </div>
    </div>
  </section>`;

const save = `
  <!-- 2 · Save the Date: the design's gold-foil scratch card (the client's golden Y S monogram on it); underneath, the five days -->
  <section class="page" id="p-save">
    <div class="art art--fit" style="--h:169.29">
      <img class="bg" src="assets/bg/p2.webp" alt="" width="964" height="1632" loading="lazy" decoding="async">
      ${TASSELS}
      <div class="flow" style="--top:33;--side:14">
        <h2 class="script script--lg rise">Save the Date</h2>
        <div class="scard rise" id="scard" style="--d:.3s">
          <div class="scard__face" id="scardFace">
            <p class="scard__kicker">Our Wedding Celebrations</p>
            <p class="scard__day">Tuesday – Saturday</p>
            <p class="scard__num">5<span>–</span>9</p>
            <p class="scard__month">January <span>2027</span></p>
            <img class="scard__orn" src="assets/el/garland.webp" alt="" loading="lazy">
            <p class="scard__place">Bijainagar</p>
          </div>
          <canvas class="scard__foil" id="foil" role="button" tabindex="0" aria-label="Scratch card: rub it with your finger or the mouse to reveal our wedding dates. Press Enter to reveal." aria-describedby="scardNote"></canvas>
          <span class="scard__hint" id="scardHint" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11.2V5.5a1.5 1.5 0 0 1 3 0v4.7l.1-1.2a1.5 1.5 0 0 1 3 .1v1.3a1.5 1.5 0 0 1 3 .2V12a1.5 1.5 0 0 1 2.9.3v3.4c0 3.5-2.6 6.3-6.2 6.3h-1.3c-2 0-3.4-.8-4.7-2.4L5.7 15.6a1.6 1.6 0 0 1 2.3-2.2z"/></svg></span>
          <p class="sr-only" id="scardNote" aria-live="polite">Scratch the card to reveal the dates.</p>
        </div>
        ${calBtn()}
      </div>
    </div>
  </section>`;

const blessings = `
  <!-- 3 · the blessings: grandparents and parents, the bride's side first, exactly as supplied; then Siddhi & Yash -->
  <section class="page" id="p-bless">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">${bells(true)}
      <div class="flow" style="--top:24;--side:12">
        <h2 class="script script--md rise">With the Blessings of</h2>
        ${GARLAND(18, '.15s')}
        ${BLESSINGS.map((b, i) => `${i ? '<span class="bless-sep rise" aria-hidden="true"></span>' : ''}
        <div class="bless rise" style="--d:.2s">
          <p class="bless__side">${esc(b.side)}</p>${b.rows.map(([k, v]) => `
          <div class="bless__row"><p class="bless__k">${esc(k)}</p><p class="bless__v${k === 'Grandparents' ? ' bless__v--one' : ''}">${esc(v).replace(/ - /g, ' - ')}</p></div>`).join('')}
        </div>`).join('')}
        <div class="pair rise" style="--d:.2s">
          <p class="caps caps--sm">Bride &amp; Groom</p>
          <p class="script script--lg nm">Siddhi <span>&amp;</span> Yash</p>
        </div>
      </div>
    </div>
  </section>`;

const photo = `
  <!-- 4 · the couple's own photograph, whole -->
  <section class="page" id="p-photo">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p4.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">
      ${P4BELLS}
      <div class="flow" style="--top:24;--side:14">
        <h2 class="script script--md rise">are tying the knot</h2>
        ${GARLAND(18, '.15s')}
        <figure class="frame frame--couple pop" style="--d:.3s"><span class="ph"><img src="assets/el/couple.webp" alt="Siddhi and Yash, forehead to forehead, before the board from their engagement with their childhood photograph: These kids said yes to each other" width="1000" height="1500" loading="lazy" decoding="async"></span></figure>
      </div>
    </div>
  </section>`;

const evItem = (e, k) => { const v = e.venue && VENUES[e.venue], c = entryOf(e);
  return `
          <li class="rise" id="ev-${e.id}" style="--d:${(.1 + k * .1).toFixed(2)}s"><span class="medal" aria-hidden="true"><svg viewBox="0 0 48 48">${ICON[e.icon]}</svg></span>
            <div><h3 class="ev__name">${esc(e.name)}${e.sub ? `<small>${esc(e.sub)}</small>` : ''}</h3>
              <p class="ev__time">${esc(e.time)}</p>${v ? `
              <p class="ev__venue"><svg viewBox="0 0 24 24" aria-hidden="true">${PIN}</svg><span>${esc(e.venueText)}</span></p>` : ''}${e.desc ? `
              <p class="ev__desc">${esc(e.desc)}</p>` : ''}${e.dress ? `
              <p class="ev__dress"><span>Dress code</span><br>${esc(e.dress)}</p>` : ''}
              <p class="ev__acts"><a class="ev__pill" href="${gcal(c)}" target="_blank" rel="noopener" data-gcal="${e.id}" aria-label="Add ${esc(fullName(e))} to Google Calendar"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg>Google Calendar</a>${v ? `<a class="ev__pill ev__pill--map" data-maps="${e.venue}" target="_blank" rel="noopener" aria-label="${esc(e.venueText)} on Google Maps"><svg viewBox="0 0 24 24" aria-hidden="true">${PIN}</svg>Google Maps</a>` : ''}</p></div></li>`; };
const dayPage = (id, heading, dd, bgKind) => {
  const bg = bgKind === 'p4' ? `<img class="bg" src="assets/bg/p4-tall.webp" alt="" width="941" height="${TALL.height}" loading="lazy" decoding="async">
      ${P4BELLS}` : `<img class="bg" src="assets/bg/p2.webp" alt="" width="964" height="1632" loading="lazy" decoding="async">
      ${TASSELS}`;
  return `
  <!-- ${dd.map((d) => d.date).join(', ')}: ${dd.flatMap((d) => d.events.map((e) => e.name)).join(', ')} -->
  <section class="page" id="${id}">
    <div class="art art--fit" style="--h:${bgKind === 'p4' ? 177.68 : 169.29}">
      ${bg}
      <div class="flow" style="--top:${bgKind === 'p4' ? 24 : 31};--side:13">
        <h2 class="script script--${heading.length > 11 ? 'md' : 'lg'} rise">${heading}</h2>${dd.map((d) => `
        <p class="datebar dayhead rise" style="--d:.1s">${d.weekday}<small>${d.date}</small></p>
        <ol class="tl tl--day">${d.events.map(evItem).join('')}
        </ol>`).join('')}
      </div>
    </div>
  </section>`;
};

const venues = `
  <!-- the two venues, each with the family's own map link -->
  <section class="page" id="p-venue">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p4.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">
      ${P4BELLS}
      <div class="flow" style="--top:26;--side:13">
        <h2 class="script script--lg rise">The Venues</h2>
        ${GARLAND(18, '.1s')}
        <div class="venues">${Object.entries(VENUES).map(([k, v]) => `
          <div class="rise" style="--d:.2s">
            <p class="venue">${esc(v.name)}</p>
            <p class="addr">${esc(v.place)}</p>
            <p class="venue-of">${esc(EVENTS.filter((e) => e.venue === k).map(fullName).join(' · '))}</p>
            <a class="maps maps--wide" data-maps="${k}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${PIN}</svg><span>View on Google Maps</span></a>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </section>`;

const countdown = `
  <!-- the countdown (${COUNTDOWN.at}), worked out live -->
  <section class="page" id="p-countdown">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">${bells(true)}
      <div class="flow" style="--top:26;--side:14">
        <p class="caps caps--sm rise">Counting down to</p>
        <h2 class="script script--lg gap-s rise" style="--d:.1s">Our Big Day</h2>
        ${GARLAND(18, '.2s')}
        <div class="cd rise" id="countdown" data-target="${COUNTDOWN.at}" style="--d:.3s" role="timer" aria-live="off">
          <div class="cd__u"><b data-cd="d">--</b><span>Days</span></div>
          <div class="cd__u"><b data-cd="h">--</b><span>Hours</span></div>
          <div class="cd__u"><b data-cd="m">--</b><span>Minutes</span></div>
          <div class="cd__u"><b data-cd="s">--</b><span>Seconds</span></div>
        </div>
        <p class="script script--md cd__done" id="cdDone" hidden>The Big Day Is Here!</p>
        <p class="datebar gap-m rise" style="--d:.4s">${esc(COUNTDOWN.label)}<small>${esc(COUNTDOWN.small)}</small></p>
      </div>
    </div>
  </section>`;

const family = `
  <!-- the families: every group and name exactly as supplied, and the two contact numbers -->
  <section class="page" id="p-family">
    <div class="art art--fit" style="--h:177.68">
      <img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">${bells(true)}
      <div class="flow" style="--top:22;--side:12">
        <h2 class="sr-only">Our Families</h2>
        ${GARLAND(18, '.15s', 'margin-top:0;')}${FAMILY.map((g) => `
        <div class="kin rise" style="--d:.15s">
          <p class="kin__h">${esc(g.h)}</p>${g.lines ? g.lines.map((l) => `
          <p class="kin__t">${esc(l)}</p>`).join('') : `
          <ul class="kin__list">${g.list.map((l) => `<li class="kin__t">${esc(l)}</li>`).join('')}</ul>`}${g.place ? `
          <p class="kin__place">${esc(g.place)}</p>` : ''}
        </div>`).join('')}
        <div class="kin rise" style="--d:.15s">
          <p class="kin__h">Contact Details</p>
          <p class="kin__tel">${PHONES.map((p) => `<a href="tel:+91${p}" aria-label="Call ${p}"><svg viewBox="0 0 24 24" aria-hidden="true">${TEL}</svg>${p}</a>`).join('')}</p>
        </div>
      </div>
    </div>
  </section>`;

const end = `
  <!-- the last page: With Love; "Thank You" in the painted arch -->
  <section class="page page--end" id="p-end">
    <div class="art" style="--h:150">
      <img class="bg" src="assets/bg/p6.webp" alt="" width="1024" height="1536" loading="lazy" decoding="async">
      <img class="el glide" style="left:6%;top:12%;width:15%;--d:.4s" src="assets/el/bird.webp" alt="" loading="lazy">
      <div class="flow" style="--top:6;--side:20;--bottom:0">
        <h2 class="script script--xl rise">With Love</h2>
        ${GARLAND(18, '.2s', 'margin:calc(var(--cq) * 1.2) auto calc(var(--cq) * 2);')}
        <p class="message rise" style="--d:.3s">Your gracious presence and blessings will make this joyous occasion truly memorable.</p>
      </div>
      <div class="arch-words"><p class="thanks rise" style="--d:.3s">Thank You</p>${GARLAND(13, '.45s', 'margin:calc(var(--cq) * .6) auto 0;')}</div>
      <p class="credit">Created by <a href="https://invitivals.com/?utm_source=invitation&amp;utm_medium=footer&amp;utm_campaign=${SLUG}" target="_blank" rel="noopener">Invitivals</a></p>
    </div>
  </section>`;

/* RSVP (client, 4 Dec 2026; wording of 5 Dec): name + "Are you coming?" with two answers that BOTH mean attending —
   "Yes, I am." (response "yes-i-am") and "Yes I will definitely be there" (response "definitely"); stored by rsvp.php as
   attending "yes" plus the exact answer (js/rsvp.js sends it);
   then Warm Wishes: one button straight into WhatsApp with the family's number and a message the guest can edit */
const WA_NUMBER = '917073720488';
const WA_TEXT = 'Congratulations, Siddhi & Yash! Wishing you both a lifetime of love, happiness and togetherness.';
const WA_ICON = '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/>';
const rsvp = `
  <!-- RSVP, then Warm Wishes on WhatsApp -->
  <section class="page" id="p-rsvp">
    <div class="art art--fit" style="--h:169.29">
      <img class="bg" src="assets/bg/p2.webp" alt="" width="964" height="1632" loading="lazy" decoding="async">
      ${TASSELS}
      <div class="flow" style="--top:31;--side:14">
        <h2 class="script script--md rise" id="rsvp-h">Kindly Confirm<br>Your Attendance</h2>
        ${GARLAND(18, '.1s')}
        <form class="rsvp rise" id="rsvpForm" style="--d:.2s" novalidate aria-labelledby="rsvp-h">
          <label class="rsvp__label" for="rsvpName">Guest Name</label>
          <input class="rsvp__input" id="rsvpName" name="name" autocomplete="name" maxlength="80" placeholder="Your full name" required>
          <fieldset class="rsvp__choice">
            <legend class="rsvp__label">Are you coming?</legend>
            <label class="rsvp__opt"><input type="radio" name="response" value="yes-i-am" required><span>Yes, I am.</span></label>
            <label class="rsvp__opt"><input type="radio" name="response" value="definitely"><span>Yes I will definitely be there</span></label>
          </fieldset>
          <input class="sr-only" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="maps rsvp__send" type="submit" id="rsvpSend"><span>Submit RSVP</span></button>
          <p class="rsvp__msg" id="rsvpMsg" role="status" aria-live="polite" hidden></p>
        </form>
        <p class="message rsvp__thanks" id="rsvpThanks" tabindex="-1" hidden></p>
        <span class="bless-sep rise" aria-hidden="true"></span>
        <h2 class="script script--md rise">Warm Wishes</h2>
        <p class="venue-of rise" style="--d:.1s">Send your blessings to Siddhi &amp; Yash on WhatsApp</p>
        <a class="maps rise" style="--d:.2s" href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}" target="_blank" rel="noopener" data-wa="${WA_NUMBER}"><svg viewBox="0 0 24 24" aria-hidden="true">${WA_ICON}</svg><span>Send Warm Wishes</span></a>
      </div>
    </div>
  </section>`;

const PAGES = [cover, save, blessings, photo,
  dayPage('p-d5', 'The Celebrations Begin', [days[0], days[1], days[2]], 'p2'),
  dayPage('p-d8', 'Festivities', [days[3]], 'p4'),
  dayPage('p-d9', 'The Wedding Day', [days[4]], 'p2'),
  venues, countdown, rsvp, family, end];

/* the RSVP's own small script (the design's app.js is left as it is) */
fs.writeFileSync(path.join(D, 'js/rsvp.js'), `/* written by tools/siddhi-yash-wedding.mjs — Siddhi & Yash RSVP: name + attendance, stored by rsvp.php (this site only).
   The button is locked while sending and the form is replaced by the thank-you once the reply is stored, so a reply is
   not sent twice by accident (rsvp.php also stores the same reply only once within two minutes). */
const form = document.getElementById('rsvpForm');
if (form) {
  const msg = document.getElementById('rsvpMsg'), send = document.getElementById('rsvpSend'), thanks = document.getElementById('rsvpThanks');
  const say = (t) => { msg.textContent = t; msg.hidden = !t; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = form.elements.name.value.trim().replace(/\\s+/g, ' ');
    const choice = form.querySelector('input[name="response"]:checked');
    if (name.length < 2) { say('Please enter your name.'); form.elements.name.focus(); return; }
    if (!choice) { say('Please choose one of the two answers.'); return; }
    busy = true; send.disabled = true; form.classList.add('is-busy'); say('Sending…');
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch('rsvp.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ invitation: 'siddhi-yash-wedding', name, attending: 'yes', response: choice.value, website: form.elements.website.value }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'Your reply could not be sent just now. Please try again.');
      thanks.innerHTML = \`Thank you, \${esc(name)}! Your RSVP has been received — we can't wait to celebrate with you.\`;
      say(''); form.hidden = true; form.style.display = 'none'; thanks.hidden = false; thanks.focus({ preventScroll: true });
    } catch (err) {
      say(err.name === 'AbortError' || err instanceof TypeError ? 'No connection just now. Please check your internet and try again.' : err.message);
    } finally { clearTimeout(timer); busy = false; send.disabled = false; form.classList.remove('is-busy'); }
  });
}
`);
const OGI = `${URL_}assets/${COVER}?v=${V}`;
const html = `<!DOCTYPE html>
<!-- written by tools/siddhi-yash-wedding.mjs — edit the tool, not this file -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(OGD)}">
<meta name="author" content="Invitivals">
<meta name="theme-color" content="#eacfb3">
<link rel="canonical" href="${URL_}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Invitivals">
<meta property="og:locale" content="en_IN">
<meta property="og:url" content="${URL_}">
<meta property="og:title" content="${esc(TITLE)}">
<meta property="og:description" content="${esc(OGD)}">
<meta property="og:image" content="${OGI}">
<meta property="og:image:secure_url" content="${OGI}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Siddhi &amp; Yash · Wedding Invitation · 5 – 9 January 2027 · Bijainagar">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(TITLE)}">
<meta name="twitter:description" content="${esc(OGD)}">
<meta name="twitter:image" content="${OGI}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="assets/bg/opening-ys.webp" fetchpriority="high">
<link rel="modulepreload" href="js/app.js?v=${V}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Playfair+Display:ital,wght@1,500;1,600&family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/invite.css?v=${V}">
</head>
<body class="is-closed">

<!-- opening: the sealed envelope with the client's golden Y S monogram on its wax seal; one tap plays the film, which fades into the cover -->
<div class="opening" id="opening">
  <img class="opening__art" src="assets/bg/opening-ys.webp" alt="A sealed cream envelope with the couple's golden Y S monogram on its wax seal" width="941" height="1672" decoding="async" fetchpriority="high">
  <video class="opening__film" id="film" playsinline webkit-playsinline muted preload="auto" src="assets/media/opening-ys-v3.mp4" aria-hidden="true"></video>
  <button class="tap" id="tap" type="button"><span class="tap__ring" aria-hidden="true"></span><span>Tap to Open</span></button>
</div>

<audio id="music" loop preload="none"></audio>
<button class="mute" id="mute" type="button" aria-pressed="false" aria-label="Pause music" hidden>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path class="mute__note" d="M9 18.5a2.5 2.5 0 1 1-2-2.45V6l10-2v11.5a2.5 2.5 0 1 1-2-2.45V7.4l-6 1.2z"/><path class="mute__bar" d="M4 4l16 16"/></svg>
</button>
<canvas class="petals" id="petals" aria-hidden="true"></canvas>

<main class="stage" id="stage" aria-label="Wedding invitation: Siddhi and Yash">
${PAGES.join('\n')}
</main>
${SHEET}
<noscript><p style="padding:40px 24px;text-align:center;font-family:Georgia,serif;color:#5a3a30">Please enable JavaScript to open this invitation.</p></noscript>
<script type="module" src="js/app.js?v=${V}"></script>
<script type="module" src="js/rsvp.js?v=${V + 1}"></script>
</body>
</html>
`;
const config = `/* written by tools/siddhi-yash-wedding.mjs — edit the tool, not this file.
   Siddhi & Yash — the wedding. The words are in index.html; this holds what the page script needs. */
export const invite = {
  slug: '${SLUG}',
  /* the song of the design the client chose (no song was supplied); null = no music and no music button */
  music: 'assets/media/music.mp3',
  /* the family's own links for the two venues, exactly as supplied */
  venues: ${JSON.stringify(Object.fromEntries(Object.entries(VENUES).map(([k, v]) => [k, { name: v.name, address: v.place, mapsUrl: v.mapsUrl }])), null, 2).replace(/\n/g, '\n  ')},
  /* give up on the opening film after this long and go straight to the invitation */
  videoTimeoutMs: 20000,
};
`;
fs.writeFileSync(path.join(D, 'index.html'), html);
fs.writeFileSync(path.join(D, 'config.js'), config);
if (process.argv[2] === 'links') for (const c of entries) console.log(c.id, gcalUrl(c));
console.log('✓', SLUG, '—', EVENTS.length, 'events ·', entries.length, 'calendar entries');
