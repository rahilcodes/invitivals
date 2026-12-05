/* ─────────────────────────────────────────────────────────────
   Prabhdeep Kaur & Manpreet Singh Sabarwal — the SANGEET ONLY (client revision of 5 Dec 2026: this link, whose
   address stays /prabhdeep-manpreet-sangeet-and-wedding/, carries only the Sangeet; the wedding is on its own link,
   public/prabhdeep-manpreet-wedding-only). On the design the client chose (public/dr-snehal-dr-rushikesh-wedding,
   read only: none of its religious art or wording is used). The Sangeet's details and wording are the client's, from
   the earlier Sangeet page (public/prabhdeep-manpreet-sangeet, never edited), with the corrections of 5 Dec: the
   surname is SABARWAL, the groom's mother is Sardarni Shashi Sabarwal, the Sangeet's hosts are Sardar Manjit Singh &
   Sardarni Ekta Kaur. The engine (js/, css/) is edited HERE; the tool copies it to the wedding-only page.

   After editing:  node tools/prabhdeep-manpreet-sikh.mjs   (cover, link previews, tags, checks — both pages)

   Every name, time, venue, address, phone number and map link is the client's, as supplied. Only a start time was
   supplied: the calendar entry carries no end time. Dates are ISO in India time (+05:30).
   ───────────────────────────────────────────────────────────── */
const MAP = {
  bika: 'https://maps.app.goo.gl/c8UDaxwoxvNTqnZRA?g_st=ic',      // Bika Banquet — the Sangeet
};
const BIKA = { venue: 'Bika Banquet', address: ['Rangoli Mall, Howrah.'], mapsUrl: MAP.bika };
const SANGEET = { date: '21 January 2027', weekday: 'Thursday' };

export const config = {
  slug: 'prabhdeep-manpreet-sangeet-and-wedding',
  siteUrl: 'https://invitivals.com/prabhdeep-manpreet-sangeet-and-wedding/',
  title: 'Prabhdeep Kaur & Manpreet Singh Sabarwal · Sangeet Invitation',
  description: 'With the grace of Waheguru — the Sangeet of Prabhdeep Kaur & Manpreet Singh Sabarwal: an evening of music & dance, Thursday 21 January 2027, 3:00 PM onwards, Bika Banquet, Rangoli Mall, Howrah.',
  ogDescription: 'Sangeet · Thursday 21 January 2027 · 3:00 PM onwards · Bika Banquet, Rangoli Mall, Howrah. Tap to open the invitation.',
  /* the link preview (tools/prabhdeep-manpreet-sikh.mjs draws it): the occasion, the date and the place */
  og: { occasion: 'Sangeet', sub: 'An evening of music & dance', date: 'Thursday · 21 January 2027', place: 'Bika Banquet · Howrah' },

  /* the bride's family invites: her name stands first everywhere */
  couple: { bride: 'Prabhdeep Kaur', groom: 'Manpreet Singh Sabarwal', brideShort: 'Prabhdeep', groomShort: 'Manpreet' },

  /* page 1, on the client's first-slide picture: Ik Onkar at the arch's point, the occasion, the couple, the date.
     The groom's full name is set on two lines so it never shrinks below the bride's. */
  hero: {
    ik: 'ੴ',
    eyebrow: 'The Sangeet of',
    bride: ['Prabhdeep Kaur'],
    groom: ['Manpreet Singh', 'Sabarwal'],
    dates: '21 January 2027',
    place: ['Thursday · Howrah'],
  },

  /* the Gurbani Shabad, exactly as the family supplied it (no translation or reference added) */
  gurbani: ['ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥', 'ਆਪੇ ਦਇਆ ਕਰੇ ਪ੍ਰਭੁ ਦਾਤਾ ਸਤਿਗੁਰੁ ਪੁਰਖੁ ਮਿਲਾਏ ॥', 'ਜਨਮ ਜਨਮ ਕੇ ਵਿਛੁੜੇ ਜਨ ਮੇਲੇ ਨਾਨਕ ਸਹਜਿ ਸੁਭਾਏ ॥੩॥'],

  /* the hosts' invitation to the Sangeet, word for word from the Sangeet page (hosts as corrected on 5 Dec) */
  invite: {
    eyebrow: 'With the grace of Waheguru,',
    line: 'Sardar Manjit Singh & Sardarni Ekta Kaur cordially invite you to an evening of music & dance to celebrate the upcoming wedding of',
    join: '&',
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

  /* page 2: the date on the parchment — the Sangeet */
  date: { day: '21', suffix: 'st', month: 'January', year: '2027', time: '3:00 PM', label: 'Reveal the date of the Sangeet' },

  /* the Sangeet: the countdown and Save the Date */
  wedding: { start: '2027-01-21T15:00:00+05:30', dateLine: SANGEET.date, weekday: SANGEET.weekday, time: '3:00 PM onwards', title: 'Sangeet', addrShort: 'Rangoli Mall, Howrah', ...BIKA },

  /* the programme, in the order it happens; each card opens its own page. schedule rows: [time, event, note, start] */
  days: [
    {
      key: 'sangeet', ...SANGEET, title: 'Sangeet', sub: 'An evening of music & dance',
      intro: 'Sardar Manjit Singh & Sardarni Ekta Kaur cordially invite you to an evening of music & dance to celebrate the upcoming wedding of Prabhdeep & Manpreet.',
      schedule: [['3:00 PM onwards', 'Sangeet', '', '2027-01-21T15:00:00+05:30']],
      calDetails: 'An evening of music and dance celebrating the upcoming wedding of Prabhdeep and Manpreet.',
      ...BIKA,
    },
  ],

  /* the "done" line is the Sangeet page's own */
  countdown: { title: ['The Countdown', 'to the Sangeet'], lines: ['Thursday, 21 January 2027 · 3:00 PM', 'Bika Banquet, Rangoli Mall, Howrah'], done: 'The music has begun. Thank you for celebrating with us.', units: ['Days', 'Hours', 'Minutes', 'Seconds'] },

  saveTheDate: { title: 'Save the Date', button: 'Add to Calendar', maps: 'View Location', labels: ['Date', 'Time'] },

  /* the closing, as supplied on the wedding page; its date is the Sangeet's on this Sangeet-only link (the wedding link keeps the wedding's) */
  closing: {
    title: ['With Love', '& Blessings'],
    lines: ['We look forward to celebrating with you.', 'Your presence & blessings mean the world to us.'],
    signoff: '— Bhoi & Sandhu Family',
    date: '21.01.2027',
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
