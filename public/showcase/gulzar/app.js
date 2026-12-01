(() => {
  'use strict';
  const config = window.INVITATION_CONFIG;
  const utils = window.InvitationUtils;
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const names = `${config.couple.first} & ${config.couple.second}`;
  const events = Array.isArray(config.events) ? config.events : [];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const legacyStorageKey = `gulzar:${config.couple.first}:${config.couple.second}:${config.weddingDate}`;
  const storageKey = `gulzar:${config.invitationId || `${config.couple.first}:${config.couple.second}:${config.weddingDate}`}`;
  const formatter = options => new Intl.DateTimeFormat(config.locale || 'en-IN', { timeZone: config.timeZone || 'Asia/Kolkata', ...options });
  const dateText = value => formatter({ day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
  const shortDate = value => formatter({ day: 'numeric', month: 'long' }).format(new Date(value));
  const timeText = value => formatter({ hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(value)).replace(/am|pm/g, match => match.toUpperCase());
  const zoneText = value => formatter({ timeZoneName: 'short' }).formatToParts(new Date(value)).find(part => part.type === 'timeZoneName')?.value || '';
  let observer, toastTimer, guestOpen = false, scrollFrame = 0;
  const storage = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); return true; } catch { return false; } }
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function icon(kind) {
    const paths = {
      calendar: 'M7 3v4m10-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1ZM8 14h2m4 0h2m-8 3h2',
      pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
      copy: 'M8 8h12v13H8V8ZM16 8V3H3v13h5',
      check: 'm5 12 4 4L19 6'
    };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('guest-icon');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', paths[kind] || paths.calendar);
    svg.append(path);
    return svg;
  }
  function toast(message) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('is-visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('is-visible'), 3800);
  }
  function download(content, filename, mime) {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const link = el('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const previous = document.activeElement;
      const field = el('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      (dialog.open ? dialog : document.body).append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
      if (previous?.isConnected && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
      return copied;
    }
  }
  function calendarDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
    if (!match) return String(value || '');
    const date = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00Z`);
    if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== value) return String(value);
    return new Intl.DateTimeFormat(config.locale || 'en-IN', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
  }
  function combinedCalendar(items, created = new Date()) {
    if (!items.length) throw new Error('There are no celebrations to save');
    const calendars = items.map(item => utils.calendar(item, config, created));
    const header = calendars[0].slice(0, calendars[0].indexOf('BEGIN:VEVENT\r\n'));
    const entries = calendars.map(calendar => {
      const start = calendar.indexOf('BEGIN:VEVENT\r\n');
      const end = calendar.indexOf('END:VEVENT\r\n', start);
      if (start < 0 || end < 0) throw new Error('Invalid event calendar');
      return calendar.slice(start, end + 'END:VEVENT\r\n'.length);
    });
    return header + entries.join('') + 'END:VCALENDAR\r\n';
  }
  function calendarDownload(item) {
    try {
      const complete = !item;
      const content = complete ? combinedCalendar(events) : utils.calendar(item, config);
      download(content, `${config.couple.first}-${config.couple.second}-${complete ? 'Wedding-Schedule' : item.title}.ics`, 'text/calendar;charset=utf-8');
      toast(complete ? 'Your full schedule is prepared. Download requested.' : `${item.title} calendar file prepared. Download requested.`);
    } catch { toast('The calendar could not be prepared. Please check the event dates.'); }
  }

  const dialog = $('#invitation-dialog');
  function showDialog(title, paragraphs = []) {
    const body = $('#dialog-body');
    const heading = el('h2', '', title);
    heading.id = 'invitation-dialog-title';
    dialog.setAttribute('aria-labelledby', heading.id);
    body.replaceChildren(heading);
    paragraphs.forEach(text => body.append(el('p', '', text)));
    if (!dialog.open) dialog.showModal();
    return body;
  }
  function dialogButton(body, label, action, primary = false) {
    const button = el('button', `button ${primary ? 'button-primary' : 'button-outline'}`, label);
    button.type = 'button';
    button.addEventListener('click', action);
    body.append(button);
    return button;
  }
  $('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  // Customer content remains editable text; decorative artwork carries no lettering.
  all('[data-bind]').forEach(node => {
    const value = node.dataset.bind.split('.').reduce((object, key) => object?.[key], config);
    if (value !== undefined) node.textContent = value;
  });
  $('#blessing').replaceChildren();
  config.blessing.forEach((line, index) => {
    if (index) $('#blessing').append(el('br'));
    $('#blessing').append(document.createTextNode(line));
  });
  $('#wedding-date').textContent = dateText(config.weddingDate);
  $('#family-names').textContent = `The ${config.couple.firstFamily} & ${config.couple.secondFamily} families`;
  $('#closing-names').textContent = names;
  $('#closing-family').textContent = `With love, the ${config.couple.firstFamily} & ${config.couple.secondFamily} families`;
  $('#rsvp-deadline').textContent = `Kindly respond by ${calendarDate(config.rsvp.deadline)}`;
  $('#brand-link').textContent = config.brand.name;
  $('#brand-link').href = utils.safeWebUrl(config.brand.url) || '#home';
  document.title = `${names} · The Palace Garden`;
  $('meta[property="og:title"]').content = `${names} · A wedding celebration`;
  $('meta[name="description"]').content = `With love and joy, join ${names} for their wedding celebrations on ${dateText(config.weddingDate)}.`;
  if (!config.entrance.showPeacocks) all('.gate-peacock').forEach(node => { node.hidden = true; });

  // Illustrated event cards share the page's paper and leave the continuous borders untouched.
  events.forEach(event => {
    const article = el('article', 'event event-card reveal');
    article.dataset.event = event.id;
    const image = el('img', 'event-illustration art');
    image.src = `assets/webp/${event.artwork}.webp`;
    image.alt = event.alt || '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.width = 1536;
    image.height = event.id === 'walima' ? 768 : 1024;
    const art = el('div', 'event-art-wrap');
    art.append(image);
    const heading = el('h3', '', event.title);
    heading.id = `event-${event.id}`;
    article.setAttribute('aria-labelledby', heading.id);
    const date = el('div', 'event-date-lockup');
    const day = el('time', 'event-day', formatter({ day: '2-digit' }).format(new Date(event.start)));
    day.dateTime = event.start;
    const dateWords = el('div', 'event-date-words');
    dateWords.append(el('span', 'event-weekday', formatter({ weekday: 'long' }).format(new Date(event.start))), el('strong', 'event-month', formatter({ month: 'long', year: 'numeric' }).format(new Date(event.start))));
    date.append(day, dateWords);
    const timing = el('p', 'event-time-range');
    const start = el('time', '', timeText(event.start));
    start.dateTime = event.start;
    timing.append(start);
    if (event.end) {
      const sameDate = dateText(event.start) === dateText(event.end);
      const end = el('time', '', `${sameDate ? '' : shortDate(event.end) + ', '}${timeText(event.end)}`);
      end.dateTime = event.end;
      timing.append(document.createTextNode(' – '), end);
    }
    const location = el('p', 'event-area');
    const eventVenue = utils.resolveVenue(event, config);
    const locationText = [event.area, event.venue ? [eventVenue.name, eventVenue.city].filter(Boolean).join(', ') : ''].filter(Boolean).join(' · ');
    location.append(icon('pin'), document.createTextNode(locationText || eventVenue.name));
    const button = el('button', 'button button-outline button-small event-calendar');
    button.type = 'button';
    button.dataset.calendar = event.id;
    button.setAttribute('aria-label', `Add ${event.title} to calendar`);
    button.append(icon('calendar'), el('span', '', 'Add to Calendar'));
    const venueLink = el('a', 'event-venue-link', 'View venue');
    const eventMap = utils.safeWebUrl(eventVenue.mapUrl);
    const differentVenue = ['name', 'city', 'address'].some(key => String(eventVenue[key] || '').trim() !== String(config.venue[key] || '').trim());
    if (eventMap) {
      venueLink.href = eventMap;
      venueLink.target = '_blank';
      venueLink.rel = 'noopener noreferrer';
      venueLink.setAttribute('aria-label', `View ${event.title} venue on map`);
    } else if (differentVenue) {
      venueLink.href = '#venue';
      venueLink.addEventListener('click', click => {
        click.preventDefault();
        const details = [event.area, eventVenue.name, eventVenue.address, eventVenue.city].filter(Boolean);
        const body = showDialog(`${event.title} · Venue`, [...details, 'The exact map link will be shared by your hosts.']);
        dialogButton(body, 'Contact the Family', showContacts, true);
        dialogButton(body, 'Copy Location Details', async () => toast(await copy(details.join('\n')) ? 'Location details copied' : 'Copy is unavailable in this browser.'));
      });
    } else {
      venueLink.href = '#venue';
      venueLink.dataset.scrollTo = 'venue';
    }
    const actions = el('div', 'event-actions');
    actions.append(button, venueLink);
    article.append(art, heading, el('p', 'event-description', event.description), date, timing, el('p', 'event-time-zone', zoneText(event.start)), location, actions);
    $('#events').append(article);

    const label = el('label', 'event-option');
    const checkbox = el('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'events';
    checkbox.value = event.id;
    checkbox.checked = true;
    const text = el('span', 'event-option-text');
    text.append(el('strong', '', event.title), el('span', '', `${shortDate(event.start)} · ${timeText(event.start)}`));
    label.append(checkbox, text);
    $('#rsvp-events').append(label);
  });
  const venueIdentities = events.map(event => { const venue = utils.resolveVenue(event, config); return [venue.name, venue.city, venue.address].join('|'); });
  if (events.length && new Set(venueIdentities).size === 1) {
    $('.events-location').replaceChildren(document.createTextNode('All celebrations at'), el('br'), el('span', '', utils.resolveVenue(events[0], config).name));
  } else if (events.length) {
    $('.events-location').textContent = 'Please see each celebration for its venue details.';
  }
  const scheduleTools = el('div', 'schedule-tools');
  const fullSchedule = el('button', 'button button-outline schedule-download');
  fullSchedule.type = 'button';
  fullSchedule.append(icon('calendar'), el('span', '', 'Save the full schedule'));
  fullSchedule.addEventListener('click', () => calendarDownload());
  fullSchedule.disabled = !events.length;
  scheduleTools.append(fullSchedule, el('p', 'schedule-note', 'All your celebrations, together in one calendar file.'));
  $('.celebrations-section .section-intro').append(scheduleTools);
  const mainEvent = events.find(event => event.id === 'nikah') || events[0];
  const heroCalendar = $('#home [data-calendar]');
  if (heroCalendar) {
    if (mainEvent) heroCalendar.dataset.calendar = mainEvent.id;
    else heroCalendar.disabled = true;
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-calendar]');
    if (!button) return;
    const item = events.find(item => item.id === button.dataset.calendar);
    if (item) calendarDownload(item);
  });
  function updateCountdown() {
    const countdown = utils.countdown(config.weddingDate);
    $('#days').textContent = String(countdown.days).padStart(2, '0');
    $('#hours').textContent = String(countdown.hours).padStart(2, '0');
    $('#minutes').textContent = String(countdown.minutes).padStart(2, '0');
    $('#countdown').setAttribute('aria-label', countdown.complete ? 'Our celebration has begun' : `${countdown.days} days, ${countdown.hours} hours and ${countdown.minutes} minutes until the Nikah`);
    $('#countdown-caption').textContent = countdown.complete ? 'Our celebration has begun' : 'Until our Nikah';
  }
  updateCountdown();
  setInterval(updateCountdown, 30000);

  // A compact navigation appears only once the complete hero has passed above the viewport.
  const navigation = el('nav', 'guest-nav');
  navigation.id = 'guest-navigation';
  navigation.setAttribute('aria-label', 'Invitation sections');
  navigation.hidden = true;
  const navigationItems = [['celebrations', 'Events'], ['venue', 'Venue'], ['rsvp', 'RSVP']];
  navigationItems.forEach(([id, label]) => {
    const link = el('a', '', label);
    link.href = `#${id}`;
    link.dataset.scrollTo = id;
    navigation.append(link);
  });
  document.body.append(navigation);
  function syncNavigation() {
    scrollFrame = 0;
    const hero = $('#home');
    const editing = document.activeElement?.matches('input, textarea, select');
    const visible = guestOpen && !editing && !document.body.classList.contains('is-sealed') && hero && hero.getBoundingClientRect().bottom <= 0;
    navigation.hidden = !visible;
    if (!visible) return;
    let active = navigationItems[0][0];
    navigationItems.forEach(([id]) => {
      if ($(`#${id}`).getBoundingClientRect().top < innerHeight * .42) active = id;
    });
    [...navigation.children].forEach(link => {
      if (link.dataset.scrollTo === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function requestNavigationUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(syncNavigation);
  }
  window.addEventListener('scroll', requestNavigationUpdate, { passive: true });
  window.addEventListener('resize', requestNavigationUpdate, { passive: true });
  document.addEventListener('focusin', requestNavigationUpdate);
  document.addEventListener('focusout', requestNavigationUpdate);
  window.visualViewport?.addEventListener('resize', requestNavigationUpdate, { passive: true });
  $('.scroll-cue')?.setAttribute('data-scroll-to', 'welcome');
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-scroll-to]');
    if (!link) return;
    const target = document.getElementById(link.dataset.scrollTo);
    if (!target) return;
    event.preventDefault();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    try { history.replaceState(null, '', `#${target.id}`); } catch {}
  });
  function observeSections() {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      all('.reveal').forEach(node => node.classList.add('is-revealed'));
      return;
    }
    document.documentElement.classList.add('js-reveal');
    observer?.disconnect();
    observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }), { rootMargin: '0px 0px 48px 0px', threshold: .04 });
    all('.reveal:not(.is-revealed)').forEach(node => observer.observe(node));
  }

  // Exact configured location only; an illustrative venue never becomes a fabricated map pin.
  const venueSection = $('#venue');
  const venueCard = el('div', 'venue-detail-card');
  const venueName = $('.venue-name');
  const venueCity = $('#venue .city');
  const venueAddress = $('#venue-address');
  const venueDescription = $('#venue > .body-copy');
  const directions = $('#directions-button');
  const actualAddress = String(config.venue.address || '').trim();
  const mapUrl = utils.safeWebUrl(config.venue.mapUrl);
  venueName.before(venueCard);
  const venueMarker = el('div', 'venue-marker');
  venueMarker.setAttribute('aria-hidden', 'true');
  venueMarker.append(icon('pin'));
  venueCard.append(venueMarker, venueName, venueCity);
  venueAddress.textContent = actualAddress;
  venueCard.append(venueAddress);
  if (venueDescription) venueCard.append(venueDescription);
  const venueActions = el('div', 'venue-actions');
  directions.replaceChildren(icon('pin'), el('span', '', mapUrl ? 'Get Directions' : 'Location Details'));
  venueActions.append(directions);
  if (actualAddress) {
    const addressButton = el('button', 'button button-outline copy-address');
    addressButton.type = 'button';
    addressButton.append(icon('copy'), el('span', '', 'Copy Address'));
    addressButton.addEventListener('click', async () => {
      const address = [config.venue.name, actualAddress, config.venue.city].filter(Boolean).join('\n');
      toast(await copy(address) ? 'Venue address copied' : 'Copy is unavailable in this browser.');
    });
    venueActions.append(addressButton);
  }
  venueCard.append(venueActions);
  if (!mapUrl) venueCard.append(el('p', 'venue-location-note', 'The exact location will be shared by your hosts.'));
  directions.addEventListener('click', () => {
    if (mapUrl) { window.open(mapUrl, '_blank', 'noopener,noreferrer'); return; }
    const body = showDialog(config.venue.name, [actualAddress || config.venue.city, 'The exact location will be shared by your hosts. Please contact the family for directions.']);
    dialogButton(body, 'Contact the Family', showContacts, true);
  });
  function showContacts() {
    const body = showDialog('A little help from our family', [config.host.name]);
    const phone = String(config.host.phone || '').replace(/[^+\d]/g, '');
    if (phone) {
      const link = el('a', 'button button-primary', 'Call the Family');
      link.href = `tel:${phone}`;
      body.append(link);
    }
    if (config.host.email) {
      const link = el('a', 'button button-outline', 'Email the Family');
      link.href = `mailto:${config.host.email}`;
      body.append(link);
    }
    if (!phone && !config.host.email) body.append(el('p', '', 'Please reply to the person who shared this invitation with you. Our families will be happy to help.'));
    dialogButton(body, 'Copy Celebration Details', async () => {
      const text = `${names}\n\n${events.map(event => { const venue = utils.resolveVenue(event, config); return `${event.title}: ${dateText(event.start)}, ${timeText(event.start)} · ${event.area}\n${[venue.name, venue.address, venue.city].filter(Boolean).join(', ')}`; }).join('\n\n')}`;
      toast(await copy(text) ? 'Celebration details copied' : 'Copy is unavailable in this browser.');
    });
  }
  const contactButton = $('#contact-button');
  contactButton.addEventListener('click', showContacts);
  const contactRoute = el('p', 'venue-location-note', String(config.host.phone || '').replace(/[^+\d]/g, '') ? 'Call the family for directions or a little help.' : String(config.host.email || '').trim() ? 'Email the family for directions or a little help.' : 'Reply to the person who shared this invitation for a little help.');
  contactButton.after(contactRoute);

  // RSVP is a warm, reviewable reply. No delivery is claimed before the guest sends it.
  const form = $('#rsvp-form');
  let draftTimer = 0;
  const guestSelect = $('#guest-count');
  const maxGuests = Math.min(30, Math.max(1, Math.floor(Number(config.rsvp.maxGuests) || 1)));
  for (let count = 1; count <= maxGuests; count++) {
    const option = el('option', '', String(count));
    option.value = String(count);
    guestSelect.append(option);
  }
  const stepper = guestSelect.closest('.select-wrap');
  stepper.classList.add('guest-stepper');
  const less = el('button', 'guest-step', '−');
  less.type = 'button';
  less.setAttribute('aria-label', 'Remove one guest');
  const more = el('button', 'guest-step', '+');
  more.type = 'button';
  more.setAttribute('aria-label', 'Add one guest');
  stepper.prepend(less);
  stepper.append(more);
  const guestHint = el('p', 'guest-count-hint', 'Including you');
  guestHint.id = 'guest-count-hint';
  guestSelect.setAttribute('aria-describedby', guestHint.id);
  stepper.after(guestHint);
  const summary = el('div', 'rsvp-summary');
  summary.setAttribute('role', 'status');
  summary.setAttribute('aria-live', 'polite');
  summary.setAttribute('aria-atomic', 'true');
  const summaryHeading = el('strong', 'rsvp-summary-title');
  const summaryDetail = el('span', 'rsvp-summary-detail');
  const summaryEvents = el('span', 'rsvp-summary-events');
  summary.append(summaryHeading, summaryDetail, summaryEvents);
  const submit = form.querySelector('[type="submit"]');
  submit.textContent = 'Review RSVP';
  submit.before(summary);
  const routeNote = el('p', 'rsvp-route-note', config.rsvp.whatsappNumber ? 'Review your reply, then send it to the family on WhatsApp.' : config.rsvp.email ? 'Review your reply, then send it to the family by email.' : 'Review your reply, then share it with the person who invited you.');
  submit.after(routeNote);
  const draftStatus = el('p', 'rsvp-route-note rsvp-draft-status');
  draftStatus.setAttribute('role', 'status');
  draftStatus.setAttribute('aria-live', 'polite');
  draftStatus.hidden = true;
  routeNote.after(draftStatus);
  if (String(config.rsvp.message || '').trim()) {
    const message = el('p', 'rsvp-host-note', config.rsvp.message);
    $('#rsvp-deadline').after(message);
  }
  function updateSummary() {
    const attending = $('#attendance').value === 'yes';
    const count = Math.max(1, Number(guestSelect.value) || 1);
    const selected = all('[name="events"]:checked').map(input => events.find(event => event.id === input.value)).filter(Boolean);
    less.disabled = !attending || count <= 1;
    more.disabled = !attending || count >= maxGuests;
    all('.event-option').forEach(label => label.classList.toggle('is-selected', label.querySelector('input').checked));
    summaryHeading.textContent = attending ? 'Your celebration plans' : 'With warm wishes';
    summaryDetail.textContent = attending ? `${count} ${count === 1 ? 'guest' : 'guests'} · ${selected.length} ${selected.length === 1 ? 'celebration' : 'celebrations'}` : 'Regretfully decline';
    summaryEvents.textContent = attending ? selected.length ? selected.map(event => event.title).join(' · ') : 'Choose at least one celebration above.' : 'Your message will be included in your reply.';
  }
  function setAttendance() {
    const attending = $('#attendance').value === 'yes';
    $('#attending-fields').hidden = !attending;
    all('#attending-fields input, #attending-fields select, #attending-fields button').forEach(node => { node.disabled = !attending; });
    updateSummary();
  }
  less.addEventListener('click', () => { guestSelect.value = String(Math.max(1, Number(guestSelect.value) - 1)); updateSummary(); queueDraftSave(); });
  more.addEventListener('click', () => { guestSelect.value = String(Math.min(maxGuests, Number(guestSelect.value) + 1)); updateSummary(); queueDraftSave(); });
  guestSelect.addEventListener('change', updateSummary);
  $('#rsvp-events').addEventListener('change', updateSummary);
  $('#attendance').addEventListener('change', setAttendance);
  let storedDraft = storage.get(storageKey + ':draft');
  if (storedDraft === null && storageKey !== legacyStorageKey) {
    const legacyDraft = storage.get(legacyStorageKey + ':draft');
    if (legacyDraft !== null) {
      storedDraft = legacyDraft;
      storage.set(storageKey + ':draft', legacyDraft);
    }
  }
  try {
    const saved = JSON.parse(storedDraft || 'null');
    if (saved) {
      $('#guest-name').value = saved.name || '';
      $('#attendance').value = saved.attendance === 'no' ? 'no' : 'yes';
      guestSelect.value = String(Math.max(1, Math.min(maxGuests, Number(saved.guests) || 1)));
      $('#guest-message').value = saved.message || '';
      if (Array.isArray(saved.events)) all('[name="events"]').forEach(input => { input.checked = saved.events.includes(input.value); });
      draftStatus.textContent = 'Your saved draft is ready to finish.';
      draftStatus.hidden = false;
    }
  } catch {}
  setAttendance();
  function readResponse() {
    const data = new FormData(form);
    return { name: String(data.get('name') || '').trim(), attendance: data.get('attendance'), guests: Number(data.get('guests') || 0), events: data.getAll('events'), message: String(data.get('message') || '').trim() };
  }
  function setDraftStatus(saved) {
    draftStatus.hidden = false;
    draftStatus.textContent = saved ? 'Draft saved on this device.' : 'Local saving is unavailable. You can still review and send your reply.';
  }
  function saveDraftNow() {
    clearTimeout(draftTimer);
    draftTimer = 0;
    const saved = storage.set(storageKey + ':draft', JSON.stringify(readResponse()));
    setDraftStatus(saved);
    return saved;
  }
  function queueDraftSave() {
    clearTimeout(draftTimer);
    draftStatus.hidden = false;
    if (draftStatus.textContent !== 'Saving draft…') draftStatus.textContent = 'Saving draft…';
    draftTimer = setTimeout(saveDraftNow, 500);
  }
  form.addEventListener('input', queueDraftSave);
  form.addEventListener('change', queueDraftSave);
  window.addEventListener('pagehide', () => { if (draftTimer) saveDraftNow(); });
  function showResponse(response, draftSaved = false) {
    const text = utils.responseText(response, config);
    const body = showDialog('Your reply, with love', ['Please review your response, then send it to the family.']);
    const review = el('dl', 'rsvp-review');
    const row = (label, value) => { const wrapper = el('div'); wrapper.append(el('dt', '', label), el('dd', '', value)); review.append(wrapper); };
    row('Your name', response.name);
    row('Your reply', response.attendance === 'yes' ? 'Joyfully accept' : 'Regretfully decline');
    if (response.attendance === 'yes') {
      row('Guests', String(response.guests));
      row('Celebrations', events.filter(event => response.events.includes(event.id)).map(event => event.title).join(', '));
    }
    body.append(review);
    if (response.message) body.append(el('blockquote', 'rsvp-review-message', response.message));
    const number = String(config.rsvp.whatsappNumber || '').replace(/\D/g, '');
    if (number) {
      const link = el('a', 'button button-primary', 'Send on WhatsApp');
      link.href = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
      link.target = '_blank';
      link.rel = 'noopener';
      body.append(link);
    } else if (config.rsvp.email) {
      const link = el('a', 'button button-primary', 'Send by Email');
      link.href = `mailto:${config.rsvp.email}?subject=${encodeURIComponent(`Wedding RSVP · ${names}`)}&body=${encodeURIComponent(text)}`;
      body.append(link);
    } else if (navigator.share) {
      dialogButton(body, 'Share Reply', async () => {
        try { await navigator.share({ title: `RSVP · ${names}`, text }); }
        catch (error) { if (error.name !== 'AbortError') toast('You can copy or save your reply below.'); }
      }, true);
    }
    const secondary = el('div', 'dialog-secondary-actions');
    dialogButton(secondary, 'Copy Reply', async () => toast(await copy(text) ? 'Reply copied — ready to send to your hosts' : 'Please use Save Reply instead.'), !number && !config.rsvp.email && !navigator.share);
    dialogButton(secondary, 'Save Reply', () => {
      download(text, `RSVP-${config.couple.first}-${config.couple.second}.txt`, 'text/plain;charset=utf-8');
      toast('Your reply file is prepared. Download requested.');
    });
    body.append(secondary);
    const edit = dialogButton(body, 'Edit My Reply', () => { dialog.close(); $('#guest-name').focus({ preventScroll: true }); });
    edit.classList.add('dialog-edit-reply');
    body.append(el('p', 'dialog-subtle', (draftSaved ? 'Your draft is saved on this device. ' : '') + 'Your response reaches the family when you send it through your chosen app.'));
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    clearTimeout(draftTimer);
    draftTimer = 0;
    const response = readResponse();
    const error = $('#form-error');
    error.hidden = true;
    if (!response.name) {
      error.textContent = 'Please enter your name.';
      error.hidden = false;
      $('#guest-name').focus();
      return;
    }
    if (response.attendance === 'yes' && !response.events.length) {
      error.textContent = 'Please select at least one celebration.';
      error.hidden = false;
      all('[name="events"]')[0]?.focus();
      return;
    }
    const draftSaved = storage.set(storageKey + ':draft', JSON.stringify(response));
    setDraftStatus(draftSaved);
    showResponse(response, draftSaved);
  });
  $('#share-invitation').addEventListener('click', async () => {
    const url = new URL(location.href);
    url.searchParams.delete('opened');
    url.hash = '';
    if (location.protocol === 'file:') { toast('Upload the template to your website to share its invitation link.'); return; }
    if (navigator.share) {
      try { await navigator.share({ title: `${names} · A wedding celebration`, text: 'With love and joy, we invite you to celebrate with us.', url: url.href }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    toast(await copy(url.href) ? 'Invitation link copied' : 'Copy the invitation address from your browser.');
  });

  // Original gentle synth ambience, always off until the guest enables it.
  let audioContext, audioElement, musicTimer, musicOn = false, chordIndex = 0, musicRequest = 0;
  const chords = [[196, 246.94, 293.66], [174.61, 220, 261.63], [164.81, 196, 246.94], [174.61, 220, 293.66]];
  function setMusicUI(on) {
    $('#music-control').setAttribute('aria-pressed', String(on));
    $('#music-control').setAttribute('aria-label', on ? 'Turn off gentle music' : 'Turn on gentle music');
  }
  function playChord() {
    if (!musicOn || !audioContext) return;
    const now = audioContext.currentTime, notes = chords[chordIndex++ % chords.length];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const start = now + index * .45;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.025, start + .8);
      gain.gain.exponentialRampToValueAtTime(.0001, start + 7.5);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + 8);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    });
    musicTimer = setTimeout(playChord, 8000);
  }
  async function startMusic() {
    const request = ++musicRequest;
    try {
      if (config.music.src) {
        audioElement ||= new Audio(config.music.src);
        audioElement.loop = true;
        audioElement.volume = .22;
        await audioElement.play();
      } else {
        const AudioAPI = window.AudioContext || window.webkitAudioContext;
        if (!AudioAPI) throw new Error('Audio unavailable');
        audioContext ||= new AudioAPI();
        await audioContext.resume();
      }
      if (request !== musicRequest) return;
      if (!guestOpen) { audioElement?.pause(); return; }
      musicOn = true;
      setMusicUI(true);
      if (!config.music.src) { clearTimeout(musicTimer); playChord(); }
    } catch { musicOn = false; setMusicUI(false); toast('Music is unavailable in this browser.'); }
  }
  function stopMusic() {
    musicRequest++;
    musicOn = false;
    clearTimeout(musicTimer);
    audioElement?.pause();
    if (audioContext?.state === 'running') audioContext.suspend();
    setMusicUI(false);
  }
  $('#music-control').addEventListener('click', () => musicOn ? stopMusic() : startMusic());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); });
  window.addEventListener('pagehide', stopMusic);
  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) {
      document.documentElement.classList.remove('js-reveal');
      all('.reveal').forEach(node => node.classList.add('is-revealed'));
    }
  });

  // entrance.js owns doors, focus, body sealing, remembered openings and main visibility.
  document.addEventListener('gulzar:opened', () => {
    guestOpen = true;
    $('#music-control').hidden = !config.music.enabled;
    observeSections();
    requestNavigationUpdate();
  });
  document.addEventListener('gulzar:closed', () => {
    guestOpen = false;
    navigation.hidden = true;
    $('#music-control').hidden = true;
    stopMusic();
  });
})();
