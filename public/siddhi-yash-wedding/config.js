/* written by tools/siddhi-yash-wedding.mjs — edit the tool, not this file.
   Siddhi & Yash — the wedding. The words are in index.html; this holds what the page script needs. */
export const invite = {
  slug: 'siddhi-yash-wedding',
  /* the song of the design the client chose (no song was supplied); null = no music and no music button */
  music: 'assets/media/music.mp3',
  /* the family's own links for the two venues, exactly as supplied */
  venues: {
    "mewara": {
      "name": "Mewara Palace",
      "address": "Bijainagar",
      "mapsUrl": "https://maps.app.goo.gl/6AsjwR3FV7FzAh7J6?g_st=ic"
    },
    "kogta": {
      "name": "Kogta Paradise",
      "address": "Bijainagar",
      "mapsUrl": "https://maps.app.goo.gl/TpWXavNxFeP4FQCV7"
    }
  },
  /* give up on the opening film after this long and go straight to the invitation */
  videoTimeoutMs: 20000,
};
