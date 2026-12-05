/* Jitendar & Neha: the page's own text boxes, in % of their page, added to the design's measured art boxes
   (js/art.js). 1 % of a page's height is 1.777 cqw (the plates are 941 × 1672). */
import { art } from './art.js';

Object.assign(art, {
  /* page 1: the invitation, groom first, centred on the arch (its axis is at 52.4 %). Ganesha, the Vakratunda
     shloka, the late grandparents' blessing, the two names each with their parents, the dates, the place. The
     block starts under the arch's cusps (~13 %) and ends above the painted couple (their heads at ~57 %). */
  'h-ganesha': { x: 48.7, y: 12.2, w: 7.4, h: 5.65 },
  'h-hindi': { x: 14.4, y: 18.5, w: 76, h: 4.2 },
  'h-rule1': { x: 40.4, y: 23.0, w: 24, h: 1.913 },
  'h-bless-k': { x: 27.4, y: 25.3, w: 50, h: 1.4 },
  'h-bless': { x: 22.4, y: 26.9, w: 60, h: 3.8 },
  'h-groom': { x: 22.4, y: 31.0, w: 60, h: 4.6 },
  'h-groom-par': { x: 14.4, y: 35.6, w: 76, h: 1.8 },
  'h-with': { x: 37.4, y: 37.75, w: 30, h: 2.6 },
  'h-bride': { x: 22.4, y: 40.3, w: 60, h: 4.6 },
  'h-bride-par': { x: 14.4, y: 44.9, w: 76, h: 1.8 },
  'h-rule2': { x: 40.4, y: 47.45, w: 24, h: 1.913 },
  'h-dates': { x: 22.4, y: 50.0, w: 60, h: 2.2 },
  'h-place': { x: 22.4, y: 52.65, w: 60, h: 1.9 },

  /* page 2: the parchment's date, three lines (day, month, year), centred on the paper (its axis 50.37 %) */
  'p2-date3': { x: 35.37, y: 57.6, w: 30, h: 12.6 },

  /* page 3: the two days as two tall cards under the plate's "Our Functions" lettering */
  'f-card-a': { x: 10, y: 31.0, w: 80, h: 27.4 },
  'f-card-b': { x: 10, y: 61.0, w: 80, h: 25.0 },

  /* the day pages on plate 4: title over the arch, date in the plate's own gold frame (44.6–50 %) */
  'd4-title': { x: 17, y: 28.6, w: 66, h: 6.4 },
  'd4-rule': { x: 40.914, y: 37.2, w: 18.597, h: 1.794 },
  'd4-date': { x: 33, y: 45, w: 34, h: 2.6 },
  'd4-weekday': { x: 34.5, y: 47.5, w: 31, h: 2.1 },

  /* the countdown on the top half of plate 8 */
  'c-title': { x: 15, y: 9.2, w: 70, h: 8.6 },
  'c-rule': { x: 40.914, y: 18.6, w: 18.597, h: 1.794 },
  'c-lines': { x: 22, y: 21.2, w: 56, h: 3.9 },
  'c-tray': { x: 15, y: 27.2, w: 70, h: 10.4 },
  'c-date': { x: 20, y: 39.6, w: 60, h: 2.6 },
  'c-weekday': { x: 20, y: 42.1, w: 60, h: 2.1 },

  /* Save the Date on plate 5, one block on the arch's axis (50.65 %); the address takes two lines */
  'sd-title': { x: 15.65, y: 14.2, w: 70, h: 5.6 },
  'sd-rule': { x: 41.35, y: 20.4, w: 18.597, h: 1.794 },
  'sd-couple': { x: 15.65, y: 23.0, w: 70, h: 3.4 },
  'sd-names': { x: 20.65, y: 27.0, w: 60, h: 2.0 },
  'sd-venue': { x: 20.65, y: 29.7, w: 60, h: 2.0 },
  'sd-addr': { x: 13.65, y: 32.0, w: 74, h: 5.1 },
  'sd-card': { x: 24.25, y: 38.6, w: 52.8, h: 12.6 },
  'sd-save': { x: 11.85, y: 53.6, w: 37.8, h: 6.0 },
  'sd-maps': { x: 51.45, y: 53.6, w: 37.8, h: 6.0 },

  /* Our Memories on plate 8 (whole): the title on the plain wall, the four photographs as two rows of framed
     prints (3:4) over the middle, the plate's flowers showing round them and below */
  'm-title': { x: 15, y: 7.0, w: 70, h: 5.4 },
  'm-rule': { x: 40.914, y: 12.7, w: 18.597, h: 1.794 },
  'm-grid': { x: 8, y: 15.6, w: 84, h: 62.6 },
  'm-hint': { x: 29, y: 79.4, w: 42, h: 2.5 },

  /* the family page on plate 7 (the design's empty gold frame, axis at 50 %, clear between y 22–66 %) */
  'k-title': { x: 15, y: 33.0, w: 70, h: 5.2 },
  'k-rule1': { x: 40.7, y: 38.7, w: 18.597, h: 1.794 },
  'k-lines': { x: 17, y: 41.4, w: 66, h: 5.8 },
  'k-heart': { x: 39.5, y: 48.2, w: 21, h: 2.87 },
  'k-from': { x: 22, y: 51.2, w: 56, h: 2.4 },
  'k-names': { x: 12, y: 53.7, w: 76, h: 4.2 },

  /* the RSVP page on plate 7, mirrored (boxes flipped by the page itself) */
  'r-title': { x: 20, y: 29.4, w: 60, h: 5.2 },
  'r-rule1': { x: 40.7, y: 35.0, w: 18.597, h: 1.794 },
  'r-names': { x: 20, y: 37.4, w: 60, h: 4.9 },
  'r-call': { x: 25, y: 43.2, w: 50, h: 4.8 },
  'r-heart': { x: 39.5, y: 49.0, w: 21, h: 2.87 },
  'r-special-k': { x: 22, y: 52.6, w: 56, h: 2.2 },
  'r-special': { x: 15, y: 55.1, w: 70, h: 3.0 },
  'r-welcome': { x: 17, y: 59.0, w: 66, h: 5.4 },

  /* closing on plate 8 (the page shows the plate from 26 % down; Page() converts these) */
  'z-title': { x: 15, y: 38.8, w: 70, h: 8.4 },
  'z-rule': { x: 31.35, y: 48.4, w: 37.726, h: 2.632 },
  'z-lines': { x: 20, y: 51.8, w: 60, h: 3.4 },
  'z-heart': { x: 35.919, y: 57.0, w: 28.905, h: 3.947 },
});
