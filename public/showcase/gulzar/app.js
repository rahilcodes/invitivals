/* Noor Basha & Noor e Ayen — the invitation inside the doors.
   Every name, date, venue and message comes from invitation-config.js. */
(() => {
  'use strict';
  const config = window.INVITATION_CONFIG;
  const utils = window.InvitationUtils;
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const names = `${config.couple.first} & ${config.couple.second}`;
  const events = Array.isArray(config.events) ? config.events : [];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = `gulzar:${config.invitationId || `${config.couple.first}:${config.couple.second}:${config.weddingDate}`}`;
  const formatter = options => new Intl.DateTimeFormat(config.locale || 'en-IN', { timeZone: config.timeZone || 'Asia/Kolkata', ...options });
  const dateText = value => formatter({ day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
  const timeText = value => formatter({ hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(value)).replace(/am|pm/g, match => match.toUpperCase());
  const weekdayText = value => formatter({ weekday: 'long' }).format(new Date(value));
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
      send: 'M20.5 3.5 3.5 10.2l6.3 2.3 2.3 6.3 8.4-15.3Z'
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
  function toast(message, duration = 3800) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('is-visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('is-visible'), duration);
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
      const field = el('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
      return copied;
    }
  }
  // Opens an outside app (WhatsApp, Maps, Google Calendar) from a real tap, so phones never block it.
  function openExternal(url) {
    const link = el('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.append(link);
    link.click();
    link.remove();
  }
  const dialog = $('#invitation-dialog');
  $('.dialog-close')?.addEventListener('click', () => dialog.close());

  /* ── Words: everything editable is bound from the configuration ── */
  all('[data-bind]').forEach(node => {
    const value = node.dataset.bind.split('.').reduce((object, key) => object?.[key], config);
    if (value !== undefined) node.textContent = value;
  });
  if (config.bismillah) $('#bismillah').textContent = config.bismillah;
  if (config.verse) { $('#verse-text').textContent = config.verse.text; $('#verse-source').textContent = `— ${config.verse.source} —`; }
  $('#closing-names').textContent = names;
  if (config.closingArabic) $('#closing-arabic').textContent = config.closingArabic;
  $('#brand-link').textContent = config.brand.name;
  $('#brand-link').href = utils.safeWebUrl(config.brand.url) || '#home';
  $('#hero-events-line').textContent = events.map(event => event.title).join(' & ');
  $('#hero-cities-line').textContent = [...new Set(events.map(event => utils.resolveVenue(event, config).city).filter(Boolean))].join(' · ');
  $('#celebrations-tagline').textContent = `${['One', 'Two', 'Three', 'Four', 'Five'][events.length - 1] || events.length} ${events.length === 1 ? 'moment' : 'moments'}. One beautiful beginning.`;
  document.title = `Nikah of ${names}`;
  if (!config.entrance.showPeacocks) all('.gate-peacock').forEach(node => { node.hidden = true; });

  // ?guest=Ahmed+Family (or ?g= / ?to=) greets the guest by name.
  try {
    const params = new URLSearchParams(location.search);
    const guest = (params.get('guest') || params.get('g') || params.get('to') || '').replace(/[<>&"']/g, '').trim().slice(0, 48);
    if (guest) { $('#guest-name-line').textContent = guest; $('#guest-line').hidden = false; }
  } catch {}

  // The couple's names arrive letter by letter once the doors have opened.
  all('#couple-names [data-bind]').forEach(line => {
    const text = line.textContent;
    line.setAttribute('aria-label', text);
    line.replaceChildren();
    let index = 0;
    for (const character of text) {
      const span = el('span', 'letter' + (character === ' ' ? ' space' : ''), character === ' ' ? ' ' : character);
      span.setAttribute('aria-hidden', 'true');
      span.style.setProperty('--i', String(index++));
      line.append(span);
    }
  });

  // 'Prince Function Hall, Ganjipet Road, Gadwal' — the town once, even when the address already names it.
  const placeText = venue => [venue.name, venue.address, String(venue.address || '').toLowerCase().includes(String(venue.city || '').toLowerCase()) ? '' : venue.city].filter(Boolean).join(', ');

  /* ── Calendar: Google Calendar links for each celebration, one .ics for all ── */
  function googleCalendarUrl(event) {
    const venue = utils.resolveVenue(event, config);
    const location = placeText(venue);
    const details = [event.description, event.hijri ? `${event.hijri}` : '', `${event.title} of ${names}.`].filter(Boolean).join('\n');
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${event.title} — ${names}`,
      dates: `${utils.utcStamp(event.start)}/${utils.utcStamp(event.end)}`,
      ctz: config.timeZone || 'Asia/Kolkata',
      details,
      location
    });
    return `https://calendar.google.com/calendar/render?${params}`;
  }
  function combinedCalendar(items, created = new Date()) {
    const calendars = items.map(item => utils.calendar(item, config, created));
    const header = calendars[0].slice(0, calendars[0].indexOf('BEGIN:VEVENT\r\n'));
    const entries = calendars.map(calendar => {
      const start = calendar.indexOf('BEGIN:VEVENT\r\n');
      const end = calendar.indexOf('END:VEVENT\r\n', start);
      return calendar.slice(start, end + 'END:VEVENT\r\n'.length);
    });
    return header + entries.join('') + 'END:VCALENDAR\r\n';
  }
  const mainEvent = events.find(event => event.id === 'nikah') || events[0];
  if (mainEvent) $('#save-date').href = googleCalendarUrl(mainEvent);
  else $('#save-date').hidden = true;

  /* ── The celebrations ── */
  events.forEach((event, index) => {
    const venue = utils.resolveVenue(event, config);
    const article = el('article', 'event event-card reveal');
    article.dataset.event = event.id;
    article.dataset.artwork = event.artwork;
    const image = el('img', 'event-illustration art');
    image.src = `assets/webp/${event.artwork}.webp`;
    image.alt = event.alt || '';
    image.loading = index ? 'lazy' : 'eager';
    image.decoding = 'async';
    image.width = 1536;
    image.height = event.artwork === 'walima-table' ? 768 : 1024;
    const art = el('div', 'event-art-wrap');
    art.append(image);
    const heading = el('h3', '', event.title);
    heading.id = `event-${event.id}`;
    article.setAttribute('aria-labelledby', heading.id);
    article.append(art, heading);
    if (event.hijri) article.append(el('p', 'event-hijri', event.hijri));
    if (event.description) article.append(el('p', 'event-description', event.description));
    const date = el('div', 'event-date-lockup');
    const day = el('time', 'event-day', formatter({ day: '2-digit' }).format(new Date(event.start)));
    day.dateTime = event.start;
    const dateWords = el('div', 'event-date-words');
    dateWords.append(el('span', 'event-weekday', weekdayText(event.start)), el('strong', 'event-month', formatter({ month: 'long', year: 'numeric' }).format(new Date(event.start))));
    date.append(day, dateWords);
    const timing = el('p', 'event-time-lines');
    const labels = Array.isArray(event.timeLabel) && event.timeLabel.length ? event.timeLabel : [`${event.title} · ${timeText(event.start)}`];
    labels.forEach(label => timing.append(el('span', '', label)));
    const location = el('p', 'event-area');
    location.append(icon('pin'), document.createTextNode([venue.name, venue.city].filter(Boolean).join(', ')));
    article.append(date, timing, location);
    if (venue.address) article.append(el('p', 'event-address', venue.address));
    const actions = el('div', 'event-actions');
    const mapUrl = utils.safeWebUrl(venue.mapUrl);
    if (mapUrl) {
      const map = el('a', 'button button-primary event-map');
      map.href = mapUrl;
      map.target = '_blank';
      map.rel = 'noopener noreferrer';
      map.setAttribute('aria-label', `View the ${event.title} venue on Google Maps`);
      map.append(icon('pin'), el('span', '', 'View location'));
      actions.append(map);
    }
    const calendar = el('a', 'button button-outline event-calendar');
    calendar.href = googleCalendarUrl(event);
    calendar.target = '_blank';
    calendar.rel = 'noopener noreferrer';
    calendar.setAttribute('aria-label', `Add the ${event.title} to Google Calendar`);
    calendar.append(icon('calendar'), el('span', '', 'Add to Google Calendar'));
    actions.append(calendar);
    article.append(actions);
    $('#events').append(article);
  });
  if (events.length) {
    const scheduleTools = el('div', 'schedule-tools reveal');
    const fullSchedule = el('button', 'button button-outline schedule-download');
    fullSchedule.type = 'button';
    fullSchedule.append(icon('calendar'), el('span', '', 'Add all events to calendar'));
    fullSchedule.addEventListener('click', () => {
      try {
        download(combinedCalendar(events), `${config.couple.first}-${config.couple.second}-Celebrations.ics`.replace(/\s+/g, ''), 'text/calendar;charset=utf-8');
        toast('Calendar file prepared — open it to add every celebration.');
      } catch { toast('The calendar could not be prepared.'); }
    });
    scheduleTools.append(fullSchedule, el('p', 'schedule-note', 'Works with Google, Apple & Outlook calendars'));
    $('#events').after(scheduleTools);
  }

  /* ── The venues: one card per place, each with its own exact map link ── */
  const venues = [];
  events.forEach(event => {
    const venue = utils.resolveVenue(event, config);
    const key = [venue.name, venue.city, venue.address].join('|');
    const existing = venues.find(item => item.key === key);
    if (existing) existing.events.push(event.title);
    else venues.push({ key, venue, events: [event.title] });
  });
  venues.forEach(({ venue, events: titles }) => {
    const card = el('div', 'venue-detail-card reveal');
    const marker = el('div', 'venue-marker');
    marker.setAttribute('aria-hidden', 'true');
    marker.append(icon('pin'));
    card.append(marker, el('p', 'venue-kicker', titles.join(' & ')), el('h3', 'venue-name', venue.name), el('p', 'city', venue.city));
    if (venue.address) card.append(el('p', 'venue-address', venue.address));
    const actions = el('div', 'venue-actions');
    const mapUrl = utils.safeWebUrl(venue.mapUrl);
    if (mapUrl) {
      const directions = el('a', 'button button-primary');
      directions.href = mapUrl;
      directions.target = '_blank';
      directions.rel = 'noopener noreferrer';
      directions.append(icon('pin'), el('span', '', 'Get Directions'));
      actions.append(directions);
    }
    if (venue.address) {
      const addressButton = el('button', 'button button-outline copy-address');
      addressButton.type = 'button';
      addressButton.append(icon('copy'), el('span', '', 'Copy Address'));
      addressButton.addEventListener('click', async () => {
        toast(await copy([venue.name, venue.address, venue.city].filter(Boolean).join('\n')) ? 'Venue address copied' : 'Copy is unavailable in this browser.');
      });
      actions.append(addressButton);
    }
    card.append(actions);
    if (!mapUrl) card.append(el('p', 'venue-location-note', 'The exact location will be shared by the family.'));
    $('#venues').append(card);
  });

  /* ── Blessings & du'as, sent on WhatsApp ── */
  const duas = config.duas || {};
  if (duas.arabic) $('#dua-arabic').textContent = duas.arabic;
  if (duas.transliteration) $('#dua-transliteration').textContent = duas.transliteration;
  const wishes = Array.isArray(duas.wishes) ? duas.wishes : [];
  wishes.forEach((wish, index) => {
    const label = el('label', 'dua-wish' + (index === 0 ? ' is-selected' : ''));
    const input = el('input');
    input.type = 'checkbox';
    input.name = 'dua';
    input.value = wish;
    input.checked = index === 0;
    label.append(input, el('span', '', wish));
    $('#dua-wishes').append(label);
  });
  function duaMessage() {
    const chosen = all('[name="dua"]:checked').map(input => input.value);
    return [duas.arabic, duas.transliteration, '', ...(chosen.length ? chosen : wishes.slice(0, 1)), '', `— with love, for ${names}`].filter(line => line !== undefined).join('\n');
  }
  function syncDua() {
    all('.dua-wish').forEach(label => label.classList.toggle('is-selected', label.querySelector('input').checked));
    $('#send-dua').href = `https://wa.me/?text=${encodeURIComponent(duaMessage())}`;
  }
  $('#dua-wishes').addEventListener('change', syncDua);
  syncDua();
  if (!wishes.length && !duas.arabic) $('#duas').hidden = true;

  /* ── RSVP: a name and a choice, straight to WhatsApp ── */
  const form = $('#rsvp-form');
  const number = String(config.rsvp?.whatsappNumber || '').replace(/\D/g, '');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const error = $('#form-error');
    error.hidden = true;
    const name = String(new FormData(form).get('name') || '').trim();
    if (!name) {
      error.textContent = 'Please enter your full name.';
      error.hidden = false;
      $('#guest-name').focus();
      return;
    }
    const attendance = form.querySelector('[name="attendance"]:checked')?.value === 'decline' ? 'Regretfully Decline' : 'Joyfully Accept';
    const text = `Hello, I am ${name}.\n\nMy RSVP response for the wedding invitation of ${names} is: ${attendance}.`;
    if (!number) {
      copy(text).then(copied => toast(copied ? 'Your reply is copied — send it to the family on WhatsApp.' : 'Please reply to the person who shared this invitation.'));
      return;
    }
    openExternal(`https://wa.me/${number}?text=${encodeURIComponent(text)}`);
    toast('Opening WhatsApp — send the message to complete your RSVP.', 5000);
  });

  /* ── Countdown to the Nikah, to the second ── */
  const countdownBlock = $('#countdown-block');
  const cells = { days: $('#days'), hours: $('#hours'), minutes: $('#minutes'), seconds: $('#seconds') };
  const target = new Date(config.weddingDate).valueOf();
  function setCell(cell, value) {
    const text = String(value).padStart(2, '0');
    if (cell.textContent === text) return;
    cell.textContent = text;
    if (!reduceMotion.matches) { cell.classList.remove('tick'); void cell.offsetWidth; cell.classList.add('tick'); }
  }
  let countdownTimer = 0;
  function updateCountdown() {
    const remaining = Math.max(0, target - Date.now());
    if (!Number.isFinite(target) || remaining === 0) {
      countdownBlock.classList.add('is-complete');
      $('#countdown').classList.add('is-complete');
      $('#countdown').setAttribute('aria-label', 'The blessed days are here');
      $('#countdown-caption').textContent = 'Alhamdulillah — the blessed days are here!';
      clearInterval(countdownTimer);
      return;
    }
    setCell(cells.days, Math.floor(remaining / 86400000));
    setCell(cells.hours, Math.floor(remaining / 3600000) % 24);
    setCell(cells.minutes, Math.floor(remaining / 60000) % 60);
    setCell(cells.seconds, Math.floor(remaining / 1000) % 60);
    $('#countdown').setAttribute('aria-label', `${Math.floor(remaining / 86400000)} days until the Nikah`);
    $('#countdown-caption').textContent = `Until the Nikah · ${config.weddingDateLabel || dateText(config.weddingDate)}`;
  }
  updateCountdown();
  countdownTimer = setInterval(updateCountdown, 1000);

  /* ── Scratch to reveal the date ── */
  (function scratchCard() {
    const card = $('#scratch-card'), canvas = $('#scratch-cover');
    if (!card || !canvas) return;
    $('#scratch-weekday').textContent = weekdayText(config.weddingDate);
    $('#scratch-date').textContent = config.weddingDateLabel || dateText(config.weddingDate);
    $('#scratch-time').textContent = timeText(config.weddingDate);
    $('#scratch-hijri').textContent = config.hijriLabel || '';
    const context = canvas.getContext('2d', { willReadFrequently: true });
    let width = 0, height = 0, scale = 1, active = false, revealed = false, last = null, moves = 0;
    function paintCover() {
      const bounds = card.getBoundingClientRect();
      if (!bounds.width) return;
      scale = Math.min(2, devicePixelRatio || 1);
      width = bounds.width; height = bounds.height;
      canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.globalCompositeOperation = 'source-over';
      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#c5a86a'); gradient.addColorStop(.42, '#e9d4a1'); gradient.addColorStop(.58, '#dcc085'); gradient.addColorStop(1, '#b4955a');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      for (let i = 0; i < width * height / 26; i++) {
        context.fillStyle = Math.random() > .5 ? 'rgba(255,246,224,.14)' : 'rgba(82,62,26,.09)';
        context.fillRect(Math.random() * width, Math.random() * height, 1.3, 1.3);
      }
      context.strokeStyle = 'rgba(255,247,226,.6)';
      context.lineWidth = 1;
      context.strokeRect(10.5, 10.5, width - 21, height - 21);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#1d4746';
      context.font = `400 ${Math.round(height * .44)}px "Pinyon Script", "URW Chancery L", cursive`;
      context.fillText(config.couple.initials || '', width / 2, height * .46);
      context.fillStyle = '#5a4523';
      context.font = `600 ${Math.max(11, Math.round(height * .075))}px "Cormorant Garamond", Georgia, serif`;
      try { context.letterSpacing = '.2em'; } catch {}
      context.fillText('SCRATCH TO REVEAL', width / 2, height * .83);
    }
    function point(event) {
      const bounds = canvas.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }
    function scratch(to) {
      context.globalCompositeOperation = 'destination-out';
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.lineWidth = Math.max(34, width * .17);
      context.beginPath();
      context.moveTo((last || to).x, (last || to).y);
      context.lineTo(to.x, to.y);
      context.stroke();
      context.beginPath();
      context.arc(to.x, to.y, context.lineWidth / 2, 0, Math.PI * 2);
      context.fill();
      context.globalCompositeOperation = 'source-over';
      last = to;
    }
    function cleared() {
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let empty = 0, total = 0;
      for (let i = 3; i < data.length; i += 4 * 7) { total++; if (data[i] < 40) empty++; }
      return total ? empty / total : 0;
    }
    function reveal() {
      if (revealed) return;
      revealed = true;
      card.classList.add('is-revealed');
      canvas.setAttribute('aria-hidden', 'true');
      $('#scratch-under').setAttribute('role', 'status');
    }
    // four or five deliberate strokes are enough: the rest of the cover fades away on its own
    function check() { if (!revealed && cleared() > .3) reveal(); }
    canvas.addEventListener('pointerdown', event => {
      if (revealed) return;
      event.preventDefault();
      active = true;
      last = null;
      card.classList.add('is-scratching');
      try { canvas.setPointerCapture(event.pointerId); } catch {}
      scratch(point(event));
    });
    canvas.addEventListener('pointermove', event => {
      if (!active || revealed) return;
      event.preventDefault();
      scratch(point(event));
      if (++moves % 5 === 0) check();
    });
    const stop = () => { if (!active) return; active = false; last = null; card.classList.remove('is-scratching'); check(); };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('lostpointercapture', stop);
    canvas.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); reveal(); } });
    canvas.tabIndex = 0;
    canvas.style.touchAction = 'none';
    const ready = document.fonts?.load ? Promise.all([document.fonts.load('1em "Pinyon Script"'), document.fonts.load('600 1em "Cormorant Garamond"')]).catch(() => {}) : Promise.resolve();
    ready.then(paintCover);
    window.addEventListener('resize', () => { if (!revealed && moves === 0) paintCover(); }, { passive: true });
    document.addEventListener('gulzar:opened', () => { if (!revealed && moves === 0) paintCover(); });
  })();

  /* ── Scroll cue, navigation, reveals ── */
  const scrollCue = $('#scroll-cue');
  function syncScrollCue() {
    if (scrollCue && scrollY > 70) scrollCue.classList.add('is-gone');
  }
  const navigation = el('nav', 'guest-nav');
  navigation.id = 'guest-navigation';
  navigation.setAttribute('aria-label', 'Invitation sections');
  navigation.hidden = true;
  const navigationItems = [['celebrations', 'Events'], ['venue', 'Venues'], ['rsvp', 'RSVP']];
  navigationItems.forEach(([id, label]) => {
    const link = el('a', '', label);
    link.href = `#${id}`;
    link.dataset.scrollTo = id;
    navigation.append(link);
  });
  document.body.append(navigation);
  function syncNavigation() {
    scrollFrame = 0;
    syncScrollCue();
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
  scrollCue?.setAttribute('data-scroll-to', 'welcome');
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-scroll-to]');
    if (!link) return;
    const targetNode = document.getElementById(link.dataset.scrollTo);
    if (!targetNode) return;
    event.preventDefault();
    targetNode.setAttribute('tabindex', '-1');
    targetNode.focus({ preventScroll: true });
    targetNode.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    try { history.replaceState(null, '', `#${targetNode.id}`); } catch {}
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
    }), { rootMargin: '0px 0px 40px 0px', threshold: .04 });
    all('.reveal:not(.is-revealed)').forEach(node => observer.observe(node));
  }
  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) {
      document.documentElement.classList.remove('js-reveal');
      all('.reveal').forEach(node => node.classList.add('is-revealed'));
    }
  });

  /* ── Share the invitation ── */
  $('#share-invitation').addEventListener('click', async () => {
    const url = new URL(location.href);
    url.searchParams.delete('opened');
    url.hash = '';
    if (location.protocol === 'file:') { toast('Upload the invitation to the website to share its link.'); return; }
    if (navigator.share) {
      try { await navigator.share({ title: `Nikah of ${names}`, text: `You are cordially invited to the Nikah ceremonies of ${names}.`, url: url.href }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    toast(await copy(url.href) ? 'Invitation link copied' : 'Copy the invitation address from your browser.');
  });

  /* ── Sound: the door as it opens, then the family's song from the first slide ── */
  const music = $('#music');
  const control = $('#music-control');
  const musicKey = `${storageKey}:music`;
  let musicOn = false, fadeFrame = 0, audioContext;
  const musicWanted = () => Boolean(config.music?.enabled && config.music?.src) && storage.get(musicKey) !== 'off';
  function setMusicUI(on, blocked = false) {
    control.setAttribute('aria-pressed', String(on));
    control.setAttribute('aria-label', on ? 'Pause the music' : 'Play the music');
    control.classList.toggle('needs-tap', blocked);
  }
  function fadeTo(volume, duration) {
    cancelAnimationFrame(fadeFrame);
    const from = music.volume, start = performance.now();
    const step = now => {
      const progress = Math.min(1, (now - start) / duration);
      music.volume = from + (volume - from) * (progress * (2 - progress));
      if (progress < 1) fadeFrame = requestAnimationFrame(step);
    };
    fadeFrame = requestAnimationFrame(step);
  }
  function doorSound() {
    try {
      const AudioAPI = window.AudioContext || window.webkitAudioContext;
      if (!AudioAPI) return;
      audioContext ||= new AudioAPI();
      audioContext.resume?.();
      const now = audioContext.currentTime;
      // a soft, low swell of air as the doors swing…
      const seconds = 2.4, buffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * seconds), audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      let lastSample = 0;
      for (let i = 0; i < data.length; i++) { lastSample = lastSample * .965 + (Math.random() * 2 - 1) * .035; data[i] = lastSample * 6; }
      const noise = audioContext.createBufferSource();
      noise.buffer = buffer;
      const filter = audioContext.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(140, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + 1.6);
      filter.frequency.exponentialRampToValueAtTime(220, now + seconds);
      filter.Q.value = 1.1;
      const swell = audioContext.createGain();
      swell.gain.setValueAtTime(0.0001, now);
      swell.gain.exponentialRampToValueAtTime(.22, now + 1.1);
      swell.gain.exponentialRampToValueAtTime(.0001, now + seconds);
      noise.connect(filter); filter.connect(swell); swell.connect(audioContext.destination);
      noise.start(now); noise.stop(now + seconds);
      // …and two soft bells as the courtyard opens.
      [[880, 1.5, .07], [1318.5, 1.62, .045], [659.3, 1.5, .035]].forEach(([frequency, at, peak]) => {
        const oscillator = audioContext.createOscillator(), gain = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, now + at);
        gain.gain.exponentialRampToValueAtTime(peak, now + at + .03);
        gain.gain.exponentialRampToValueAtTime(.0001, now + at + 2.2);
        oscillator.connect(gain); gain.connect(audioContext.destination);
        oscillator.start(now + at); oscillator.stop(now + at + 2.3);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      });
    } catch {}
  }
  // The tap on the door is the gesture that unlocks sound on phones: the song starts silently now…
  document.addEventListener('gulzar:unlock', () => {
    doorSound();
    if (!config.music?.enabled || !config.music?.src) return;
    music.volume = 0;
    music.play().catch(() => {});
  });
  // …and is heard from the first slide.
  async function startMusic(fromTap = false) {
    try {
      if (music.paused) await music.play();
      // The song is heard from its first note as the first slide appears; a later tap resumes where it paused.
      if (!fromTap) music.currentTime = 0;
      musicOn = true;
      fadeTo(Math.min(1, Number(config.music.volume) || .7), 1500);
      setMusicUI(true);
      storage.set(musicKey, 'on');
    } catch {
      musicOn = false;
      music.volume = 0;
      setMusicUI(false, true);
      toast('Tap the note to play the music', 5000);
    }
  }
  function stopMusic(remember = true) {
    cancelAnimationFrame(fadeFrame);
    musicOn = false;
    music.pause();
    setMusicUI(false);
    if (remember) storage.set(musicKey, 'off');
  }
  control.addEventListener('click', () => musicOn ? stopMusic() : startMusic(true));
  document.addEventListener('visibilitychange', () => {
    if (!musicOn) return;
    if (document.hidden) music.pause();
    else music.play().catch(() => {});
  });
  window.addEventListener('pagehide', () => { if (musicOn) music.pause(); });

  // entrance.js owns the doors, focus, body sealing and main visibility.
  document.addEventListener('gulzar:opened', () => {
    guestOpen = true;
    control.hidden = !config.music?.enabled;
    if (musicWanted()) startMusic();
    else { music.pause(); music.volume = 0; setMusicUI(false); }
    observeSections();
    requestNavigationUpdate();
  });
  document.addEventListener('gulzar:closed', () => {
    guestOpen = false;
    navigation.hidden = true;
    control.hidden = true;
    stopMusic(false);
  });
})();
