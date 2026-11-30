/* ─────────────────────────────────────────────────────────────
   Jasneet Singh Kakkar & Tejal Sareen — Sikh wedding invitation from the
   groom's family (client brief 2026-11-29). A separate page on the design the
   client chose (public/amandeep-ishpreet-wedding, never edited for this),
   copied from the engine of public/navdeep-simerpreet-wedding (also never
   edited for this).

   Everything a family would change lives here; the page (js/app.js) renders
   only from this object. Dates are ISO strings in India time (+05:30).
   After editing:
     node tools/sikh-finish.mjs public/tejal-jasneet-wedding   (meta tags, cache stamps)
     node tools/tejal-jasneet.mjs                              (calendar files, link preview, tags)
   then deploy the folder.

   Names, parents, events, dates, times, venues, addresses and map links are the
   client's, exactly as supplied (no villages were given, so none is shown). Only
   start times were supplied, so no calendar entry carries an end time. The lunch
   after the Anand Karaj has no time, so it has no calendar entry. The cover keeps
   the design's own illustrated couple; the client's five photographs are in the
   gallery.
   ───────────────────────────────────────────────────────────── */

/* the family's own Google Maps links, exactly as supplied — each opened in the browser pane on 2026-11-29 and
   confirmed to land on its venue (the link the client labelled "Wedding venue" opens The Grandeur by Lavanya banquet) */
const MAP = {
  sagan: 'https://maps.google.com/maps/place//data=!4m2!3m1!1s0x390d035923cd585b:0x2d516551e681355c?entry=s&sa=X&ved=2ahUKEwi16LXGyKyYAxXPx-YEHV-iNgAQ4kB6BAggEAA&hl=en',      // Vardaan Sandoz
  anand: 'https://maps.google.com/maps/place//data=!4m2!3m1!1s0x390d023fd1acd531:0xc224d4edc79b3752?entry=s&sa=X&ved=2ahUKEwj98Jb0yKyYAxVPDzQIHbeGNcYQ4kB6BAgEEAA&hl=en',      // Gurudwara Sri Guru Singh Sabha
  lunch: 'https://maps.google.com/maps/place//data=!4m2!3m1!1s0x390d02182dfe5e61:0x16b31bdc3d01eddd?entry=s&sa=X&ved=2ahUKEwiW2NGtyayYAxVVweYEHTIkIKUQ4kB6BAgfEAA&hl=en',      // The Grandeur by Lavanya
  reception: 'https://maps.google.com/maps/place//data=!4m2!3m1!1s0x390d03b505c1632b:0xef109bef6946259d?entry=s&sa=X&ved=2ahUKEwi-tIO-yayYAxVPFzQIHRX_FmUQ4kB6BAgYEAA&hl=en',  // Wedding Opera
};

export const weddingConfig = {
  groomName: 'Jasneet Singh Kakkar',
  brideName: 'Tejal Sareen',
  shortGroom: 'Jasneet',
  shortBride: 'Tejal',
  /* the invitation is from the groom's family: the groom and his family stand first, everywhere */
  hostSide: 'groom',

  /* the opening symbol in Gurmukhi; set to null to hide */
  invocation: { text: 'ੴ', meaning: 'Ik Onkar', font: 'Noto Serif Gurmukhi' },

  invite: {
    motto: ['Together in Faith', 'Forever in Love'],
    tagline: ['Two Souls', 'One Journey', 'Blessed by Guru Sahib'],
    /* the client's wording (30 Nov), exactly as supplied: the groom's grandmother invites; the second line is the
       design's own closing sentence from before, kept */
    eyebrow: ['With the blessings of Waheguru Ji'],
    line: [
      'Sdn. Davinder Kaur Kakkar invites you to grace the wedding ceremony of her beloved grandson Jasneet Singh Kakkar with Tejal Sareen.',
      'Please join us and shower the couple with your love and blessings in the divine presence of Guru Sahib.',
    ],
    /* who the invitation is from: the groom's parents, as the client gave their names */
    from: { label: 'Invitation From', lines: ['Gurnam Singh Kakkar', '& Ravneet Kaur Kakkar'] },
  },

  sideBorders: null,

  /* ?to=Name in the link greets each guest personally; this is used when there is none */
  guestFallback: 'You & Your Family',
  shareText: 'With the blessings of Guru Sahib — the wedding of Jasneet Singh Kakkar & Tejal Sareen · Anand Karaj, Sunday 7 February 2027, Delhi',

  /* the Anand Karaj — the main ceremony everything counts down to */
  weddingDate: '2027-02-07T11:00:00+05:30',
  weddingEnd: null,                       // not supplied
  venueCity: 'Delhi',

  blessing: {
    title: ['With the Blessings of', 'Sri Guru Granth Sahib Ji'],
    lines: [],
    /* the Gurbani written into the sky of the arch, as on the design the client chose */
    quote: {
      eyebrow: '',
      lines: ['ਕਰਣ ਕਾਰਣ ਪ੍ਰਭੁ ਏਕੁ ਹੈ ਦੂਸਰ ਨਾਹੀ ਕੋਇ ॥', 'ਨਾਨਕ ਤਿਸੁ ਬਲਿਹਾਰਣੈ ਜਲਿ ਥਲਿ ਮਹੀਅਲਿ ਸੋਇ ॥੧॥'],
      lang: 'pa',
      source: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ',
      sourceLang: 'pa',
      ref: 'ਅੰਗ ੨੯੬ · ਰਾਗੁ ਗਉੜੀ · ਮਹਲਾ ੫',
    },
  },

  /* the groom's family first, then the bride's; names exactly as supplied */
  families: {
    heading: 'With the Blessings of Our Families',
    sub: '',
    groom: { label: 'Groom’s Family', person: 'Jasneet Singh Kakkar', relation: 'Son of', parents: ['Gurnam Singh Kakkar', 'Ravneet Kaur Kakkar'] },
    bride: { label: 'Bride’s Family', person: 'Tejal Sareen', relation: 'Daughter of', parents: ['Jagat Jit Singh', 'Paramjeet Kaur'] },
  },

  story: null,

  /* the programme in date order. Each event has its own map link and its own calendar entry, except the lunch,
     whose time was not supplied (no calendar entry with an invented time: `noCal`).
     `cal` is the calendar's place line: venue and address as supplied. */
  schedule: { sub: 'Three days of celebration, one blessed union' },
  dayChips: false,
  dayBanners: { '2027-02-07': { eyebrow: 'The Wedding Day', title: 'Sunday, 7th February 2027' } },
  events: [
    {
      id: 'sagan', art: 'lantern', menu: 'Sagan Ceremony',
      name: 'Sagan Ceremony',
      subtitle: 'An evening of blessings, shagun and celebration',
      date: '2027-02-06T20:00:00+05:30', time: '8:00 PM',
      venue: 'Vardaan Sandoz', address: 'Dilli Haat, Pitampura, Delhi - 110034',
      cal: 'Vardaan Sandoz, Dilli Haat, Pitampura, Delhi - 110034',
      maps: MAP.sagan,
    },
    {
      id: 'anand-karaj', art: 'gurudwara', main: true, menu: 'Anand Karaj',
      name: 'Anand Karaj',
      subtitle: 'The sacred union in the presence of Sri Guru Granth Sahib Ji',
      date: '2027-02-07T11:00:00+05:30', time: '11:00 AM',
      venue: 'Gurudwara Sri Guru Singh Sabha', address: 'Ashok Vihar Phase-1, Delhi - 110052',
      cal: 'Gurudwara Sri Guru Singh Sabha, Ashok Vihar Phase-1, Delhi - 110052',
      maps: MAP.anand,
    },
    {
      id: 'lunch', icon: 'lunch', menu: 'Lunch',
      name: 'Lunch',
      subtitle: 'Following the Anand Karaj',
      date: '2027-02-07T11:00:00+05:30', time: '',      // no time supplied: the card shows the day only, and has no calendar entry
      noCal: true,
      venue: 'THE GRANDEUR by LAVANYA Banquet', address: 'A-15, Block-A, Wazirpur Industrial Area, Ashok Vihar, Delhi - 110052',
      maps: MAP.lunch,
    },
    {
      id: 'reception', art: 'dhol', menu: 'Reception',
      name: 'Reception',
      subtitle: 'An evening of celebration, music and togetherness',
      date: '2027-02-08T20:30:00+05:30', time: '8:30 PM onwards',
      venue: 'Wedding Opera', address: 'B-9, Ring Road, Near Britannia Chowk, Lawrence Road, Delhi - 110035',
      cal: 'Wedding Opera, B-9, Ring Road, Near Britannia Chowk, Lawrence Road, Delhi - 110035',
      maps: MAP.reception,
    },
  ],

  countdown: {
    title: 'Until We Celebrate',
    sub: 'Counting the days to the Anand Karaj',
    passed: 'The celebrations have begun. Thank you for your blessings.',
  },

  /* the client's five new photographs (30 Nov; they replace all five earlier ones), each shown whole (never cropped):
     the floral-arch portrait on its own, a wide one, the two other portraits side by side, the last wide one */
  gallery: {
    title: 'Cherished Moments',
    sub: 'With the people who mean the most to us',
    rows: [[0], [1], [2, 3], [4]],
    images: [
      { src: 'assets/gallery/1-couple-arch.webp?v=ff827745ce', sm: 'assets/gallery/1-couple-arch-sm.webp?v=945e12de31', w: 1207, h: 1600, alt: 'Jasneet & Tejal under the floral arch' },
      { src: 'assets/gallery/2-sagan.webp?v=5e044b853f', sm: 'assets/gallery/2-sagan-sm.webp?v=69ae0d832c', w: 1600, h: 1066, alt: 'Jasneet & Tejal sharing a smile' },
      { src: 'assets/gallery/3-anand-karaj.webp?v=1807411b3c', sm: 'assets/gallery/3-anand-karaj-sm.webp?v=ff9f41dccf', w: 697, h: 920, alt: 'Jasneet & Tejal seated together with family' },
      { src: 'assets/gallery/4-reception.webp?v=829474ae7d', sm: 'assets/gallery/4-reception-sm.webp?v=abafb092d2', w: 1200, h: 1600, alt: 'Jasneet & Tejal at a celebration' },
      { src: 'assets/gallery/5-sagan-smile.webp?v=6bb4995d36', sm: 'assets/gallery/5-sagan-smile-sm.webp?v=122e05dac3', w: 1600, h: 1066, alt: 'Jasneet & Tejal, all smiles' },
    ],
  },
  gettingHere: null,
  /* RSVP exactly as supplied (30 Nov); the number is a tap-to-call link */
  rsvp: {
    title: 'RSVP',
    names: ['Jasvinder Singh Grover', 'Sanmeet Kaur Grover'],
    phone: { label: '+91-9811282821', tel: '+919811282821' },
  },

  closing: {
    title: ['Thank You'],
    lines: ['for your love and blessings.', 'We look forward to celebrating', 'this blessed union with you.'],
    signoff: 'With Love, The Groom’s Family',
    farewell: 'Until we meet in the presence of Guru Sahib',
    credit: 'Designed by Invitivals',
  },

  /* the client's song (30 Nov), the file exactly as supplied */
  music: 'assets/audio/rabb-ne-banaiyan.mp3',
  intro: {
    video: 'assets/intro-video.mp4',
    poster: 'assets/intro-poster.webp',
    lastFrame: 'assets/intro-last.webp',
  },
};
