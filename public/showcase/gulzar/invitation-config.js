/*
 * GULZAR · THE PALACE GARDEN
 * Edit this file to personalise the entire invitation.
 * This file runs locally; no build step or account is required.
 * All names, dates and the venue below are demonstration content.
 */
window.INVITATION_CONFIG = {
  // Choose a unique value for each client's invitation; keep it unchanged after sharing.
  // It keeps each celebration's calendar identity stable when names or times are edited.
  invitationId: 'gulzar-ayaan-inaya-2027-12-19',
  couple: { first: 'Ayaan', second: 'Inaya', firstFamily: 'Rahman', secondFamily: 'Hussain', initials: 'A & I' },
  weddingDate: '2027-12-19T16:00:00+05:30',
  timeZone: 'Asia/Kolkata',
  locale: 'en-IN',
  blessing: ['With gratitude to Allah', 'and the blessings of our families'],
  invitationLine: 'to celebrate the Nikah of',
  welcome: 'With love and joy, we invite you to share in our wedding celebrations.',
  closing: 'Your presence and prayers would mean so much to us.',
  venue: {
    name: 'The Noor Courtyard',
    city: 'Bengaluru',
    address: '',
    // Paste the exact Google Maps share link for your real venue here.
    mapUrl: '',
    description: 'A garden setting for our most cherished moments.',
    attire: 'Festive traditional wear'
  },
  // Optional on any event: venue: { name, city, address, mapUrl }.
  // Omitted fields inherit the global venue; a changed location never inherits its map link.
  // Supply the exact mapUrl for a different event venue when available.
  events: [
    { id: 'mehndi', title: 'Mehndi', start: '2027-12-18T18:00:00+05:30', end: '2027-12-18T22:00:00+05:30', area: 'Rose Courtyard', description: 'Henna, colour and celebration', artwork: 'mehndi-tray', alt: 'Hand-painted brass henna tray with roses and bangles' },
    { id: 'nikah', title: 'Nikah', start: '2027-12-19T16:00:00+05:30', end: '2027-12-19T18:00:00+05:30', area: 'Garden Pavilion', description: 'The beginning of our forever', artwork: 'nikah-pavilion', alt: 'An ivory wedding pavilion with roses and two ceremonial chairs' },
    { id: 'walima', title: 'Walima', start: '2027-12-20T19:00:00+05:30', end: '2027-12-20T22:00:00+05:30', area: 'Grand Ballroom', description: 'Dinner, blessings and togetherness', artwork: 'walima-table', alt: 'A candlelit wedding table with dusty rose flowers' }
  ],
  rsvp: {
    deadline: '2027-12-10',
    maxGuests: 8,
    // International number, digits only, without +, spaces or dashes.
    // When supplied, Send RSVP opens a prefilled WhatsApp reply to this number.
    whatsappNumber: '',
    // Used as an alternative when WhatsApp is not configured.
    email: '',
    // Without a destination, guests can share, copy or download their response.
    message: 'We cannot wait to celebrate with you.'
  },
  host: { name: 'The Rahman & Hussain families', phone: '', email: '' },
  brand: { name: 'Invitivals', url: 'https://invitivals.com/' },
  entrance: {
    heading: 'You are invited',
    button: 'Open',
    instruction: 'Tap to begin the celebration',
    showPeacocks: true,
    // Always replay on a fresh visit; the footer also provides a replay control.
    rememberOpening: false
  },
  music: {
    // Optional licensed audio URL/path. Blank uses a gentle original synth ambience.
    src: '',
    enabled: true
  }
};
