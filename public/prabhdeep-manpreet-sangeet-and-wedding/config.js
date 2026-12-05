/* ─────────────────────────────────────────────────────────────
   Prabhdeep Kaur & Manpreet Singh Sabarwal — the Sangeet AND the Sikh wedding on one invitation (client brief
   2026-12-05). A new page on the design the client chose (public/dr-snehal-dr-rushikesh-wedding, read only: none of
   its religious art or wording is used), with the client's details taken from the two earlier pages
   (public/prabhdeep-manpreet-sangeet and public/prabhdeep-manpreet-wedding, never edited) and the corrections of
   5 Dec: the surname is SABARWAL, the groom's mother is Sardarni Shashi Sabarwal, the Sangeet's hosts are
   Sardar Manjit Singh & Sardarni Ekta Kaur. Its sister page without the Sangeet:
   public/prabhdeep-manpreet-wedding-only (same engine; fixes to shared details go in both).

   After editing:  node tools/prabhdeep-manpreet-sikh.mjs   (cover, link preview, tags, calendar text checks — both pages)

   Every name, time, venue, address, phone number and map link is the client's, as supplied. Only start times
   were supplied: no calendar entry carries an end time (each starts and ends at its stated time).
   Dates are ISO in India time (+05:30).
   ───────────────────────────────────────────────────────────── */
const MAP = {
  bika: 'https://maps.app.goo.gl/c8UDaxwoxvNTqnZRA?g_st=ic',      // Bika Banquet — the Sangeet
  kutia: 'https://maps.app.goo.gl/Vtop9y7PtRvWTN6X6?g_st=ic',     // Gurudwara Sant Kutia — the Anand Karaj
  bradree: 'https://maps.app.goo.gl/BorqKVyKNi8RF8nV7?g_st=ic',   // Punjab Bradree — the other wedding-day celebrations
};
const BIKA = { venue: 'Bika Banquet', address: ['Rangoli Mall, Howrah.'], mapsUrl: MAP.bika };
const KUTIA = { venue: 'Gurudwara Sant Kutia', address: ['10A, Harish Mukherjee Road, Bhowanipore,', 'Kolkata, West Bengal – 700025.'], mapsUrl: MAP.kutia };
const BRADREE = { venue: 'Punjab Bradree', address: ['7 Mayfair Road, Park Circus,', 'Ballygunge, Kolkata,', 'West Bengal – 700019.'], mapsUrl: MAP.bradree };
const WED = { date: '24 January 2027', weekday: 'Sunday' };

export const config = {
  slug: 'prabhdeep-manpreet-sangeet-and-wedding',
  siteUrl: 'https://invitivals.com/prabhdeep-manpreet-sangeet-and-wedding/',
  title: 'Prabhdeep Kaur & Manpreet Singh Sabarwal · Sangeet & Wedding Invitation',
  description: 'With the grace of Waheguru — the Sangeet (Thursday 21 January 2027, 3:00 PM onwards, Bika Banquet, Howrah) and the Anand Karaj (Sunday 24 January 2027, 10:30 AM, Gurudwara Sant Kutia, Kolkata) of Prabhdeep Kaur & Manpreet Singh Sabarwal.',
  ogDescription: 'Sangeet · Thursday 21 January 2027, Bika Banquet, Howrah · Anand Karaj · Sunday 24 January 2027, Gurudwara Sant Kutia, Kolkata. Tap to open the invitation.',

  /* the bride's family invites: her name stands first everywhere */
  couple: { bride: 'Prabhdeep Kaur', groom: 'Manpreet Singh Sabarwal', brideShort: 'Prabhdeep', groomShort: 'Manpreet' },

  /* page 1, on the client's first-slide picture: Ik Onkar at the arch's point, the occasion, the couple, the dates.
     The groom's full name is set on two lines so it never shrinks below the bride's. */
  hero: {
    ik: 'ੴ',
    eyebrow: 'Sangeet & Wedding',
    bride: ['Prabhdeep Kaur'],
    groom: ['Manpreet Singh', 'Sabarwal'],
    dates: '21 & 24 January 2027',
    place: ['Howrah · Kolkata'],
  },

  /* the Gurbani Shabad, exactly as the family supplied it (no translation or reference added) */
  gurbani: ['ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥', 'ਆਪੇ ਦਇਆ ਕਰੇ ਪ੍ਰਭੁ ਦਾਤਾ ਸਤਿਗੁਰੁ ਪੁਰਖੁ ਮਿਲਾਏ ॥', 'ਜਨਮ ਜਨਮ ਕੇ ਵਿਛੁੜੇ ਜਨ ਮੇਲੇ ਨਾਨਕ ਸਹਜਿ ਸੁਭਾਏ ॥੩॥'],

  /* the family's invitation, word for word from the wedding page */
  invite: {
    eyebrow: 'With the grace of Waheguru,',
    line: 'Sardar Manjit Singh & Sardarni Ekta Kaur would be privileged and honoured to have your blessings & gracious presence on the auspicious occasion of the wedding ceremony of their beloved daughter',
    join: 'with',
  },

  /* the Bride and the Groom (the design's gold frame; the Groom's page mirrored) */
  families: [
    { key: 'bride', label: 'The Bride', name: ['Prabhdeep Kaur'],
      parents: ['Daughter of Sardar Manjit Singh', '& Sardarni Ekta Kaur'],
      elders: { label: 'Granddaughter of', lines: ['Sardar Gurdiyal Singh &', 'Sardarni Surinder Kaur'] } },
    { key: 'groom', label: 'The Groom', name: ['Manpreet Singh', 'Sabarwal'], mirror: true,
      parents: ['Son of Sardar Sarbjeet Singh', 'Sabarwal & Sardarni', 'Shashi Sabarwal'],
      elders: null },
  ],

  /* page 2: the date on the parchment — the Anand Karaj */
  date: { day: '24', suffix: 'th', month: 'January', year: '2027', time: '10:30 AM' },

  /* the Anand Karaj: the countdown and Save the Date */
  wedding: { start: '2027-01-24T10:30:00+05:30', dateLine: WED.date, weekday: WED.weekday, time: '10:30 AM', title: 'Anand Karaj', addrShort: 'Bhowanipore, Kolkata', ...KUTIA },

  /* the programme, in the order it happens; each card opens its own page. schedule rows: [time, event, note, start] */
  programmeTitle: 'Sangeet & Wedding',
  days: [
    {
      key: 'sangeet', date: '21 January 2027', weekday: 'Thursday', title: 'Sangeet', sub: 'An evening of music & dance',
      intro: 'Sardar Manjit Singh & Sardarni Ekta Kaur cordially invite you to an evening of music & dance to celebrate the upcoming wedding of Prabhdeep & Manpreet.',
      schedule: [['3:00 PM onwards', 'Sangeet', '', '2027-01-21T15:00:00+05:30']],
      calDetails: 'An evening of music and dance celebrating the upcoming wedding of Prabhdeep and Manpreet.',
      ...BIKA,
    },
    {
      key: 'baraat', ...WED, title: 'Baraat & Milni', titleLines: ['Baraat', '& Milni'], sub: null,
      schedule: [
        ['9:00 AM', 'Reception of Baraat', '', '2027-01-24T09:00:00+05:30'],
        ['9:15 AM', 'Milni', '', '2027-01-24T09:15:00+05:30'],
        ['9:30 AM', 'Breakfast', '', '2027-01-24T09:30:00+05:30'],
      ],
      ...BRADREE,
    },
    {
      key: 'anand-karaj', ...WED, title: 'Anand Karaj', sub: 'The Four Laavan',
      schedule: [['10:30 AM', 'Anand Karaj', '', '2027-01-24T10:30:00+05:30']],
      ...KUTIA,
    },
    {
      key: 'lunch-doli', ...WED, title: 'Lunch & Doli', titleLines: ['Lunch', '& Doli'], sub: null,
      schedule: [
        ['1:30 PM', 'Lunch', '', '2027-01-24T13:30:00+05:30'],
        ['4:00 PM', 'Doli', '', '2027-01-24T16:00:00+05:30'],
      ],
      ...BRADREE,
    },
  ],

  countdown: { title: ['The Countdown', 'to the Anand Karaj'], lines: ['Sunday, 24 January 2027 · 10:30 AM', 'Gurudwara Sant Kutia, Kolkata'], done: 'The day is here. Waheguru bless the couple.', units: ['Days', 'Hours', 'Minutes', 'Seconds'] },

  saveTheDate: { title: 'Save the Date', button: 'Add to Calendar', maps: 'View Location', labels: ['Date', 'Time'] },

  /* the closing, exactly as supplied on the wedding page */
  closing: {
    title: ['With Love', '& Blessings'],
    lines: ['We look forward to celebrating with you.', 'Your presence & blessings mean the world to us.'],
    signoff: '— Bhoi & Sandhu Family',
    date: '24.01.2027',
    contacts: { label: 'For any queries, please contact', people: [{ name: 'Manjit Singh', label: '9903502359', tel: '+919903502359' }, { name: 'Ekta Kaur', label: '9903608566', tel: '+919903608566' }] },
  },

  /* the opening film: the design's door film with the couple's P M monogram pressed into its wax seal
     (tools/prabhdeep-manpreet-film), then the music: the client's Sangeet song (attached 5 Dec), cut so that the
     file itself begins at 00:37 of the original (invites/src/prabhdeep-manpreet-sikh/sangeet-song-original.mp3) */
  opening: {
    video: 'assets/opening-pm.mp4',
    poster: 'assets/opening-pm.webp',
    music: 'assets/sangeet-song.mp3',
    musicFadeSeconds: 2,
    musicVolume: 0.85,
    filmMaxSeconds: 14,
  },
};
