/* Guest-facing utilities. All wedding facts come from invitation-config.js. */
(() => {
  'use strict';
  const api = window.PalaceInvitation;
  if (!api) return;
  const { config, toast, showDialog, dateLabel, downloadFile, safeHttpUrl } = api;
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const text = value => String(value ?? '').trim();
  const make = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value != null) node.textContent = value;
    return node;
  };
  const icons = {
    calendar: ['M7 3v4m10-4v4M4 9h16', 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z', 'M8 13h2m4 0h2m-8 4h2'],
    heart: ['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z'],
    stay: ['M3 20V7m18 13V7M3 16h18M3 10h18v6M7 7h10v3'],
    pin: ['M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z', 'M14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z'],
    copy: ['M8 8h11v12H8Z', 'M5 16H3V3h12v2'],
    phone: ['M7 3 3 5c0 8 8 16 16 16l2-4-5-3-2 2c-3-1-5-3-6-6l2-2-3-5Z'],
    chat: ['M21 11a9 9 0 0 1-9 9 10 10 0 0 1-4-1l-5 2 1-5a9 9 0 1 1 17-5Z', 'M8 10h8m-8 4h5'],
    share: ['M12 16V3m-4 4 4-4 4 4', 'M6 10H4v11h16V10h-2'],
    check: ['m5 12 4 4L19 6']
  };
  function icon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
    (icons[name] || icons.calendar).forEach(d => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', d); svg.append(path);
    });
    return svg;
  }
  function action(label, iconName, callback, className = 'guest-action') {
    const button = make('button', className); button.type = 'button';
    if (iconName) button.append(icon(iconName));
    button.append(make('span', '', label));
    if (callback) button.addEventListener('click', callback);
    return button;
  }
  function externalAction(label, href, iconName, className = 'button button-outline guest-external') {
    const link = make('a', className); link.href = href; link.target = '_blank'; link.rel = 'noopener noreferrer';
    if (iconName) link.append(icon(iconName));
    link.append(make('span', '', label));
    return link;
  }
  function closeAndGo(id) {
    if (api.closeDialog) { api.closeDialog(() => api.scrollToSection(id)); return; }
    $('#information-dialog')?.close();
    // Wait until the dialog's focus restoration has completed.
    requestAnimationFrame(() => api.scrollToSection(id));
  }
  function timezoneName() {
    try {
      return new Intl.DateTimeFormat('en-GB', { timeZone: config.timezone, timeZoneName: 'long' })
        .formatToParts(new Date(config.ceremonyStart)).find(part => part.type === 'timeZoneName')?.value || config.timezone;
    } catch { return text(config.timezone).replace(/_/g, ' '); }
  }
  const timeNote = `All times are in ${timezoneName()}.`;
  const couple = `${config.couple.first} & ${config.couple.last}`;
  const venue = config.venue || {};
  const venueLine = [venue.name, venue.address, venue.city, venue.region].map(text).filter(Boolean).join(', ');
  const venuePlace = [venue.city, venue.region].map(text).filter(Boolean).join(', ');

  /* RFC 5545 escaping and UTF-8 folding. Dates are stored as explicit UTC instants. */
  const escapeIcs = value => text(value).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const stamp = value => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const validDate = value => value && Number.isFinite(new Date(value).getTime());
  function foldIcsLine(line) {
    let result = '', current = '', length = 0;
    const encoder = new TextEncoder();
    for (const character of line) {
      const size = encoder.encode(character).length;
      if (length + size > 75) { result += `${current}\r\n`; current = ' '; length = 1; }
      current += character; length += size;
    }
    return result + current;
  }
  const slug = value => text(value).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'celebration';
  function startOf(event) { return validDate(event.startsAt) ? event.startsAt : event.id === 'wedding' && validDate(config.ceremonyStart) ? config.ceremonyStart : null; }
  function endOf(event) { return validDate(event.endsAt) && new Date(event.endsAt) > new Date(startOf(event)) ? event.endsAt : null; }
  function buildCalendar(events, now = new Date()) {
    const available = events.filter(event => startOf(event));
    if (!available.length) return '';
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Palace Garden//Wedding Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${escapeIcs(couple + ' — Celebrations')}`];
    available.forEach(event => {
      const description = [event.subtitle, event.note, event.attire ? `Attire: ${event.attire}` : '', 'We look forward to celebrating with you.'].filter(Boolean).join('\n');
      lines.push('BEGIN:VEVENT', `UID:${slug(couple)}-${config.weddingDate}-${slug(event.id)}@palace-garden.invitation`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(startOf(event))}`);
      if (endOf(event)) lines.push(`DTEND:${stamp(endOf(event))}`);
      lines.push(`SUMMARY:${escapeIcs(`${couple} — ${event.name}`)}`, `LOCATION:${escapeIcs([event.location, venueLine].filter(Boolean).join(', '))}`, `DESCRIPTION:${escapeIcs(description)}`);
      const canonical = safeHttpUrl(config.shareUrl);
      if (canonical) lines.push(`URL:${canonical}`);
      lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(foldIcsLine).join('\r\n') + '\r\n';
  }
  function googleCalendarUrl(event) {
    const start = startOf(event), end = endOf(event);
    if (!start || !end) return null;
    const url = new URL('https://calendar.google.com/calendar/render');
    url.searchParams.set('action', 'TEMPLATE');
    url.searchParams.set('text', `${couple} — ${event.name}`);
    url.searchParams.set('dates', `${stamp(start)}/${stamp(end)}`);
    url.searchParams.set('ctz', config.timezone);
    url.searchParams.set('location', [event.location, venueLine].filter(Boolean).join(', '));
    url.searchParams.set('details', [event.subtitle, event.note, event.attire ? `Attire: ${event.attire}` : ''].filter(Boolean).join('\n'));
    return url.href;
  }
  function downloadCalendar(events, filename) {
    const content = buildCalendar(events);
    if (!content) { toast('Calendar details will be shared when the times are confirmed.'); return; }
    downloadFile(`${slug(couple)}-${filename}.ics`, content, 'text/calendar;charset=utf-8');
    toast('Calendar file prepared. Open it to add the celebration.');
  }
  function calendarSheet(event) {
    if (!event) return;
    const content = [];
    const details = make('div', 'calendar-event-summary');
    details.append(make('p', 'sheet-kicker', dateLabel(event.date)), make('p', 'sheet-time', event.time), make('p', 'sheet-place', event.location), make('p', 'sheet-fineprint', timeNote));
    content.push(details);
    const actions = make('div', 'sheet-actions');
    if (startOf(event)) {
      actions.append(action('Download calendar file', 'calendar', () => downloadCalendar([event], slug(event.name)), 'button guest-external'));
      const google = googleCalendarUrl(event);
      if (google) actions.append(externalAction('Add to Google Calendar', google, 'calendar'));
      content.push(actions, make('p', 'sheet-fineprint', 'The calendar file works with Apple Calendar, Outlook and other calendar apps.'));
    } else content.push(make('p', 'sheet-fineprint', 'The calendar details will be available once the time is confirmed.'));
    showDialog(event.name, content);
  }
  $('#save-date')?.addEventListener('click', () => calendarSheet(api.eventById('wedding') || config.events.find(startOf)));

  // Small actions are placed within each event, close to the information they affect.
  $$('.event[data-event]').forEach(card => {
    const event = api.eventById(card.dataset.event);
    if (!event) return;
    card.id ||= `event-${event.id}`;
    card.tabIndex = -1;
    const actions = make('div', 'event-actions');
    const calendar = action('Save event', 'calendar', () => calendarSheet(event));
    calendar.setAttribute('aria-label', `Add ${event.name} to your calendar`);
    const join = action('Join this event', 'heart', () => api.selectEventForRsvp(event.id));
    join.setAttribute('aria-label', `Add ${event.name} to your RSVP`);
    actions.append(calendar, join); card.append(actions);
    // A separate ceremony pin can be supplied when an event uses another venue.
    const eventMap = safeHttpUrl(event.mapsUrl) || safeHttpUrl(venue.mapsUrl) || (text(venue.address) ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([venue.name,venue.address,venue.city,venue.region].filter(Boolean).join(', '))}` : null);
    if (eventMap) {
      const locationAction = externalAction('Event directions', eventMap, 'pin', 'event-location-action text-button guest-external');
      locationAction.setAttribute('aria-label', `Open directions for ${event.name}`);
      card.append(locationAction);
    }
  });

  function itinerarySheet() {
    const wrapper = make('div', 'itinerary-sheet');
    wrapper.append(make('p', 'sheet-fineprint itinerary-time-note', timeNote));
    const days = new Map();
    config.events.forEach(event => { if (!days.has(event.date)) days.set(event.date, []); days.get(event.date).push(event); });
    let dayNumber = 0;
    [...days].sort(([a], [b]) => a.localeCompare(b)).forEach(([date, events]) => {
      const group = make('section', 'itinerary-day');
      const heading = make('h3', 'itinerary-date');
      heading.append(make('span', 'itinerary-day-number', `Day ${++dayNumber}`), make('span', '', dateLabel(date, true)));
      group.append(heading);
      events.forEach(event => {
        const button = make('button', 'itinerary-event'); button.type = 'button';
        button.setAttribute('aria-label', `${event.name}, ${event.time}. View event details.`);
        button.append(make('span', 'itinerary-time', event.time));
        const copy = make('span', 'itinerary-event-copy');
        copy.append(make('strong', '', event.name), make('span', '', event.location)); button.append(copy);
        button.addEventListener('click', () => closeAndGo(`event-${event.id}`));
        group.append(button);
      });
      wrapper.append(group);
    });
    const footer = make('div', 'sheet-actions itinerary-footer');
    footer.append(action('Save all celebrations', 'calendar', () => downloadCalendar(config.events, 'all-celebrations'), 'button guest-external'));
    showDialog('The celebration itinerary', [wrapper, footer]);
  }
  $('#show-itinerary')?.addEventListener('click', itinerarySheet);
  $('#nav-events')?.addEventListener('click', itinerarySheet);

  async function copyDetails(value, success, title) {
    try { await navigator.clipboard.writeText(value); toast(success); }
    catch {
      const area = make('textarea', 'copy-fallback', value); area.readOnly = true; area.rows = 5; area.setAttribute('aria-label', title);
      const help = make('p', 'sheet-fineprint', 'Press and hold the details below to copy them.');
      showDialog(title, [help, area]);
      area.focus(); area.select();
    }
  }
  const configuredMaps = safeHttpUrl(venue.mapsUrl);
  const address = text(venue.address);
  const mapsUrl = configuredMaps || (address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([venue.name, address, venue.city, venue.region].filter(Boolean).join(', '))}` : null);
  const addressNode = $('#venue-address');
  if (addressNode) { addressNode.textContent = address; addressNode.hidden = !address; }
  const noteNode = $('#venue-note');
  if (noteNode) {
    noteNode.textContent = text(venue.arrivalNote) || (!mapsUrl ? 'The exact location will be shared by the family.' : 'Your celebration awaits. Open the map to plan your journey.');
    noteNode.hidden = false;
  }
  function venueSheet() {
    const content = [make('p', 'venue-sheet-name', venue.name), make('p', 'sheet-place', address || venuePlace)];
    if (!mapsUrl) content.push(make('p', 'sheet-fineprint', 'The exact venue address and map pin will be shared by the family. Please confirm them before arranging your journey.'));
    if (venue.arrivalNote) content.push(make('p', 'sheet-fineprint', venue.arrivalNote));
    if (mapsUrl) {
      const actions = make('div', 'sheet-actions');
      if (configuredMaps) actions.append(externalAction('Open the venue pin', configuredMaps, 'pin', 'button guest-external'));
      if (address) {
        const destination = [venue.name, address, venue.city, venue.region].filter(Boolean).join(', ');
        const providers = make('div', 'map-provider-actions');
        providers.append(
          externalAction('Google Maps', `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`, 'pin', 'guest-action'),
          externalAction('Apple Maps', `https://maps.apple.com/?daddr=${encodeURIComponent(destination)}`, 'pin', 'guest-action')
        );
        actions.append(providers, action('Copy address', 'copy', () => copyDetails(venueLine, 'Venue address copied.', 'Venue address'), 'text-button guest-external'));
      }
      content.push(actions);
    }
    content.push(action('Contact the family', 'chat', contactSheet, 'text-button guest-external'));
    showDialog('Finding your way', content);
  }
  const directions = $('#get-directions');
  if (directions) {
    directions.replaceChildren(icon('pin'), make('span', '', mapsUrl ? 'Open directions' : 'Venue details'));
    directions.classList.add('guest-external');
    directions.addEventListener('click', () => {
      if (mapsUrl) window.open(mapsUrl, '_blank', 'noopener,noreferrer');
      else venueSheet();
    });
  }
  const venueOptions = $('#venue-options');
  if (venueOptions) {
    venueOptions.append(action(address ? 'Copy address' : 'Copy venue details', 'copy', () => copyDetails(venueLine, address ? 'Venue address copied.' : 'Venue details copied. Ask the family for the exact address.', 'Venue details'), 'text-button guest-external'));
    if (mapsUrl) venueOptions.append(action('Arrival details', 'pin', venueSheet, 'text-button guest-external'));
  }

  function contactSheet() {
    const content = [];
    (config.contacts || []).forEach(contact => {
      const phone = text(contact.phone).replace(/[^\d+]/g, '');
      const whatsapp = text(contact.whatsapp).replace(/\D/g, '');
      if (!phone && !whatsapp) return;
      const card = make('div', 'family-contact-card');
      card.append(make('h3', '', contact.name || 'Family contact'));
      if (contact.note) card.append(make('p', 'sheet-fineprint', contact.note));
      const actions = make('div', 'family-contact-actions');
      if (phone) {
        const call = externalAction('Call', `tel:${phone}`, 'phone', 'guest-action'); call.removeAttribute('target'); call.removeAttribute('rel');
        call.setAttribute('aria-label', `Call ${contact.name || 'the family'}`); actions.append(call);
      }
      if (whatsapp) {
        const chat = externalAction('WhatsApp', `https://wa.me/${whatsapp}`, 'chat', 'guest-action');
        chat.setAttribute('aria-label', `Message ${contact.name || 'the family'} on WhatsApp`); actions.append(chat);
      }
      card.append(actions); content.push(card);
    });
    if (!content.length) {
      content.push(make('p', 'sheet-place', 'A little help from the family'), make('p', 'sheet-fineprint', 'Please reply to the person who sent you this invitation for help with the venue, travel or your RSVP. Direct family contact details will appear here when they are available.'));
    }
    showDialog('We are here to help', content);
  }
  $('#contact-family')?.addEventListener('click', contactSheet);

  function faq(question, answer) {
    const details = make('details', 'guest-faq');
    details.append(make('summary', '', question));
    const body = make('div', 'guest-faq-answer');
    if (typeof answer === 'string') body.append(make('p', '', answer)); else body.append(answer);
    details.append(body);
    return details;
  }
  const guestDetails = $('#guest-details');
  if (guestDetails) {
    const heading = make('h3', 'guest-details-heading', 'A few helpful details');
    guestDetails.append(heading);
    const provided = [
      ['Arriving at the venue', venue.arrivalNote],
      ['Parking', venue.parking],
      ['Accessibility', venue.accessibility],
      ['Travel & transport', venue.transport]
    ];
    provided.forEach(([question, answer]) => { if (text(answer)) guestDetails.append(faq(question, answer)); });
    const stay = safeHttpUrl(venue.accommodationUrl);
    if (stay) guestDetails.append(faq('Where can I stay?', externalAction('View accommodation details', stay, 'stay', 'text-button guest-external')));
    guestDetails.append(faq('What time should I follow?', timeNote + ' Your calendar app may display the event in your own local timezone.'));
    guestDetails.append(faq('What should I wear?', 'Attire suggestions appear on each celebration card. Please contact the family if you would like any guidance.'));
    guestDetails.append(faq('How do I RSVP?', config.rsvp.endpoint
      ? 'Choose your celebrations and review your reply. Your RSVP is complete when you see confirmation that the family has received it.'
      : 'Choose your celebrations and review your reply. Then share the prepared reply with the family. Saving a draft on your device does not send it.'));
    (config.guestNotes || []).forEach(note => { if (text(note.question) && text(note.answer)) guestDetails.append(faq(note.question, note.answer)); });
  }

  function shareableUrl() {
    const supplied = safeHttpUrl(config.shareUrl);
    if (supplied) return supplied;
    if (location.protocol !== 'https:' || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)) return null;
    const url = new URL(location.href); url.hash = ''; url.search = ''; return url.href;
  }
  const shareButton = $('#share-invitation');
  if (shareButton) {
    const copyLink = action('Copy invitation link', 'copy', async () => {
      const url = shareableUrl();
      if (!url) { toast('Open the hosted invitation to copy its link.'); return; }
      await copyDetails(url, 'Invitation link copied.', 'Invitation link');
    }, 'text-button guest-external copy-invitation-link');
    copyLink.id = 'copy-invitation-link';
    shareButton.after(copyLink);
  }
  shareButton?.addEventListener('click', async () => {
    const url = shareableUrl();
    if (!url) { toast('Open the hosted invitation to share its link.'); return; }
    const payload = { title: `${couple} — You are invited`, text: 'We would love to celebrate with you. Open your wedding invitation.', url };
    if (navigator.share) {
      try { await navigator.share(payload); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    await copyDetails(url, 'Invitation link copied.', 'Share the invitation');
  });
  api.calendar = Object.freeze({ buildCalendar, googleCalendarUrl, startOf, endOf, foldIcsLine });
  api.openItinerary = itinerarySheet;
})();
