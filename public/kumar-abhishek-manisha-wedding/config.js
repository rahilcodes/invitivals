/* ─────────────────────────────────────────────────────────────
   Kumar Abhishek & Manisha — wedding invitation from the groom's side (the Mishra family, Patna),
   client brief 2026-11-29. A separate page on the design the client chose, the Anirudh & Sreya groom page
   (public/anirudh-sreya-groom — only read, never edited for this).

   The page (js/app.js) renders only from this object. Dates are ISO strings in India time (+05:30).
   After changing an event, run `node tools/kumar-abhishek-manisha-wedding.mjs` (writes assets/cal/*.ics
   and the link preview's tags) and deploy the folder.

   Names, parents, places, events, dates, times, venues, dress themes, colours and map links are the client's,
   exactly as supplied. Only start times were supplied: no calendar entry carries an end time (Google links use
   start = end; the .ics files have no DTEND). The Royal Baraat's destination was not supplied: only its
   departure point is shown.
   ───────────────────────────────────────────────────────────── */

/* the two venues, with the family's own Google Maps links exactly as supplied */
const DESTIN = {
  id: 'destin', name: 'Destin Farms', place: 'Sector 135, Noida',
  address: 'Destin Farms, Sector 135, Noida, Uttar Pradesh 201304',
  maps: 'https://maps.app.goo.gl/pg7wjrX76jp51z7EA?g_st=ic',
};
const AARUNYA = {
  id: 'aarunya', name: 'Aarunya by Tivoli', place: 'Knowledge Park II, Greater Noida',
  address: 'Aarunya Club & Convention by Tivoli, Plot R3, Knowledge Park II, Greater Noida, Uttar Pradesh 201310',
  maps: 'https://maps.app.goo.gl/SZWm45y1d4equoMG6?g_st=ic',
  /* the client's own photograph of the venue (29 Nov), whole and at its own 4:5 proportions */
  photo: { src: 'assets/venue-aarunya-640.webp', srcset: 'assets/venue-aarunya-640.webp 640w, assets/venue-aarunya-1000.webp 1000w', w: 1000, h: 1249,
    alt: 'Aarunya by Tivoli at sunset — the glass hall under its lit, ringed canopy' },
};

export const weddingConfig = {
  slug: 'kumar-abhishek-manisha-wedding',
  groomName: 'Kumar Abhishek',
  brideName: 'Manisha',
  tagline: ['Two hearts.', 'One journey.', 'Forever.'],
  /* the letters in the round monogram (client, 1 Dec): M for Manisha, A for Abhishek */
  monogram: ['M', 'A'],
  /* the words on the closed doors (client, 1 Dec); a guest's own name from ?to= takes the place of "You & Your Family" */
  doors: { top: 'We Warmly Invite', after: 'to Join Our Celebration' },
  /* the blessing at the top of the cover, in Devanagari (Noto Serif Devanagari renders it on every device) */
  regional: { text: '॥ श्री गणेशाय नमः ॥', meaning: 'Shri Ganeshaya Namah', font: 'Noto Serif Devanagari', lang: 'sa' },
  blessing: 'With the heavenly blessings of Lord Ganesha & Maa Kamakhya',
  /* ?to=Name in the link greets each guest personally; this is used when there is none */
  guestFallback: 'You & Your Family',
  shareText: 'The wedding celebrations of Manisha & Kumar Abhishek · 22 – 25 February 2027 · Noida & Greater Noida',

  /* the grand finale everything counts down to: Swagat, Jai Mala & Grand Wedding Celebrations */
  weddingDate: '2027-02-25T20:00:00+05:30',
  dateLine: { top: 'Monday to Thursday', main: '22 – 25 February 2027', place: 'Noida · Greater Noida' },
  saveDate: ['22–25', '02', '2027'],

  welcome: {
    title: 'Welcome',
    /* no invitation wording was supplied: a plain invitation in the design's voice */
    lines: [
      'The Mishra family of Patna',
      'joyfully invites you and your family',
      'to the wedding celebrations of',
    ],
  },

  /* the bride and her family first, then the groom's (client's request, 29 Nov) — wording exactly as supplied */
  families: {
    groom: { label: "Groom's Family", person: 'Kumar Abhishek', relation: 'Son of', parents: ['Smt. Nirmala Mishra', '& Shri Parshuram Mishra'], place: 'Patna, Bihar' },
    bride: { label: "Bride's Family", person: 'Manisha', relation: 'Daughter of', parents: ['Smt. Ramawati Mishra', '& Shri Kamla Pati Mishra'], place: 'Jamshedpur, Jharkhand' },
  },
  familyOrder: ['bride', 'groom'],

  venues: [DESTIN, AARUNYA],

  /* the nine celebrations. times = [label, value] rows as supplied; cal = the calendar entries (Event 4 has two);
     colours = the suggested colours, each with the shade used for its little swatch (the names are the client's) */
  events: [
    { id: 'sunderkand', icon: 'kalasha', name: 'Shri Sunderkand Path', date: '2027-02-22T10:00:00+05:30',
      times: [['Time', '10:00 AM']], venue: DESTIN, where: 'Destin Farms, Sector 135, Noida (201304)',
      theme: 'Banarasi Heritage & Brass', colours: [['Marigold', '#e9a31b'], ['Mustard', '#c9a227'], ['Rust', '#a8471f']],
      accent: '#b9741c',
      cal: [{ id: 'sunderkand', title: 'Shri Sunderkand Path', start: '2027-02-22T10:00:00+05:30' }] },
    { id: 'tilak', icon: 'nichayam', name: 'Royal Tilak & Tika', date: '2027-02-22T19:00:00+05:30',
      times: [['Time', '7:00 PM onwards']], venue: DESTIN, where: 'Destin Farms, Sector 135, Noida (201304)',
      theme: 'Rajwada Darbar', colours: [['Midnight Navy', '#1d2747'], ['Charcoal', '#3b3d42'], ['Antique Gold', '#b08d3c']],
      accent: '#26315a',
      cal: [{ id: 'tilak', title: 'Royal Tilak & Tika', start: '2027-02-22T19:00:00+05:30' }] },
    { id: 'matkor', icon: 'matkor', name: 'Matkor & Bihari Folk Rituals', date: '2027-02-23T11:00:00+05:30',
      times: [['Time', '11:00 AM onwards']], venue: DESTIN, where: 'Destin Farms, Sector 135, Noida (201304)',
      theme: 'Mithila Folk & Botanical', colours: [['Vermilion', '#d23a1f'], ['Turmeric', '#e3a51a'], ['Tan', '#c39a6b']],
      accent: '#c0391f',
      cal: [{ id: 'matkor', title: 'Matkor & Bihari Folk Rituals', start: '2027-02-23T11:00:00+05:30' }] },
    { id: 'janev', icon: 'forever', name: 'Sacred Janev Sanskar & Grand Traditional Feast', date: '2027-02-24T09:00:00+05:30',
      times: [['Janev Sanskar', '9:00 AM onwards'], ['Traditional Feast', '1:00 PM']], venue: DESTIN, where: 'The Lawns, Destin Farms, Sector 135, Noida (201304)',
      theme: 'Vedic Saffron & Silk', colours: [['Kesari', '#ef8a17'], ['Sandalwood', '#d9b38c'], ['Peach', '#f3b38f']],
      accent: '#d9730f',
      cal: [
        { id: 'janev-sanskar', title: 'Sacred Janev Sanskar', label: 'Janev Sanskar · 9:00 AM', start: '2027-02-24T09:00:00+05:30' },
        { id: 'traditional-feast', title: 'Grand Traditional Feast', label: 'Traditional Feast · 1:00 PM', start: '2027-02-24T13:00:00+05:30' },
      ] },
    { id: 'mehendi', icon: 'mehendi', name: 'Sunset Mehendi', date: '2027-02-24T17:00:00+05:30',
      times: [['Time', '5:00 PM']], venue: AARUNYA, where: 'The Lawn Area, Aarunya by Tivoli, R3, Knowledge Park II, Greater Noida (201310)',
      theme: 'Bollywood Glamour & Cocktail Noir', colours: [['Tuxedos', '#15161a'], ['Emerald', '#0f6b4d'], ['Champagne Shimmer', '#e8d3a3']],
      accent: '#0f6b4d',
      cal: [{ id: 'mehendi', title: 'Sunset Mehendi', start: '2027-02-24T17:00:00+05:30' }] },
    { id: 'sangeet', icon: 'sangeet', name: 'Sangeet & Engagement', date: '2027-02-24T20:00:00+05:30',
      times: [['Time', '8:00 PM onwards']], venue: AARUNYA, where: 'Regalia Hall, Aarunya by Tivoli, R3, Knowledge Park II, Greater Noida (201310)',
      theme: 'Bollywood Glamour & Cocktail Noir', colours: [['Tuxedos', '#15161a'], ['Emerald', '#0f6b4d'], ['Champagne Shimmer', '#e8d3a3']],
      accent: '#0b5a41',
      cal: [{ id: 'sangeet', title: 'Sangeet & Engagement', start: '2027-02-24T20:00:00+05:30' }] },
    { id: 'haldi', icon: 'haldi', name: 'Poolside Haldi Utsav', date: '2027-02-25T11:00:00+05:30',
      /* venue corrected by the client (1 Dec): Aarunya by Tivoli, not The Poolside, Destin Farms */
      times: [['Time', '11:00 AM onwards']], venue: AARUNYA, where: 'Aarunya by Tivoli, R3, Knowledge Park II, Greater Noida (201310)',
      theme: 'Amalfi Citrus', colours: [['Sunshine Yellow', '#f6c71c'], ['Coral', '#f0735a'], ['Fuchsia', '#d6267a']],
      accent: '#d9871a',
      cal: [{ id: 'haldi', title: 'Poolside Haldi Utsav', start: '2027-02-25T11:00:00+05:30' }] },
    { id: 'baraat', icon: 'meet', name: 'Royal Baraat', date: '2027-02-25T18:00:00+05:30',
      times: [['Time', '6:00 PM']], venue: DESTIN, where: 'Departure: Destin Farms, Sector 135, Noida (201304)',
      accent: '#8a1c2c',
      cal: [{ id: 'baraat', title: 'Royal Baraat (departure)', start: '2027-02-25T18:00:00+05:30' }] },
    { id: 'wedding', icon: 'muhurtham', main: true, name: 'Swagat, Jai Mala & Grand Wedding Celebrations', date: '2027-02-25T20:00:00+05:30',
      times: [['Time', '8:00 PM onwards']], venue: AARUNYA, where: 'The Glass House, Aarunya by Tivoli, R3, Knowledge Park II, Greater Noida (201310)',
      /* no dress theme on the wedding (client, 1 Dec: "Old-World Royal Couture" and its colours removed everywhere) */
      accent: '#7a1028',
      cal: [{ id: 'wedding', title: 'Swagat, Jai Mala & Grand Wedding Celebrations', start: '2027-02-25T20:00:00+05:30' }] },
  ],

  /* the grand finale, set in the gold temple arch after the programme */
  /* was "The Grand Finale" (client, 1 Dec); set on two lines so it sits inside the arch on every phone */
  ceremony: { title: ['The Grand', 'Wedding Ceremony'], event: 'wedding',
    line: 'Swagat, Jai Mala & Grand Wedding Celebrations' },

  /* RSVP on WhatsApp to the number the client supplied */
  rsvp: {
    contact: 'Kumar Abhishek Mishra',
    phone: '+91 95991 15739',
    whatsapp: '919599115739',
  },

  thankYou: {
    quote: 'We eagerly await your blessings & presence.',
    regards: 'With Warm Regards,',
    signoff: 'The Mishra Family',
    place: '(Patna & Noida)',
  },

  creditCampaign: 'kumar-abhishek-manisha-wedding',
  music: 'assets/audio/music.mp3',
  intro: {
    video: 'assets/intro-wedding.mp4',
    poster: 'assets/intro-poster.webp',
    lastFrame: 'assets/intro-last.webp',
  },
};
