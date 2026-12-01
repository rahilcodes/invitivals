/* ─────────────────────────────────────────────────────────────
   Dr. Gurdyal & Dr. Alisha — wedding invitation from the groom's family (client brief 2026-12-01).
   A separate page on the design the client chose, /amandeep-ishpreet-wedding/ (never edited for this), built
   from the copy of its engine in public/tejal-jasneet-wedding (also never edited for this). Colours as the design.

   Everything a family would change lives here; the page (js/app.js) renders only from this object. Dates are ISO
   strings in India time (+05:30). After editing:
     node tools/sikh-finish.mjs public/gurdiyal-alisha-wedding     (meta tags, cache stamps)
     then delete assets/cal/all-with-mehndi.ics and assets/cal/reception.ics, which sikh-finish writes
     node tools/gurdiyal-alisha-wedding.mjs                         (calendar files, link preview, tags)
   then deploy the folder.

   Names, families, events, dates, times, venues and map links are the client's, exactly as supplied.
   Not supplied, so not shown: a venue for the Akhand Path, the Sehra Bandi and the Barat's departure; the Anand
   Karaj venue's name (only its map link); the Reception's time (it has no calendar entry). No religious verses
   or prayers appear in the text (client's instruction).

   Calendar: only start times were supplied, except the Dham (1:00 – 5:00 PM). The client asked for calendar
   entries with a sensible length, so each event has an `end`; `endEstimated` marks the ones that are ours, and
   their calendar description says the finishing time is approximate. The page itself shows only supplied times.
   ───────────────────────────────────────────────────────────── */

/* the family's own Google Maps links, exactly as supplied (2026-12-01) */
const MAP = {
  residence: 'https://maps.app.goo.gl/uGeo2e6LDgRdMasE8?g_st=iw',
  exotica: 'https://maps.app.goo.gl/TcDaSoLeD2PmKGxa6?g_st=iw',
  lamp: 'https://maps.app.goo.gl/kaapfiSoYjb1Hwzz9?g_st=iw',
  pristine: 'https://maps.app.goo.gl/Mzwt3CF9DZiGEd9x5?g_st=iw',
  anandKaraj: 'https://maps.app.goo.gl/5WhTZszYwDpp5Vbh6?g_st=iw',
};
const at = (d, t) => `2026-12-${d}T${t}:00+05:30`;

export const weddingConfig = {
  groomName: 'Dr. Gurdyal',
  brideName: 'Dr. Alisha',
  shortGroom: 'Gurdyal',
  shortBride: 'Alisha',
  /* the invitation is from the groom's family: the groom and his family stand first, everywhere */
  hostSide: 'groom',

  /* no religious wording on this invitation (client's instruction): no invocation, no Gurbani */
  invocation: null,
  /* the cover: "Wedding Invitation" over "Dr. Gurdyal weds Dr. Alisha" (client's headings) */
  hero: { eyebrow: 'Wedding Invitation', joiner: 'weds' },

  invite: {
    motto: [],
    tagline: ['Two Families', 'One Celebration'],
    eyebrow: ['Wedding Invitation'],
    line: [
      'Sardarni Dhanwant Kaur & Sardar Santokh Singh request the pleasure of your company at the wedding of their son Dr. Gurdyal with Dr. Alisha, daughter of Smt. Jaswant Kaur & Sh. Inder Singh.',
      'Your presence and good wishes will make the celebrations complete.',
    ],
    /* who the invitation is from, as on the card */
    from: { label: 'Invitation From', lines: ['Sardarni Dhanwant Kaur', '& Sardar Santokh Singh'] },
  },

  sideBorders: null,

  /* ?to=Name in the link greets each guest personally; this is used when there is none */
  guestFallback: 'You & Your Family',
  shareText: 'Wedding Invitation — Dr. Gurdyal weds Dr. Alisha · Anand Karaj, Saturday 12 December 2026',

  /* the Anand Karaj — the main ceremony everything counts down to */
  weddingDate: at(12, '09:00'),
  weddingEnd: null,
  venueCity: '',   // the Anand Karaj venue's town was not supplied

  /* the arch section: the grandparents' blessings (names exactly as supplied), in place of the card's verses */
  blessing: {
    title: ['With the Blessings of', 'Our Grandparents'],
    lines: [],
    quote: {
      eyebrow: 'With love and blessings',
      lines: ['Sardarni Sant Kaur', '& Late Sardar Narain Singh'],
      source: '',
    },
  },

  /* the groom's family first, then the bride's; names exactly as supplied */
  families: {
    heading: 'Our Families',
    sub: '',
    groom: { label: 'Groom', person: 'Dr. Gurdyal', relation: 'Son of', parents: ['Sardarni Dhanwant Kaur', 'Sardar Santokh Singh'] },
    bride: { label: 'Bride', person: 'Dr. Alisha', relation: 'Daughter of', parents: ['Smt. Jaswant Kaur', 'Sh. Inder Singh'] },
  },

  story: null,

  /* the couple's own photograph (client, 2026-12-01), whole and still, after the families; the original is kept at
     invites/src/gurdiyal-alisha-wedding/client-couple-photo.jpg (586 x 816, used at its own size) */
  couplePhoto: { heading: 'The Couple', src: 'assets/couple-photo.webp', width: 586, height: 816, alt: 'Dr. Gurdyal and Dr. Alisha' },

  /* the programme in date order, exactly as supplied. `end` = the calendar entry's end (estimated unless supplied);
     `cal` = the calendar's place line. */
  schedule: { sub: 'Five days of celebration, one blessed union' },
  dayChips: false,
  dayBanners: { '2026-12-12': { eyebrow: 'The Wedding Day', title: 'Saturday, 12th December 2026' } },
  events: [
    {
      id: 'akhand-path', icon: 'faith', menu: 'Akhand Path',
      name: 'Shri Akhand Path Sahib',
      date: at('08', '10:00'), time: '10:00 AM', end: at('08', '11:00'), endEstimated: true,
      /* no venue supplied: none shown, no map */
    },
    {
      id: 'bhog', icon: 'faith', menu: 'Bhog',
      name: 'Bhog Shri Akhand Path Sahib',
      date: at(10, '10:00'), time: '10:00 AM', end: at(10, '12:00'), endEstimated: true,
      venue: 'Our Residence', cal: 'Our Residence', maps: MAP.residence,
    },
    {
      id: 'haldi', icon: 'family', menu: 'Haldi',
      name: 'Haldi Ceremony',
      date: at(10, '19:00'), time: '07:00 PM', end: at(10, '20:00'), endEstimated: true,
      venue: 'Our Residence', cal: 'Our Residence', maps: MAP.residence,
    },
    {
      id: 'mehandi', icon: 'heart', menu: 'Mehandi',
      name: 'Mehandi Ceremony',
      date: at(10, '20:00'), time: '08:00 PM', end: at(10, '22:00'), endEstimated: true,
      venue: 'Our Residence', cal: 'Our Residence', maps: MAP.residence,
    },
    {
      id: 'ring-ceremony', art: 'lantern', menu: 'Ring Ceremony',
      name: 'Ring Ceremony',
      date: at(11, '17:30'), time: '05:30 PM', end: at(11, '20:30'), endEstimated: true,
      venue: 'Hotel The Lamp', address: 'Zirakpur, Punjab', cal: 'Hotel The Lamp, Zirakpur, Punjab', maps: MAP.lamp,
    },
    {
      id: 'sehra-bandi', icon: 'family', menu: 'Sehra Bandi',
      name: 'Sehra Bandi',
      date: at(12, '07:00'), time: '07:00 AM', end: at(12, '08:30'), endEstimated: true,
    },
    {
      id: 'barat', art: 'horse', menu: 'Departure of Barat',
      name: 'Departure of Barat',
      date: at(12, '08:30'), time: '08:30 AM', end: at(12, '09:00'), endEstimated: true,
    },
    {
      id: 'anand-karaj', art: 'gurudwara', main: true, menu: 'Anand Karaj',
      name: 'Anand Karaj',
      date: at(12, '09:00'), time: '09:00 AM', end: at(12, '11:00'), endEstimated: true,
      /* only the venue's map link was supplied (no name): the map button, and the link as the calendar's place */
      cal: MAP.anandKaraj, maps: MAP.anandKaraj,
    },
    {
      id: 'reception', art: 'dhol', menu: 'Reception',
      name: 'Reception',
      date: at(12, '12:00'), time: '',      // no time supplied: the card shows the day only, and has no calendar entry
      noCal: true,
      venue: 'Exotica Farms', address: 'Zirakpur, Punjab', maps: MAP.exotica,
    },
    {
      id: 'dham', icon: 'lunch', menu: 'Dham',
      name: 'Dham',
      date: at(13, '13:00'), time: '01:00 PM – 05:00 PM', end: at(13, '17:00'),   // the supplied range
      venue: 'Hotel Pristine Garden', address: 'Near R. Sons Raniban, Gutkar, Chhanwari, Distt. Mandi, H.P.',
      cal: 'Hotel Pristine Garden, Near R. Sons Raniban, Gutkar, Chhanwari, Distt. Mandi, H.P.', maps: MAP.pristine,
    },
  ],

  countdown: {
    title: 'Until We Celebrate',
    sub: 'Counting the days to the Anand Karaj',
    passed: 'The celebrations have begun. Thank you for your good wishes.',
  },

  gallery: null,
  gettingHere: null,
  /* the family's address and number, as on the card; the number is a tap-to-call link */
  rsvp: {
    title: 'Our Address',
    names: ['Sardarni Dhanwant Kaur & Sardar Santokh Singh'],
    address: 'V.P.O Ratti, Teh. Balh, Distt. Mandi (H.P.)',
    phone: { label: '94181-41956', tel: '+919418141956' },
  },

  closing: {
    title: ['Thank You'],
    lines: ['for your love and good wishes.', 'We look forward to celebrating', 'with you.'],
    signoff: 'With Love, Sardarni Dhanwant Kaur & Sardar Santokh Singh',
    farewell: '',
    credit: 'Designed by Invitivals',
  },

  /* the design's own song (public/amandeep-ishpreet-wedding); none was supplied */
  music: 'assets/audio/music.mp3',
  intro: {
    video: 'assets/intro-video.mp4',
    poster: 'assets/intro-poster.webp',
    lastFrame: 'assets/intro-last.webp',
  },
};
