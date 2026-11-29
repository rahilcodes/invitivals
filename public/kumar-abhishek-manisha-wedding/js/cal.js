/* Calendar links for this invitation. Each entry opens Google Calendar's "new event" page already filled in
   (title, date, start time, place, details) in India time. Only start times were supplied, so the event ends
   when it starts: nothing is invented. The same entries are in assets/cal/*.ics for Apple Calendar and Outlook
   (written by tools/kumar-abhishek-manisha-wedding.mjs from config.js). */
const stamp = (iso) => {
  /* the wall-clock time in India, as Google wants it with ctz=Asia/Kolkata: 20270225T200000 */
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return `${p.year}${p.month}${p.day}T${p.hour}${p.minute}${p.second}`;
};

export const calDetails = (cfg, ev, entry) => [
  `${entry.title} — the wedding celebrations of ${cfg.brideName} & ${cfg.groomName}`,
  ...ev.times.map(([k, v]) => `${k}: ${v}`),
  ev.theme ? `Dress theme: ${ev.theme}${ev.colours ? ` (${ev.colours.map((c) => c[0]).join(', ')})` : ''}` : '',
  `Venue: ${ev.where}`,
  `Map: ${ev.venue.maps}`,
  '',
  `https://invitivals.com/${cfg.slug}/`,
].filter((l, i, a) => l !== '' || i === a.length - 2).join('\n');

/* the hall within the venue (as supplied, e.g. "The Lawns, ") followed by the venue's full address */
export const calLocation = (ev) => ev.where.replace(/^Departure: /, '').split(ev.venue.name)[0] + ev.venue.address;

export const googleCalendarUrl = (cfg, ev, entry) => {
  const s = stamp(entry.start);
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE',
    text: `${entry.title} · ${cfg.brideName} & ${cfg.groomName}`,
    dates: `${s}/${s}`,
    ctz: 'Asia/Kolkata',
    location: calLocation(ev),
    details: calDetails(cfg, ev, entry),
  }).toString();
};
