#!/usr/bin/env node
/* Priya Kumari & Archis Welankar — wedding invitation (client master brief, 6 Dec 2026) at /priya-archis-wedding/, on
   the design the client chose: the Lokesh & Akansha page (public/lokesh-akansha-wedding), which is only ever READ here.
   Same engine as tools/siddhi-yash-wedding.mjs (also only read), with this page's own fort / temple look.

   Build (in this order):
     node tools/priya-archis-wedding.mjs init        css/js/song from the reference, then tools/priya-archis-wedding-art.mjs
                                                     (sandstone papers, fort, temple niche, the client's Ganesh, name font;
                                                     set FONTWORK=<a folder whose node_modules has subset-font>/x)
     SLUG=priya-archis-wedding MARK=pa node tools/saicharan-lakshmi-cl.mjs           the envelope's seal + el/pa-logo.webp
     node tools/priya-archis-wedding.mjs opening     the envelope still warmed like the papers
     SLUG=priya-archis-wedding MARK=pa FFMPEG=… node tools/saicharan-lakshmi-film.mjs   then cut and warm:
       ffmpeg -i opening-pa.mp4 -t 4.0 -an -vf "hue=h=8:s=0.95" -c:v libx264 -crf 22 -movflags +faststart opening-pa-v2.mp4
       (delete opening-pa.mp4)
     node tools/priya-archis-wedding.mjs             index.html, config.js, js/rsvp.js, assets/cal/*.ics (after every change of words)
     node tools/priya-archis-wedding.mjs cover       the link-preview picture (1200×630, headless Chrome)

   Client assets (invites/src/priya-archis-wedding/):
     ganesh-original.jpg          the Ganesh with "श्री गणेशाय नमः" — the centre of the opening, made see-through, never redrawn
     pa-monogram-original.jpg     the golden P A monogram on black (copied as invites/src/saicharan-lakshmi-engagement/pa-logo.jpg):
                                  the wax seal (still + film), the Save the Date foil, the closing page
     font-reference.jpg           the font the client wants for the couple's names: Bookman bold italic → TeX Gyre Bonum
                                  Bold Italic (fonts/, GUST Font License)
   Every name, event, time, hall and the map link are the client's. "Late" before Mrs. Anita Devi (client, 6 Dec).
   Year 2027 (confirmed by the user 6 Dec: the brief gave no year). The couple photograph has not arrived: PHOTO = null
   keeps its section out; when it comes, put it at invites/src/priya-archis-wedding/couple-photo-original.jpg, set PHOTO,
   run init and the build. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const REF = path.join(ROOT, 'public/lokesh-akansha-wedding');
const SRC = path.join(ROOT, 'invites/src/priya-archis-wedding');
const SLUG = 'priya-archis-wedding', D = path.join(ROOT, 'public', SLUG), URL_ = `https://invitivals.com/${SLUG}/`;
const V = 2;
const COVER = 'og.jpg';
const PHOTO = null;   // 'couple-photo-original.jpg' once the client sends it
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ── the wedding ─────────────────────────────────────────────── */
const YEAR = 2027;
const MAP = 'https://share.google/l5Jns4GbWooJeKNhW';   // the client's one link for all three (opens GCC Hotel and Club)
const VENUE = 'GCC Hotel, Mira Road';
const weekday = (m, d) => new Date(Date.UTC(YEAR, m - 1, d)).toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' });
const EVENTS = [
  { id: 'haldi', name: 'Haldi Ceremony', save: 'Save Haldi Ceremony', d: 11, time: '6:00 PM – 11:00 PM', start: '180000', end: '230000', hall: 'Euphoria - 1', icon: 'haldi', bg: 'p2' },
  { id: 'wedding', name: 'Wedding Ceremony', save: 'Save Wedding Ceremony', d: 12, time: '9:00 AM – 1:30 PM', start: '090000', end: '133000', hall: 'Sapphire - 1', muhurat: '11:39 AM', icon: 'fire', bg: 'p4' },
  { id: 'reception', name: 'Wedding Reception', save: 'Save Wedding Reception', d: 12, time: '6:00 PM – 11:00 PM', start: '180000', end: '230000', hall: 'Sapphire - 1', icon: 'rings', bg: 'p2' },
].map((e) => ({ ...e, weekday: weekday(2, e.d), date: `${e.d} February ${YEAR}`, ymd: `${YEAR}02${String(e.d).padStart(2, '0')}` }));
const BRIDE = { first: 'Priya', name: 'Priya Kumari', rel: 'Daughter of', parents: ['Mr. Manohar Prasad', '& Late Mrs. Anita Devi'] };
const GROOM = { first: 'Archis', name: 'Archis Welankar', rel: 'Son of', parents: ['Mr. Dinesh Welankar', '& Mrs. Prerana Welankar'] };
const MENTIONS = [['Mrs. Vijaya Welankar', 'Grandmother'], ['Mr. Kishor Welankar', 'Uncle']];
const TITLE = 'Priya & Archis | Wedding Invitation';
const OGD = `The wedding of Priya Kumari & Archis Welankar · 11 & 12 February ${YEAR} · ${VENUE}.`;
const COUNTDOWN = { at: `${YEAR}-02-12T11:39:00+05:30`, label: 'Shubh Muhurat · 11:39 AM', small: `${weekday(2, 12)}, 12 February ${YEAR}` };

const CSS = `

/* ═════════ Priya & Archis: this page's own pieces (tools/priya-archis-wedding.mjs) ═════════ */
/* ivory-sandstone instead of blush: the papers are warmed the same way (tools/priya-archis-wedding-art.mjs) */
:root { --paper: #e8d6bb; --beige: #e3d1b4; --stone: #e4cea6; --deva2: 'Tiro Devanagari Marathi', 'Noto Serif Devanagari', 'Mangal', serif;
  --names: 'PA Bookman', 'Bookman Old Style', 'URW Bookman', 'Bookman', Georgia, serif; }
@font-face { font-family: 'PA Bookman'; src: url('../fonts/bonum-bi.woff2') format('woff2'); font-weight: 700; font-style: italic; font-display: swap; }
.page:not(.page--1) .art::before { background: linear-gradient(to top, rgba(227, 209, 180, 0), var(--beige)); }
.art--fit::after { background: linear-gradient(to bottom, rgba(227, 209, 180, 0), var(--beige)); }
/* the couple's names: Bookman bold italic (client, 6 Dec, with a picture of the face) */
.nm { font-family: var(--names); font-weight: 700; font-style: italic; color: var(--maroon); letter-spacing: 0; line-height: 1.18; }
/* ── the opening: श्री वेळणेश्वर प्रसन्न · the client's Ganesh (with its own श्री गणेशाय नमः) · श्री योगेश्वर प्रसन्न ── */
.trio { display: grid; grid-template-columns: 1fr calc(var(--cq) * 34) 1fr; align-items: center; column-gap: calc(var(--cq) * 2); width: calc(var(--cq) * 72); }
.trio__side { font-family: var(--deva2); font-weight: 400; color: var(--maroon); font-size: calc(var(--cq) * 4.7); line-height: 1.45; text-align: center; margin-top: calc(var(--cq) * 4); }
.trio__side span { display: block; white-space: nowrap; }
.trio__side i { display: block; width: calc(var(--cq) * 11); height: 1px; margin: calc(var(--cq) * 1.2) auto; background: linear-gradient(to right, transparent, var(--gold-light), transparent); }
.trio__god { display: block; width: 100%; height: auto; aspect-ratio: 760 / 1221; }
.names-cover { margin-top: calc(var(--cq) * 2.6); display: flex; flex-direction: column; align-items: center; }
.names-cover .nm { font-size: calc(var(--cq) * 9.4); white-space: nowrap; }
.names-cover .amp__and { font-family: var(--names); font-style: italic; font-weight: 700; font-size: calc(var(--cq) * 6.4); color: var(--gold); }
.fort { display: block; flex: none; width: calc(var(--cq) * 92); max-width: none; height: auto; aspect-ratio: 1560 / 429; margin: calc(var(--cq) * 3) 0 0; align-self: center; }
/* ── the families ── */
.fam { display: grid; justify-items: center; gap: calc(var(--cq) * .4); }
.fam .nm { font-size: calc(var(--cq) * 9); margin: calc(var(--cq) * .6) 0 calc(var(--cq) * .4); white-space: nowrap; }
.fam__p span { display: block; }
.fam-sep .nm-amp { font-family: var(--names); font-style: italic; font-weight: 700; font-size: calc(var(--cq) * 6.4); color: var(--gold); }
.bless-sep { display: block; margin: calc(var(--cq) * 5) auto calc(var(--cq) * 3.4); width: calc(var(--cq) * 34); height: 1px; background: linear-gradient(to right, transparent, var(--gold-light), transparent); }
.ment { display: grid; gap: calc(var(--cq) * 2.6); justify-items: center; margin-top: calc(var(--cq) * 2.4); }
.ment p { font-family: var(--serif); font-weight: 700; color: var(--ink); font-size: calc(var(--cq) * 5); line-height: 1.2; }
.ment small { display: block; margin-top: calc(var(--cq) * .6); font-family: var(--caps); font-weight: 600; font-size: calc(var(--cq) * 2.7); letter-spacing: .22em; padding-left: .22em; text-transform: uppercase; color: var(--gold); }
/* ── each celebration in its own temple niche: the carved top, sides drawn here at the same percentages, the plinth ── */
/* the whole niche drawn at .8 of the page's scale (client, 7 Dec: smaller, centred, the flowers on both sides showing) */
.niche { --cq: calc(1cqw * .8); position: relative; width: calc(var(--cq) * 80); margin-top: calc(var(--cq) * 1); filter: drop-shadow(0 calc(var(--cq) * 1.4) calc(var(--cq) * 2.4) rgba(96, 62, 20, .16)); }
.niche__top, .niche__base { display: block; width: 100%; height: auto; }
.niche__top { aspect-ratio: 600 / 236; }
.niche__base { aspect-ratio: 600 / 46; margin-top: -1px; }
.niche__body { position: relative; margin-top: calc(var(--cq) * -18.5); padding: 0 calc(var(--cq) * 7) calc(var(--cq) * 4); display: flex; flex-direction: column; align-items: center; text-align: center;
  background:
    linear-gradient(to right, #a1742a 0, #a1742a .27%, transparent .27%, transparent 99.73%, #a1742a 99.73%),
    linear-gradient(to right, transparent 0, transparent .83%, rgba(180, 138, 78, .6) .83%, rgba(180, 138, 78, .6) 1%, transparent 1%, transparent 3.5%, rgba(180, 138, 78, .6) 3.5%, rgba(180, 138, 78, .6) 3.67%, transparent 3.67%, transparent 96.33%, rgba(180, 138, 78, .6) 96.33%, rgba(180, 138, 78, .6) 96.5%, transparent 96.5%, transparent 99%, rgba(180, 138, 78, .6) 99%, rgba(180, 138, 78, .6) 99.17%, transparent 99.17%),
    linear-gradient(to right, var(--stone) 0, var(--stone) 4.5%, #a1742a 4.5%, #a1742a 4.83%, rgba(253, 246, 232, .8) 4.83%, rgba(253, 246, 232, .8) 95.17%, #a1742a 95.17%, #a1742a 95.5%, var(--stone) 95.5%);
  /* the sides start where the carved top ends (the body rides up into the arch, which has its own fill) */
  background-repeat: no-repeat; background-position: 0 100%; background-size: 100% calc(100% - var(--cq) * 18.5); }
.niche .medal { width: calc(var(--cq) * 13); height: calc(var(--cq) * 13); }
.niche__k { margin-top: calc(var(--cq) * 2); }
.niche__h { margin-top: calc(var(--cq) * .4); font-size: calc(var(--cq) * 9.4); }
.niche .datebar { margin-top: calc(var(--cq) * 1.6); }
.ev-time { margin-top: calc(var(--cq) * 2.2); font-family: var(--serif); font-weight: 700; color: var(--ink); font-size: calc(var(--cq) * 5.2); line-height: 1.2; white-space: nowrap; }
.ev-time small { display: block; font-family: var(--caps); font-weight: 600; font-size: .5em; letter-spacing: .24em; padding-left: .24em; text-transform: uppercase; color: var(--gold); margin-bottom: calc(var(--cq) * .6); }
/* the Muhurat, made to stand out: a maroon plaque in a double gold frame */
.muhurat { position: relative; margin-top: calc(var(--cq) * 3.4); padding: calc(var(--cq) * 2.4) calc(var(--cq) * 7) calc(var(--cq) * 2.6); border-radius: calc(var(--cq) * 2);
  background: radial-gradient(ellipse at 50% 0, #8e2a44, var(--maroon-deep) 75%); color: #f6e2b0; box-shadow: inset 0 0 0 calc(var(--cq) * .6) var(--maroon-deep), inset 0 0 0 calc(var(--cq) * .85) #d9b25c, 0 calc(var(--cq) * 1) calc(var(--cq) * 2.4) rgba(81, 16, 35, .28); }
.muhurat__k { display: block; font-family: var(--caps); font-weight: 600; font-size: calc(var(--cq) * 2.9); letter-spacing: .3em; padding-left: .3em; text-transform: uppercase; color: #e7c268; }
.muhurat__t { display: block; margin-top: calc(var(--cq) * .6); font-family: var(--serif); font-weight: 700; font-size: calc(var(--cq) * 9.6); line-height: 1; color: #fff1cf; font-variant-numeric: lining-nums; font-feature-settings: "lnum" 1; letter-spacing: .02em; }
.muhurat__d { display: block; margin-top: calc(var(--cq) * .6); font-family: var(--deva2); font-size: calc(var(--cq) * 3.6); color: #e7c268; }
.niche__sep { display: block; width: calc(var(--cq) * 30); height: 1px; margin: calc(var(--cq) * 3.4) auto calc(var(--cq) * 2.4); background: linear-gradient(to right, transparent, var(--gold-light), transparent); }
.niche .venue { margin-top: 0; font-size: calc(var(--cq) * 5.6); }
.hall { margin-top: calc(var(--cq) * 1.2); font-family: var(--serif); font-weight: 700; color: var(--ink); font-size: calc(var(--cq) * 4.6); }
.hall span { font-family: var(--caps); font-weight: 600; font-size: .62em; letter-spacing: .2em; padding-left: .2em; text-transform: uppercase; color: var(--gold); margin-right: .5em; }
.acts { display: grid; gap: calc(var(--cq) * 2.2); justify-items: center; margin-top: calc(var(--cq) * 3.6); width: 100%; }
/* the smallest words inside the niche keep a readable size at its smaller scale */
.niche .caps--xs { font-size: calc(var(--cq) * 3.2); }
.niche .datebar { font-size: calc(var(--cq) * 4.4); }
.niche .ev-time small { font-size: max(.5em, 10px); }
.niche .hall span { font-size: max(.62em, 10px); }
.niche .maps { font-size: calc(var(--cq) * 3.9); }
.niche .gcal { font-size: calc(var(--cq) * 3.6); letter-spacing: .07em; }
/* both buttons the full width between the pillars, never wider */
.niche .acts .maps, .niche .gcal { width: 100%; min-width: 0; max-width: 100%; box-sizing: border-box; padding-left: calc(var(--cq) * 2.4); padding-right: calc(var(--cq) * 2.4); }
.niche__body { padding-left: calc(var(--cq) * 6.4); padding-right: calc(var(--cq) * 6.4); }
.niche .muhurat__k { font-size: calc(var(--cq) * 3.4); }
.acts .maps { margin: 0; min-width: calc(var(--cq) * 58); justify-content: center; }
.gcal { display: inline-flex; align-items: center; justify-content: center; gap: calc(var(--cq) * 1.6); min-height: 44px; min-width: calc(var(--cq) * 58); padding: calc(var(--cq) * 2.2) calc(var(--cq) * 4);
  border-radius: 999px; background: #fbf1dc; box-shadow: inset 0 0 0 1.5px rgba(160, 110, 40, .65); text-decoration: none;
  font-family: var(--caps); font-weight: 600; font-size: calc(var(--cq) * 3.1); letter-spacing: .12em; padding-left: calc(var(--cq) * 4 + .12em); text-transform: uppercase; color: var(--maroon); white-space: nowrap; }
.gcal svg { width: calc(var(--cq) * 4.2); height: calc(var(--cq) * 4.2); fill: var(--gold); flex: none; }
.gcal:focus-visible { outline: 2px solid var(--gold); outline-offset: 4px; }
.gcal:active { transform: translateY(1px); }
/* the venue page: the halls of the three celebrations */
.halls { display: grid; gap: calc(var(--cq) * 1.6); margin-top: calc(var(--cq) * 3); width: calc(var(--cq) * 70); }
.halls p { display: flex; justify-content: space-between; align-items: baseline; gap: calc(var(--cq) * 2); padding-bottom: calc(var(--cq) * 1.4); border-bottom: 1px solid rgba(160, 110, 40, .28);
  font-family: var(--serif); font-weight: 700; color: var(--maroon); font-size: calc(var(--cq) * 4.3); text-align: left; }
.halls p span { font-weight: 600; color: var(--ink); font-size: .92em; text-align: right; white-space: nowrap; }
.venue-page .maps { margin-top: calc(var(--cq) * 5); }
/* Add all three: the sheet */
.sheet__card { max-height: calc(100dvh - 24px); overflow: auto; }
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
.cal-btn { margin-top: calc(var(--cq) * 4); }
.scard__num span { margin: 0 .08em; font-size: .62em; vertical-align: .22em; }
/* ── RSVP: name, Accept / Regret, number of guests, a message ── */
.rsvp { width: calc(var(--cq) * 72); display: grid; gap: calc(var(--cq) * 2.2); justify-items: center; margin-top: calc(var(--cq) * 2); }
.rsvp__label { font-family: var(--caps); font-weight: 600; text-transform: uppercase; letter-spacing: .22em; padding-left: .22em; color: var(--gold); font-size: calc(var(--cq) * 2.9); }
.rsvp__label small { text-transform: none; letter-spacing: .02em; font-family: var(--serif); font-style: italic; font-size: 1.2em; color: var(--soft); }
.rsvp__input { width: 100%; min-height: 48px; padding: calc(var(--cq) * 2.2) calc(var(--cq) * 3); border: 0; border-bottom: 1.5px solid rgba(160, 110, 40, .6);
  background: rgba(255, 250, 238, .6); border-radius: calc(var(--cq) * 1.4) calc(var(--cq) * 1.4) 0 0; text-align: center;
  font-family: var(--serif); font-weight: 600; color: var(--ink); font-size: max(16px, calc(var(--cq) * 4.6)); -webkit-appearance: none; appearance: none; }
textarea.rsvp__input { min-height: calc(var(--cq) * 24); resize: vertical; text-align: left; line-height: 1.4; }
.rsvp__input::placeholder { color: rgba(90, 58, 48, .5); font-style: italic; font-weight: 500; }
.rsvp__input:focus { outline: none; border-bottom-color: var(--maroon); background: rgba(255, 250, 238, .9); }
.rsvp__choice { border: 0; margin: calc(var(--cq) * 1.2) 0 0; padding: 0; width: 100%; display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--cq) * 2.4); }
.rsvp__choice legend { grid-column: 1 / -1; margin: 0 auto calc(var(--cq) * 1.6); }
.rsvp__opt { cursor: pointer; }
.rsvp__opt input { position: absolute; opacity: 0; pointer-events: none; }
.rsvp__opt span { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 52px; padding: calc(var(--cq) * 2.4) calc(var(--cq) * 2);
  border-radius: calc(var(--cq) * 2.4); background: #f8ecd6; box-shadow: inset 0 0 0 1.5px rgba(160, 110, 40, .55);
  font-family: var(--serif); font-weight: 700; color: var(--maroon); font-size: calc(var(--cq) * 4.8); line-height: 1.15; transition: background .25s ease, color .25s ease; }
.rsvp__opt span small { font-weight: 600; font-style: italic; font-size: .7em; color: var(--soft); transition: color .25s ease; }
.rsvp__opt input:checked + span { background: linear-gradient(#80203b, var(--maroon-deep)); color: #f8e9c9; box-shadow: inset 0 0 0 1.5px #cfa64f; }
.rsvp__opt input:checked + span small { color: #e7c268; }
.rsvp__opt input:focus-visible + span { outline: 2px solid var(--gold); outline-offset: 3px; }
.rsvp__guests { display: grid; gap: calc(var(--cq) * 1.4); justify-items: center; width: 100%; }
.rsvp__guests[hidden] { display: none; }
.stepper { display: grid; grid-template-columns: 48px 1fr 48px; align-items: center; gap: calc(var(--cq) * 2); width: calc(var(--cq) * 52); }
.stepper button { width: 48px; height: 48px; border: 0; border-radius: 50%; background: #f8ecd6; box-shadow: inset 0 0 0 1.5px rgba(160, 110, 40, .6); color: var(--maroon); font: 700 24px/1 var(--serif); cursor: pointer; }
.stepper button:disabled { opacity: .4; cursor: default; }
.stepper button:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
.stepper output { font-family: var(--serif); font-weight: 700; color: var(--maroon); font-size: calc(var(--cq) * 8); line-height: 1; text-align: center; font-variant-numeric: lining-nums; }
.rsvp__send { margin-top: calc(var(--cq) * 2); }
.rsvp__send:disabled, .rsvp.is-busy .rsvp__send { opacity: .65; }
.rsvp__msg { font-family: var(--serif); font-style: italic; font-weight: 600; color: var(--maroon); font-size: calc(var(--cq) * 4); text-wrap: balance; }
.rsvp__msg.is-err { color: #9b1c1c; }
.rsvp__thanks { margin-top: calc(var(--cq) * 3); }
.rsvp__thanks:focus { outline: none; }
/* ── the last page: the monogram over With Love; "Thank You" in the painted arch ── */
.end-mono { display: block; width: calc(var(--cq) * 18); height: auto; aspect-ratio: 1; margin: 0 auto calc(var(--cq) * 1); }
.thanks { font-family: var(--script); color: var(--maroon); font-size: calc(var(--cq) * 10.4); line-height: 1.1; white-space: nowrap; }
/* wide screens: the page stands on a sandstone wall of dressed blocks (the design's dotted blush, warmed) */
@media (min-width: 521px) {
  body { background: #dcc59e url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='64'%3E%3Cg fill='none' stroke='%23c9ad80' stroke-width='1' opacity='.7'%3E%3Cpath d='M0 .5H120M0 32.5H120M.5 0V32M60.5 0V32M30.5 32V64M90.5 32V64'/%3E%3C/g%3E%3C/svg%3E"); }
  .stage { box-shadow: 0 0 0 1px rgba(161, 116, 42, .35), 0 0 60px rgba(80, 50, 20, .25); }
}
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
`;

/* ── init: the folder from the reference, then the art ─────────────── */
if (process.argv[2] === 'init') {
  for (const d of ['assets/bg', 'assets/el', 'assets/media', 'assets/cal', 'css', 'js', 'fonts']) fs.mkdirSync(path.join(D, d), { recursive: true });
  for (const f of ['el/bell', 'el/bell2', 'el/garland', 'el/bird', 'el/tasselA', 'el/tasselB'])
    fs.copyFileSync(path.join(REF, `assets/${f}.webp`), path.join(D, `assets/${f}.webp`));
  for (const f of ['favicon.svg', 'assets/media/music.mp3']) fs.copyFileSync(path.join(REF, f), path.join(D, f));
  fs.writeFileSync(path.join(D, '.htaccess'), fs.readFileSync(path.join(REF, '.htaccess'), 'utf8').replace(/\r\n/g, '\n').replace('|svg)$"', '|svg|ics|woff2)$"') + '<IfModule mod_mime.c>\n  AddType text/calendar .ics\n  AddType font/woff2 .woff2\n</IfModule>\n'
    /* the RSVP's storage helper and its test key are never served (rsvp.php is the only script guests reach) */
    + '<FilesMatch "^(_store\\.php|store\\.secret\\.php)$">\n  <IfModule mod_authz_core.c>\n    Require all denied\n  </IfModule>\n  <IfModule !mod_authz_core.c>\n    Deny from all\n  </IfModule>\n</FilesMatch>\n');
  let css = fs.readFileSync(path.join(REF, 'css/invite.css'), 'utf8').replace(/\r\n/g, '\n');
  const head = css.indexOf('*/');
  css = `/* Priya & Archis — the wedding (set up by tools/priya-archis-wedding.mjs init from the Lokesh & Akansha design; this copy is this page's own). */` + css.slice(head + 2);
  fs.writeFileSync(path.join(D, 'css/invite.css'), css + CSS);
  /* the page script: the same opening, music, scroll cue, petals, scratch card and countdown; the "Add to Calendar"
     button opens its sheet (data-sheet) */
  let js = fs.readFileSync(path.join(REF, 'js/app.js'), 'utf8').replace(/\r\n/g, '\n');
  const sw = (a, b) => { if (js.split(a).length !== 2) throw new Error('app.js: ' + a.slice(0, 50)); js = js.replace(a, () => b); };
  sw('Lokesh & Akansha — the wedding, groom side.', 'Priya & Archis — the wedding.');
  sw("const sheet = $('#sheet'), calBtn = $('#calBtn');\nif (sheet && calBtn) {\n  calBtn.addEventListener('click', () => { sheet.hidden = false; sheet.querySelector('a').focus(); });\n  for (const el of sheet.querySelectorAll('[data-close]')) el.addEventListener('click', () => { sheet.hidden = true; calBtn.focus(); });\n  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) { sheet.hidden = true; calBtn.focus(); } });",
    "/* every button names its own sheet (data-sheet) */\nlet calBtn = null;\nconst closeSheets = () => { for (const s of document.querySelectorAll('.sheet')) s.hidden = true; if (calBtn) calBtn.focus(); };\nfor (const b of document.querySelectorAll('.cal-btn[data-sheet]')) b.addEventListener('click', () => { const s = document.getElementById(b.dataset.sheet); if (!s) return; calBtn = b; s.hidden = false; s.querySelector('a').focus(); });\nfor (const el of document.querySelectorAll('.sheet [data-close]')) el.addEventListener('click', closeSheets);\ndocument.addEventListener('keydown', (e) => { if (e.key === 'Escape' && [...document.querySelectorAll('.sheet')].some((s) => !s.hidden)) closeSheets(); });\n{");
  sw("'../config.js?v=3'", `'../config.js?v=${V}'`);
  sw("'assets/el/la-logo.webp'", "'assets/el/pa-logo.webp'");
  fs.writeFileSync(path.join(D, 'js/app.js'), js);
  const r = spawnSync(process.execPath, [path.join(ROOT, 'tools/priya-archis-wedding-art.mjs')], { cwd: ROOT, stdio: 'inherit', env: process.env });
  if (r.status) throw new Error('art failed');
  if (PHOTO) { const { default: sharp } = await import('sharp'); await sharp(path.join(SRC, PHOTO)).resize({ width: 1000, withoutEnlargement: true }).webp({ quality: 86 }).toFile(path.join(D, 'assets/el/couple.webp')); }
  console.log('✓ init', SLUG);
  process.exit(0);
}

/* ── opening: the envelope still (written by saicharan-lakshmi-cl.mjs) warmed like the papers, once ── */
if (process.argv[2] === 'opening') {
  const { default: sharp } = await import('sharp');
  const f = path.join(D, 'assets/bg/opening-pa.webp'), mark = path.join(D, 'assets/bg/.opening-graded');
  if (fs.existsSync(mark) && fs.statSync(mark).mtimeMs > fs.statSync(f).mtimeMs) { console.log('· opening already warmed'); process.exit(0); }
  const buf = await sharp(fs.readFileSync(f)).modulate({ hue: 8, saturation: .95 }).webp({ quality: 90, effort: 6 }).toBuffer();
  fs.writeFileSync(f, buf); fs.writeFileSync(mark, 'hue 8, saturation .95\n');
  console.log('✓ opening warmed'); process.exit(0);
}

/* ── cover: the 1200×630 link preview (headless Chrome) ── */
if (process.argv[2] === 'cover') {
  const CH = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const html = path.join(D, '_og.html'), png = path.join(D, '_og.png');
  fs.writeFileSync(html, `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=Tiro+Devanagari+Marathi&display=swap" rel="stylesheet">
<style>@font-face{font-family:B;src:url(fonts/bonum-bi.woff2) format('woff2');font-weight:700;font-style:italic}
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{position:relative;background:#e8d6bb url(assets/bg/p4.webp) center 30%/1200px auto no-repeat;font-family:'Cormorant Garamond',serif;color:#4a2a22}
.wash{position:absolute;inset:0;background:radial-gradient(ellipse 46% 78% at 50% 48%,rgba(246,236,214,.92),rgba(240,226,200,.55) 55%,rgba(232,214,187,0) 80%)}
.c{position:absolute;left:0;right:0;top:50px;display:flex;flex-direction:column;align-items:center;text-align:center}
.halo{position:absolute;left:50%;top:6px;width:250px;height:250px;margin-left:-125px;border-radius:50%;background:radial-gradient(circle,rgba(255,236,180,.75),rgba(255,236,180,0) 68%)}
.mono{position:relative;width:178px;height:178px;filter:drop-shadow(0 7px 12px rgba(90,55,10,.32))}
.k{margin-top:12px;display:flex;align-items:center;gap:16px;font:600 17px Cinzel,serif;letter-spacing:.32em;padding-left:.32em;color:#a1742a;text-transform:uppercase}
.k i,.a i{display:block;width:70px;height:1px;background:linear-gradient(to right,rgba(161,116,42,0),#c9a24f)}
.k i:last-child,.a i:last-child{transform:scaleX(-1)}
.n{font:italic 700 54px/1.06 B,serif;color:#6e1630;margin-top:8px;white-space:nowrap;text-shadow:0 1px 0 rgba(255,248,230,.7)}
.a{display:flex;align-items:center;gap:18px;font:italic 700 34px/1 B,serif;color:#a1742a;margin:2px 0 -2px}
.d{margin-top:16px;font:600 25px Cinzel,serif;letter-spacing:.14em;padding-left:.14em;color:#6e1630}
.v{margin-top:4px;font:600 16px Cinzel,serif;letter-spacing:.3em;padding-left:.3em;color:#a1742a}
.m{margin-top:14px;padding:8px 26px 9px;border-radius:999px;background:linear-gradient(#80203b,#511023);box-shadow:inset 0 0 0 1.5px #d4af5c,0 4px 10px rgba(81,16,35,.25);font:600 15px Cinzel,serif;letter-spacing:.2em;padding-left:calc(26px + .2em);color:#f3dca2}
.m b{color:#fff1cf;font-weight:600}</style></head><body>
<div class="wash"></div>
<div class="c"><div class="halo"></div><img class="mono" src="assets/el/pa-logo.webp">
<div class="k"><i></i>The Wedding of<i></i></div><div class="n">Priya Kumari</div><div class="a"><i></i>&amp;<i></i></div><div class="n">Archis Welankar</div>
<div class="d">11 &amp; 12 FEBRUARY ${YEAR}</div><div class="v">GCC Hotel · Mira Road</div><div class="m">SHUBH MUHURAT · <b>11:39 AM</b></div></div></body></html>`);
  await new Promise((ok, no) => { const p = spawn(CH, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'og-'))}`, '--window-size=1200,630', '--virtual-time-budget=8000', `--screenshot=${png}`, 'file:///' + html.replace(/\\/g, '/')], { stdio: 'ignore' }); p.on('exit', (c) => (c === 0 ? ok() : no(new Error('chrome ' + c)))); });
  const { default: sharp } = await import('sharp');
  await sharp(png).jpeg({ quality: 86, progressive: true, mozjpeg: true }).toFile(path.join(D, 'assets', COVER));
  fs.rmSync(png); fs.rmSync(html);
  console.log('✓ cover', COVER);
  process.exit(0);
}

/* ── the page ───────────────────────────────────────────────── */
const ICON = {
  /* a bowl of haldi with two marigolds */
  haldi: '<path d="M8 26h32c0 8-7 14-16 14S8 34 8 26z"/><path d="M12 26c1-3 6-5 12-5s11 2 12 5"/><path d="M17 33h14"/><circle cx="16" cy="13" r="4"/><circle cx="16" cy="13" r="1.4"/><circle cx="32" cy="11" r="4"/><circle cx="32" cy="11" r="1.4"/><path d="M16 17v4M32 15v6"/>',
  /* the sacred fire of the pheras */
  fire: '<path d="M8 40h32M11 40v-6h26v6"/><path d="M14 34v-4h20v4"/><path d="M24 29c-6-3-6-9-1-14 0 4 2 5 3 6 1-3 0-6-1-9 5 3 9 9 4 17"/><path d="M18 29c-2-2-2-5 0-7M30 29c2-2 2-5 0-7"/>',
  /* two rings: the reception */
  rings: '<circle cx="19" cy="29" r="9"/><circle cx="29" cy="29" r="9"/><path d="M25 16l4-5 4 5-4 4z"/><path d="M25 16h8"/>',
};
const PIN = '<path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>';
const CAL = '<path d="M7 2h2v2h6V2h2v2h3v18H4V4h3zm-1 7v11h12V9zm2 2h3v3H8z"/>';
const at = (pct, H) => `calc(var(--cq) * ${(pct * H / 100).toFixed(1)})`;
const GARLAND = (w = 18, d = '.1s', m = '') => `<img class="orn rise" style="width:calc(var(--cq) * ${w});${m}--d:${d}" src="assets/el/garland.webp" alt="" loading="lazy">`;
const TASSELS = `<img class="el swing" style="left:5.5%;top:${at(36, 169.29)};width:8%;--d:.6s" src="assets/el/tasselB.webp" alt="" loading="lazy">
      <img class="el swing" style="right:5.5%;top:${at(38, 169.29)};width:7%;--d:.8s" src="assets/el/tasselA.webp" alt="" loading="lazy">`;
const bells = (lazy) => [['left:12%', 5.5, 5, .9], ['left:6%', 11.5, 5.6, 1.1], ['right:12%', 5.5, 5, 1], ['right:6%', 11.5, 5.6, 1.2]].map(([side, y, w, d]) => `
      <img class="el swing" style="${side};top:${at(y, 177.68)};width:${w}%;--d:${d}s" src="assets/el/bell.webp" alt=""${lazy ? ' loading="lazy"' : ''}>`).join('');
const P4BELLS = `<img class="el swing" style="left:12%;top:${at(15, 177.68)};width:5.5%;--d:.5s" src="assets/el/bell.webp" alt="" loading="lazy">
      <img class="el swing" style="right:11%;top:${at(20, 177.68)};width:5.5%;--d:.6s" src="assets/el/bell.webp" alt="" loading="lazy">`;
const BG = {
  p1: (lazy = true) => `<img class="bg" src="assets/bg/p1.webp" alt="" width="941" height="1672"${lazy ? ' loading="lazy"' : ''} decoding="async">${bells(lazy)}`,
  p2: () => `<img class="bg" src="assets/bg/p2.webp" alt="" width="964" height="1632" loading="lazy" decoding="async">
      ${TASSELS}`,
  p4: () => `<img class="bg" src="assets/bg/p4.webp" alt="" width="941" height="1672" loading="lazy" decoding="async">
      ${P4BELLS}`,
};
const H = { p1: 177.68, p2: 169.29, p4: 177.68 };

/* calendar */
const icsText = (t) => String(t).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, (c) => '\\' + c);
const fold = (l) => { const out = []; let s = l; while (Buffer.byteLength(s) > 73) { let n = 73; while (Buffer.byteLength(s.slice(0, n)) > 73) n--; out.push(s.slice(0, n)); s = ' ' + s.slice(n); } out.push(s); return out.join('\r\n'); };
const entries = EVENTS.map((e) => ({ id: e.id, name: `${e.name} — Priya & Archis`, start: `${e.ymd}T${e.start}`, end: `${e.ymd}T${e.end}`,
  loc: `${VENUE} (Hall: ${e.hall})`,
  desc: [`${e.weekday}, ${e.date} · ${e.time}`, ...(e.muhurat ? [`Muhurat: ${e.muhurat}`] : []), `Venue: ${VENUE}`, `Hall: ${e.hall}`, `Location: ${MAP}`, '', 'The wedding of Priya Kumari & Archis Welankar'].join('\n') }));
const entryOf = (e) => entries.find((c) => c.id === e.id);
const vevent = (c) => ['BEGIN:VEVENT', `UID:${SLUG}-${c.id}@invitivals.com`, 'DTSTAMP:20261206T000000Z', `DTSTART;TZID=Asia/Kolkata:${c.start}`, `DTEND;TZID=Asia/Kolkata:${c.end}`,
  `SUMMARY:${icsText(c.name)}`, `LOCATION:${icsText(c.loc)}`, `DESCRIPTION:${icsText(`${c.desc}\n${URL_}`)}`, `URL:${URL_}`,
  'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(c.name)}`, 'END:VALARM', 'END:VEVENT'];
const ics = (list) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Priya & Archis Wedding//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'X-WR-CALNAME:Priya & Archis · Wedding', 'X-WR-TIMEZONE:Asia/Kolkata',
  'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
  ...list.flatMap(vevent), 'END:VCALENDAR', ''].map(fold).join('\r\n');
const gcalUrl = (c) => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: c.name,
  dates: `${c.start}/${c.end}`, ctz: 'Asia/Kolkata', location: c.loc, details: `${c.desc}\n${URL_}` }).toString();
const gcal = (c) => esc(gcalUrl(c));
fs.mkdirSync(path.join(D, 'assets/cal'), { recursive: true });
for (const c of entries) fs.writeFileSync(path.join(D, `assets/cal/${c.id}.ics`), ics([c]));
fs.writeFileSync(path.join(D, 'assets/cal/all.ics'), ics(entries));

const SHEET = `
<div class="sheet" id="sheet-all" hidden>
  <div class="sheet__veil" data-close></div>
  <div class="sheet__card" role="dialog" aria-modal="true" aria-labelledby="sheet-all-t">
    <p class="sheet__kicker">11 &amp; 12 February ${YEAR} · Mira Road</p>
    <h2 class="sheet__title" id="sheet-all-t">Mark Your Calendar</h2>
    <a class="sheet__btn sheet__btn--primary" href="assets/cal/all.ics" download="priya-archis-wedding.ics"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg>All three · Apple / Outlook (.ics)</a>${EVENTS.map((e) => { const c = entryOf(e); return `
    <div class="sheet__row"><p class="sheet__ev">${esc(e.name)}<small>${esc(`${e.weekday.slice(0, 3)}, ${e.d} Feb · ${e.time}`)}</small></p>
      <a class="sheet__pill sheet__pill--g" href="${gcal(c)}" target="_blank" rel="noopener" data-gcal="${e.id}" aria-label="${esc(e.name)}: add to Google Calendar">Google</a>
      <a class="sheet__pill sheet__pill--f" href="assets/cal/${e.id}.ics" download="${e.id}.ics" data-ics="${e.id}" aria-label="${esc(e.name)}: calendar file for Apple Calendar or Outlook">Apple · Outlook</a></div>`; }).join('')}
    <p class="sheet__hint">India time (Asia/Kolkata). Each celebration is added on its own.</p>
    <button class="sheet__close" type="button" data-close>Close</button>
  </div>
</div>`;
const calBtn = (d = '.4s') => `<button class="maps cal-btn rise" type="button" data-sheet="sheet-all" style="--d:${d}" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg><span>Mark Your Calendar</span></button>`;
const mapBtn = (label, d = '.1s', extra = '') => `<a class="maps${extra}" href="${MAP}" target="_blank" rel="noopener" data-map style="--d:${d}"><svg viewBox="0 0 24 24" aria-hidden="true">${PIN}</svg><span>${label}</span></a>`;

const cover = `
  <!-- 1 · the opening: श्री वेळणेश्वर प्रसन्न · the client's Ganesh with श्री गणेशाय नमः · श्री योगेश्वर प्रसन्न; the couple; the fort -->
  <section class="page page--1" id="p1">
    <div class="art art--fit" style="--h:177.68">
      ${BG.p1(false)}
      <div class="flow" style="--top:25;--side:9;--bottom:4">
        <div class="trio" lang="mr">
          <p class="trio__side rise" style="--d:.45s"><span>श्री</span><span>वेळणेश्वर</span><i aria-hidden="true"></i><span>प्रसन्न</span></p>
          <img class="trio__god pop" style="--d:.2s" src="assets/el/ganesh.webp" alt="Lord Ganesha, with the words श्री गणेशाय नमः" width="760" height="1221" decoding="async" fetchpriority="high">
          <p class="trio__side rise" style="--d:.55s"><span>श्री</span><span>योगेश्वर</span><i aria-hidden="true"></i><span>प्रसन्न</span></p>
        </div>
        ${GARLAND(20, '.7s', 'margin:calc(var(--cq) * 3) auto calc(var(--cq) * 1.6);')}
        <p class="caps caps--sm rise" style="--d:.8s">The Wedding of</p>
        <h1 class="names-cover">
          <span class="nm rise" style="--d:.95s">Priya Kumari</span>
          <span class="amp rise" style="--d:1.1s" aria-label="and"><span class="amp__line" aria-hidden="true"></span><span class="amp__and" aria-hidden="true">&amp;</span><span class="amp__line" aria-hidden="true"></span></span>
          <span class="nm rise" style="--d:1.25s">Archis Welankar</span>
        </h1>
        <p class="datebar gap-s rise" style="--d:1.4s">11 &amp; 12 February ${YEAR}<small>GCC Hotel · Mira Road</small></p>
        <img class="fort rise" style="--d:1.55s" src="assets/el/fort.webp" alt="" width="1560" height="429" decoding="async">
        <button class="cue rise" id="cue" type="button" style="--d:1.8s" aria-label="Scroll down to the rest of the invitation">Scroll to explore<svg viewBox="0 0 22 20" aria-hidden="true"><path d="M4 3l7 6 7-6"/><path d="M4 10l7 6 7-6"/></svg></button>
      </div>
    </div>
  </section>`;

const save = `
  <!-- 2 · Save the Date: the design's gold-foil scratch card with the client's P A monogram; then the calendar -->
  <section class="page" id="p-save">
    <div class="art art--fit" style="--h:169.29">
      ${BG.p2()}
      <div class="flow" style="--top:33;--side:14">
        <h2 class="script script--lg rise">Save the Date</h2>
        <div class="scard rise" id="scard" style="--d:.3s">
          <div class="scard__face" id="scardFace">
            <p class="scard__kicker">Our Wedding Celebrations</p>
            <p class="scard__day">${weekday(2, 11)} &amp; ${weekday(2, 12)}</p>
            <p class="scard__num">11<span>&amp;</span>12</p>
            <p class="scard__month">February <span>${YEAR}</span></p>
            <img class="scard__orn" src="assets/el/garland.webp" alt="" loading="lazy">
            <p class="scard__place">GCC Hotel · Mira Road</p>
          </div>
          <canvas class="scard__foil" id="foil" role="button" tabindex="0" aria-label="Scratch card: rub it with your finger or the mouse to reveal our wedding dates. Press Enter to reveal." aria-describedby="scardNote"></canvas>
          <span class="scard__hint" id="scardHint" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11.2V5.5a1.5 1.5 0 0 1 3 0v4.7l.1-1.2a1.5 1.5 0 0 1 3 .1v1.3a1.5 1.5 0 0 1 3 .2V12a1.5 1.5 0 0 1 2.9.3v3.4c0 3.5-2.6 6.3-6.2 6.3h-1.3c-2 0-3.4-.8-4.7-2.4L5.7 15.6a1.6 1.6 0 0 1 2.3-2.2z"/></svg></span>
          <p class="sr-only" id="scardNote" aria-live="polite">Scratch the card to reveal the dates.</p>
        </div>
        ${calBtn()}
      </div>
    </div>
  </section>`;

const familyBlock = (p, k) => `
        <div class="fam rise" style="--d:${(.15 + k * .1).toFixed(2)}s">
          <p class="fam__l">${k ? 'The Groom' : 'The Bride'}</p>
          <p class="nm">${esc(p.name)}</p>
          <p class="fam__k">${esc(p.rel)}</p>
          <p class="fam__p">${p.parents.map((x) => `<span>${esc(x)}</span>`).join('')}</p>
        </div>`;
const families = `
  <!-- 3 · the invitation and the families, then the special mentions, exactly as supplied ("Late" before Mrs. Anita Devi) -->
  <section class="page" id="p-family">
    <div class="art art--fit" style="--h:177.68">
      ${BG.p1()}
      <div class="flow" style="--top:24;--side:13">
        <h2 class="script script--md rise">Together with Our Families</h2>
        ${GARLAND(18, '.1s')}
        <p class="para rise" style="--d:.15s">we request the pleasure of your company and blessings at the wedding of</p>
        <span class="bless-sep" aria-hidden="true" style="margin:calc(var(--cq) * 3.4) auto calc(var(--cq) * 2.6)"></span>
        ${familyBlock(BRIDE, 0)}
        <p class="fam-sep rise" aria-hidden="true"><span class="amp__line"></span><span class="nm-amp">&amp;</span><span class="amp__line"></span></p>
        ${familyBlock(GROOM, 1)}
        <span class="bless-sep rise" aria-hidden="true"></span>
        <p class="caps caps--md rise">With the Blessings of</p>
        <div class="ment rise" style="--d:.15s">${MENTIONS.map(([n, r]) => `
          <p>${esc(n)}<small>${esc(r)}</small></p>`).join('')}
        </div>
      </div>
    </div>
  </section>`;

const photo = PHOTO ? `
  <!-- the couple's own photograph, whole, in the design's frame -->
  <section class="page" id="p-photo">
    <div class="art art--fit" style="--h:177.68">
      ${BG.p4()}
      <div class="flow" style="--top:24;--side:14">
        <h2 class="script script--md rise">Two Hearts, One Journey</h2>
        ${GARLAND(18, '.15s')}
        <figure class="frame pop" style="--d:.3s"><img src="assets/el/couple.webp" alt="Priya and Archis" loading="lazy" decoding="async"></figure>
      </div>
    </div>
  </section>` : '';

const eventPage = (e, k) => { const c = entryOf(e);
  return `
  <!-- ${k + 4} · ${e.name}: ${e.weekday}, ${e.date}, ${e.time}, ${VENUE}, Hall ${e.hall}${e.muhurat ? `, Muhurat ${e.muhurat}` : ''} -->
  <section class="page page--event" id="p-${e.id}">
    <div class="art art--fit" style="--h:${H[e.bg]}">
      ${BG[e.bg]()}
      <div class="flow" style="--top:${e.bg === 'p2' ? 25 : 18};--side:10">
        <article class="niche rise" aria-labelledby="h-${e.id}">
          <img class="niche__top" src="assets/el/arch-top.webp" alt="" width="1200" height="472" loading="lazy" decoding="async">
          <div class="niche__body">
            <span class="medal" aria-hidden="true"><svg viewBox="0 0 48 48">${ICON[e.icon]}</svg></span>
            <p class="caps caps--xs niche__k">${['The First Celebration', 'The Sacred Union', 'The Grand Evening'][k]}</p>
            <h2 class="script niche__h" id="h-${e.id}">${esc(e.name)}</h2>
            <p class="datebar">${esc(e.weekday)}<small>${esc(e.date)}</small></p>
            <p class="ev-time"><small>Time</small>${esc(e.time)}</p>${e.muhurat ? `
            <p class="muhurat"><span class="muhurat__k">Shubh Muhurat</span><span class="muhurat__t">${esc(e.muhurat)}</span><span class="muhurat__d" lang="mr">शुभ मुहूर्त</span></p>` : ''}
            <span class="niche__sep" aria-hidden="true"></span>
            <p class="venue">${esc(VENUE)}</p>
            <p class="hall"><span>Hall</span>${esc(e.hall)}</p>
            <div class="acts">
              ${mapBtn('Get Directions')}
              <a class="gcal" href="${gcal(c)}" target="_blank" rel="noopener" data-gcal="${e.id}" aria-label="${esc(e.save)}: add it to Google Calendar"><svg viewBox="0 0 24 24" aria-hidden="true">${CAL}</svg>${esc(e.save)}</a>
            </div>
          </div>
          <img class="niche__base" src="assets/el/arch-base.webp" alt="" width="1200" height="92" loading="lazy" decoding="async">
        </article>
      </div>
    </div>
  </section>`; };

const venue = `
  <!-- the venue: GCC Hotel, Mira Road, the three halls, the client's map link -->
  <section class="page venue-page" id="p-venue">
    <div class="art art--fit" style="--h:177.68">
      ${BG.p4()}
      <div class="flow" style="--top:20;--side:13">
        <h2 class="script script--lg rise">The Venue</h2>
        ${GARLAND(18, '.1s')}
        <p class="venue rise" style="--d:.15s">GCC Hotel</p>
        <p class="addr rise" style="--d:.2s">Mira Road</p>
        <div class="halls rise" style="--d:.25s">${EVENTS.map((e) => `
          <p>${esc(e.name)}<span>${esc(e.hall)}</span></p>`).join('')}
        </div>
        ${mapBtn('Get Directions', '.3s', ' rise')}
      </div>
    </div>
  </section>`;

const countdown = `
  <!-- the countdown to the Muhurat (${COUNTDOWN.at}), worked out live -->
  <section class="page" id="p-countdown">
    <div class="art art--fit" style="--h:177.68">
      ${BG.p1()}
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

const rsvp = `
  <!-- RSVP: stored by rsvp.php (this folder's own data/), read at /admin/priya-archis-rsvp/?k=… -->
  <section class="page" id="p-rsvp">
    <div class="art art--fit" style="--h:169.29">
      ${BG.p2()}
      <div class="flow" style="--top:30;--side:12">
        <h2 class="script script--md rise" id="rsvp-h">Kindly Confirm<br>Your Presence</h2>
        ${GARLAND(18, '.1s')}
        <form class="rsvp rise" id="rsvpForm" style="--d:.2s" novalidate aria-labelledby="rsvp-h">
          <label class="rsvp__label" for="rsvpName">Guest Name</label>
          <input class="rsvp__input" id="rsvpName" name="name" autocomplete="name" maxlength="80" placeholder="Your full name" required>
          <fieldset class="rsvp__choice">
            <legend class="rsvp__label">Will you join us?</legend>
            <label class="rsvp__opt"><input type="radio" name="attending" value="yes" required><span>Accept<small>Joyfully</small></span></label>
            <label class="rsvp__opt"><input type="radio" name="attending" value="no"><span>Regret<small>With best wishes</small></span></label>
          </fieldset>
          <div class="rsvp__guests" id="rsvpGuests" hidden>
            <p class="rsvp__label" id="rsvpGuestsL">Number of Guests <small>(including you)</small></p>
            <div class="stepper" role="group" aria-labelledby="rsvpGuestsL">
              <button type="button" id="gMinus" aria-label="One guest fewer">−</button>
              <output id="gCount" name="guests" aria-live="polite">1</output>
              <button type="button" id="gPlus" aria-label="One guest more">+</button>
            </div>
          </div>
          <label class="rsvp__label" for="rsvpMsg2">Message <small>(optional)</small></label>
          <textarea class="rsvp__input" id="rsvpMsg2" name="message" maxlength="500" placeholder="Your wishes for Priya &amp; Archis"></textarea>
          <input class="sr-only" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="maps rsvp__send" type="submit" id="rsvpSend"><span>Send RSVP</span></button>
          <p class="rsvp__msg" id="rsvpMsg" role="status" aria-live="polite" hidden></p>
        </form>
        <p class="message rsvp__thanks" id="rsvpThanks" tabindex="-1" hidden></p>
      </div>
    </div>
  </section>`;

const end = `
  <!-- the last page: the P A monogram, With Love; "Thank You" in the painted arch -->
  <section class="page page--end" id="p-end">
    <div class="art" style="--h:150">
      <img class="bg" src="assets/bg/p6.webp" alt="" width="1024" height="1536" loading="lazy" decoding="async">
      <img class="el glide" style="left:6%;top:12%;width:15%;--d:.4s" src="assets/el/bird.webp" alt="" loading="lazy">
      <div class="flow" style="--top:3;--side:22;--bottom:0">
        <img class="end-mono pop" style="--d:.1s" src="assets/el/pa-logo.webp" alt="The P A monogram of Priya and Archis" width="900" height="900" loading="lazy" decoding="async">
        <h2 class="script script--xl rise" style="--d:.2s">With Love</h2>
        ${GARLAND(18, '.3s', 'margin:calc(var(--cq) * 1.2) auto calc(var(--cq) * 2);')}
        <p class="message rise" style="--d:.35s">Your gracious presence and blessings will make our celebration complete.</p>
      </div>
      <div class="arch-words"><p class="thanks rise" style="--d:.3s">Thank You</p>${GARLAND(13, '.45s', 'margin:calc(var(--cq) * .6) auto 0;')}</div>
      <p class="credit">Created by <a href="https://invitivals.com/?utm_source=invitation&amp;utm_medium=footer&amp;utm_campaign=${SLUG}" target="_blank" rel="noopener">Invitivals</a></p>
    </div>
  </section>`;

const PAGES = [cover, save, families, photo, ...EVENTS.map(eventPage), venue, countdown, rsvp, end].filter(Boolean);

/* the RSVP's own small script (the design's app.js is left as it is) */
fs.writeFileSync(path.join(D, 'js/rsvp.js'), `/* written by tools/priya-archis-wedding.mjs — Priya & Archis RSVP: name, Accept / Regret, number of guests (when
   accepting), an optional message; stored by rsvp.php (this site only). The button is locked while sending, every
   failure is said in words (nothing fails silently), and the form gives way to the thank-you once the reply is stored. */
const form = document.getElementById('rsvpForm');
if (form) {
  const msg = document.getElementById('rsvpMsg'), send = document.getElementById('rsvpSend'), thanks = document.getElementById('rsvpThanks');
  const guests = document.getElementById('rsvpGuests'), out = document.getElementById('gCount'), minus = document.getElementById('gMinus'), plus = document.getElementById('gPlus');
  const MAX = 10; let n = 1;
  const setN = (v) => { n = Math.max(1, Math.min(MAX, v)); out.value = out.textContent = String(n); minus.disabled = n <= 1; plus.disabled = n >= MAX; };
  minus.addEventListener('click', () => setN(n - 1)); plus.addEventListener('click', () => setN(n + 1)); setN(1);
  const say = (t, err) => { msg.textContent = t; msg.hidden = !t; msg.classList.toggle('is-err', !!err); };
  for (const r of form.querySelectorAll('input[name="attending"]')) r.addEventListener('change', () => { guests.hidden = form.querySelector('input[name="attending"]:checked').value !== 'yes'; say(''); });
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = form.elements.name.value.trim().replace(/\\s+/g, ' ');
    const choice = form.querySelector('input[name="attending"]:checked');
    if (name.length < 2) { say('Please enter your name.', true); form.elements.name.focus(); return; }
    if (!choice) { say('Please choose Accept or Regret.', true); form.querySelector('input[name="attending"]').focus(); return; }
    const yes = choice.value === 'yes';
    busy = true; send.disabled = true; form.classList.add('is-busy'); say('Sending…');
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch('rsvp.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ invitation: '${SLUG}', name, attending: choice.value, guests: yes ? n : 0, message: form.elements.message.value.trim(), website: form.elements.website.value }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'Your reply could not be sent just now. Please try again.');
      thanks.innerHTML = yes ? \`Thank you, \${esc(name)}! Your RSVP for \${n} \${n === 1 ? 'guest' : 'guests'} has been received — we can't wait to celebrate with you.\`
        : \`Thank you, \${esc(name)}. We will miss you, and we are grateful for your wishes.\`;
      say(''); form.hidden = true; form.style.display = 'none'; thanks.hidden = false; thanks.focus({ preventScroll: true });
    } catch (err) {
      say(err.name === 'AbortError' || err instanceof TypeError ? 'No connection just now. Please check your internet and try again.' : err.message, true);
    } finally { clearTimeout(timer); busy = false; send.disabled = false; form.classList.remove('is-busy'); }
  });
}
`);
const OGI = `${URL_}assets/${COVER}?v=${V}`;
const html = `<!DOCTYPE html>
<!-- written by tools/priya-archis-wedding.mjs — edit the tool, not this file -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(TITLE)}</title>
<meta name="description" content="${esc(OGD)}">
<meta name="author" content="Invitivals">
<meta name="theme-color" content="#e3d1b4">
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
<meta property="og:image:alt" content="Priya Kumari &amp; Archis Welankar · Wedding Invitation · 11 &amp; 12 February ${YEAR} · GCC Hotel, Mira Road">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(TITLE)}">
<meta name="twitter:description" content="${esc(OGD)}">
<meta name="twitter:image" content="${OGI}">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="assets/bg/opening-pa.webp" fetchpriority="high">
<link rel="preload" as="font" href="fonts/bonum-bi.woff2" type="font/woff2" crossorigin>
<link rel="modulepreload" href="js/app.js?v=${V}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Tiro+Devanagari+Marathi&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/invite.css?v=${V}">
</head>
<body class="is-closed">

<!-- opening: the sealed envelope with the client's golden P A monogram on its wax seal; one tap plays the film, which fades into the cover -->
<div class="opening" id="opening">
  <img class="opening__art" src="assets/bg/opening-pa.webp" alt="A sealed cream envelope with the couple's golden P A monogram on its wax seal" width="941" height="1672" decoding="async" fetchpriority="high">
  <video class="opening__film" id="film" playsinline webkit-playsinline muted preload="auto" src="assets/media/opening-pa-v2.mp4" aria-hidden="true"></video>
  <button class="tap" id="tap" type="button"><span class="tap__ring" aria-hidden="true"></span><span>Tap to Open</span></button>
</div>

<audio id="music" loop preload="none"></audio>
<button class="mute" id="mute" type="button" aria-pressed="false" aria-label="Pause music" hidden>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path class="mute__note" d="M9 18.5a2.5 2.5 0 1 1-2-2.45V6l10-2v11.5a2.5 2.5 0 1 1-2-2.45V7.4l-6 1.2z"/><path class="mute__bar" d="M4 4l16 16"/></svg>
</button>
<canvas class="petals" id="petals" aria-hidden="true"></canvas>

<main class="stage" id="stage" aria-label="Wedding invitation: Priya Kumari and Archis Welankar">
${PAGES.join('\n')}
</main>
${SHEET}
<noscript><p style="padding:40px 24px;text-align:center;font-family:Georgia,serif;color:#5a3a30">Please enable JavaScript to open this invitation.</p></noscript>
<script type="module" src="js/app.js?v=${V}"></script>
<script type="module" src="js/rsvp.js?v=${V}"></script>
</body>
</html>
`;
const config = `/* written by tools/priya-archis-wedding.mjs — edit the tool, not this file.
   Priya & Archis — the wedding. The words are in index.html; this holds what the page script needs. */
export const invite = {
  slug: '${SLUG}',
  /* the song of the design the client chose (no song was supplied); null = no music and no music button */
  music: 'assets/media/music.mp3',
  /* the client's one map link for all three celebrations, exactly as supplied */
  venues: { gcc: { name: 'GCC Hotel', address: 'Mira Road', mapsUrl: '${MAP}' } },
  /* give up on the opening film after this long and go straight to the invitation */
  videoTimeoutMs: 20000,
};
`;
fs.writeFileSync(path.join(D, 'index.html'), html);
fs.writeFileSync(path.join(D, 'config.js'), config);
if (process.argv[2] === 'links') for (const c of entries) console.log(c.id, gcalUrl(c));
console.log('✓', SLUG, '—', EVENTS.map((e) => `${e.name} ${e.weekday} ${e.date}`).join(' · '));
