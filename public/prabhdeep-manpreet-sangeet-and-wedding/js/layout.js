/* The Prabhdeep & Manpreet text boxes, in % of their page, added to the design's measured art boxes (js/art.js).
   Page 1 is the client's own first-slide picture: its size and its arch come from js/cover.js (written by
   tools/prabhdeep-manpreet-sikh.mjs), and the words are stacked down the arch's axis from just under its point,
   each box as tall as its words with steady gaps, ending above the painted couple. */
import { art } from './art.js';
import { cover } from './cover.js';
import { config } from '../config.js';

art.plate1 = { px: cover.px };
{
  const A = cover.axis, two = config.hero.groom.length > 1;
  const stack = [
    ['h-ik', 34, 5.6, 0.2], ['h-eyebrow', 64, 1.5, 0.9], ['h-rule1', 24, 1.913, 0.9],
    ['h-bride', 62, 4.9, 0.25], ['h-with', 20, 2.8, 0.25], ['h-groom', 62, two ? 9.2 : 4.9, 0.9],
    ['h-rule2', 24, 1.913, 0.9], ['h-dates', 64, 2.0, 0.6], ['h-place', 60, 1.8, 0],
  ];
  let y = cover.top;
  for (const [id, w, hh, gap] of stack) { art[id] = { x: A - w / 2, y, w, h: hh }; y += hh + gap; }
  art['h-end'] = { y };   // where the words end (QC: must stay above cover.bottom)
}

Object.assign(art, {
  /* the Gurbani page on plate 7 (the gold frame, axis 50 %; its opening runs from under the crown ≈ 15 % to the
     foot's point ≈ 84 %, middle ≈ 49 %): Khanda, Shabad and rule centred on that middle (5 Dec revision) */
  'g-khanda': { x: 43.5, y: 31.1, w: 13, h: 7.6 },
  'g-lines': { x: 23, y: 40.5, w: 54, h: 22 },
  'g-rule': { x: 40.7, y: 64.9, w: 18.597, h: 1.794 },

  /* the family's invitation on the upper half of plate 8 (the page shows 0–50 %): eyebrow, Khanda, the words, the couple */
  'i-eyebrow': { x: 12, y: 6.8, w: 76, h: 4.4 },
  'i-khanda': { x: 46.2, y: 11.8, w: 7.6, h: 4.4 },
  'i-line': { x: 15, y: 17.0, w: 70, h: 12.6 },
  'i-bride': { x: 10, y: 30.6, w: 80, h: 3.5 },
  'i-with': { x: 35, y: 34.6, w: 30, h: 2.0 },
  'i-groom': { x: 10, y: 37.2, w: 80, h: 3.5 },

  /* the Bride and Groom pages on plate 7: each composition centred in the frame's opening (axis 50 %, middle ≈ 49 %;
     5 Dec revision: the whole block moved down 7 % of the plate, nothing inside it changed); the Groom's mirrors the
     plate and these boxes. `…2`: a name set on two lines, everything below it moved down */
  'fam-label': { x: 20, y: 32.4, w: 60, h: 5.2 },
  'fam-rule1': { x: 40.7, y: 38.0, w: 18.597, h: 1.794 },
  'fam-name': { x: 15, y: 40.6, w: 70, h: 4.6 },
  'fam-parents': { x: 20, y: 46.4, w: 60, h: 5.2 },
  'fam-rule2': { x: 39.5, y: 53.0, w: 21, h: 2.87 },
  'fam-elders-k': { x: 22, y: 57.0, w: 56, h: 2.3 },
  'fam-elders': { x: 20, y: 59.8, w: 60, h: 5.2 },
  'fam-khanda': { x: 45, y: 53.4, w: 10, h: 5.8 },
  'fam-name2': { x: 15, y: 40.4, w: 70, h: 8.0 },
  'fam-parents2': { x: 20, y: 49.6, w: 60, h: 7.8 },
  'fam-khanda2': { x: 45, y: 59.2, w: 10, h: 5.8 },

  /* page 2: the parchment's date, three lines (day, month, year), centred on the paper (its axis 50.37 %) */
  'p2-date3': { x: 35.37, y: 57.6, w: 30, h: 12.6 },

  /* page 3: the programme cards under the plate's painted "Our Functions" — three (the wedding) or one (the Sangeet,
     on a page cut short under it: app.js) */
  'f-card-1-0': { x: 12, y: 33.0, w: 76, h: 15.0 },
  'f-card-4-0': { x: 12, y: 31.2, w: 76, h: 13.7 },
  'f-card-4-1': { x: 12, y: 46.3, w: 76, h: 13.7 },
  'f-card-4-2': { x: 12, y: 61.4, w: 76, h: 13.7 },
  'f-card-4-3': { x: 12, y: 76.5, w: 76, h: 13.7 },
  'f-card-3-0': { x: 12, y: 34.0, w: 76, h: 14.6 },
  'f-card-3-1': { x: 12, y: 51.6, w: 76, h: 14.6 },
  'f-card-3-2': { x: 12, y: 69.2, w: 76, h: 14.6 },

  /* a function's page on plate 4: title over the arch, the date in the plate's own gold frame (44.6–50 %) */
  'd4-title': { x: 17, y: 28.2, w: 66, h: 6.4 },
  'd4-sub': { x: 17, y: 34.9, w: 66, h: 2.2 },
  'd4-rule': { x: 40.914, y: 37.8, w: 18.597, h: 1.794 },
  'd4-date': { x: 33, y: 45, w: 34, h: 2.6 },
  'd4-weekday': { x: 34.5, y: 47.5, w: 31, h: 2.1 },

  /* the countdown on the upper half of plate 8 */
  'c-title': { x: 12, y: 8.4, w: 76, h: 9.6 },
  'c-rule': { x: 40.914, y: 19.0, w: 18.597, h: 1.794 },
  'c-tray': { x: 15, y: 23.4, w: 70, h: 10.4 },
  'c-date': { x: 15, y: 36.4, w: 70, h: 2.2 },
  'c-weekday': { x: 15, y: 39.2, w: 70, h: 2.2 },

  /* Save the Date on plate 5 (see the reference page for how the plate's own card and buttons are covered) */
  'sd-title': { x: 15.65, y: 14.2, w: 70, h: 5.6 },
  'sd-rule': { x: 41.35, y: 20.6, w: 18.597, h: 1.794 },
  'sd-couple': { x: 15.65, y: 23.5, w: 70, h: 3.4 },
  'sd-names': { x: 20.65, y: 28.0, w: 60, h: 2.0 },
  'sd-venue': { x: 20.65, y: 31.2, w: 60, h: 2.0 },
  'sd-addr': { x: 20.65, y: 33.4, w: 60, h: 1.8 },
  'sd-card': { x: 24.25, y: 38.0, w: 52.8, h: 12.9 },
  'sd-save': { x: 11.85, y: 53.6, w: 37.8, h: 6.0 },
  'sd-maps': { x: 51.45, y: 53.6, w: 37.8, h: 6.0 },

  /* the closing on plate 8 (the page shows the plate from 26 % down; Page() converts these): since the 5 Dec revision
     one centred panel (z-panel, x 8–92 %) holds the whole composition — heading, rule, words, family, date, Khanda,
     contacts — so the contact buttons never sit on the flowers; the same sizes as before, even steps between them */
  'z-panel': { x: 8, y: 31.6, w: 84, h: 48.6 },
  'z-title': { x: 15, y: 34.0, w: 70, h: 8.4 },
  'z-rule': { x: 31.35, y: 43.2, w: 37.726, h: 2.632 },
  'z-lines': { x: 14, y: 46.8, w: 72, h: 4.8 },
  'z-sign': { x: 15, y: 52.8, w: 70, h: 3.4 },
  'z-date': { x: 30, y: 57.0, w: 40, h: 1.8 },
  'z-khanda': { x: 46.4, y: 60.0, w: 7.2, h: 4.2 },
  'z-contacts': { x: 13, y: 65.4, w: 74, h: 12.4 },
});
