/* written by tools/priya-archis-wedding.mjs — edit the tool, not this file.
   Priya & Archis — the wedding. The words are in index.html; this holds what the page script needs. */
export const invite = {
  slug: 'priya-archis-wedding',
  /* the song of the design the client chose (no song was supplied); null = no music and no music button */
  music: 'assets/media/music.mp3',
  /* the client's one map link for all three celebrations, exactly as supplied */
  venues: { gcc: { name: 'GCC Hotel', address: 'Mira Road', mapsUrl: 'https://share.google/l5Jns4GbWooJeKNhW' } },
  /* give up on the opening film after this long and go straight to the invitation */
  videoTimeoutMs: 20000,
};
