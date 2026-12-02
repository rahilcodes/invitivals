/*
 * GULZAR · THE PALACE GARDEN — Noor Basha & Noor e Ayen
 * Every fact below is taken from https://invitivals.com/nikah-noorbasha/ (the family's own invitation).
 * Edit this file to personalise the entire invitation; no build step is required.
 */
window.INVITATION_CONFIG = {
  // Keep unchanged after sharing: calendar identities and local drafts key on it.
  invitationId: 'gulzar-noor-basha-noor-e-ayen-2026-10-02',
  couple: {
    first: 'Noor Basha',
    second: 'Noor e Ayen',
    firstParent: 'Son of Nayaz Basha',
    secondParent: 'Daughter of Late Mohamed Iliyas Sahab',
    // The monogram exactly as the family's invitation shows it.
    initials: 'N & M'
  },
  // The Nikah — the moment the countdown and Save the Date point to.
  weddingDate: '2026-10-02T11:30:00+05:30',
  weddingDateLabel: '2nd October 2026',
  hijriLabel: "20th Rabi' us Sani 1448 AH",
  timeZone: 'Asia/Kolkata',
  locale: 'en-IN',
  bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  verse: { text: '“And We created you in pairs”', source: 'Qur’an 78:8' },
  eyebrow: 'You are cordially invited',
  invitationLine: 'to the Nikah ceremonies of',
  familiesLine: 'Together with their families',
  welcome: 'Request the honour of your presence and blessings as they unite in marriage',
  closingArabic: 'جزاك الله خيرًا',
  closing: 'Your presence and prayers are the greatest gifts to us. We await you with open hearts.',
  // The principal venue (the Nikah). Each celebration below carries its own venue and exact map link.
  venue: {
    name: 'Prince Function Hall',
    city: 'Gadwal',
    address: 'Ganjipet Road, Gadwal',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Prince+Function+Hall+Ganjipet+Road+Gadwal',
    description: ''
  },
  events: [
    {
      id: 'nikah', title: 'Nikah',
      start: '2026-10-02T11:30:00+05:30', end: '2026-10-02T15:00:00+05:30',
      hijri: "20 Rabi' us Sani",
      timeLabel: ['Nikah · 11:30 AM', 'Lunch · Follows'],
      description: 'The most beautiful chapter begins.',
      artwork: 'nikah-pavilion', alt: 'An ivory wedding pavilion with roses and two ceremonial chairs',
      venue: { name: 'Prince Function Hall', city: 'Gadwal', address: 'Ganjipet Road, Gadwal', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Prince+Function+Hall+Ganjipet+Road+Gadwal' }
    },
    {
      id: 'valima', title: 'Valima',
      start: '2026-10-04T13:30:00+05:30', end: '2026-10-04T16:30:00+05:30',
      hijri: "22 Rabi' us Sani",
      timeLabel: ['Lunch · 1:30 PM'],
      description: 'A joyous gathering to celebrate the newlyweds.',
      artwork: 'walima-table', alt: 'A candlelit wedding table with dusty rose flowers',
      venue: { name: 'A.B Convention Hall', city: 'Guntakal', address: 'Kasapuram Road, Near SSGS Degree College, Guntakal, Anantapur, Andhra Pradesh', mapUrl: 'https://maps.app.goo.gl/Ni1CLgiv3PB6tPhAA' }
    }
  ],
  duas: {
    arabic: 'بارك الله لكما وبارك عليكما وجمع بينكما في خير',
    transliteration: 'Barakallahu lakuma wa baraka ’alaykuma',
    wishes: [
      'May Allah bless your union with love, mercy & barakah',
      'May your home be filled with sakinah, mawaddah & rahmah',
      'May He unite you in goodness, here & in Jannah',
      'Two souls, one path — may Allah guide every step'
    ]
  },
  rsvp: {
    // International number, digits only: the reply opens as a prefilled WhatsApp message to it.
    whatsappNumber: '917997001900'
  },
  host: { name: 'The families of Noor Basha & Noor e Ayen' },
  brand: { name: 'Invitivals', url: 'https://invitivals.com/' },
  entrance: {
    heading: 'You are invited',
    tap: 'Tap to open',
    showPeacocks: true,
    // The doors open on every visit; ?opened=1 docks straight into the page.
    rememberOpening: false
  },
  music: {
    // The family's own song, supplied as Video-87497_1.mp3; it starts as the first slide appears.
    src: 'assets/music.mp3',
    enabled: true,
    volume: 0.7
  }
};
