/* ─────────────────────────────────────────────────────────────
   weddingConfig — BRIDE-SIDE wedding invitation of Dr. Laya Bitla & Chi. Sandeep Kumar Pathi (client brief 2026-12-03).
   A page of its own, built on the design of /anirudh-sreya-groom/ (that page is never edited from here).
   The page (js/app.js) renders only from this object. Dates are ISO strings in India time (+05:30).

   The client's wording is kept EXACTLY as supplied (spelling "Auspacious", "Sumuhurtham", "Chi.Sow.", titles,
   designations, punctuation); it is only arranged into sections. Section headings ("The Venue", "Kindly RSVP", …)
   belong to the design. The link preview (assets/og.jpg) is drawn by node tools/laya-sandeep-wedding.mjs; the sharing tags are in index.html.

   Calendar: only start times were supplied. No end time is invented: each Google Calendar entry starts and ends at
   the stated time (calendarMinutes 0). Set calendarMinutes to give the entries a length if the family wishes.
   ───────────────────────────────────────────────────────────── */

const AUSPACIOUS_MAP = 'https://share.google/gHPLieyJ0eBuzUvA9';   // supplied for the wedding venue
const RVS_MAP = 'https://share.google/R2FJ1xgWjGOketLg8';          // supplied for the reception venue

export const weddingConfig = {
  /* this invitation's own id: every RSVP and every wish is stored with it, in this folder's own data files */
  invitationId: 'laya-sandeep-wedding',

  /* bride-side invitation: the bride stands first everywhere. Short names are used where the design writes names
     large in script (cover, monogram); the full names, titles and designations appear in the invitation itself */
  brideName: 'Laya',
  groomName: 'Sandeep',
  brideFull: 'Dr. Laya Bitla',
  groomFull: 'Chi. Sandeep Kumar Pathi',

  invocation: '// Sri Ganeshaya Namah //',
  /* the cover's line above the names (client, 3 Dec: "WEDDING OF" in place of "WEDDING INVITATION"; shown in capitals) */
  heroEyebrow: 'Wedding of',

  /* ?to=Name in the link greets each guest personally; this is used when there is none */
  guestFallback: 'You & Your Family',
  shareText: 'Wedding Invitation · Dr. Laya Bitla & Chi. Sandeep Kumar Pathi · Sunday, 13th December 2026 · Auspacious Convention, Kompally, Hyderabad',

  /* B. the main invitation, word for word */
  invitation: {
    title: 'Wedding Invitation',
    lead: 'We solicit your gracious presence with family &amp; friends on the auspicious occasion of the marriage of our youngest daughter',
    bride: 'Chi.Sow. Dr. Laya Bitla',
    brideDetail: 'MD Radiology',
    joiner: 'with',
    groom: 'Chi. Sandeep Kumar Pathi',
    groomDetails: ['Deputy Superintendent of Police', '(Eldest son of Smt. Pathi Lalitha &amp; Sri Pathi Venkatadri)'],
  },

  /* C. the wedding ceremony */
  weddingDate: '2026-12-13T11:05:00+05:30',
  wedding: {
    label: 'Sumuhurtham',
    dateLine: 'On Sunday, 13th December 2026,',
    timeLine: 'at 11:05 a.m.',
    venueLabel: 'Venue',
    venue: 'Auspacious Convention',
    address: 'Medchal Road, Kompally, Hyderabad.',
    city: 'Hyderabad',
    maps: AUSPACIOUS_MAP,
    /* the client's own photograph of the venue, whole (4:3), never cropped */
    photo: { src: 'assets/venue-auspacious-1448.webp', small: 'assets/venue-auspacious-800.webp', w: 1448, h: 1086 },
    calendarTitle: 'Wedding Ceremony — Dr. Laya Bitla & Chi. Sandeep Kumar Pathi',
    calendarDetails: 'Sumuhurtham: On Sunday, 13th December 2026, at 11:05 a.m.\nInvitation: https://invitivals.com/laya-sandeep-wedding/',
  },

  /* D. invited by, word for word */
  invitedBy: {
    title: 'Invited by',
    hosts: [
      { name: 'Smt. Bitla Vani Sri' },
      { name: 'Dr. Bitla Prabhakar, IFS', role: 'Chief Conservator of Forests, Kaleshwaram Circle' },
    ],
  },

  /* E. the reception: the sentence word for word, and its venue (no photograph of RVS Convention was supplied) */
  reception: {
    label: 'Reception',
    date: '2026-12-15T13:00:00+05:30',
    text: 'On Tuesday, 15th December 2026, from 01:00 p.m. onwards at RVS Convention Suryapet Road, Vill. &amp; Mdl. Tirumalagiri, Dist. Suryapet.',
    timeLine: 'from 01:00 p.m. onwards',
    venue: 'RVS Convention',
    address: 'Suryapet Road, Vill. &amp; Mdl. Tirumalagiri, Dist. Suryapet.',
    maps: RVS_MAP,
    calendarTitle: 'Wedding Reception — Dr. Laya Bitla & Chi. Sandeep Kumar Pathi',
    calendarDetails: 'Reception: On Tuesday, 15th December 2026, from 01:00 p.m. onwards.\nInvitation: https://invitivals.com/laya-sandeep-wedding/',
  },

  /* length of each Google Calendar entry in minutes; 0 = starts and ends at the stated time (no invented end) */
  calendarMinutes: 0,

  /* replies and wishes are stored on this site (rsvp.php, wishes.php in this folder), never sent elsewhere */
  rsvp: { endpoint: 'rsvp.php', maxGuests: 12 },
  wishes: { endpoint: 'wishes.php', prompt: 'Leave your blessings for the couple.' },

  thankYou: {
    title: 'Thank You',
    lines: ['For being a part of our special day.', 'Your love and blessings', 'mean the world to us.'],
    signoff: 'With love, Smt. Bitla Vani Sri &amp; Dr. Bitla Prabhakar',
  },

  creditCampaign: 'laya-sandeep-wedding',
  /* the design's own track (the same one the reference and its demo play); no song was supplied for this client */
  music: 'assets/audio/music.mp3',
  intro: {
    video: 'assets/intro-wedding.mp4',
    poster: 'assets/intro-poster.webp',
    lastFrame: 'assets/intro-last.webp',
  },
};
