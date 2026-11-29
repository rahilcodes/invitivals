/* written by tools/deepanshu-anushia-wedding.mjs — edit the tool, not this file.
   Deepanshu & Anushia — the wedding. The words are in index.html; this holds what the page script needs. */
export const invite = {
  slug: 'deepanshu-anushia-wedding',
  /* the song of the design the client chose; null = no music and no music button */
  music: 'assets/media/music.mp3',
  /* the family's own link for the venue, exactly as supplied */
  venues: {
    "venue": {
      "name": "Brahamaputra Jungle Resort",
      "address": "Guwahati, Assam, India",
      "mapsUrl": "https://maps.app.goo.gl/q4nBHz42TRfcHokXA?g_st=iw"
    }
  },
  /* give up on the opening film after this long and go straight to the invitation */
  videoTimeoutMs: 20000,
};
