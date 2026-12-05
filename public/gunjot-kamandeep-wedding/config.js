/* -------------------------------------------------------------
   GUNJOT SINGH & KAMANDEEP KOUR — wedding and reception invitation on the SIKH HERITAGE SAGE design
   (client brief 2026-12-05). Built from the design's latest client copy (public/arshleen-manbir-wedding-sikh-heritage,
   never edited from here); public/sikh-heritage-sage is the design reference and is never edited either.

   Every name and spelling is the client’s, exactly (Kour, as supplied). Supplied: the couple and their parents, the
   wedding DATE only (no time, no venue: none is shown and the calendar entry is a whole-day one), the reception on
   14 January 2027 at 7:00 PM onwards at Fortune Palace, Miran Sahib, Jammu (start only: the calendar entry starts and
   ends at 7:00 PM), the blessings of the elders, and the RSVP contact. The first-slide picture is the client's.
   The RSVP is stored by rsvp.php and read on the private dashboard /admin/gunjot-kamandeep-rsvp/?k=… (key untracked).

   After editing: node tools/gunjot-kamandeep-wedding.mjs   (picture, calendar files, link preview, tags, stamps)
   Paths are relative to this folder. Dates are ISO strings in India time (+05:30).
   ------------------------------------------------------------- */

/* the client's Google link for the venue (5 Dec 2026): it opens Google's place card for Fortune Palace, Miran Sahib,
   Jammu (checked 5 Dec in a browser: "Fortune palace Miran Sahib", near Maralian Road, Jammu 181101) */
const MAP_RECEPTION = 'https://share.google/vHC5EQBJcmvL1DgFG';

export const config = {
  /* ================= WEBSITE ================= */
  site: {
    themeName: 'SIKH-HERITAGE-SAGE',
    slug: 'gunjot-kamandeep-wedding',
    siteUrl: 'https://invitivals.com/gunjot-kamandeep-wedding/',
    title: 'Gunjot Singh & Kamandeep Kour | Wedding Invitation',
    description: 'With the blessings of Waheguru Ji, you are invited to the wedding of Gunjot Singh and Kamandeep Kour on Wednesday, 13 January 2027, and to the reception on Thursday, 14 January 2027, 7:00 PM onwards at Fortune Palace, Miran Sahib, Jammu.',
    shareText: 'The wedding of Gunjot Singh & Kamandeep Kour · Wednesday 13 January 2027 · Reception Thursday 14 January 2027, 7:00 PM onwards, Fortune Palace, Miran Sahib, Jammu',
    ogLines: ['Reception · 14 January 2027 · 7:00 PM onwards', 'Fortune Palace, Miran Sahib, Jammu'],   // the link-preview card's lines under the wedding date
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

  /* the journey of the brief: the opening, the couple, their families and elders, the date (scratch card), the wedding
     and the reception, the countdown, the RSVP, the closing */
  sections: [
    { key: 'intro',       enabled: true },
    { key: 'hero',        enabled: true },
    { key: 'invitation',  enabled: true },
    { key: 'family',      enabled: true },
    { key: 'savethedate', enabled: true },
    { key: 'events',      enabled: true },
    { key: 'countdown',   enabled: true },
    { key: 'rsvp',        enabled: true },
    { key: 'finale',      enabled: true },
  ],

  /* the design's opening film with its music, started inside the opening tap so it plays on every phone and laptop */
  intro: {
    video: 'assets/intro-video.mp4',
    poster: 'assets/intro-poster.jpeg',
    soundtrack: 'assets/Audio/intro-soundtrack.mp3',
    playSeconds: 4,
    tapLabel: 'Tap to open',
    skipLabel: 'Skip',
    loadingLabel: 'Opening',
  },

  /* the design's song (no song supplied for this invitation); unlocked by the opening tap, it starts with the first slide */
  music: {
    enabled: true,
    src: 'assets/Audio/rabb-ne-banaiyan.mp3',
    startAt: 0, endAt: null, loop: true, volume: 0.5,
    hint: 'Tap ♪ for music',
  },

  /* ================= THE WEDDING ================= */
  wedding: {
    couple: {
      groom: { first: 'Gunjot', full: 'Gunjot Singh', short: 'Gunjot' },
      bride: { first: 'Kamandeep', full: 'Kamandeep Kour', short: 'Kamandeep' },
      hostSide: 'groom',                   // the brief lists the groom first: groom first everywhere
      initials: null,                      // G · K
      weddingDate: '2027-01-13T00:00:00+05:30',   // the wedding day (no time supplied)
      weddingEnd:  null,
      city: null,                          // the wedding's place was not supplied
    },

    invocation: { text: 'ੴ', meaning: 'Ik Onkar' },

    /* the first slide: the client's picture (5 Dec 2026) — the couple seated before Sri Guru Granth Sahib Ji */
    hero: {
      image: 'assets/Couple/hero-anand-karaj.webp',
      imageAlt: 'The groom in an ivory sherwani with a sage turban and the bride in a sage lehenga and veil embroidered in gold, seated before Sri Guru Granth Sahib Ji under an ivory canopy marked with the Khanda',
      imagePosition: '50% 62%',
      ogPosition: '50% 62%',
      motto: ['Together in Faith', 'Forever in Love'],
      eyebrow: 'The Wedding of',
      line: 'With the blessings of Guru Sahib, two souls begin one journey.',   // the design's line
      scrollLabel: 'Scroll to explore',
    },

    /* save the date: the design's scratch card over the wedding day — reveals after 3–4 strokes (client) */
    saveTheDate: {
      eyebrow: 'Save the Date',
      heading: 'Our Wedding Day',
      hint: 'A little touch to reveal our special day',
      tapLabel: 'Reveal the date',
      revealedLabel: 'Revealed',
      calendarLabel: 'Add to Google Calendar',
      threshold: 0.3,                      // share of the cover cleared before it completes itself: about three strokes
      brush: 34,                           // brush radius in CSS px
    },

    /* the blessing (the design's Gurbani, Ang 296) and the invitation */
    invitation: {
      title: ['With the Blessings of', 'Sri Guru Granth Sahib Ji'],
      quote: {
        lines: ['ਕਰਣ ਕਾਰਣ ਪ੍ਰਭੁ ਏਕੁ ਹੈ ਦੂਸਰ ਨਾਹੀ ਕੋਇ ॥', 'ਨਾਨਕ ਤਿਸੁ ਬਲਿਹਾਰਣੈ ਜਲਿ ਥਲਿ ਮਹੀਅਲਿ ਸੋਇ ॥੧॥'],
        lang: 'pa',
        source: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ',
        ref: 'ਅੰਗ ੨੯੬ · ਰਾਗੁ ਗਉੜੀ · ਮਹਲਾ ੫',
      },
      lines: [],
      eyebrow: ['You are', 'cordially invited'],
      line: 'to celebrate the wedding of Gunjot Singh and Kamandeep Kour, and to bless the couple as they begin their life together.',
    },

    family: {
      heading: 'With the Blessings of Our Families',
      sub: '',
      groom: { label: 'The Groom', house: 'Gunjot Singh', relation: 'Son of', parents: ['Parvinder Singh', 'Harjeet Kour'] },
      bride: { label: 'The Bride', house: 'Kamandeep Kour', relation: 'Daughter of', parents: ['Charanjeet Singh', 'Gurmeet Kour'] },
      /* the elders, exactly as supplied */
      elders: {
        title: 'Blessings of Elders',
        people: [
          { names: 'Late Sdrni Nirmal Kour & Late S. Harbans Singh', relation: 'Daada Daadi' },
          { names: 'Late Sdrni Ranjeet Kour & Late S. Sarwan Singh', relation: 'Naana Naani' },
        ],
      },
    },

    /* the two celebrations, exactly as supplied */
    journal: {
      eyebrow: 'The Celebrations',
      heading: 'Wedding & Reception',
      sub: 'Two days of celebration, one blessed union',
      dayNumbers: true,
      chapterLabel: 'Chapter',
      allLabel: 'Add Both to Calendar',
      labels: { map: 'View Location', calendar: 'Add to Calendar', day: 'Day' },
    },
    events: [
      {
        id: 'wedding', menu: 'Wedding', art: 'laavan', main: true,
        name: 'Wedding Celebration',
        start: '2027-01-13T00:00:00+05:30', time: '', allDay: true,   // the date only: no time, no venue supplied
        scene: 'assets/Events/anand-karaj-bg.webp', scenePosition: '50% 60%',
      },
      {
        id: 'reception', menu: 'Reception', art: 'hall',
        name: 'Reception',
        start: '2027-01-14T19:00:00+05:30', time: '7:00 PM onwards',
        venue: 'Fortune Palace', address: 'Miran Sahib, Jammu',
        maps: MAP_RECEPTION,
        scene: 'assets/Events/reception-bg.webp', scenePosition: '50% 75%',
      },
    ],

    countdown: {
      title: 'Until We Celebrate',
      sub: 'Counting the days to the wedding',
      today: 'Today is the day. Blessings to all who celebrate with us.',
      passed: 'The celebrations have begun. Thank you for your blessings.',
      labels: { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' },
    },

    /* RSVP: stored (rsvp.php → data/), read on the family's private dashboard; the contact as supplied */
    rsvp: {
      enabled: true,
      heading: 'Kindly Respond',
      sub: 'Please let us know if you will be joining us',
      contact: { label: 'For RSVP', name: 'Fatehjot Singh', phone: '+91 77808 81810' },
      labels: { name: 'Your Full Name', attending: 'Will you attend?', yes: 'Joyfully attending', no: 'Unable to attend', submit: 'Send RSVP' },
    },

    finale: {
      title: ['With Love', 'and Blessings'],
      lines: ['We look forward to celebrating', 'this blessed union with you.'],
      signoff: 'With love, the families of Gunjot & Kamandeep',
      farewell: 'Until we meet in the presence of Guru Sahib',
      labels: { whatsapp: 'Share on WhatsApp', copy: 'Copy Link', copied: 'Link copied. Share it with your loved ones.', copyFailed: 'Could not copy. Long-press the address bar instead.' },
    },

    menu: {
      label: 'Open invitation menu',
      chapters: { invitation: 'Invitation', family: 'Families', savethedate: 'Save the Date', events: 'Celebrations', countdown: 'Countdown', rsvp: 'RSVP', finale: 'Blessings' },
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
    source: 'client brief, 5 Dec 2026',
    register: [
      { what: 'First-slide picture', where: 'wedding.hero.image', status: 'the client’s (5 Dec 2026), re-encoded only' },
      { what: 'Link-preview picture', where: 'assets/og.jpg', status: 'the client’s separate picture was not received yet: the card is drawn from the first-slide picture until it arrives' },
      { what: 'Wedding time and venue', where: 'events wedding', status: 'not supplied: none shown; whole-day calendar entry' },
      { what: 'Music', where: 'music.src', status: 'the design’s song; no song supplied' },
      { what: 'Reception map', where: 'events reception', status: 'the client’s share.google link; opens Fortune Palace, Miran Sahib (checked 5 Dec)' },
    ],
  },
};
