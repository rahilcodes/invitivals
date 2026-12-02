#!/usr/bin/env node
/* Shifa & Mohammad Umair — the paintings of the three invitations on the Rose Red premium design
   (https://invitivals.com/muslim-premium-red/, only READ here, never written):

     public/shifa-umair-family-wedding/          the family invitation (three functions)
     public/shifa-umair-friends-wedding/         for friends: no calligraphy, no Arabic, no mosques or minarets
     public/shifa-personal-wedding-invitation/   Shifa's own invitation

     node tools/shifa-umair-cutout.mjs          (once: the client's couple picture → a clean cut-out)
     node tools/shifa-umair-art.mjs [plate …]   (default: every plate)

   The design's screens are paintings with their wording baked in. Each plate here starts from the design's
   own painting and REBUILDS the ground (parchment, velvet) wherever old wording, rules, boxes or the old
   couple stood (tools/lib/inpaint.mjs: the tone solved from the clean ground around the hole, the paper's own
   texture re-made; ornaments the outline crosses are kept untouched). Nothing is covered with a patch, a blur
   or a mist. The new couple and the new wording are then painted onto that clean ground.
   Dates, times, venues and buttons are NOT painted: they are live text on the pages (js/config.js).
   (29 Nov 2026: rebuilt this way after the client found remnants of the old lettering under "Rang-e-Noor".)

   Sources: public/muslim-premium-red/assets/screens/*.jpg      (the design's untouched paintings)
            invites/src/shifa-umair-wedding/couple-cutout.png    (the client's couple, transparent)
   Output : invites/src/shifa-umair-wedding/plates/*.jpg, then copied into each page's assets/screens/ */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { paintScreen, text } from './lib/paint-screen.mjs';
import { inpaint, parchment } from './lib/inpaint.mjs';

const REF = 'public/muslim-premium-red/assets/screens';
const SRC = 'invites/src/shifa-umair-wedding';
const PLATES = path.join(SRC, 'plates');
const TMP = path.join(SRC, 'build');
fs.mkdirSync(PLATES, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
const orig = (n) => path.join(REF, n + '.jpg');
const COUPLE = path.join(SRC, 'couple-cutout.png');
const CW = 1199, CH = 1312;                                    // the couple picture's own size (never distorted)

/* the design's palette and lettering. Since the client's revision of 1 Dec 2026 every name is set in the reference's
   own script (Great Vibes, as "Ahmad & Layla" on https://invitivals.com/muslim-premium-red/), with the painted
   lettering's fuller stroke; it replaces Parisienne (29 Nov), so the three invitations match the reference. */
const MAROON = '#5a1219', INK = '#4a0d12', DEEP = '#5c0f18';
const GOLD = 'linear-gradient(180deg,#f4dc9c 0%,#d9ae5c 45%,#b98a3a 70%,#e8c77e 100%)';
const caps = (px, color = MAROON, ls = .14) => `font:500 ${px}px/1.35 Cinzel,serif;letter-spacing:${ls}em;color:${color};`;
const script = (px, color = INK) => `font:400 ${px}px/1 'Great Vibes',cursive;color:${color};white-space:nowrap;`;
const names = (px, color = INK, bold = 0) => `font:400 ${px}px/1.12 'Great Vibes',cursive;color:${color};white-space:nowrap;word-spacing:.16em;-webkit-text-stroke:${(px * (.009 + bold)).toFixed(2)}px ${color};`;
const serif = (px, color = INK, w = 500) => `font:${w} ${px}px/1.42 'Cormorant Garamond',serif;color:${color};`;
const italic = (px, color = '#6a2a1c') => `font:italic 500 ${px}px/1.3 'Cormorant Garamond',serif;color:${color};`;
const goldText = `background:${GOLD};-webkit-background-clip:text;background-clip:text;color:transparent;`;
const PARISIENNE = '<link href="https://fonts.googleapis.com/css2?family=Parisienne&display=block" rel="stylesheet">';
/* every lettering block shrinks until it fits its box (scripts overhang their box a little, so they get more room) */
const FIT = `<script>window.addEventListener('load',function(){setTimeout(function(){document.querySelectorAll('.t').forEach(function(el){if(!el.textContent.trim())return;var box=document.createElement('span');box.style.cssText='display:inline-flex;align-items:center;text-align:center;white-space:inherit;flex-direction:'+getComputedStyle(el).flexDirection;var wrap=getComputedStyle(el).whiteSpace==='normal';if(wrap){box.style.width='100%';box.style.display='flex';}while(el.firstChild)box.appendChild(el.firstChild);el.appendChild(box);var fs=parseFloat(getComputedStyle(el).fontSize),n=0;while(((!wrap&&box.getBoundingClientRect().width>el.clientWidth*(/Great Vibes|Parisienne/.test(getComputedStyle(el).fontFamily)?.9:.98))||box.getBoundingClientRect().height>el.clientHeight*1.02)&&fs>8&&n++<200){fs-=1;el.style.fontSize=fs+'px';}});},600);});</script>`;
const rule = (x, y, w, color = '#a8783a') => `<div class="rule" style="left:${x}px;top:${y}px;width:${w}px;color:${color}"><i></i><b>❦</b><i></i></div>`;
const RULE_CSS = `.rule{position:absolute;height:26px;display:flex;align-items:center;gap:12px;font-size:18px}
  .rule i{flex:1;height:1px;background:linear-gradient(90deg,transparent,currentColor,transparent)}
  .t p{margin:0}`;

/* ── rebuilding the ground ──
   a hole: [x,y,w,h] (rectangle) or [[x,y],…] (polygon), in the painting's pixels */
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const sat = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b);
/* ornaments a hole's outline may cross: vivid colour (tassels, flowers) or bright gold (lanterns, frames) */
const ORNAMENT = (r, g, b) => (sat(r, g, b) > 120 && lum(r, g, b) > 70) || ((g > r + 20 || b > r + 20) && sat(r, g, b) > 50) || (lum(r, g, b) > 170 && sat(r, g, b) > 90);
const COLOURFUL = (r, g, b) => (sat(r, g, b) > 120 && lum(r, g, b) > 95) || ((g > r + 20 || b > r + 20) && sat(r, g, b) > 50);
const GOLD_FRAME =(r, g, b) => sat(r, g, b) > 70 && lum(r, g, b) > 110;     // a plaque's gold rim around its dark velvet
const DARK = (limit) => (r, g, b) => lum(r, g, b) < limit;                  // velvet as ground
const holeSvg = (W, H, holes) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="black"/>` +
  holes.map((h) => Array.isArray(h[0]) ? `<polygon points="${h.map((p) => p.join(',')).join(' ')}" fill="white"/>` : `<rect x="${h[0]}" y="${h[1]}" width="${h[2]}" height="${h[3]}" fill="white"/>`).join('') + '</svg>';
/* passes: [{ holes, …inpaint options }] applied in turn; the clean painting is kept in build/ */
async function rebuild(name, src, passes) {
  const { width: W, height: H } = await sharp(src).metadata();
  let buf = await sharp(src).png().toBuffer();
  for (const p of passes) buf = await inpaint(buf, holeSvg(W, H, p.holes), p);
  const out = path.join(TMP, name + '-clean.png');
  fs.writeFileSync(out, buf);
  return out;
}

const fill = (w, h, defs, paint) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>${defs}</defs><rect width="${w}" height="${h}" fill="${paint}"/></svg>`)).png().toBuffer();
/* the couple at width w (height follows the picture's own proportions), warmed a touch into the painted light */
async function couple(w, { bri = 1, sat: s = .97 } = {}) {
  const h = Math.round(CH * w / CW);
  return { buf: await sharp(COUPLE).resize(w, h).modulate({ brightness: bri, saturation: s }).png().toBuffer(), w, h };
}

/* ── the main painting (793×1600) ──
   INTERIOR: the arch's open sky, inside its gold line, behind the roses, lanterns and the gold V at its foot.
   Everything outside it is laid back over the new couple from the design's own painting, so the roses and the
   arch frame stay in front of the couple exactly as they stood in front of the old one. */
const INTERIOR = [[50, 680], [750, 680], [750, 988], [734, 990], [728, 958], [718, 958], [714, 992], [700, 1004], [690, 1030], [688, 1170],
  [660, 1188], [640, 1204], [615, 1258], [570, 1300], [520, 1334], [400, 1414], [280, 1334], [232, 1300], [204, 1252], [178, 1190],
  [178, 1150], [160, 1125], [130, 1100], [118, 1060], [108, 1030], [84, 1000], [72, 960], [60, 930], [56, 880]];
/* the old couple's silhouette, generously */
const OLD_SIL = [[262, 888], [362, 888], [372, 950], [410, 968], [440, 944], [505, 944], [540, 1000], [604, 1090], [652, 1230],
  [656, 1340], [400, 1424], [150, 1344], [150, 1010], [240, 978]];
/* the sky behind the palace, from below the old lettering down into the arch's foot (friends: no domes or minarets) */
const SKYLINE = [[86, 690], [706, 690], [706, 960], [680, 975], [680, 1175], ...INTERIOR.slice(INTERIOR.findIndex(([x, y]) => x === 660 && y === 1188))];
const NAMES_HOLE = [170, 440, 442, 360];                       // "Ahmad & Layla" and the swash under them
/* white = shows: a polygon (or, inverted, everything but it) for a layer at (ox,oy) w×h */
async function polyMask(w, h, ox, oy, points, { blur = 6, invert = false, W = 793, H = 1600 } = {}) {
  const pts = points.map(([x, y]) => `${x},${y}`).join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>` +
    `<rect width="${W}" height="${H}" fill="${invert ? 'white' : 'black'}"/><g filter="url(#b)"><polygon points="${pts}" fill="${invert ? 'black' : 'white'}"/></g></svg>`;
  return sharp(Buffer.from(svg)).extract({ left: ox, top: oy, width: w, height: h }).png().toBuffer();
}
/* the design's own foreground (roses, lanterns, curtains, the gold V), laid back over the couple */
const FG_TOP = 900;
const foreground = async () => ({ file: orig('main'), crop: { left: 0, top: FG_TOP, width: 793, height: 1600 - FG_TOP }, x: 0, y: FG_TOP, w: 793, h: 1600 - FG_TOP,
  mask: await polyMask(793, 1600 - FG_TOP, 0, FG_TOP, INTERIOR, { blur: 2.5, invert: true }) });
async function mainCouple() {
  const c = await couple(536);
  const x = Math.round(400 - c.w / 2 + 6), y = 1452 - c.h;      // plume clear of the lettering; the hem goes behind the gold V
  return [{ file: c.buf, x, y, w: c.w, h: c.h }];
}

/* the bride's and groom's names on the cover: one clear line each, well inside the lanterns; the gold ampersand
   in the reference's script, as "Ahmad & Layla" */
const NAMES = (top) => [
  text(130, top, 533, 128, 'Shifa', names(112) + 'padding-top:12px'),
  text(336, top + 120, 120, 56, '&amp;', "font:400 58px/1 'Great Vibes',cursive;color:#a87a2c;padding-top:6px"),
  text(110, top + 168, 573, 104, 'Mohammad Umair', names(84) + 'padding-top:10px;word-spacing:.22em'),
];
/* under the names (client, 1 Dec 2026): the tagline, then the date "Saturday / 26.12.2026", all above the couple's
   turban (y ≈ 876) */
/* (2 Dec 2026 evening, client: the date comes off the first slide of all three invitations; the tagline stays where it was) */
const coverFoot = (date) => [
  rule(286, 712, 220),
  text(170, 738, 453, 56, 'TOGETHER IN FAITH<br>FOREVER IN LOVE', caps(20, MAROON, .16) + 'line-height:1.45'),
  ...(date ? [text(250, 800, 293, 24, 'SATURDAY', caps(18, MAROON, .26)), text(220, 824, 353, 40, date, caps(31, DEEP, .14) + 'font-weight:600')] : []),
];
const COVER_FOOT = coverFoot(null);
const UNION = text(200, 372, 393, 64, 'CELEBRATING<br>THE UNION OF', caps(21, MAROON, .16) + 'line-height:1.5');
const UNION_HOLE = [268, 370, 258, 66];            // "Together with our families" as painted
const TAGLINE_HOLE = [262, 798, 270, 88];          // "Together in faith / forever in love" and the rule under it

export const PLATES_DEF = {
  /* ── MAIN with the design's Bismillah (family + Shifa's own): only the names and the couple change ── */
  async main() {
    const clean = await rebuild('main', orig('main'), [
      { holes: [NAMES_HOLE, UNION_HOLE, TAGLINE_HOLE], keep: ORNAMENT },
      { holes: [OLD_SIL], isGround: (r, g, b) => lum(r, g, b) > 105 && sat(r, g, b) < 120, tex: 6 },   // the palace's haze carries through where the old couple stood
    ]);
    return {
      W: 793, H: 1600, src: clean,
      photos: [...await mainCouple(), await foreground()],
      css: RULE_CSS,
      html: [UNION, ...NAMES(442), ...COVER_FOOT].join('\n'),
    };
  },

  /* ── MAIN of Shifa's own invitation: its approved wording as painted ("Together with our families", the tagline);
     only the names change to the reference's script (1 Dec 2026) ── */
  /* 2 Dec 2026 (client): the date was missing here — "Saturday 26-12-2026" is added under the names, laid out exactly as
     the family cover's foot (the painted tagline is rebuilt and lettered again above the date, so nothing crowds) */
  async mainPersonal() {
    const clean = await rebuild('mainPersonal', orig('main'), [
      { holes: [NAMES_HOLE, TAGLINE_HOLE], keep: ORNAMENT },
      { holes: [OLD_SIL], isGround: (r, g, b) => lum(r, g, b) > 105 && sat(r, g, b) < 120, tex: 6 },
    ]);
    return { W: 793, H: 1600, src: clean, photos: [...await mainCouple(), await foreground()], css: RULE_CSS,
      html: [...NAMES(442), ...coverFoot(null)].join('\n') };
  },

  /* ── MAIN for friends: no Bismillah, no "In the name of Allah", no mosques or minarets; the client's own words ── */
  async mainFriends() {
    const clean = await rebuild('mainFriends', orig('main'), [
      /* Bismillah · "In the name of Allah …" and its rule · the old names · "Together in faith …" */
      { holes: [[[214, 158], [616, 158], [616, 280], [642, 280], [642, 370], [158, 370], [158, 280], [214, 280]], NAMES_HOLE, UNION_HOLE, TAGLINE_HOLE], keep: ORNAMENT },
      /* the palace, domes, minarets and palms: every one of their pixels goes (sunlit gold included); only vivid
         colour is protected, and the lantern at the right foot stays outside */
      { holes: [SKYLINE], keep: COLOURFUL },
    ]);
    return {
      W: 793, H: 1600, src: clean,
      photos: [...await mainCouple(), await foreground()],
      css: RULE_CSS,
      html: [                                                // the client's words of 1 Dec 2026, in the cover's order
        text(150, 186, 493, 124, 'With Gratitude<br>to the Almighty', script(60, DEEP) + 'padding-top:8px;line-height:1.08'),
        rule(276, 318, 240),
        UNION,
        ...NAMES(442),
        ...COVER_FOOT,
      ].join('\n'),
    };
  },

  /* ── THE INVITATION (the design's Dua page, top): the client's words, exactly ── */
  messageFamily: () => message({
    name: 'messageFamily', heading: 'You’re Invited',
    paras: ['With immense gratitude to Allah (SWT), we are delighted to invite you and your family to the wedding of our beloved daughter',
      COUPLE_STACK('to'),                         // 2 Dec 2026 (client's Canva): Shifa / to / Mohammad Umair, each on its own line
      'Your gracious presence and heartfelt duas will add warmth and blessings to their new beginning.'],
    pre: 'With love,', sign: 'Parvez &amp; Nazima', fs: 29,
  }),
  messageFriends: () => message({
    name: 'messageFriends', heading: 'You’re Invited',
    paras: ['With immense joy, we invite you and your family to celebrate the wedding of our daughter',
      COUPLE_LINE('and'),
      'Your friendship has always meant so much to us, and we would truly love to have you there to bless the couple as they begin this new chapter together.',
      '<b>Please consider this as a personal invitation—we can’t wait to celebrate with you!</b>'],
    pre: 'Warmly,', sign: 'Parvez &amp; Nazima Kazi', signBold: true, fs: 27,
  }),
  messagePersonal: () => message({
    name: 'messagePersonal', heading: 'I’m so happy to share<br>that I’m getting married!', headingFs: 58,
    paras: ['As I step into this new chapter of my life, having you there to celebrate and share your best wishes would mean the world to me.',
      '<i>Please accept this as a personal invitation—I can’t wait to celebrate with you!</i>'],   // client's wording, 2 Dec 2026
    pre: 'With love,', sign: 'Shifa', fs: 32,
  }),

  /* ── THANK YOU (the design's Dua page, foot): the client's note and sign-off ── */
  thanksFamily: () => thanks('thanksFamily', 'We sincerely thank you for being a part of our happiness. Your presence, love and blessings will make these celebrations even more memorable.', 'Parvez &amp; Nazima'),
  thanksFriends: () => thanks('thanksFriends', 'Thank you for celebrating this special moment with us. Your presence and warm wishes mean so much to our family.', 'Parvez &amp; Nazima Kazi'),
  thanksPersonal: () => thanks('thanksPersonal', 'Thank you for being a part of my special journey. Your love, blessings and presence will make my celebration even more meaningful.', 'Shifa'),

  /* ── SCRATCH THE DATE: the names top right (the date itself is live text under the foil). The top 12% of every
     section lies under the soft blend from the section above, so the names now sit BELOW it (the design had them
     inside it, half hidden), larger and in the names' script, with the design's tagline under them ── */
  async scratch() {
    const clean = await rebuild('scratch', orig('scratch'), [
      { holes: [[650, 20, 244, 286]], isGround: DARK(110), feather: 12 },            // AHMAD & LAYLA, its rule, the tagline and the heart
    ]);
    return {
      W: 900, H: 1600, src: clean,
      css: RULE_CSS,
      html: [
        text(650, 118, 240, 46, 'Shifa &amp;', names(40, '#f2dcb2') + 'padding-top:4px'),
        text(650, 160, 240, 44, 'Mohammad Umair', names(34, '#f2dcb2') + 'padding-top:4px'),
        rule(705, 208, 130, '#d9b46e'),
        text(650, 238, 240, 66, 'TOGETHER IN FAITH<br>FOREVER IN LOVE', caps(15, '#ead1a8', .16) + 'line-height:1.6'),
      ].join('\n'),
    };
  },

  /* ── SCRATCH for friends (client, 2 Dec 2026: the scratch card was missing there). The same painting, but the friends'
     invitation carries no mosques or minarets, so the domed skyline at the foot is rebuilt into the velvet (the white
     blossoms and the roses beside it are kept) ── */
  async scratchFriends() {
    const base = await PLATES_DEF.scratch();
    const clean = await rebuild('scratchFriends', base.src, [
      { holes: [[[150, 1196], [322, 1196], [322, 1220], [598, 1220], [598, 1196], [660, 1196], [660, 1250], [636, 1300], [628, 1470], [150, 1470]]], isGround: DARK(70), keep: (r, g, b) => lum(r, g, b) > 185 && sat(r, g, b) < 95, keepGrow: 3, tex: 6, feather: 14 },
    ]);
    return { ...base, src: clean };
  },

  /* ── OUR FUNCTIONS: three plaques (the design's own), evenly spaced; names and dates painted on them ── */
  async functions() {
    const W = 689, H = 1600;
    /* the design's plaques with their painted names lifted (the velvet rebuilt inside each gold rim) */
    const plaques = await rebuild('functions-plaques', orig('functions'), [
      { holes: [[305, 560, 258, 106], [318, 890, 240, 112], [318, 1056, 240, 120]], isGround: DARK(120), keep: GOLD_FRAME, tex: 5, feather: 8 },
    ]);
    /* the page itself: the four plaques, the old subtitle and the heart under the plaques give way to clean parchment */
    const clean = await rebuild('functions', orig('functions'), [
      { holes: [[165, 428, 370, 64], [[84, 526], [622, 526], [622, 680], [608, 680], [608, 752], [622, 752], [622, 1040], [616, 1040], [616, 1240], [84, 1240]]] },                     // the old plaques go whole, gold rims included
    ]);
    /* [plaque in the design (x,y,w,h)] — Manje's flowers and bowl · Shadi's rings · Valima's cloche — at its new top */
    const PL = [[56, 536, 560, 164], [56, 870, 560, 164], [56, 1036, 560, 164]];
    const TOPS = [600, 790, 980];
    const ITEMS = [['Rang-e-Noor', 'TUESDAY · 22 DECEMBER'], ['Qubool Hai', 'THURSDAY · 24 DECEMBER'], ['Dawat-e-Ishq', 'SATURDAY · 26 DECEMBER']];
    const plMask = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><filter id="b"><feGaussianBlur stdDeviation="4"/></filter></defs><rect width="${w}" height="${h}" fill="black"/><rect x="7" y="7" width="${w - 14}" height="${h - 14}" rx="26" fill="white" filter="url(#b)"/></svg>`;
    const photos = [], html = [];
    const celebration = await celebrationPlaques();    // 2 Dec 2026: Dawat-e-Ishq's plaque without the cloche, the wedding emblem drawn on it
    PL.forEach(([x, y, w, h], i) => {
      photos.push({ file: i === 2 ? celebration : plaques, crop: { left: x, top: y, width: w, height: h }, x, y: TOPS[i], w, h, mask: plMask(w, h) });
      if (i === 2) html.push(EMBLEM(x, TOPS[i]));
      html.push(...plaqueText(TOPS[i], ...ITEMS[i]));
    });
    return {
      W, H, src: clean, photos,
      html: [text(130, 434, 430, 62, 'THREE BEAUTIFUL OCCASIONS<br>ONE BLESSED JOURNEY', caps(19)), ...html].join('\n'),
    };
  },

  /* ── FUNCTION (friends · Shifa's own): the same page with one plaque, the cloche, centred; heading "Function" ── */
  /* 2 Dec 2026 (client): both one-plaque pages compact, the plaque a little lower with a live "Tap to open" above it
     (js: the pages tool); the friends' cloche gives way to the wedding emblem as well */
  functionsFriends: () => onePlaqueCompact('functionsFriends', 'Wedding Celebration', 704),
  functionsPersonal: () => onePlaqueCompact('functionsPersonal', 'Dawat-e-Ishq', 704),

  /* ── RANG-E-NOOR (the design's colourful tassel scene; dress code green & pink) ── */
  async rangeNoor() {
    const clean = await rebuild('rangeNoor', orig('sanchak'), [
      { holes: [[[158, 322], [597, 322], [597, 486], [158, 486]], [[112, 492], [602, 492], [602, 860], [578, 860], [578, 972], [160, 972], [160, 900], [112, 900]], [333, 982, 46, 38]], keep: COLOURFUL },   // only the vivid tassels are protected
    ]);
    return {
      W: 709, H: 1600, src: clean,
      css: RULE_CSS,
      html: [text(170, 336, 370, 116, 'Rang-e-Noor', script(84, '#6a0f1c') + 'padding-top:12px'), rule(250, 458, 210)].join('\n'),
    };
  },

  /* ── QUBOOL HAI (the design's Nikah stage: نكاح, "a sacred bond in the sight of Allah", the Qubool Hai pillows) ── */
  async quboolHai() {
    const clean = await rebuild('quboolHai', orig('shadi'), [
      { holes: [[205, 385, 345, 158], [195, 658, 375, 80], [235, 778, 293, 110]], isGround: DARK(110), tex: 6 },   // Shadi · painted date · painted venue
    ]);
    return {
      W: 761, H: 1600, src: clean,
      html: text(178, 384, 405, 156, 'Qubool Hai', script(92) + goldText + 'filter:drop-shadow(0 2px 3px rgba(30,0,4,.6));padding-top:18px'),
    };
  },

  /* ── DAWAT-E-ISHQ (the design's candle-lit banquet; the Arabic "Walima" lifted, as this name is the client's) ── */
  dawat: () => banquet('dawat', 'Dawat-e-Ishq', 96),
  /* ── the friends' one evening, on the same banquet ── */
  celebration: () => banquet('celebration', 'Wedding<br>Celebration', 80),
};

/* "Shifa to Mohammad Umair": the couple alone on their own line, in the names' script; it never wraps (the painting
   scales as one picture, so it stays one line on every screen) */
const COUPLE_LINE = (joiner) => `<span class="couple-line">Shifa <em>${joiner}</em> Mohammad Umair</span>`;
const COUPLE_STACK = (joiner) => `<span class="couple-stack"><span>Shifa</span><em>${joiner}</em><span>Mohammad Umair</span></span>`;
const COUPLE_CSS = `.couple-stack{display:flex;flex-direction:column;align-items:center;margin:.05em 0}
  .couple-stack span{font-family:'Great Vibes',cursive;font-weight:400;font-size:1.72em;line-height:1.1;color:#5c0f18;white-space:nowrap;word-spacing:.12em;-webkit-text-stroke:.45px #5c0f18}
  .couple-stack em{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:600;font-size:1.4em;line-height:1;color:#6a2a1c;margin:0 0 .04em}
  .couple-line{display:block;font-family:'Great Vibes',cursive;font-weight:400;font-size:1.72em;line-height:1.15;color:#5c0f18;white-space:nowrap;word-spacing:.12em;-webkit-text-stroke:.45px #5c0f18;margin:.08em 0 .02em}
  .couple-line em{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;font-size:.5em;-webkit-text-stroke:0;color:#7a4a26;vertical-align:.18em;margin:0 .12em}`;
/* a plaque's wording: the name and its date as one group, centred in the velvet right of the plaque's emblem
   (x 300–574), the group's middle on the velvet's middle; the date sits clear of the script's descenders */
const plaqueText = (top, name, date) => [
  text(302, top + 26, 270, 66, name, script(50, '#f6e6cf') + 'text-shadow:0 2px 5px rgba(0,0,0,.55);padding-top:12px'),
  text(302, top + 100, 270, 24, date, caps(14.5, '#e9cc98', .14)),
];
async function onePlaque(name, title) {
  const W = 689, H = 1600;
  const plaques = await rebuild('functions-plaques', orig('functions'), [
    { holes: [[305, 560, 258, 106], [318, 890, 240, 112], [318, 1056, 240, 120]], isGround: DARK(120), keep: GOLD_FRAME, tex: 5, feather: 8 },
  ]);
  /* the painted heading "Our Functions", the subtitle and every plaque go; "Function" is lettered in the heading's place */
  const clean = await rebuild(name, orig('functions'), [
    { holes: [[96, 222, 500, 276], [[84, 526], [622, 526], [622, 680], [608, 680], [608, 752], [622, 752], [622, 1040], [616, 1040], [616, 1240], [84, 1240]]] },
  ]);
  const top = 790, plMask = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><filter id="b"><feGaussianBlur stdDeviation="4"/></filter></defs><rect width="${w}" height="${h}" fill="black"/><rect x="7" y="7" width="${w - 14}" height="${h - 14}" rx="26" fill="white" filter="url(#b)"/></svg>`;
  return {
    W, H, src: clean, css: RULE_CSS,
    photos: [{ file: plaques, crop: { left: 56, top: 1036, width: 560, height: 164 }, x: 56, y: top, w: 560, h: 164, mask: plMask(560, 164) }],
    html: [text(110, 290, 470, 150, 'Function', script(112, DEEP) + 'padding-top:16px'), rule(240, 460, 210), ...plaqueText(top, title, 'SATURDAY · 26 DECEMBER')].join('\n'),
  };
}

/* ── 2 Dec 2026 (client): the serving-dish emblem (the design's Valima cloche) is replaced on the family and personal
   invitations by a wedding emblem: a gold Mughal arch (the design's own arch) over two joined hearts, with a few glints.
   The velvet under the old cloche is rebuilt first (no patch), then the emblem is drawn in its place. ── */
const CLOCHE_HOLE = [150, 1062, 172, 112];        // the cloche on the design's Valima plaque (plaque at 56,1036), velvet only
const celebrationPlaques = () => rebuild('functions-plaques-celebration', orig('functions'), [
  { holes: [[305, 560, 258, 106], [318, 890, 240, 112], [318, 1056, 240, 120]], isGround: DARK(120), keep: GOLD_FRAME, tex: 5, feather: 8 },
  { holes: [CLOCHE_HOLE], isGround: DARK(120), tex: 5, feather: 8 },
]);
/* the emblem in the plaque's own pixels: its box is where the cloche stood (x 104–260, y 26–138 of the 560×164 plaque) */
const EMBLEM = (plaqueX, plaqueY) => {
  const g = `<linearGradient id="eg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c8"/><stop offset=".35" stop-color="#e7bd6a"/><stop offset=".7" stop-color="#a8732c"/><stop offset="1" stop-color="#f1d08a"/></linearGradient>
    <linearGradient id="eh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4cf"/><stop offset=".45" stop-color="#e2b25e"/><stop offset="1" stop-color="#9a6526"/></linearGradient>
    <filter id="es" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.8" flood-color="#1a0204" flood-opacity=".75"/></filter>`;
  const arch = 'M24 104 V56 C24 40 38 30 52 24 C62 20 70 13 78 4 C86 13 94 20 104 24 C118 30 132 40 132 56 V104';
  const inner = 'M33 104 V58 C33 45 45 37 57 32 C66 28 72 23 78 16 C84 23 90 28 99 32 C111 37 123 45 123 58 V104';
  const heart = (cx, cy, s) => `<path transform="translate(${cx} ${cy}) scale(${s})" d="M0 9 C-2 6 -12 1 -12 -6 C-12 -11 -8 -14 -4.5 -14 C-2 -14 -.6 -12.6 0 -11 C.6 -12.6 2 -14 4.5 -14 C8 -14 12 -11 12 -6 C12 1 2 6 0 9 Z"/>`;
  const glint = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * .22} ${y - r * .22} L${x + r} ${y} L${x + r * .22} ${y + r * .22} L${x} ${y + r} L${x - r * .22} ${y + r * .22} L${x - r} ${y} L${x - r * .22} ${y - r * .22} Z"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 156 112" width="156" height="112" style="display:block;overflow:visible"><defs>${g}</defs>
    <g filter="url(#es)">
      <path d="${arch}" fill="none" stroke="url(#eg)" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${inner}" fill="none" stroke="url(#eg)" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="1.2 3.2" opacity=".85"/>
      <circle cx="78" cy="-1" r="3.4" fill="url(#eh)"/>
      <rect x="17.5" y="56" width="13" height="4.2" rx="1.4" fill="url(#eg)"/><rect x="125.5" y="56" width="13" height="4.2" rx="1.4" fill="url(#eg)"/>
      <rect x="10" y="102" width="136" height="6.5" rx="3.2" fill="url(#eg)"/>
      <rect x="20" y="96.5" width="116" height="4" rx="2" fill="url(#eg)" opacity=".95"/>
      <g fill="url(#eh)">${heart(67, 68, 1.8)}${heart(91, 72, 1.5)}</g>
      <g fill="none" stroke="#5a1a10" stroke-width=".6" opacity=".55">${heart(67, 68, 1.8)}${heart(91, 72, 1.5)}</g>
      <g fill="#fff0c4">${glint(48, 44, 5.2)}${glint(110, 48, 4.2)}${glint(78, 33, 3.4)}</g>
    </g></svg>`;
  return text(plaqueX + 104, plaqueY + 26, 156, 112, svg, 'display:block');
};

/* ── FUNCTION (Shifa's own, 2 Dec 2026): the client found the empty parchment above and below the one plaque too much.
   The arch is made shorter at its source: a band of plain pillar (rows CUT_A–CUT_B of the design's painting, chosen where the
   side borders match best; nothing but plain pillar and one loose petal is in it) is taken out and the two edges blended,
   then the ground is rebuilt as before. The plaque sits midway between the heading's heart and the closing line. ── */
const CUT_A = 570, CUT_B = 826, CUT_BLEND = 10;
async function cutRows(src, a, b, blend) {
  const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, d = b - a, H2 = H - d, out = Buffer.alloc(W * H2 * 3);
  for (let y = 0; y < H2; y++) {
    const t = y < a - blend ? 0 : y >= a + blend ? 1 : (y - (a - blend)) / (2 * blend);
    for (let i = 0; i < W * 3; i++) out[y * W * 3 + i] = Math.round(data[y * W * 3 + i] * (1 - t) + data[(y + d) * W * 3 + i] * t);
  }
  const file = path.join(TMP, 'functions-short.png');
  await sharp(out, { raw: { width: W, height: H2, channels: 3 } }).png().toFile(file);
  return file;
}
async function onePlaqueCompact(name, title, top = 678) {
  const W = 689, short = await cutRows(orig('functions'), CUT_A, CUT_B, CUT_BLEND), H = 1600 - (CUT_B - CUT_A);
  const plaques = await celebrationPlaques();
  /* "Our" and "Functions" each get their own hole inside the arch (the arch's curve is never touched), then the subtitle and
     every plaque (rows above CUT_A unchanged; rows below moved up by CUT_B − CUT_A) */
  const up = CUT_B - CUT_A;
  const clean = await rebuild(name, short, [
    { holes: [[258, 222, 190, 96], [[114, 440], [114, 340], [176, 292], [345, 284], [345, 316], [572, 316], [572, 416], [345, 416], [345, 440]], [165, 428, 370, 64],
      [[84, 526], [622, 526], [622, 1040 - up], [616, 1040 - up], [616, 1240 - up], [84, 1240 - up]]] },
  ]);
  const plMask = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><filter id="b"><feGaussianBlur stdDeviation="4"/></filter></defs><rect width="${w}" height="${h}" fill="black"/><rect x="7" y="7" width="${w - 14}" height="${h - 14}" rx="26" fill="white" filter="url(#b)"/></svg>`;
  return {
    W, H, src: clean, css: RULE_CSS,
    photos: [{ file: plaques, crop: { left: 56, top: 1036, width: 560, height: 164 }, x: 56, y: top, w: 560, h: 164, mask: plMask(560, 164) }],
    html: [text(110, 290, 470, 150, 'Function', script(112, DEEP) + 'padding-top:16px'), rule(240, 460, 210), EMBLEM(56, top), ...plaqueText(top, title, 'SATURDAY · 26 DECEMBER')].join('\n'),
  };
}

/* ── the design's whole Dua page (family, client 1 Dec 2026): "Dua for the Couple" with its box and Send Dua, and
   "Thank You", exactly as the reference; only "Ahmad & Layla" becomes "Parvez & Nazima" ── */
PLATES_DEF.duaFamily = async () => {
  const clean = await rebuild('duaFamily', orig('dua'), [{ holes: [[[214, 1390], [530, 1390], [530, 1482], [300, 1482], [300, 1458], [214, 1458]]], keep: COLOURFUL }]);
  return { W: 733, H: 1600, src: clean, html: text(196, 1398, 342, 64, 'Parvez &amp; Nazima', names(50, DEEP) + 'padding-top:8px') };
};

/* the Dua page's arch with the client's message: the old wording, the dua box and its button lifted off the parchment */
const MSG_HOLE = [[108, 256], [600, 256], [612, 365], [612, 890], [530, 932], [480, 952], [190, 952], [190, 875], [132, 870], [132, 742], [108, 742]];
async function message({ name, heading, headingFs = 84, paras, pre = '', sign, signBold = false, fs: px = 28, families = false }) {
  const base = path.join(TMP, 'message-src.png');
  await sharp(orig('dua')).extract({ left: 0, top: 0, width: 733, height: 1100 }).png().toFile(base);
  const clean = await rebuild('message', base, [
    /* the old wording, the dua box with its count and its button (only the vines and gold leaves at the top are protected) */
    { holes: [MSG_HOLE], keep: (r, g, b, x, y) => y < 370 && COLOURFUL(r, g, b) },
    /* the faint domes and minarets either side, whole (the hole's edge would otherwise cut them in half): roses, lantern gold and vivid colour stay */
    { holes: [[44, 456, 84, 330], [556, 470, 97, 400], [98, 628, 36, 236]], keep: (r, g, b, x) => (x < 112 || x > 540) && (r > 1.7 * g && lum(r, g, b) < 150) || (lum(r, g, b) > 175 && sat(r, g, b) > 90) || COLOURFUL(r, g, b) },
  ]);
  const cx = 130, w = 473;
  const headH = heading.includes('<br>') ? 150 : 100;
  const y0 = 262, bodyY = y0 + headH + 34;
  const signH = 92 + (pre ? 32 : 0), famH = families ? 206 : 0;
  const end = families ? 994 : 930;
  const bodyH = end - bodyY - signH - famH - 8;
  const signY = bodyY + bodyH + 4;
  const body = paras.map((p) => `<p>${p}</p>`).join('');
  const html = [
    text(100, y0, 533, headH, heading, script(headingFs, DEEP) + 'padding-top:10px;line-height:1.12'),
    rule(246, y0 + headH + 4, 240),
    text(cx, bodyY, w, bodyH, body, serif(px, '#3e1014') + 'white-space:normal;gap:22px;line-height:1.5;'),   // a clear step between paragraphs (client, 1 Dec)
    text(190, signY, 352, signH, (pre ? `<span style="${italic(27)}">${pre}</span>` : '') + `<span>${sign}</span>`, names(54, DEEP, signBold ? .014 : 0) + 'gap:4px;padding-top:6px'),   // clear of the swan and the lantern
  ];
  if (families) {
    const fy = signY + signH + 6, rowH = 94, fx = 206, fw = 340;          // clear of the swan (left) and the lantern (right)
    html.push(rule(256, fy - 4, 220));
    const row = (y, nm, rel, par) => [
      text(fx, y, fw, 52, nm, names(42, DEEP) + 'padding-top:6px'),
      text(fx, y + 52, fw, 36, `<span style="${italic(23)}">${rel}&nbsp;</span><span>${par}</span>`, serif(24, '#3e1014', 600) + 'flex-direction:row;white-space:nowrap;align-items:baseline'),
    ];
    html.push(...row(fy + 18, 'Shifa', 'Daughter of', 'Parvez &amp; Nazima'), ...row(fy + 18 + rowH, 'Mohammad Umair', 'Son of', 'Shahnawaz &amp; Roomana'));
  }
  return { W: 733, H: 1100, src: clean, css: RULE_CSS + COUPLE_CSS + '.t b{font-weight:700;color:#5c0f18}.t i{font-style:italic}', html: html.join('\n') };
}

/* the Dua page's foot: "Thank You" (as painted), the client's note, and the sign-off — clear of the flowers either side */
async function thanks(name, note, sign) {
  const base = path.join(TMP, 'thanks-src.png');
  await sharp(orig('dua')).extract({ left: 0, top: 1040, width: 733, height: 560 }).png().toFile(base);
  const clean = await rebuild('thanks', base, [{ holes: [[190, 224, 356, 96], [284, 318, 168, 28], [[214, 350], [530, 350], [530, 442], [300, 442], [300, 418], [214, 418]]], keep: COLOURFUL }]);   // note · its rule · Ahmad & Layla
  return {
    W: 733, H: 560, src: clean,
    css: RULE_CSS,
    html: [
      text(184, 222, 365, 120, note, serif(23, '#3e1014') + 'white-space:normal;line-height:1.3'),
      text(196, 342, 326, 26, 'With love,', italic(21)),
      text(196, 366, 326, 50, sign, names(42, DEEP) + 'padding-top:4px'),   // clear of the flowers below and to the right
    ].join('\n'),
  };
}

/* the design's banquet (761×1600): new title on the velvet, a clean parchment card for the live date, time and venue */
async function banquet(name, title, px) {
  const clean = await rebuild('banquet', orig('valima'), [
    { holes: [[306, 266, 176, 92], [190, 358, 410, 154]], isGround: DARK(120), tex: 6 },   // the Arabic Walima and "Valima"
    { holes: [[185, 935, 420, 535]], keep: COLOURFUL },                                        // the card's painted date, venue, tagline and map pill
  ]);
  return {
    W: 761, H: 1600, src: clean,
    css: RULE_CSS,
    html: [
      text(130, 300, 500, 230, title, script(px) + goldText + 'filter:drop-shadow(0 2px 3px rgba(10,0,4,.6));padding-top:16px;line-height:1.05'),
      rule(260, 1064, 240),
    ].join('\n'),
  };
}

const only = process.argv.slice(2);
if (import.meta.url === `file:///${path.resolve(process.argv[1]).replace(/\\/g, '/')}`) {
  for (const [name, build] of Object.entries(PLATES_DEF)) {
    if (only.length && !only.includes(name)) continue;
    const s = await build();
    const out = path.join(PLATES, name + '.jpg');
    await paintScreen({ src: s.src, out, W: s.W, H: s.H, html: PARISIENNE + (s.html || '') + FIT, css: s.css, photos: s.photos, wait: 7000 });
    console.log('painted', name);
  }
}
