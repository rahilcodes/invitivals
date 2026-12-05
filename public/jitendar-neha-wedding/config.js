/* ─────────────────────────────────────────────────────────────
   Jitendar & Neha: 9 – 10 February 2027, Hotel Shree Maruti, Gandhidham (client master brief, 2026-12-06).
   A separate copy of the Dr. Snehal & Dr. Rushikesh design (public/dr-snehal-dr-rushikesh-wedding, never edited
   for this). Every name, function and time is exactly as the client wrote it; every date is in 2027 (client,
   2026-12-06: "all events in the year 2027 only"). 9 February 2027 is a Tuesday, 10 February 2027 a Wednesday.
   No event has an end time and none is invented. The only venue supplied is Hotel Shree Maruti (the wedding,
   Save the Date), so no other function names a venue. Dates are ISO in India time (+05:30).
   ───────────────────────────────────────────────────────────── */
const VENUE = {
  venue: 'Hotel Shree Maruti',
  address: ['8, Rabindranath Tagore Rd,', 'opposite Punjab National Bank, Sector 8,', 'Gandhidham, Gujarat 370201, India'],   // as supplied, on three lines
  /* the client's link (https://share.google/esb2cyrkm0roBZlLO) opens Google's card for Hotel Shree Maruti at
     23.0634614, 70.1358891, whose address is the one above (read 2026-12-06); the button opens that place itself */
  mapsUrl: 'https://www.google.com/maps/place/Hotel+Shree+Maruti/@23.0634614,70.1358891,17z/data=!4m6!3m5!1s0x3950b9b22ede46d5:0x8326298c69e8c041!8m2!3d23.0634614!4d70.1358891',
};

export const config = {
  couple: { groom: 'Jitendar', bride: 'Neha' },

  /* page 1: the invitation, groom first (the Adwani family's invitation) */
  hero: {
    ganesha: 'assets/p1-ganesha.webp',
    /* the client wrote "वक्रतुंड....." : the Vakratunda shloka, set in full on two lines */
    hindi: ['वक्रतुंड महाकाय सूर्यकोटि समप्रभ।', 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥'],
    blessings: { label: 'With blessings of', lines: ['Late Smt. Hemidevi Adwani', 'Late Sh. Gagandas Adwani'] },
    groom: { name: 'Jitendar', parents: 'S/o. Mrs. Meera Adwani & Mr. Suresh Adwani' },
    with: 'with',
    bride: { name: 'Neha', parents: 'D/o. Mrs. Ritu Jetwani & Mr. Kanhiyalal Jetwani' },
    dates: '9 – 10 February 2027',
    place: 'Hotel Shree Maruti, Gandhidham',
  },

  /* page 2: the date on the parchment (the wedding) */
  date: { day: '10', suffix: 'th', month: 'February', year: '2027', time: '05:15 PM' },

  /* the wedding, for the countdown and Save the Date */
  wedding: { start: '2027-02-10T17:15:00+05:30', dateLine: '10 February 2027', weekday: 'Wednesday', time: '05:15 PM', title: "Soulmates' Saga", ...VENUE },

  /* page 3 → "Our Functions": the two days, each a card listing its four functions; a tap opens the day with an
     Add to Google Calendar link for every function. schedule rows: [time, function, note, start ISO, venue?] */
  days: [
    {
      key: 'day1', date: '9 February 2027', weekday: 'Tuesday', title: 'The Sparkle, Swag & Sagai', titleLines: ['The Sparkle,', 'Swag & Sagai'],
      schedule: [
        ['10:15 AM', 'Haldi Carnival', 'Dress Code: Rust Orange', '2027-02-09T10:15:00+05:30'],
        ['04:15 PM', 'Pujya Behrana Sahib', '', '2027-02-09T16:15:00+05:30'],
        ['07:15 PM', 'Sangeet Symphony', '', '2027-02-09T19:15:00+05:30'],
        ['08:15 PM', 'The Ring Affair', '', '2027-02-09T20:15:00+05:30'],
      ],
    },
    {
      key: 'day2', date: '10 February 2027', weekday: 'Wednesday', title: 'Shringar & Saptapadi', titleLines: ['Shringar &', 'Saptapadi'],
      schedule: [
        ['04:15 AM', 'Dikh', '', '2027-02-10T04:15:00+05:30'],
        ['01:15 PM', 'The Grand Procession', '', '2027-02-10T13:15:00+05:30'],
        ['05:15 PM', "Soulmates' Saga", '', '2027-02-10T17:15:00+05:30', true],   // the wedding: the one function with the supplied venue
        ['08:15 PM', 'Eternal Evening', '', '2027-02-10T20:15:00+05:30'],
      ],
    },
  ],

  /* the countdown page (the reference's words) */
  countdown: { title: ['The Countdown', 'to Forever'], lines: ['The wait is almost over.', 'A beautiful new beginning awaits!'], done: 'The day is here. A beautiful new beginning begins!', units: ['Days', 'Hours', 'Minutes', 'Seconds'] },

  /* the Save the Date page (the reference's words): the wedding on Google Calendar and the venue on Google Maps */
  saveTheDate: { title: 'Save the Date', button: 'Add to Calendar', maps: 'View on Google Maps', labels: ['Date', 'Time'], calendarTitle: 'Wedding of Jitendar & Neha' },

  /* Our Memories: the couple's own four photographs (invites/src/jitendar-neha-wedding, cut to 3:4 by
     tools/jitendar-neha-wedding.mjs, nothing else changed); a tap opens each one whole */
  memories: {
    title: 'Our Memories',
    hint: 'Tap a photo to view',
    photos: [
      { src: 'assets/photo-1.webp', full: 'assets/photo-1-full.webp', alt: 'Jitendar and Neha under an umbrella on a rainy city night' },
      { src: 'assets/photo-2.webp', full: 'assets/photo-2-full.webp', alt: 'Jitendar giving Neha a bouquet' },
      { src: 'assets/photo-3.webp', full: 'assets/photo-3-full.webp', alt: 'Jitendar seated and Neha standing behind him in a garden' },
      { src: 'assets/photo-4.webp', full: 'assets/photo-4-full.webp', alt: 'Jitendar and Neha at a door' },
    ],
  },

  /* the family page: "Mamu" in place of "Bua", from the little ones Ruhani & Ekansh (client, 2026-12-06) */
  mamu: { title: 'Mamu ki Shaadi', lines: ['Hamare Mamu ki shaadi mein', 'aap zaroor zaroor aana!'], from: 'With love,', names: 'Ruhani & Ekansh' },

  /* the RSVP page, in the client's words; the one number is a call link (no WhatsApp was confirmed) */
  rsvp: { title: 'RSVP', names: ['Suresh Adwani', 'Vijay Adwani'], phone: '7568273087', phoneShown: '75682 73087', special: { label: 'Special Request', names: 'Kavita & Pankaj Datwani' }, welcome: ['The Adwani Family', 'cordially welcomes you'] },

  /* the closing, in the client's words */
  closing: { title: ['With Love', '& Blessings'], lines: 'Your presence is our greatest gift.' },

  opening: {
    /* the film and the still with the couple's J N monogram embossed on the wax seal (tools/jitendar-neha-film) */
    video: 'assets/opening-jn.mp4',
    poster: 'assets/opening-jn.webp',
    music: 'assets/music.mp3',
    musicFadeSeconds: 3,
    musicVolume: 0.8,
    filmMaxSeconds: 14,
  },
};
