/* Personalize this one file for each invitation. Keep all times in the couple's timezone. */
window.INVITATION_CONFIG = {
  templateName: 'The Palace Garden',
  couple: {
    first: 'Aarav', last: 'Meera',
    firstFull: 'Aarav Sharma', lastFull: 'Meera Mehta',
    firstParents: 'Kavita & Rajiv Sharma', lastParents: 'Sunita & Vikram Mehta',
    monogram: 'A & M'
  },
  weddingDate: '2027-02-16',
  ceremonyStart: '2027-02-16T18:00:00+05:30',
  timezone: 'Asia/Kolkata',
  timezoneLabel: 'India Standard Time',
  rsvpDeadline: '2027-01-31',
  shareUrl: 'https://invitivals.com/showcase/palace-garden/', // The published demo address on invitivals.com.
  shareImage: 'https://invitivals.com/showcase/previews/palace-garden.jpg', // The 1200×630 banner WhatsApp shows above the link (also in index.html's og:image).
  experience: { rememberOpening: true },
  venue: {
    name: 'Palace Garden', city: 'Jaipur', region: 'Rajasthan',
    address: '',
    mapsUrl: '', // Paste the customer's exact map destination here.
    arrivalNote: '', parking: '', accessibility: '', transport: '', accommodationUrl: ''
  },
  contacts: [
    // { name: 'Bride’s family', phone: '+919876543210', whatsapp: '919876543210' }
  ],
  rsvp: {
    endpoint: '', // Optional HTTPS endpoint accepting POST application/json.
    whatsappNumber: '', // Digits only. Empty lets the guest choose their family contact.
    maxGuests: 10,
    closesAt: '' // Optional ISO time with UTC offset. Empty keeps replies available.
  },
  guestNotes: [], // Optional { question: '...', answer: '...' } entries.
  showCountdown: true,
  events: [
    { id: 'puja', name: 'Ganesh Puja', subtitle: 'Blessing Ceremony', date: '2027-02-14', time: '9:00 AM', startsAt: '2027-02-14T09:00:00+05:30', endsAt: '2027-02-14T10:00:00+05:30', location: 'The Garden Pavilion', note: 'We begin with prayers and blessings.' },
    { id: 'haldi', name: 'Haldi', subtitle: 'Turmeric Ceremony', date: '2027-02-14', time: '11:00 AM', startsAt: '2027-02-14T11:00:00+05:30', endsAt: '2027-02-14T12:30:00+05:30', location: 'The Sunlit Courtyard', attire: 'Yellow & ivory', note: 'A joyful morning of turmeric, laughter and love.' },
    { id: 'mehndi', name: 'Mehndi', subtitle: 'Henna Celebration', date: '2027-02-15', time: '3:00 PM', startsAt: '2027-02-15T15:00:00+05:30', endsAt: '2027-02-15T17:00:00+05:30', location: 'The Garden Pavilion', attire: 'Greens & florals' },
    { id: 'sangeet', name: 'Sangeet', subtitle: 'Music & Dance', date: '2027-02-15', time: '7:00 PM', startsAt: '2027-02-15T19:00:00+05:30', endsAt: '2027-02-15T22:00:00+05:30', location: 'The Palace Courtyard', attire: 'Festive Indian wear', note: 'An evening of music, dancing and cherished company.' },
    { id: 'baraat', name: 'Baraat', subtitle: 'Wedding Procession', date: '2027-02-16', time: '4:00 PM', startsAt: '2027-02-16T16:00:00+05:30', endsAt: '2027-02-16T17:00:00+05:30', location: 'The Palace Entrance' },
    { id: 'varmala', name: 'Varmala', subtitle: 'Garland Exchange', date: '2027-02-16', time: '5:00 PM', startsAt: '2027-02-16T17:00:00+05:30', endsAt: '2027-02-16T17:30:00+05:30', location: 'The Garden Pavilion', note: 'Two hearts, joined with flowers and the blessings of our families.' },
    { id: 'wedding', name: 'Wedding Ceremony', subtitle: 'Sacred Pheras', date: '2027-02-16', time: '6:00 PM', startsAt: '2027-02-16T18:00:00+05:30', endsAt: '2027-02-16T19:30:00+05:30', location: 'The Wedding Mandap', attire: 'Traditional Indian wear', note: 'Sacred vows around the wedding fire, with our loved ones beside us.' },
    { id: 'reception', name: 'Reception', subtitle: 'Dinner & Celebration', date: '2027-02-16', time: '8:00 PM', startsAt: '2027-02-16T20:00:00+05:30', endsAt: '2027-02-16T23:00:00+05:30', location: 'The Palace Courtyard' }
  ]
};
