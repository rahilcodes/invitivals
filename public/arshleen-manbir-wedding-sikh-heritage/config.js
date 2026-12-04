/* -------------------------------------------------------------
   ARSHLEEN KAUR & MANBIR SINGH — the bride's family's invitation on the SIKH HERITAGE SAGE design
   (client brief 2026-12-04). A copy of public/sikh-heritage-sage (the design; never edited from here).

   Every word, name, date, time, venue and map link comes from the family's own invitation,
   https://invitivals.com/arshleen-manbir-wedding/ (public/arshleen-manbir-wedding/config.js, also never edited):
   nothing is invented. Only start times were supplied, so no calendar entry carries an end time; the Wedding
   Celebration has no time and is a whole-day entry. The five event pictures are the client's (4 Dec 2026).
   No gallery and no RSVP (client); Warm Wishes opens WhatsApp.

   After editing: node tools/arshleen-manbir-wedding-sikh-heritage.mjs   (calendar files, link preview, tags, stamps)
   Paths are relative to this folder. Dates are ISO strings in India time (+05:30).
   ------------------------------------------------------------- */

/* the family's own Google Maps links, exactly as supplied on their invitation */
const MAP = {
  shagun: 'https://maps.app.goo.gl/NGEKpNvX8zY6oawU7?g_st=ic',      // Din Shagna Da — Riviera
  wedding: 'https://maps.app.goo.gl/JwHjUbnXJEcEe7XJ6?g_st=ic',     // Anand Karaj and Wedding Celebration (as on their invitation)
};

export const config = {
  /* ================= WEBSITE ================= */
  site: {
    themeName: 'SIKH-HERITAGE-SAGE',
    slug: 'arshleen-manbir-wedding-sikh-heritage',
    siteUrl: 'https://invitivals.com/arshleen-manbir-wedding-sikh-heritage/',
    title: 'Arshleen Kaur & Manbir Singh | Wedding Invitation',
    description: 'With the blessings of Waheguru Ji, the family of Arshleen Kaur joyfully invites you to her wedding with Manbir Singh: Anand Karaj on Tuesday, 19 January 2027 at Gurudwara Chhevin Patshahi, Amritsar.',
    shareText: 'With the blessings of Guru Sahib — the wedding of Arshleen Kaur & Manbir Singh · Anand Karaj, Tuesday 19 January 2027, Amritsar',
    credit: 'Designed by Invitivals',
    creditUrl: 'https://invitivals.com/',
    timeZone: 'Asia/Kolkata',
    locale: 'en-IN',
  },

  /* visual identity: the design's, unchanged */
  typography: {
    names:    { family: 'Cormorant Garamond', weight: 600 },
    headings: { family: 'Playfair Display',   weight: 500 },
    body:     { family: 'DM Sans',            weights: [400, 500, 600] },
    gurmukhi: { family: 'Noto Serif Gurmukhi' },
  },
  theme: { sage: '#89977A', olive: '#59664C', ivory: '#F5F0E5', sandstone: '#C4A987', gold: '#b8975a', charcoal: '#393B32' },

  /* chapters in order (no gallery, no RSVP — client); Warm Wishes before the farewell */
  sections: [
    { key: 'intro',       enabled: true },
    { key: 'hero',        enabled: true },
    { key: 'savethedate', enabled: true },
    { key: 'invitation',  enabled: true },
    { key: 'family',      enabled: true },
    { key: 'events',      enabled: true },
    { key: 'countdown',   enabled: true },
    { key: 'wishes',      enabled: true },
    { key: 'finale',      enabled: true },
  ],

  /* the design's opening film with its music (as on the Sikh Heritage Sage page; started inside the tap so it plays on
     every phone and laptop); the client's song follows from the first slide */
  intro: {
    video: 'assets/intro-video.mp4',
    poster: 'assets/intro-poster.jpeg',
    soundtrack: 'assets/Audio/intro-soundtrack.mp3',   // the design's opening music (4.2 s), as MP3: plays on iOS, Android and desktop
    playSeconds: 4,
    tapLabel: 'Tap to open',
    skipLabel: 'Skip',
    loadingLabel: 'Opening',
  },

  /* the client's song (4 Dec 2026), as supplied; unlocked by the opening tap, it starts as the film hands over to the
     first slide and plays on */
  music: {
    enabled: true,
    src: 'assets/Audio/song-2026-12-04.mp3',
    startAt: 0, endAt: null, loop: true, volume: 0.5,
    hint: 'Tap ♪ for music',
  },

  /* ================= THE WEDDING ================= */
  wedding: {
    couple: {
      groom: { first: 'Manbir', full: 'Manbir Singh', short: 'Manbir' },
      bride: { first: 'Arshleen', full: 'Arshleen Kaur', short: 'Arshleen' },
      hostSide: 'bride',                   // the bride's family invites: the bride is named first everywhere
      initials: null,                      // A · M
      weddingDate: '2027-01-19T10:00:00+05:30',   // the Anand Karaj
      weddingEnd:  null,                          // not supplied
      city: 'Amritsar',
    },

    invocation: { text: 'ੴ', meaning: 'Ik Onkar' },

    /* the first screen: the couple seated together on the red sofa (client, 4 Dec 2026: at the very beginning) */
    hero: {
      image: 'assets/Events/client-couple-sofa.webp',
      imageAlt: 'Arshleen and Manbir seated together on a red sofa, she in a bright suit and dupatta, he in a pink turban',
      imagePosition: '50% 45%',
      /* the link-preview card's arch: the same sofa portrait (client, 4 Dec), with its own cream background mirrored above
         it so the card's floral crown sits over paper, never over the couple's faces */
      ogImage: 'assets/Events/og-couple-sofa.webp',
      ogPosition: '50% 0%',
      motto: ['Together in Faith', 'Forever in Love'],
      eyebrow: 'The Wedding of',
      line: 'Two Souls, One Journey, Blessed by Guru Sahib',   // the family's tagline
      scrollLabel: 'Scroll',
    },

    /* save the date: the design's scratch card over the Anand Karaj — reveals after 3–4 strokes (client) */
    saveTheDate: {
      eyebrow: 'Save the Date',
      heading: 'A Day to Remember',
      hint: 'A little touch to reveal our special day',
      tapLabel: 'Reveal the date',
      revealedLabel: 'Revealed',
      calendarLabel: 'Add to Google Calendar',
      threshold: 0.3,                      // share of the cover cleared before it completes itself (was 0.4): about three strokes
      brush: 34,                           // brush radius in CSS px (was 24)
    },

    /* the blessing and the invitation words, as on the family's invitation */
    invitation: {
      title: ['With the Blessings of', 'Sri Guru Granth Sahib Ji'],
      quote: {
        lines: ['ਕਰਣ ਕਾਰਣ ਪ੍ਰਭੁ ਏਕੁ ਹੈ ਦੂਸਰ ਨਾਹੀ ਕੋਇ ॥', 'ਨਾਨਕ ਤਿਸੁ ਬਲਿਹਾਰਣੈ ਜਲਿ ਥਲਿ ਮਹੀਅਲਿ ਸੋਇ ॥੧॥'],
        lang: 'pa',
        source: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ',
        ref: 'ਅੰਗ ੨੯੬ · ਰਾਗੁ ਗਉੜੀ · ਮਹਲਾ ੫',
      },
      lines: [],
      eyebrow: ['With the blessings of Waheguru Ji,', 'we joyfully invite you'],
      line: 'to grace the wedding of our daughter Arshleen Kaur with Manbir Singh, and to bless the couple in the presence of Guru Sahib.',
      from: { label: 'Invitation From', lines: ['Sardarni Rajinder Kaur', '& Sardar Paramjit Singh Bhullar'] },
    },

    family: {
      heading: 'With the Blessings of Our Families',
      sub: '',
      bride: { label: 'The Bride', house: 'Arshleen Kaur', relation: 'Daughter of', parents: ['Sardarni Rajinder Kaur', 'Sardar Paramjit Singh Bhullar'] },
      groom: { label: 'The Groom', house: 'Manbir Singh',  relation: 'Son of',      parents: ['Sardarni Amandeep Kaur', 'Sardar Jyoti Saroop Singh Bamrah'] },
    },

    /* the celebrations in date order, as on the family's invitation; scene = the chapter's picture (the client's five
       pictures on Mehndi, Sagan / Din Shagna Da, Haldi, Jaggo and the wedding; the design's own art on the other two) */
    journal: {
      eyebrow: 'The Celebrations',
      heading: 'A Wedding Journal',
      sub: 'Six days of celebration, one blessed union',
      dayNumbers: false,                     // the days are not consecutive (1, 15–19 January): the weekday only
      chapterLabel: 'Chapter',
      allLabel: 'Add All to Calendar',
      labels: { map: 'Get Directions', calendar: 'Add to Calendar', day: 'Day' },
    },
    events: [
      {
        id: 'akhand-path', menu: 'Akhand Path', art: 'heart',
        name: 'Akhand Path and Bangle Ceremony', subtitle: 'Akhand Path 12:00 PM · Bangle Ceremony 3:00 PM',
        start: '2027-01-01T12:00:00+05:30', time: '12:00 PM & 3:00 PM',
        venue: 'At Residence',
        scene: 'assets/Events/anand-karaj-bg.webp', scenePosition: '50% 60%',
      },
      {
        id: 'din-shagna-da', menu: 'Din Shagna Da', art: 'heart',
        name: 'Din Shagna Da', subtitle: 'Sagan',
        start: '2027-01-15T11:00:00+05:30', time: '11:00 AM',
        venue: 'Riviera', address: 'Airport Road, Amritsar',
        maps: MAP.shagun,
        scene: 'assets/Events/client-pink-couple.webp', scenePosition: '50% 28%',   // the couple in pink and black (client, 4 Dec: Din Shagna Da)
      },
      {
        id: 'haldi', menu: 'The Golden Glow', art: 'heart',
        name: 'The Golden Glow (Haldi)',
        start: '2027-01-16T12:00:00+05:30', time: '12:00 PM',
        venue: 'Farmhouse',
        scene: 'assets/Events/client-haldi.webp', scenePosition: '50% 55%',
      },
      {
        id: 'mehndi', menu: 'Jashn-e-Heena', art: 'dhol',
        name: 'Jashn-e-Heena (Mehndi)',
        start: '2027-01-17T11:00:00+05:30', time: '11:00 AM',
        venue: 'At Residence',
        scene: 'assets/Events/client-mehndi.webp', scenePosition: '50% 30%',
      },
      {
        id: 'jaggo', menu: 'Ashi’s Jaggo Night', art: 'lantern',
        name: 'Ashi’s Jaggo Night',
        start: '2027-01-18T19:00:00+05:30', time: '7:00 PM',
        venue: 'Bhullar Farms',
        scene: 'assets/Events/client-jaggo.webp', scenePosition: '30% 18%',
      },
      {
        id: 'anand-karaj', menu: 'Anand Karaj', art: 'laavan', main: true,
        name: 'Anand Karaj',
        start: '2027-01-19T10:00:00+05:30', time: '10:00 AM',
        venue: 'Gurudwara Chhevin Patshahi', address: 'ਗੁਰਦੁਆਰਾ ਛੇਵੀਂ ਪਾਤਸ਼ਾਹੀ',
        maps: MAP.wedding,
        scene: 'assets/Events/client-hands.webp', scenePosition: '45% 40%',   // the hands, mehndi and chooda (client, 4 Dec: Anand Karaj)
      },
      {
        id: 'wedding-celebration', menu: 'Wedding Celebration', art: 'hall',
        name: 'Wedding Celebration',
        start: '2027-01-19T00:00:00+05:30', time: '', allDay: true,   // no time supplied
        venue: 'Lily Resort', address: 'Vallah, Amritsar',
        maps: MAP.wedding,
        scene: 'assets/Events/reception-bg.webp', scenePosition: '50% 75%',
      },
    ],

    countdown: {
      title: 'Until We Celebrate',
      sub: 'Counting the days to the Anand Karaj',
      today: 'Today is the day. Blessings to all who gather for the Anand Karaj.',
      passed: 'The celebrations have begun. Thank you for your blessings.',
      labels: { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' },
    },

    /* Warm Wishes (client, 4 Dec 2026): straight into WhatsApp, the greeting editable before sending */
    wishes: {
      eyebrow: 'Warm Wishes',
      heading: 'Send Your Blessings',
      note: 'Share your love and wishes with Arshleen & Manbir on WhatsApp.',
      label: 'Send Warm Wishes',
      whatsapp: '917073720488',
      message: 'Congratulations Arshleen & Manbir! Wishing you both a lifetime of love, happiness and togetherness.',
    },

    finale: {
      title: ['With Love', 'and Blessings'],
      lines: ['We look forward to celebrating', 'this blessed union with you.'],
      signoff: 'With Love, The Bride’s Family',
      farewell: 'Until we meet in the presence of Guru Sahib',
      labels: { whatsapp: 'Share on WhatsApp', copy: 'Copy Link', copied: 'Link copied. Share it with your loved ones.', copyFailed: 'Could not copy. Long-press the address bar instead.' },
    },

    menu: {
      label: 'Open invitation menu',
      chapters: { savethedate: 'Save the Date', invitation: 'Invitation', family: 'Families', events: 'Celebrations', countdown: 'Countdown', wishes: 'Warm Wishes', finale: 'Blessings' },
      actions: { share: 'Share', all: 'All events', map: 'Map', top: 'Top' },
    },
  },

  /* ================= ASSET MANIFEST ================= */
  assets: {
    og: 'assets/og.jpg',
    backgrounds: { hero: 'assets/Backgrounds/hero-bg.webp', ceremony: 'assets/Backgrounds/ceremony-bg.webp', finale: 'assets/Backgrounds/finale-bg.webp' },
    elements: {
      divider: 'assets/Elements/divider.webp', branch: 'assets/Elements/botanical-branch.webp', floral: 'assets/Elements/floral-cluster.webp',
    },
    events: {},
    intro: { video: 'assets/intro-video.mp4', poster: 'assets/intro-poster.jpeg' },
  },

  /* ================= REGISTER ================= */
  demo: {
    fictional: false,
    source: 'invitivals.com/arshleen-manbir-wedding (the bride-side invitation: every word, date and link)',
    register: [
      { what: 'Event pictures',  where: 'wedding.events[].scene', status: 'client, 4 Dec 2026: Sagan, Haldi, Mehndi, Jaggo, Wedding; design art on Akhand Path and Wedding Celebration (no picture supplied)' },
      { what: 'Hero picture',    where: 'wedding.hero.image',     status: 'the client’s wedding portrait (also on the Anand Karaj chapter)' },
      { what: 'Main music',      where: 'music.src',              status: 'the design’s song (Rabb Ne Banaiyan); no song supplied for this page' },
      { what: 'Wedding map',     where: 'events anand-karaj / wedding-celebration', status: 'the family’s link, as on their invitation (it opens Lily Resort)' },
    ],
  },
};
