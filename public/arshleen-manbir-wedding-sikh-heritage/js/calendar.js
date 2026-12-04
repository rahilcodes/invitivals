/* Calendar links. Every event link points at a real .ics file under assets/cal
   (written by tools/sikh-heritage-sage-cal.mjs), so it works with no JavaScript
   and Safari on iPhone opens it straight into Calendar. Once the page is live
   the link is tuned to the visitor: Android and desktop get Google Calendar,
   pre-filled; the whole programme is the .ics as a download. The Save the Date
   uses googleCalendarLink: one action, always the Google event page, in the
   wedding's time zone, which also works in a browser with no app installed. */
import { el, couple } from './util.js';
import { icon } from '../decor.js';

const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsText = (s) => String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
const slug = (s) => String(s).replace(/\W+/g, '-').replace(/^-|-$/g, '').toLowerCase();
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export const eventDetails = (w, ev) => ({
  title: ev.name + ' — ' + couple(w, true).join(' & '),
  start: ev.start,
  /* Arshleen & Manbir: only start times were supplied, so no end is invented — an entry starts and ends at the stated
     time; an event with no time (allDay) is a whole-day entry */
  end: ev.end || (ev.main && w.couple.weddingEnd) || ev.start,
  allDay: !!ev.allDay,
  details: [ev.subtitle, ev.note, ev.etiquette].filter(Boolean).join(' '),
  location: [ev.venue, ev.address].filter(Boolean).join(', '),
});

/* a whole-day entry: the date in India time, the next day as its end (calendar convention) */
const dayOf = (iso, plus = 0) => { const d = new Date(new Date(iso).getTime() + 5.5 * 36e5 + plus * 864e5); return d.toISOString().slice(0, 10).replace(/-/g, ''); };
const vevent = (d) => [
  'BEGIN:VEVENT', 'UID:' + stamp(d.start) + '-' + slug(d.title) + '@invitivals.com',
  'DTSTAMP:' + stamp(new Date().toISOString()),
  ...(d.allDay ? ['DTSTART;VALUE=DATE:' + dayOf(d.start), 'DTEND;VALUE=DATE:' + dayOf(d.start, 1)] : ['DTSTART:' + stamp(d.start), 'DTEND:' + stamp(d.end)]),
  'SUMMARY:' + icsText(d.title), 'DESCRIPTION:' + icsText(d.details), 'LOCATION:' + icsText(d.location),
  'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(d.title), 'END:VALARM', 'END:VEVENT',
].join('\r\n');
export const icsFile = (items) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Invitivals//Wedding Invitation//EN', ...items.map(vevent), 'END:VCALENDAR'].join('\r\n');

export const googleUrl = (d, tz) => {
  const u = new URL('https://calendar.google.com/calendar/render');
  u.search = new URLSearchParams({ action: 'TEMPLATE', text: d.title, dates: d.allDay ? dayOf(d.start) + '/' + dayOf(d.start, 1) : stamp(d.start) + '/' + stamp(d.end), details: d.details, location: d.location, ctz: tz || 'Asia/Kolkata' });
  return u.toString();
};

function download(name, text) {
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type: 'text/calendar' })), download: name + '.ics' });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* one event, device-aware */
export function calendarLink(w, ev, { label = 'Add to Calendar', cls = 'btn btn--ghost', tz = 'Asia/Kolkata' } = {}) {
  const d = eventDetails(w, ev);
  const a = el('a', { class: cls, href: 'assets/cal/' + ev.id + '.ics', 'data-cal': 'event' }, [icon('calendar', 'ico ico-btn'), el('span', { text: label })]);
  if (!isIOS()) { a.href = googleUrl(d, tz); a.target = '_blank'; a.rel = 'noopener'; }
  else a.addEventListener('click', (e) => { fetch(a.getAttribute('href'), { method: 'HEAD' }).catch(() => null).then((r) => { if (!r || !r.ok) { e.preventDefault(); download(ev.id, icsFile([d])); } }); });
  return a;
}

/* one event, always the Google Calendar event page */
export function googleCalendarLink(w, ev, { label = 'Add to Google Calendar', cls = 'btn btn--primary', tz = 'Asia/Kolkata' } = {}) {
  return el('a', { class: cls, href: googleUrl(eventDetails(w, ev), tz), target: '_blank', rel: 'noopener', 'data-cal': 'google' }, [icon('calendar', 'ico ico-btn'), el('span', { text: label })]);
}

/* the whole programme */
export function calendarAllLink(w, events, { label = 'Add All to Calendar', cls = 'btn btn--ghost' } = {}) {
  const a = el('a', { class: cls, href: 'assets/cal/all.ics', 'data-cal': 'all' }, [icon('calendar', 'ico ico-btn'), el('span', { text: label })]);
  if (!isIOS()) a.setAttribute('download', '');
  a.addEventListener('click', async (e) => { const r = await fetch(a.getAttribute('href'), { method: 'HEAD' }).catch(() => null); if (!r || !r.ok) { e.preventDefault(); download('wedding-celebrations', icsFile(events.map((ev) => eventDetails(w, ev)))); } });
  return a;
}
