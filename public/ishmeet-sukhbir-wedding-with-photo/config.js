/* -------------------------------------------------------------
   THE PHOTO LINK (client, 7 Dec 2026): /ishmeet-sukhbir-wedding-with-photo/ is the same invitation as
   /ishmeet-sukhbir-wedding/ plus the couple's childhood photo ("these kids are getting married", after the first
   slide) and its own song, Lakh Khushiyan Patshahiyan. Neither link has an RSVP. A fix to the shared content belongs
   in BOTH config files. Rebuild: node tools/ishmeet-sukhbir-wedding.mjs ishmeet-sukhbir-wedding-with-photo
   ISHMEET KAUR & SUKHBIR SINGH — Sikh wedding invitation on the SIKH HERITAGE SAGE design (client brief 2026-12-06).
   Built from the design's latest client copy (never edited from here);
   public/sikh-heritage-sage is the design reference and is never edited either.

   Every name and spelling is the client's, exactly. The Bal family invites (the bride's side), so the bride is first.
   Two days, never mixed: the Sagan & Ring Ceremony on Friday 5 March 2027 at Golden Western Villa; on Sunday
   7 March 2027 the Reception of Barat (9:30 a.m., Festyn Royale), the Anand Karaj (11:00 a.m., Gurudwara Chhevin
   Patshahi) and the Doli (4:30 p.m., no venue given, none shown). Start times only: no end time is invented.
   Each venue has the client's own Google Maps link, used exactly as supplied. No RSVP phone was supplied: replies
   are stored by rsvp.php and read on the private dashboard /admin/ishmeet-sukhbir-rsvp/?k=… (key untracked).

   After editing: node tools/ishmeet-sukhbir-wedding.mjs   (pictures, monogram, calendar files, link preview, tags, stamps)
   Paths are relative to this folder. Dates are ISO strings in India time (+05:30).
   ------------------------------------------------------------- */

/* the client's Google Maps links, exactly as supplied (6 Dec 2026). Resolved the same day: Golden Western Villa,
   Vallah, Amritsar 143501; a pin on the Majitha-Verka By Pass, Amritsar 143001; a pin in Ranjit Avenue, Amritsar 143001 */
const MAP_SAGAN = 'https://maps.app.goo.gl/xQ942ZXkoaApxW5L9';
const MAP_BARAT = 'https://maps.app.goo.gl/k9SrYhkBMmefGNtb9';
const MAP_ANAND = 'https://maps.app.goo.gl/aYzN6guWAnHdHLvf6';

export const config = {
  /* ================= WEBSITE ================= */
  site: {
    themeName: 'SIKH-HERITAGE-SAGE',
    slug: 'ishmeet-sukhbir-wedding-with-photo',
    siteUrl: 'https://invitivals.com/ishmeet-sukhbir-wedding-with-photo/',
    title: 'Ishmeet Kaur & Sukhbir Singh | Wedding Invitation',   // client, 7 Dec: no "Sikh" in the link preview
    description: 'With the blessings of Waheguru Ji, you are invited to the Anand Karaj of Ishmeet Kaur and Sukhbir Singh on Sunday, 7 March 2027 at Gurudwara Chhevin Patshahi, Ranjit Avenue, Amritsar, and to the Sagan & Ring Ceremony on Friday, 5 March 2027 at Golden Western Villa, Amritsar.',
    shareText: 'The wedding of Ishmeet Kaur & Sukhbir Singh · Sagan & Ring Ceremony Friday 5 March 2027 · Anand Karaj Sunday 7 March 2027, Amritsar',
    ogLines: ['Sagan & Ring · Friday, 5 March 2027', 'Anand Karaj 11:00 a.m. · Gurudwara Chhevin Patshahi'],   // the link-preview card's lines under the date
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

  /* the opening, the couple, the blessing and invitation, the families and elders, the date (scratch card), the
     celebrations, the countdown, the RSVP with blessings, the closing */
  sections: [
    { key: 'intro',       enabled: true },
    { key: 'hero',        enabled: true },
    { key: 'memory',      enabled: true },    // the childhood photo (this link only)
    { key: 'invitation',  enabled: true },
    { key: 'family',      enabled: true },
    { key: 'savethedate', enabled: true },
    { key: 'events',      enabled: true },
    { key: 'countdown',   enabled: true },
    { key: 'rsvp',        enabled: false },   // client, 7 Dec: no RSVP section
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

  /* the client's song for this link (7 Dec 2026): Lakh Khushiyan Patshahiyan, from its first note, the moment the
     first slide opens (the opening film keeps its own short soundtrack) */
  music: {
    enabled: true,
    src: 'assets/Audio/lakh-khushiyan.mp3',
    startAt: 0, endAt: null, loop: true, volume: 0.55,
    hint: 'Tap ♪ for music',
  },

  /* ================= THE WEDDING ================= */
  wedding: {
    couple: {
      bride: { first: 'Ishmeet', full: 'Ishmeet Kaur', short: 'Ishmeet' },
      groom: { first: 'Sukhbir', full: 'Sukhbir Singh', short: 'Sukhbir' },
      hostSide: 'bride',                   // the Bal family invites: the bride first everywhere
      initials: null,                      // I · S
      monogram: 'assets/Elements/monogram-is.webp',   // the client's monogram (7 Dec): hero, closing card and scratch card
      weddingDate: '2027-03-07T11:00:00+05:30',   // the Anand Karaj
      weddingEnd:  null,
      city: 'Amritsar',
    },

    invocation: { text: 'ੴ', meaning: 'Ik Onkar' },

    /* the first slide: the client's picture (6 Dec 2026) — the couple seated before Sri Guru Granth Sahib Ji */
    hero: {
      image: 'assets/Couple/hero-couple.webp',
      imageAlt: 'The groom in a cream sherwani with a sage-green turban and the bride in a sage-green lehenga and veil embroidered in gold, seated before Sri Guru Granth Sahib Ji under an ivory canopy marked with the Khanda',
      imagePosition: '50% 62%',
      ogPosition: '50% 62%',
      motto: ['Together in Faith', 'Forever in Love'],
      eyebrow: 'The Wedding of',
      line: 'With the blessings of Guru Sahib, two souls begin one journey.',   // the design's line
      scrollLabel: 'Scroll to explore',
    },

    /* the childhood photo (client, 7 Dec 2026), cut from their poster by the tool; its words set in the page's type */
    memory: {
      image: 'assets/Couple/kids-photo.webp',
      imageAlt: '',
      alt: 'Sukhbir and Ishmeet as children, sitting together behind a pink birthday cake; he has his arm around her and she holds up one finger',
      script: ['these', 'kids'],
      line: 'are getting married.',
      caption: 'Ishmeet & Sukhbir',
    },

    /* save the date: the design's scratch card over the Anand Karaj, with the client's monogram on its cover */
    saveTheDate: {
      eyebrow: 'Save the Date',
      heading: 'Our Wedding Day',
      hint: 'A little touch to reveal our special day',
      tapLabel: 'Reveal the date',
      revealedLabel: 'Revealed',
      calendarLabel: 'Add to Google Calendar',
      monogram: 'assets/Elements/monogram-is.webp',   // the client's monogram (scratch card only)
      threshold: 0.45,                     // share of the cover cleared before it completes itself: about three to four strokes
      brush: 26,                           // brush radius in CSS px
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
      line: 'to grace the wedding of Ishmeet Kaur and Sukhbir Singh with your presence, and to bless the couple as they begin their life together.',
      from: { label: 'Invited by', lines: ['S. Daljit Singh & Sdn. Harpal Kaur Bal'] },
    },

    family: {
      heading: 'With the Blessings of Our Families',
      sub: '',
      bride: { label: 'The Bride', house: 'Ishmeet Kaur', relation: 'Daughter of', parents: ['S. Inderjit Singh', 'Sdn. Jagjit Kaur Bal'] },
      groom: { label: 'The Groom', house: 'Sukhbir Singh', relation: 'Son of', parents: ['S. Daljinder Singh', 'Sdn. Manpreet Kaur Randhawa'] },
      elders: {
        title: 'With the Heavenly Blessings of',
        people: [
          { names: 'S. Gurbachan Singh & Sdn. Charan Kaur Bal', relation: 'Great Grandparents' },
        ],
      },
    },

    /* the celebrations, exactly as supplied; two days, never mixed */
    journal: {
      eyebrow: 'The Celebrations',
      heading: 'Sagan & Anand Karaj',
      sub: 'Friday 5 March and Sunday 7 March 2027 · Amritsar',
      dayNumbers: false,                   // 5 and 7 March are not consecutive: the weekday, not "Day 2"
      chapterLabel: 'Chapter',
      allLabel: 'Add All to Calendar',
      labels: { map: 'View Location', calendar: 'Add to Calendar', day: 'Day' },
    },
    events: [
      {
        id: 'sagan', menu: 'Sagan & Ring', art: 'heart',
        name: 'Sagan & Ring Ceremony',
        start: '2027-03-05T11:30:00+05:30', time: '11:30 a.m. onwards',
        venue: 'Golden Western Villa', address: 'Bypass Vallah, Amritsar – 143501',
        maps: MAP_SAGAN,
        scene: 'assets/Events/reception-bg.webp', scenePosition: '50% 75%',
      },
      {
        id: 'barat', menu: 'Barat', art: 'hall',
        name: 'Reception of Barat',
        start: '2027-03-07T09:30:00+05:30', time: '9:30 a.m.',
        venue: 'Festyn Royale', address: 'Majitha - Verka Bypass, Amritsar – 143001',
        maps: MAP_BARAT,
        scene: 'assets/Events/baraat-bg.webp', scenePosition: '30% 70%',
      },
      {
        id: 'anand-karaj', menu: 'Anand Karaj', art: 'laavan', main: true,
        name: 'Anand Karaj',
        start: '2027-03-07T11:00:00+05:30', time: '11:00 a.m.',
        venue: 'Gurudwara Chhevin Patshahi', address: 'Ranjit Avenue, Amritsar – 143001',
        maps: MAP_ANAND,
        scene: 'assets/Events/anand-karaj-bg.webp', scenePosition: '50% 60%',
      },
      {
        id: 'doli', menu: 'Doli', art: 'lantern',
        name: 'Doli',
        start: '2027-03-07T16:30:00+05:30', time: '4:30 p.m.',   // no venue given: none shown
        scene: 'assets/Events/sangeet-bg.webp', scenePosition: '50% 70%',
      },
    ],

    countdown: {
      title: 'Until We Celebrate',
      sub: 'Counting the days to the Anand Karaj',
      today: 'Today is the day. Blessings to all who celebrate with us.',
      passed: 'The celebrations have begun. Thank you for your blessings.',
      labels: { days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' },
    },

    /* RSVP with blessings: stored (rsvp.php → data/), read on the family's private dashboard; no contact was supplied */
    rsvp: {
      enabled: false,                      // client, 7 Dec: no RSVP
      heading: 'Kindly Respond',
      sub: 'Please let us know if you will be joining us, and share your blessings for the couple',
      contact: null,
      labels: { name: 'Your Full Name', attending: 'Will you attend?', yes: 'Joyfully attending', no: 'Unable to attend', message: 'Your blessings for the couple (optional)', submit: 'Send RSVP' },
    },

    finale: {
      title: ['With Love', 'and Blessings'],
      lines: ['We look forward to celebrating', 'this blessed union with you.'],
      signoff: 'With love, S. Daljit Singh & Sdn. Harpal Kaur Bal and family',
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
    source: 'client brief, 6 Dec 2026',
    register: [
      { what: 'First-slide and link-preview picture', where: 'wedding.hero.image, assets/og.jpg', status: 'the client’s (6 Dec 2026), whole, re-encoded only' },
      { what: 'Scratch-card monogram', where: 'saveTheDate.monogram', status: 'the client’s (6 Dec 2026); cream ground made transparent, lines untouched' },
      { what: 'Doli venue', where: 'events doli', status: 'not supplied: none shown' },
      { what: 'RSVP contact', where: 'rsvp.contact', status: 'not supplied: replies are stored and read on the private dashboard' },
      { what: 'Music', where: 'music.src', status: 'the client’s Lakh Khushiyan Patshahiyan (7 Dec 2026)' },
      { what: 'Childhood photo', where: 'wedding.memory', status: 'the client’s poster (7 Dec 2026); only the photo, cut at its edges' },
    ],
  },
};
