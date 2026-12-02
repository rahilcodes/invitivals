/* ─────────────────────────────────────────────────────────────
   Harpreet Singh & Gursimran Kaur — GROOM SIDE wedding invitation (client brief 2026-12-02).
   A separate page of its own: the bride side, /gursimran-harpreet-wedding/, is never edited for this (this folder
   began as a copy of it, so the two share one design and nothing else).

   Everything a family would change lives here; the page (js/app.js) renders only from this object. Dates are ISO
   strings in India time (+05:30). After editing:
     node tools/sikh-finish.mjs public/harpreet-gursimran-wedding     (meta tags, cache stamps)
     node tools/harpreet-gursimran-wedding.mjs                         (calendar files, link preview, tags)
   then deploy the folder.

   The groom's side invites: the groom and his parents stand first everywhere (hostSide 'groom'). Names, parents
   (father first, then mother), dates, times, venues and the two map links are the client's, exactly as supplied.
   Only start times were supplied: no end time is invented (each calendar entry starts and ends at its stated time).
   The two events "At Our Residence" carry no address and no map button, as asked.
   ───────────────────────────────────────────────────────────── */

/* the client's own Google Maps links, exactly as supplied — each only on its own venue */
const ROYAL_PALACE_MAP = 'https://share.google/N8qeLYw0TwnNNu9YV';
const GRAND_ORCHARD_MAP = 'https://share.google/JEvZBjg0CzM7ZoDT4';
const at = (d, t) => `2027-02-${d}T${t}:00+05:30`;

export const weddingConfig = {
  groomName: 'Harpreet Singh',
  brideName: 'Gursimran Kaur',
  shortGroom: 'Harpreet',
  shortBride: 'Gursimran',
  /* the groom's family invites: the groom stands first */
  hostSide: 'groom',

  /* the design's opening symbol, unchanged */
  invocation: { text: 'ੴ', meaning: 'Ik Onkar', font: 'Noto Serif Gurmukhi' },
  hero: { eyebrow: 'The Wedding of', joiner: 'and' },

  invite: {
    motto: ['Together in Faith', 'Forever in Love'],
    tagline: ['Two Souls', 'One Journey', 'Blessed by Guru Sahib'],
    eyebrow: ['You are', 'cordially invited'],
    line: 'to celebrate the wedding of Harpreet Singh with Gursimran Kaur, in the presence of Guru Sahib.',
  },

  sideBorders: null,

  /* ?to=Name in the link greets each guest personally; this is used when there is none */
  guestFallback: 'You & Your Family',
  shareText: 'With the blessings of Guru Sahib — the wedding of Harpreet Singh & Gursimran Kaur · Sunday, 21 February 2027 · Hotel Grand Orchard, Ropar Highway',

  /* the Anand Karaj — the main ceremony everything counts down to */
  weddingDate: at('21', '11:00'),
  weddingEnd: null,
  venueCity: '',

  /* no single venue for the whole celebration: every event card carries its own place (and map, where one was supplied) */
  venue: null,

  /* the design's arch: the Gurbani, its source and Ang exactly as on the bride side; the Punjabi card speaks for the
     groom's family ("ਸਾਡੇ ਪੁੱਤਰ" — our son — where the bride side says "ਸਾਡੀ ਧੀ", our daughter) */
  blessing: {
    title: ['With the Blessings of', 'Sri Guru Granth Sahib Ji'],
    lines: ["ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੀ ਅਪਾਰ ਬਖ਼ਸ਼ਿਸ਼ ਅਤੇ ਸਾਡੇ ਪਰਿਵਾਰਾਂ ਦੇ ਪਿਆਰ ਸਦਕਾ, ਅਸੀਂ ਤੁਹਾਨੂੰ ਸਾਡੇ ਪੁੱਤਰ ਦੇ ਜੀਵਨ ਦੇ ਇਸ ਨਵੇਂ ਅਤੇ ਸੁੰਦਰ ਸਫ਼ਰ ਦੀ ਸ਼ੁਰੂਆਤ 'ਤੇ ਆਪਣਾ ਪਿਆਰ ਅਤੇ ਅਸ਼ੀਰਵਾਦ ਦੇਣ ਲਈ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।"],
    linesLang: 'pa',
    quote: {
      eyebrow: '',
      lines: ['ਕਰਣ ਕਾਰਣ ਪ੍ਰਭੁ ਏਕੁ ਹੈ ਦੂਸਰ ਨਾਹੀ ਕੋਇ ॥', 'ਨਾਨਕ ਤਿਸੁ ਬਲਿਹਾਰਣੈ ਜਲਿ ਥਲਿ ਮਹੀਅਲਿ ਸੋਇ ॥੧॥'],
      lang: 'pa',
      source: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ',
      sourceLang: 'pa',
      ref: 'ਅੰਗ ੨੯੬ · ਰਾਗੁ ਗਉੜੀ · ਮਹਲਾ ੫',
    },
  },

  /* each person's own name, then "Son of / Daughter of", then the father and the mother (in that order, as supplied);
     the groom's card first (hostSide) */
  families: {
    heading: 'With the Blessings of Our Families',
    sub: '',
    groom: { label: 'Groom', person: 'Harpreet Singh', relation: 'Son of', parents: ['Surinder Singh', 'Harpreet Kaur'] },
    bride: { label: 'Bride', person: 'Gursimran Kaur', relation: 'Daughter of', parents: ['Sarabjit Singh Saini', 'Harmanjot Kaur'] },
    from: 'Chandigarh',   // "Location: Chandigarh" in the brief
  },

  story: null,

  /* the four days, in order, exactly as supplied; the wedding day's two times are two cards (Baraat, Anand Karaj) */
  schedule: { sub: 'Four days of joy, one blessed union' },
  events: [
    { id: 'sukhmani-sahib', icon: 'faith', menu: 'Sukhmani Sahib', name: 'Sukhmani Sahib', date: at('18', '12:30'), time: 'Bhog · 12:30 PM', venue: 'At Our Residence' },
    { id: 'jaago', art: 'lantern', menu: 'Jaago', name: 'Jaago', date: at('19', '19:00'), time: '7:00 PM', venue: 'Royal Palace', address: 'Ferozpur', maps: ROYAL_PALACE_MAP },
    { id: 'haldi-sehra-bandi', art: 'dhol', menu: 'Haldi & Sehra Bandi', name: 'Haldi followed by Sehra Bandi', date: at('20', '16:00'), time: '4:00 PM onwards', venue: 'At Our Residence' },
    { id: 'baraat', art: 'horse', menu: 'Baraat', name: 'Baraat', date: at('21', '05:00'), time: '5:00 AM', venue: 'Hotel Grand Orchard', address: 'Ropar Highway', maps: GRAND_ORCHARD_MAP },
    { id: 'anand-karaj', art: 'gurudwara', main: true, menu: 'Anand Karaj', name: 'Anand Karaj', date: at('21', '11:00'), time: '11:00 AM', venue: 'Hotel Grand Orchard', address: 'Ropar Highway', maps: GRAND_ORCHARD_MAP },
  ],

  countdown: {
    title: 'Until We Celebrate',
    sub: 'Counting the days to the Anand Karaj',
    passed: 'The laavan have been taken. Thank you for your blessings.',
  },

  gallery: null,
  gettingHere: null,
  rsvp: null,

  closing: {
    title: ['With Love', 'and Blessings'],
    lines: [],
    /* the client's message for the last slide, word for word; the two names are set apart (js/sections/closing.js) */
    message: 'Two little hearts, one with giggles JASSRAJ, one with paws OSCAR, send their love and invite you to celebrate our forever beginning.',
    messageNames: ['JASSRAJ', 'OSCAR'],
    signoff: '',
    farewell: 'Until we meet in the presence of Guru Sahib',
    hashtag: '#HARGUR',
    credit: 'Designed by Invitivals',
  },

  /* the groom side's own song (client, 2026-12-02) — the bride side keeps its own */
  music: 'assets/audio/music-from-0012.mp3',   // 2 Dec 2026 (client): the song from 0:12 (first 12 s cut off; new name so phones never replay the cached copy)
  intro: {
    video: 'assets/intro-video.mp4',
    poster: 'assets/intro-poster.webp',
    lastFrame: 'assets/intro-last.webp',
    filmMuted: false,   // the film plays with its own sound; the song starts when the first slide appears
  },
};
