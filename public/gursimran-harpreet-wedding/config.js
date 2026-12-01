/* ─────────────────────────────────────────────────────────────
   Gursimran Kaur & Harpreet Singh — wedding invitation (client brief 2026-12-01).
   A separate page on the design the client chose, /amandeep-ishpreet-wedding/ (never edited for this), built from
   the newest copy of its engine (public/gurdiyal-alisha-wedding, also never edited for this). The reference's
   Gurbani, its Ik Onkar invocation and its Punjabi blessing card are kept exactly as they stand there.

   Everything a family would change lives here; the page (js/app.js) renders only from this object. Dates are ISO
   strings in India time (+05:30). After editing:
     node tools/sikh-finish.mjs public/gursimran-harpreet-wedding     (meta tags, cache stamps)
     node tools/gursimran-harpreet-wedding.mjs                         (calendar files, link preview, tags; it also
                                                                       removes the extra calendar files sikh-finish writes)
   then deploy the folder.

   Names, parents (father first, then mother), the date, the four timings, the venue and its map link are the
   client's, exactly as supplied. Only start times were supplied: no end time is invented anywhere (each calendar
   entry starts and ends at its stated time). The venue is one for the whole day; only it carries a Maps button.
   ───────────────────────────────────────────────────────────── */

/* the client's own Google Maps link for the venue, exactly as supplied */
const VENUE_MAP = 'https://share.google/wrgwoVowu6c69c2Hs';
const VENUE = 'Hotel Grand Orchard, Ropar Highway';
const at = (t) => `2027-02-21T${t}:00+05:30`;

export const weddingConfig = {
  groomName: 'Harpreet Singh',
  brideName: 'Gursimran Kaur',
  shortGroom: 'Harpreet',
  shortBride: 'Gursimran',
  /* the brief names the bride first (as the reference, a bride's-family invitation): the bride stands first */
  hostSide: 'bride',

  /* the reference's opening symbol, unchanged */
  invocation: { text: 'ੴ', meaning: 'Ik Onkar', font: 'Noto Serif Gurmukhi' },
  hero: { eyebrow: 'The Wedding of', joiner: 'and' },   // the reference's own cover words

  /* the invitation block after the hero scene (the reference's own words; the couple's names are theirs) */
  invite: {
    motto: ['Together in Faith', 'Forever in Love'],
    tagline: ['Two Souls', 'One Journey', 'Blessed by Guru Sahib'],
    eyebrow: ['You are', 'cordially invited'],
    line: 'to celebrate the wedding of Gursimran Kaur with Harpreet Singh, in the presence of Guru Sahib.',
  },

  sideBorders: null,

  /* ?to=Name in the link greets each guest personally; this is used when there is none */
  guestFallback: 'You & Your Family',
  shareText: 'With the blessings of Guru Sahib — the wedding of Gursimran Kaur & Harpreet Singh · Sunday, 21 February 2027 · Hotel Grand Orchard, Ropar Highway',

  /* the Anand Karaj — the main ceremony everything counts down to */
  weddingDate: at('11:00'),
  weddingEnd: null,
  venueCity: '',

  /* the whole day's venue (one for every event): shown once, with the only Maps button */
  venue: { title: 'The Venue', name: 'Hotel Grand Orchard', area: 'Ropar Highway', maps: VENUE_MAP },

  /* the reference's arch, exactly as it stands on /amandeep-ishpreet-wedding/ (Gurbani, source, Ang, the Punjabi card) */
  blessing: {
    title: ['With the Blessings of', 'Sri Guru Granth Sahib Ji'],
    lines: ["ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੀ ਅਪਾਰ ਬਖ਼ਸ਼ਿਸ਼ ਅਤੇ ਸਾਡੇ ਪਰਿਵਾਰਾਂ ਦੇ ਪਿਆਰ ਸਦਕਾ, ਅਸੀਂ ਤੁਹਾਨੂੰ ਸਾਡੀ ਧੀ ਦੇ ਜੀਵਨ ਦੇ ਇਸ ਨਵੇਂ ਅਤੇ ਸੁੰਦਰ ਸਫ਼ਰ ਦੀ ਸ਼ੁਰੂਆਤ 'ਤੇ ਆਪਣਾ ਪਿਆਰ ਅਤੇ ਅਸ਼ੀਰਵਾਦ ਦੇਣ ਲਈ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।"],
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

  /* each person's own name, then "Daughter of / Son of", then the father and the mother (in that order, as supplied) */
  families: {
    heading: 'With the Blessings of Our Families',
    sub: '',
    bride: { label: 'Bride', person: 'Gursimran Kaur', relation: 'Daughter of', parents: ['Sarabjit Singh Saini', 'Harmanjot Kaur'] },
    groom: { label: 'Groom', person: 'Harpreet Singh', relation: 'Son of', parents: ['Surinder Singh', 'Harpreet Kaur'] },
    from: 'Ferozpur City',
  },

  story: null,

  /* the day, in order, exactly as supplied; every event is at the one venue (calendar place line `cal`) */
  schedule: { sub: 'One blessed day' },
  dayChips: false,
  events: [
    { id: 'baraat', art: 'horse', menu: 'Baraat', name: 'Baraat', date: at('10:30'), time: '10:30 AM', cal: VENUE, calMap: VENUE_MAP },
    { id: 'anand-karaj', art: 'gurudwara', main: true, menu: 'Anand Karaj', name: 'Anand Karaj', date: at('11:00'), time: '11:00 AM', cal: VENUE, calMap: VENUE_MAP },
    { id: 'lunch', icon: 'lunch', menu: 'Lunch', name: 'Lunch', date: at('13:00'), time: '1:00 PM', cal: VENUE, calMap: VENUE_MAP },
    { id: 'doli', art: 'lantern', menu: 'Doli', name: 'Doli', date: at('16:00'), time: '4:00 PM', cal: VENUE, calMap: VENUE_MAP },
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
    lines: ['We look forward to celebrating', 'this special chapter with you.'],
    signoff: '',
    farewell: 'Until we meet in the presence of Guru Sahib',
    hashtag: '#HARGUR',
    credit: 'Designed by Invitivals',
  },

  /* the client's song (2026-12-01) */
  music: 'assets/audio/music.mp3',
  intro: {
    video: 'assets/intro-video.mp4',
    poster: 'assets/intro-poster.webp',
    lastFrame: 'assets/intro-last.webp',
    /* 2026-12-02 (client): as /amandeep-ishpreet-wedding/ — the film plays with its OWN sound; the client's song is only
       unlocked in the tap and starts when the doors hand over to the first slide */
    filmMuted: false,
  },
};
