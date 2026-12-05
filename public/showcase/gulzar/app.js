/* Noor Basha & Noor e Ayen — the invitation inside the doors (5 Dec 2026 rebuild).
   Every name, date, venue and message comes from invitation-config.js. entrance.js owns the doors;
   this file fills the scroll, runs its motion (words, letters, ink, reveals, parallax, the gold thread,
   petals) and wires every button: Google Calendar, maps, WhatsApp, copy, share and the music. */
(() => {
  'use strict';
  const config = window.INVITATION_CONFIG;
  const utils = window.InvitationUtils;
  const $ = selector => document.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const names = `${config.couple.first} & ${config.couple.second}`;
  const events = Array.isArray(config.events) ? config.events : [];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = `gulzar:${config.invitationId || `${config.couple.first}:${config.couple.second}:${config.weddingDate}`}`;
  const formatter = options => new Intl.DateTimeFormat(config.locale || 'en-IN', { timeZone: config.timeZone || 'Asia/Kolkata', ...options });
  const dateText = value => formatter({ day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(value));
  const timeText = value => formatter({ hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(value)).replace(/am|pm/gi, match => match.toUpperCase());
  const weekdayText = value => formatter({ weekday: 'long' }).format(new Date(value));
  // the calendar day in the invitation's own time zone, as a UTC midnight (never parsed from a locale string)
  const dayKey = value => { const parts = Object.fromEntries(formatter({ year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(value)).map(part => [part.type, part.value])); return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)); };
  const numberWords = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  let toastTimer, guestOpen = false;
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
  const iconPaths = {
    calendar: 'M7 3v4m10-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1ZM8 14h2m4 0h2m-8 3h2',
    pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    copy: 'M8 8h12v13H8V8ZM16 8V3H3v13h5',
    route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm12-10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8'
  };
  function icon(kind) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('guest-icon');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', iconPaths[kind] || iconPaths.calendar);
    svg.append(path);
    return svg;
  }
  // A real link, so a tap opens Google Calendar / Maps / WhatsApp at once, in a new tab or the app.
  function externalLink(className, href, kind, label, aria) {
    const link = el('a', className);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    if (aria) link.setAttribute('aria-label', aria);
    link.append(icon(kind), el('span', '', label));
    return link;
  }
  function toast(message, duration = 3800) {
    clearTimeout(toastTimer);
    $('#toast').textContent = message;
    $('#toast').classList.add('is-visible');
    toastTimer = setTimeout(() => $('#toast').classList.remove('is-visible'), duration);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const field = el('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.append(field);
      field.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      field.remove();
      return copied;
    }
  }

  /* ── Words: everything editable is bound from the configuration ── */
  all('[data-bind]').forEach(node => {
    const value = node.dataset.bind.split('.').reduce((object, key) => object?.[key], config);
    if (value !== undefined && value !== null && value !== '') node.textContent = value;
  });
  if (config.bismillah) $('#bismillah').textContent = config.bismillah;
  if (config.verse) { $('#verse-text').textContent = config.verse.text; $('#verse-source').textContent = config.verse.source; }
  const closingInk = all('#closing-names [data-ink]');
  closingInk[0].textContent = config.couple.first;
  closingInk[1].textContent = config.couple.second;
  if (config.closingArabic) $('#closing-arabic').textContent = config.closingArabic;
  $('#brand-link').textContent = config.brand.name;
  $('#brand-link').href = utils.safeWebUrl(config.brand.url) || '#home';
  $('#hero-events-line').textContent = events.map(event => event.title).join(' & ');
  $('#hero-cities-line').textContent = [...new Set(events.map(event => utils.resolveVenue(event, config).city).filter(Boolean))].join(' · ');
  $('#celebrations-tagline').textContent = `${numberWords[events.length] || events.length} ${events.length === 1 ? 'moment' : 'moments'}. One beautiful beginning.`;
  $('#bismillah').classList.add('shimmer');
  document.title = `Nikah of ${names}`;
  if (!config.entrance.showPeacocks) all('.gate-peacock, .closing-peacock').forEach(node => { node.hidden = true; });

  // ?guest=Ahmed+Family (or ?g= / ?to=) greets the guest by name.
  try {
    const params = new URLSearchParams(location.search);
    const guest = (params.get('guest') || params.get('g') || params.get('to') || '').replace(/[<>&"']/g, '').trim().slice(0, 48);
    if (guest) { $('#guest-name-line').textContent = guest; $('#guest-line').hidden = false; }
  } catch {}

  // The couple's names are written letter by letter, the second name following the first.
  (() => {
    let index = 0;
    all('#couple-names [data-bind]').forEach((line, lineIndex) => {
      const text = line.textContent;
      line.replaceChildren();
      const letters = el('span');
      letters.setAttribute('aria-hidden', 'true');
      if (lineIndex) index += 4;
      for (const character of text) {
        const span = el('span', 'letter' + (character === ' ' ? ' space' : ''), character === ' ' ? ' ' : character);
        span.style.setProperty('--i', String(index++));
        letters.append(span);
      }
      line.append(el('span', 'sr-only', text), letters);
    });
    // a soft gold glow once the last letter has landed
    document.addEventListener('gulzar:opened', () => {
      if (reduceMotion.matches) return;
      setTimeout(() => $('#couple-names').classList.add('is-written'), 550 + index * 50 + 900);
    }, { once: true });
  })();

  // 'Prince Function Hall, Ganjipet Road, Gadwal' — the town once, even when the address already names it.
  const placeText = venue => [venue.name, venue.address, String(venue.address || '').toLowerCase().includes(String(venue.city || '').toLowerCase()) ? '' : venue.city].filter(Boolean).join(', ');

  /* ── Calendar: a Google Calendar link for each celebration ── */
  function googleCalendarUrl(event) {
    const venue = utils.resolveVenue(event, config);
    const details = [event.description, event.hijri || '', `${event.title} of ${names}.`, location.protocol.startsWith('http') ? `Invitation: ${location.origin}${location.pathname}` : ''].filter(Boolean).join('\n');
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${event.title} — ${names}`,
      dates: `${utils.utcStamp(event.start)}/${utils.utcStamp(event.end)}`,
      ctz: config.timeZone || 'Asia/Kolkata',
      details,
      location: placeText(venue)
    });
    return `https://calendar.google.com/calendar/render?${params}`;
  }
  const mainEvent = events.find(event => event.id === 'nikah') || events[0];
  if (mainEvent) $('#save-date').href = googleCalendarUrl(mainEvent);
  else $('#save-date').closest('.action-stack').hidden = true;
  if (events.length < 2) $('#schedule-tools').hidden = true;

  /* ── The celebrations: an arch-topped card each, joined by the time between them ── */
  const artSizes = { 'nikah-pavilion': [960, 640, 1536], 'walima-table': [1000, 500, 1774] };
  events.forEach((event, index) => {
    if (index) {
      const previous = events[index - 1];
      const gap = Math.round((dayKey(event.start) - dayKey(previous.start)) / 86400000);
      const words = gap === 0 ? 'Later that day' : gap === 1 ? 'The very next day' : `${numberWords[gap] || gap} days later`;
      const bridge = el('p', 'event-bridge');
      bridge.append(el('span', '', words));
      bridge.dataset.reveal = 'fade';
      $('#events').append(bridge);
    }
    const venue = utils.resolveVenue(event, config);
    const article = el('article', 'event-card');
    article.id = `event-${event.id}-card`;
    article.dataset.event = event.id;
    article.dataset.reveal = 'up';
    const art = el('div', 'event-art');
    const image = el('img');
    const [width, height, full] = artSizes[event.artwork] || [1000, 667, 1536];
    image.src = `assets/webp/m/${event.artwork}.webp`;
    image.srcset = `assets/webp/m/${event.artwork}.webp ${width}w, assets/webp/${event.artwork}.webp ${full}w`;
    image.sizes = '(max-width:560px) 92vw, 520px';
    image.width = width; image.height = height;
    image.alt = event.alt || '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.dataset.parallax = '-.05';
    art.append(image);
    const heading = el('h3', 'event-title', event.title);
    heading.id = `event-${event.id}`;
    heading.dataset.ink = '';
    article.setAttribute('aria-labelledby', heading.id);
    article.append(art);
    if (event.hijri) { const hijri = el('p', 'event-kicker', event.hijri); hijri.dataset.split = 'letters'; article.append(hijri); }
    article.append(heading);
    if (event.description) { const text = el('p', 'event-description', event.description); text.dataset.split = 'words'; article.append(text); }
    const date = el('div', 'event-date');
    date.dataset.reveal = 'up';
    const dayNumber = Number(formatter({ day: 'numeric' }).format(new Date(event.start)));
    const day = el('time', 'event-day', String(dayNumber).padStart(2, '0'));
    day.dateTime = event.start;
    day.dataset.count = String(dayNumber);
    const words = el('div', 'event-date-words');
    words.append(el('span', 'event-weekday', weekdayText(event.start)), el('strong', 'event-month', formatter({ month: 'long', year: 'numeric' }).format(new Date(event.start))));
    date.append(day, words);
    const timing = el('ul', 'event-times');
    timing.dataset.reveal = 'up';
    const labels = Array.isArray(event.timeLabel) && event.timeLabel.length ? event.timeLabel : [`${event.title} · ${timeText(event.start)}`];
    labels.forEach(label => timing.append(el('li', '', label)));
    const place = el('p', 'event-place');
    place.dataset.reveal = 'up';
    place.append(icon('pin'), el('span', '', [venue.name, venue.city].filter(Boolean).join(', ')));
    const actions = el('div', 'event-actions');
    actions.dataset.reveal = 'up';
    const mapUrl = utils.safeWebUrl(venue.mapUrl);
    if (mapUrl) actions.append(externalLink('button button-primary event-map', mapUrl, 'pin', 'View Location', `Open the ${event.title} venue, ${venue.name}, in Google Maps`));
    actions.append(externalLink('button button-outline event-calendar', googleCalendarUrl(event), 'calendar', 'Add to Google Calendar', `Add the ${event.title} to Google Calendar`));
    article.append(date, timing, place, actions);
    $('#events').append(article);
  });

  /* ── The venues: one card per place, each with its own exact map link ── */
  const venues = [];
  events.forEach(event => {
    const venue = utils.resolveVenue(event, config);
    const key = [venue.name, venue.city, venue.address].join('|');
    const existing = venues.find(item => item.key === key);
    if (existing) existing.events.push(event.title);
    else venues.push({ key, venue, events: [event.title] });
  });
  venues.forEach(({ venue, events: titles }, index) => {
    const card = el('article', 'venue-card');
    card.dataset.reveal = 'up';
    card.style.setProperty('--d', `${index * .08}s`);
    const pin = el('span', 'venue-pin');
    pin.setAttribute('aria-hidden', 'true');
    pin.append(icon('pin'));
    const kicker = el('p', 'venue-kicker', titles.join(' & '));
    kicker.dataset.split = 'letters';
    const name = el('h3', 'venue-name', venue.name);
    name.dataset.split = 'words';
    card.append(pin, kicker, name);
    if (venue.city && !String(venue.name).toLowerCase().includes(String(venue.city).toLowerCase())) card.append(el('p', 'city', venue.city));
    if (venue.address) card.append(el('p', 'venue-address', venue.address));
    const actions = el('div', 'venue-actions');
    const mapUrl = utils.safeWebUrl(venue.mapUrl);
    if (mapUrl) actions.append(externalLink('button button-primary', mapUrl, 'route', 'Get Directions', `Directions to ${venue.name} in Google Maps`));
    if (venue.address) {
      const addressButton = el('button', 'button button-outline copy-address');
      addressButton.type = 'button';
      addressButton.append(icon('copy'), el('span', '', 'Copy Address'));
      addressButton.addEventListener('click', async () => {
        toast(await copy(placeText(venue)) ? `Address copied — ${venue.name}` : 'Copy is unavailable in this browser.');
      });
      actions.append(addressButton);
    }
    card.append(actions);
    if (!mapUrl) card.append(el('p', 'venue-note', 'The exact location will be shared by the family.'));
    $('#venues').append(card);
  });

  /* ── Blessings & du'as, sent on WhatsApp ── */
  const duas = config.duas || {};
  if (duas.arabic) $('#dua-arabic').textContent = duas.arabic;
  if (duas.transliteration) $('#dua-transliteration').textContent = duas.transliteration;
  const wishes = Array.isArray(duas.wishes) ? duas.wishes : [];
  wishes.forEach((wish, index) => {
    const label = el('label', 'dua-wish' + (index === 0 ? ' is-selected' : ''));
    label.dataset.reveal = index % 2 ? 'right' : 'left';
    label.style.setProperty('--d', `${index * .09}s`);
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

  /* ── RSVP: a name and a choice, straight to WhatsApp (the guest sends it there) ── */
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
    // A synchronous click on a real link inside the tap: phones open WhatsApp straight away.
    const link = el('a');
    link.href = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.append(link);
    link.click();
    link.remove();
    const button = form.querySelector('[type="submit"]').getBoundingClientRect();
    petals.burst(button.left + button.width / 2, button.top, 26);
    toast('WhatsApp is opening — tap send there to deliver your RSVP.', 5200);
  });

  /* ── The countdown to the Nikah; once it has passed, the time since, to the second ── */
  const target = new Date(config.weddingDate).valueOf();
  const passed = Number.isFinite(target) && Date.now() >= target;
  const weddingLabel = config.weddingDateLabel || dateText(config.weddingDate);
  if (passed) {
    $('#countdown-title').textContent = 'Alhamdulillah';
    $('#countdown-caption').textContent = `since the Nikah · ${weekdayText(config.weddingDate)}, ${weddingLabel}`;
  } else {
    $('#countdown-caption').textContent = `until the Nikah · ${weekdayText(config.weddingDate)}, ${weddingLabel}`;
  }
  const cells = { days: $('#days'), hours: $('#hours'), minutes: $('#minutes'), seconds: $('#seconds') };
  function setCell(cell, value) {
    const text = String(value).padStart(2, '0');
    if (cell.textContent === text) return;
    cell.textContent = text;
    if (guestOpen && !reduceMotion.matches) { cell.classList.remove('tick'); void cell.offsetWidth; cell.classList.add('tick'); }
  }
  function updateCountdown() {
    if (!Number.isFinite(target)) { $('#countdown-block').hidden = true; return; }
    const span = Math.abs(target - Date.now());
    const days = Math.floor(span / 86400000);
    setCell(cells.days, days);
    setCell(cells.hours, Math.floor(span / 3600000) % 24);
    setCell(cells.minutes, Math.floor(span / 60000) % 60);
    setCell(cells.seconds, Math.floor(span / 1000) % 60);
    $('#countdown').setAttribute('aria-label', Date.now() >= target ? `The Nikah was ${days} days ago` : `${days} days until the Nikah`);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ── Scratch to reveal the date: rub side to side (the page still scrolls), or tap the link ── */
  const scratch = (() => {
    const card = $('#scratch-card'), canvas = $('#scratch-cover');
    $('#scratch-weekday').textContent = weekdayText(config.weddingDate);
    $('#scratch-date').textContent = weddingLabel;
    $('#scratch-time').textContent = timeText(config.weddingDate);
    $('#scratch-hijri').textContent = config.hijriLabel || '';
    const context = canvas.getContext('2d', { willReadFrequently: true });
    let width = 0, height = 0, active = false, revealed = false, last = null, moves = 0, travelled = 0;
    function paintCover() {
      const bounds = card.getBoundingClientRect();
      if (!bounds.width || revealed) return;
      const scale = Math.min(2, devicePixelRatio || 1);
      width = bounds.width; height = bounds.height;
      canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.globalCompositeOperation = 'source-over';
      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#c5a86a'); gradient.addColorStop(.42, '#ecd8a6'); gradient.addColorStop(.58, '#dcc085'); gradient.addColorStop(1, '#b4955a');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      for (let i = 0; i < width * height / 26; i++) {
        context.fillStyle = Math.random() > .5 ? 'rgba(255,246,224,.14)' : 'rgba(82,62,26,.09)';
        context.fillRect(Math.random() * width, Math.random() * height, 1.3, 1.3);
      }
      context.strokeStyle = 'rgba(255,247,226,.65)';
      context.lineWidth = 1;
      context.strokeRect(10.5, 10.5, width - 21, height - 21);
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillStyle = '#1d4746';
      context.font = `400 ${Math.round(height * .42)}px "Pinyon Script", "URW Chancery L", cursive`;
      context.fillText(config.couple.initials || '', width / 2, height * .45);
      context.fillStyle = '#5a4523';
      context.font = `600 ${Math.max(11, Math.round(height * .072))}px "Cormorant Garamond", Georgia, serif`;
      try { context.letterSpacing = '.22em'; } catch {}
      context.fillText('RUB TO REVEAL THE DATE', width / 2, height * .83);
      try { context.letterSpacing = '0px'; } catch {}
    }
    const point = event => { const bounds = canvas.getBoundingClientRect(); return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }; };
    function stroke(to) {
      context.globalCompositeOperation = 'destination-out';
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.lineWidth = Math.max(36, width * .18);
      context.beginPath();
      context.moveTo((last || to).x, (last || to).y);
      context.lineTo(to.x, to.y);
      context.stroke();
      context.globalCompositeOperation = 'source-over';
      if (last) travelled += Math.hypot(to.x - last.x, to.y - last.y);
      last = to;
    }
    function cleared() {
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let empty = 0, total = 0;
      for (let i = 3; i < data.length; i += 4 * 9) { total++; if (data[i] < 40) empty++; }
      return total ? empty / total : 0;
    }
    function reveal() {
      if (revealed) return;
      revealed = true;
      card.classList.remove('is-scratching');
      card.classList.add('is-revealed');
      canvas.setAttribute('aria-hidden', 'true');
      $('#scratch-hint').classList.add('is-done');
      $('#scratch-under').setAttribute('role', 'status');
      const bounds = card.getBoundingClientRect();
      petals.burst(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, 34);
    }
    // about three side-to-side strokes are enough: the rest of the gold melts away on its own
    const check = () => { if (!revealed && (travelled > width * 2.6 || cleared() > .3)) reveal(); };
    canvas.addEventListener('pointerdown', event => {
      if (revealed || event.button > 0) return;
      active = true;
      last = null;
      card.classList.add('is-scratching');
      stroke(point(event));
    });
    canvas.addEventListener('pointermove', event => {
      if (!active || revealed) return;
      stroke(point(event));
      if (++moves % 6 === 0) check();
    });
    // a vertical swipe belongs to the page: the browser cancels the stroke and scrolls
    const stop = () => { if (!active) return; active = false; last = null; card.classList.remove('is-scratching'); check(); };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => canvas.addEventListener(type, stop));
    $('#scratch-reveal').addEventListener('click', reveal);
    const ready = document.fonts?.load ? Promise.all([document.fonts.load('1em "Pinyon Script"'), document.fonts.load('600 1em "Cormorant Garamond"')]).catch(() => {}) : Promise.resolve();
    ready.then(paintCover);
    let lastWidth = 0;
    window.addEventListener('resize', () => { const w = card.getBoundingClientRect().width; if (!revealed && travelled === 0 && Math.abs(w - lastWidth) > 1) { lastWidth = w; paintCover(); } }, { passive: true });
    document.addEventListener('gulzar:opened', () => { if (!revealed && travelled === 0) paintCover(); });
    return { reveal };
  })();

  /* ── Petals: a few drift down the whole way; a handful burst when the date appears or an RSVP is sent ── */
  const petals = (() => {
    const canvas = $('#petals');
    const context = canvas.getContext('2d');
    const colours = ['#e8a79d', '#d98b83', '#f2c6b7', '#ead39f', '#f5dad0', '#c97c78'];
    let width = 0, height = 0, list = [], frame = 0, ambient = false, previous = 0;
    function size() {
      const scale = Math.min(1.5, devicePixelRatio || 1);
      width = innerWidth; height = innerHeight;
      canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
    }
    const target = () => (width < 600 ? 9 : 15);
    function petal(burst, x, y) {
      return {
        x: burst ? x : Math.random() * width,
        y: burst ? y : -20 - Math.random() * 40,
        r: 4.5 + Math.random() * 5.5,
        vx: burst ? (Math.random() - .5) * 7 : (Math.random() - .5) * .35,
        vy: burst ? -2.5 - Math.random() * 4.5 : .45 + Math.random() * .55,
        a: Math.random() * 6.28, va: (Math.random() - .5) * .06,
        sw: Math.random() * 6.28, vs: .02 + Math.random() * .03,
        colour: colours[Math.floor(Math.random() * colours.length)],
        alpha: burst ? 1 : .55 + Math.random() * .3, burst
      };
    }
    function draw(p) {
      context.save();
      context.translate(p.x, p.y);
      context.rotate(p.a);
      context.scale(1, .35 + Math.abs(Math.cos(p.sw)) * .65);
      context.globalAlpha = p.alpha;
      context.fillStyle = p.colour;
      context.beginPath();
      context.moveTo(0, -p.r);
      context.bezierCurveTo(p.r * .95, -p.r * .55, p.r * .7, p.r * .75, 0, p.r);
      context.bezierCurveTo(-p.r * .7, p.r * .75, -p.r * .95, -p.r * .55, 0, -p.r);
      context.fill();
      context.restore();
    }
    function tick(now) {
      const step = Math.min(3, (now - (previous || now)) / 16.7 || 1);
      previous = now;
      context.clearRect(0, 0, width, height);
      if (ambient && list.filter(p => !p.burst).length < target() && Math.random() < .03 * step) list.push(petal(false));
      list = list.filter(p => {
        p.sw += p.vs * step; p.a += p.va * step;
        if (p.burst) { p.vy += .12 * step; p.vx *= .985; p.alpha -= .006 * step; }
        p.x += (p.vx + Math.sin(p.sw) * (p.burst ? .2 : .45)) * step;
        p.y += p.vy * step;
        draw(p);
        return p.y < height + 30 && p.alpha > 0 && p.x > -40 && p.x < width + 40;
      });
      frame = list.length || ambient ? requestAnimationFrame(tick) : 0;
      if (!frame) context.clearRect(0, 0, width, height);
    }
    const run = () => { if (!frame && !document.hidden) { previous = 0; frame = requestAnimationFrame(tick); } };
    size();
    window.addEventListener('resize', size, { passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else if (ambient || list.length) run(); });
    return {
      start() { if (reduceMotion.matches) return; ambient = true; for (let i = 0; i < 4; i++) { const p = petal(false); p.y = Math.random() * height * .6; list.push(p); } run(); },
      stop() { ambient = false; },
      burst(x, y, count = 24) { if (reduceMotion.matches) return; for (let i = 0; i < count; i++) list.push(petal(true, x, y)); run(); }
    };
  })();

  /* ── Motion: split words and letters, reveal on scroll, parallax, the gold thread, count-ups ── */
  const motion = !reduceMotion.matches && 'IntersectionObserver' in window;
  function split(node) {
    const mode = node.dataset.split;
    const text = node.textContent.trim().replace(/\s+/g, ' ');
    node.replaceChildren();
    let index = 0;
    if (mode === 'letters') {
      node.append(el('span', 'sr-only', text));
      const holder = el('span');
      holder.setAttribute('aria-hidden', 'true');
      text.split(' ').forEach((word, wordIndex) => {
        if (wordIndex) holder.append(' ');
        const group = el('span');
        group.style.whiteSpace = 'nowrap';
        for (const character of word) { const letter = el('span', 'w', character); letter.style.setProperty('--i', String(index++)); group.append(letter); }
        holder.append(group);
        index++;
      });
      node.append(holder);
    } else {
      text.split(' ').forEach((word, wordIndex) => {
        if (wordIndex) node.append(' ');
        const span = el('span', 'w', word);
        span.style.setProperty('--i', String(index++));
        node.append(span);
      });
    }
  }
  all('[data-split]').forEach(split);

  function countUp(node) {
    const end = Number(node.dataset.count);
    if (!Number.isFinite(end) || !motion) return;
    const start = performance.now(), duration = 1100;
    const step = now => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      node.textContent = String(Math.round(end * (1 - Math.pow(1 - progress, 3)))).padStart(2, '0');
      if (progress < 1) requestAnimationFrame(step);
    };
    node.textContent = '00';
    requestAnimationFrame(step);
  }
  const revealSelector = '[data-reveal],[data-split],[data-ink]';
  let revealObserver, shimmerObserver;
  // Ink names and drawn flourishes start fully clipped, and an observer never sees a clipped-away
  // element intersect: those are watched through their parent, which reveals them when it arrives.
  const watched = new Map();
  const watchTarget = node => (node.matches('[data-ink],[data-reveal=draw]') ? node.parentElement : node);
  function reveal(node) {
    if (node.classList.contains('is-in')) return;
    node.classList.add('is-in');
    all('[data-count]', node).forEach(countUp);
  }
  function startMotion() {
    if (!motion) { all(revealSelector).forEach(node => node.classList.add('is-in')); return; }
    document.documentElement.classList.add('js-motion');
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      (watched.get(entry.target) || []).forEach(reveal);
      watched.delete(entry.target);
      revealObserver.unobserve(entry.target);
    }), { rootMargin: '0px 0px -3% 0px', threshold: 0 });
    all(revealSelector).forEach(node => {
      // anything already above the screen (a deep link, a reload half-way down) is shown at once
      if (node.getBoundingClientRect().bottom < 0) { node.classList.add('is-in'); return; }
      const target = watchTarget(node);
      if (!watched.has(target)) { watched.set(target, []); revealObserver.observe(target); }
      watched.get(target).push(node);
    });
    shimmerObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-onscreen', entry.isIntersecting)));
    all('.shimmer').forEach(node => shimmerObserver.observe(node));
  }

  // One frame per scroll: read every position first, then write — the page never stutters.
  const parallax = all('[data-parallax]');
  const threads = all('[data-progress]');
  const progressBar = $('#scroll-progress');
  let scrollFrame = 0;
  function onFrame() {
    scrollFrame = 0;
    const viewport = innerHeight;
    const reads = parallax.map(node => node.getBoundingClientRect());
    const threadReads = threads.map(node => node.getBoundingClientRect());
    const scrollable = document.documentElement.scrollHeight - viewport;
    if (motion) {
      parallax.forEach((node, index) => {
        const rect = reads[index];
        if (rect.bottom < -200 || rect.top > viewport + 200) return;
        const offset = Math.max(-70, Math.min(70, (rect.top + rect.height / 2 - viewport / 2) * Number(node.dataset.parallax)));
        node.style.setProperty('--py', `${offset.toFixed(1)}px`);
      });
      threads.forEach((node, index) => {
        const rect = threadReads[index];
        const progress = Math.max(0, Math.min(1, (viewport * .94 - rect.top) / (rect.height + viewport * .22)));
        node.style.setProperty('--p', progress.toFixed(3));
      });
    }
    progressBar.style.setProperty('--sp', scrollable > 0 ? Math.min(1, scrollY / scrollable).toFixed(4) : '0');
    syncNavigation();
  }
  const requestFrame = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(onFrame); };
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', requestFrame, { passive: true });

  /* ── Scroll cue and the section bar ── */
  const scrollCue = $('#scroll-cue');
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
    if (scrollCue && scrollY > 70) scrollCue.classList.add('is-gone');
    const hero = $('#home');
    const editing = document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]), textarea, select');
    const visible = guestOpen && !editing && hero.getBoundingClientRect().bottom <= 0;
    navigation.hidden = !visible;
    if (!visible) return;
    let active = navigationItems[0][0];
    navigationItems.forEach(([id]) => { if ($(`#${id}`).getBoundingClientRect().top < innerHeight * .45) active = id; });
    [...navigation.children].forEach(link => {
      if (link.dataset.scrollTo === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  document.addEventListener('focusin', requestFrame);
  document.addEventListener('focusout', requestFrame);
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
    const from = music.volume, start = performance.now(), to = Math.max(0, Math.min(1, volume));
    const step = now => {
      // the first frame can carry a timestamp a hair before `start`: never a negative volume
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      music.volume = Math.max(0, Math.min(1, from + (to - from) * (progress * (2 - progress))));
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
      // …and soft bells as the courtyard opens.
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
      if (!fromTap) music.currentTime = 0;
      musicOn = true;
      fadeTo(Number(config.music.volume) || .7, 1500);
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
  // the names are fitted to the arch again once their script face is certainly in place
  const fit = () => document.dispatchEvent(new CustomEvent('gulzar:fit'));
  document.fonts?.load('1em "Pinyon Script"').then(() => requestAnimationFrame(fit)).catch(() => {});
  document.addEventListener('gulzar:opened', () => {
    guestOpen = true;
    requestAnimationFrame(fit);
    setTimeout(fit, 700);
    control.hidden = !config.music?.enabled;
    if (musicWanted()) startMusic();
    else { music.pause(); music.volume = 0; setMusicUI(false); }
    startMotion();
    petals.start();
    requestFrame();
  });
  document.addEventListener('gulzar:closed', () => {
    guestOpen = false;
    navigation.hidden = true;
    control.hidden = true;
    petals.stop();
    stopMusic(false);
  });
  window.GULZAR = { revealDate: () => scratch.reveal() };
})();
