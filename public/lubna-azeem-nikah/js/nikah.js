/* Nikah of Lubna Kaiser & Sahebzada Mir Azeem Ali Khan (2026-12-05): opening, petals, reveal-on-scroll, scratch card,
   countdown, event carousel, Google Calendar / directions / copy address, Duas form. Plain script, no dependencies. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var body = document.body;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INVITATION = 'lubna-azeem-nikah';
  /* the wedding day in India time: the countdown runs to its first moment (the Nikah is after Namaz-e-Asar, a time
     that is not given as a clock time, so no hour is assumed) */
  var DAY_START = Date.parse('2026-12-24T00:00:00+05:30');
  var DAY_END = Date.parse('2026-12-25T00:00:00+05:30');
  /* no song has been supplied for this invitation; put a file name here (e.g. 'assets/music.mp3') to show the music
     button, which then starts in the guest's Tap to Open */
  var MUSIC = '';

  /* ------------------------------------------------------------ toast */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }

  /* ------------------------------------------------------------ music (only when a file is set) */
  var audio = null, audioBtn = null;
  function setupMusic() {
    if (!MUSIC) return;
    audio = new Audio(MUSIC);
    audio.loop = true; audio.preload = 'auto';
    audioBtn = document.createElement('button');
    audioBtn.type = 'button'; audioBtn.className = 'music-btn';
    audioBtn.setAttribute('aria-label', 'Play music'); audioBtn.setAttribute('aria-pressed', 'false');
    audioBtn.innerHTML = '<span aria-hidden="true">♪</span>';
    audioBtn.addEventListener('click', function () { if (audio.paused) playMusic(); else { audio.pause(); syncMusic(); } });
    audio.addEventListener('error', function () { audioBtn.hidden = true; });
    audio.addEventListener('play', syncMusic); audio.addEventListener('pause', syncMusic);
    document.body.appendChild(audioBtn);
  }
  function syncMusic() { if (!audioBtn) return; var on = !audio.paused; audioBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); audioBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); audioBtn.classList.toggle('is-on', on); }
  function playMusic() { if (!audio) return; var p = audio.play(); if (p && p.catch) p.catch(function () { syncMusic(); }); }
  setupMusic();

  /* ------------------------------------------------------------ opening */
  var cover = $('#cover'), opened = false;
  function openInvite() {
    if (opened) return; opened = true;
    playMusic();                                       // inside the guest's own tap, as browsers require
    body.classList.add('is-opening');
    window.scrollTo(0, 0);
    setTimeout(function () {
      body.classList.remove('is-closed');
      body.classList.add('is-open');
      startPetals();
      var main = $('#invite'); if (main) main.focus({ preventScroll: true });
    }, reduce ? 450 : 1750);
  }
  cover.addEventListener('click', openInvite);
  $('#openBtn').addEventListener('click', function (e) { e.stopPropagation(); openInvite(); });

  /* ------------------------------------------------------------ petals */
  function startPetals() {
    if (reduce) return;
    var box = $('#petals'), n = window.innerWidth < 600 ? 10 : 16;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('img');
      p.src = 'assets/petal.webp'; p.alt = ''; p.className = 'petal';
      p.style.left = (Math.random() * 100).toFixed(1) + 'vw';
      p.style.setProperty('--s', (12 + Math.random() * 12).toFixed(0) + 'px');
      p.style.setProperty('--d', (11 + Math.random() * 9).toFixed(1) + 's');
      p.style.setProperty('--w', (-Math.random() * 18).toFixed(1) + 's');
      p.style.setProperty('--x', ((Math.random() - .5) * 140).toFixed(0) + 'px');
      box.appendChild(p);
    }
  }
  function burst(x, y) {
    if (reduce) return;
    for (var i = 0; i < 14; i++) {
      var p = document.createElement('img');
      p.src = 'assets/petal.webp'; p.alt = ''; p.className = 'burst';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      var a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 110;
      p.style.setProperty('--bx', (Math.cos(a) * d).toFixed(0) + 'px');
      p.style.setProperty('--by', (Math.sin(a) * d + 40).toFixed(0) + 'px');
      p.style.setProperty('--br', ((Math.random() - .5) * 540).toFixed(0) + 'deg');
      document.body.appendChild(p);
      setTimeout(p.remove.bind(p), 1700);
    }
  }

  /* ------------------------------------------------------------ reveal on scroll */
  var rvs = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else rvs.forEach(function (el) { el.classList.add('in'); });

  /* ------------------------------------------------------------ scroll cue */
  var cue = $('#scrollCue');
  cue.addEventListener('click', function () { $('#couple').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
  window.addEventListener('scroll', function () { cue.classList.toggle('is-gone', window.scrollY > 90); }, { passive: true });

  /* ------------------------------------------------------------ scratch card */
  (function scratchCard() {
    var wrap = $('#scratch'), cv = $('#scratchFoil'), skip = $('#scratchSkip');
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, done = false, touched = false;
    var down = false, last = null, strokeLen = 0, strokes = 0;

    function paint() {
      var r = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.round(r.width * dpr); H = Math.round(r.height * dpr);
      cv.width = W; cv.height = H;
      ctx.globalCompositeOperation = 'source-over';
      // antique-gold foil
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#9c7432'); g.addColorStop(.28, '#e2c78b'); g.addColorStop(.5, '#b8914a');
      g.addColorStop(.72, '#e8d29e'); g.addColorStop(1, '#8f6a2c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // a faint lattice of eight-pointed stars, pressed into the foil
      var step = 46 * dpr;
      ctx.strokeStyle = 'rgba(92, 58, 16, .22)'; ctx.lineWidth = 1 * dpr;
      for (var y = step / 2; y < H + step; y += step) for (var x = step / 2; x < W + step; x += step) star(x, y, step * .32);
      // a maroon border inside the edge
      ctx.strokeStyle = 'rgba(86, 16, 32, .55)'; ctx.lineWidth = 1.5 * dpr;
      roundRect(9 * dpr, 9 * dpr, W - 18 * dpr, H - 18 * dpr, 10 * dpr); ctx.stroke();
      // the words
      ctx.fillStyle = '#561020'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + Math.round(Math.min(W * .06, 22 * dpr)) + 'px Cinzel, Georgia, serif';
      ctx.fillText('✦  SCRATCH HERE  ✦', W / 2, H * .36);
    }
    function star(cx, cy, r) {
      ctx.beginPath();
      for (var i = 0; i < 16; i++) {
        var a = Math.PI / 8 * i - Math.PI / 2, rr = i % 2 ? r * .55 : r;
        var px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.stroke();
    }
    function roundRect(x, y, w, h, r) {
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr, y: (e.clientY - r.top) * dpr }; }
    function scratchTo(p) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000'; ctx.globalAlpha = 1;   // a solid eraser (the foil's border colour is semi-transparent)
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(34 * dpr, H * .22);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x + .01, p.y); ctx.stroke();
      strokeLen += Math.hypot(p.x - last.x, p.y - last.y);
      last = p;
    }
    function cleared() {
      var d = ctx.getImageData(0, 0, W, H).data, n = 0, t = 0, stepPx = 4 * 6;   // every 6th pixel
      for (var i = 3; i < d.length; i += stepPx) { t++; if (d[i] < 40) n++; }
      return n / t;
    }
    function reveal() {
      if (done) return; done = true;
      wrap.classList.add('is-done');
      skip.disabled = true;
      var r = wrap.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2);
    }
    cv.addEventListener('pointerdown', function (e) {
      if (done) return;
      down = true; last = pos(e); strokeLen = 0;
      if (!touched) { touched = true; wrap.classList.add('is-touched'); }
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      scratchTo(pos(e)); e.preventDefault();
    });
    cv.addEventListener('pointermove', function (e) { if (!down || done) return; scratchTo(pos(e)); e.preventDefault(); });
    function up() {
      if (!down) return; down = false;
      if (strokeLen > W * .25) strokes++;              // a meaningful stroke: about a quarter of the card's width
      var c = cleared();
      if (c >= .5 || (strokes >= 3 && c >= .36)) reveal();   // about three or four strokes across the card
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
    skip.addEventListener('click', reveal);            // keyboard and screen-reader guests
    paint();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!touched && !done) paint(); });
    var rw = window.innerWidth;
    window.addEventListener('resize', function () {
      if (done || Math.abs(window.innerWidth - rw) < 2) return;   // the address bar changing height is not a resize
      rw = window.innerWidth; if (!touched) paint();
    });
  })();

  /* ------------------------------------------------------------ countdown */
  (function countdown() {
    var box = $('#countdown'), D = $('#cdD'), H = $('#cdH'), M = $('#cdM'), S = $('#cdS'), note = $('#cdNote');
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    function tick() {
      var now = Date.now(), left = DAY_START - now;
      if (left <= 0) {
        box.classList.add('cd-done');
        note.textContent = now < DAY_END ? 'Today is the blessed day · Insha Allah' : 'Alhamdulillah · JazakAllah Khair for your duas and blessings';
        return false;
      }
      var s = Math.floor(left / 1000);
      D.textContent = pad(Math.floor(s / 86400)); H.textContent = pad(Math.floor(s % 86400 / 3600));
      M.textContent = pad(Math.floor(s % 3600 / 60)); S.textContent = pad(s % 60);
      return true;
    }
    if (tick()) var t = setInterval(function () { if (!tick()) clearInterval(t); }, 1000);
  })();

  /* ------------------------------------------------------------ events: calendar, directions, copy */
  function gcal(ev) {
    var d = ev.dataset, dates;
    if (d.allday) {        // no clock time for the Nikah (after Namaz-e-Asar): an all-day entry on the day
      var n = new Date(Date.UTC(+d.allday.slice(0, 4), +d.allday.slice(4, 6) - 1, +d.allday.slice(6, 8) + 1));
      dates = d.allday + '/' + n.toISOString().slice(0, 10).replace(/-/g, '');
    } else dates = d.start + '/' + d.start;   // no end time was given: the entry starts and ends at the stated time
    var q = 'action=TEMPLATE&text=' + encodeURIComponent(d.title) + '&dates=' + dates + '&ctz=Asia%2FKolkata' +
      '&location=' + encodeURIComponent(d.address) + '&details=' + encodeURIComponent(d.details + '\nDirections: ' + d.map);
    return 'https://calendar.google.com/calendar/render?' + q;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var good = false; try { good = document.execCommand('copy'); } catch (_) {}
      ta.remove(); good ? ok() : fail();
    });
  }
  $$('.ev').forEach(function (ev) {
    $('[data-act="cal"]', ev).href = gcal(ev);
    $('[data-act="copy"]', ev).addEventListener('click', function () {
      var a = ev.dataset.address;
      copyText(a).then(function () { toast('Address copied'); }, function () { toast('Could not copy. The address is: ' + a); });
    });
  });

  /* ------------------------------------------------------------ carousel (phones and tablets) */
  (function carousel() {
    var track = $('#track'), cards = $$('.ev', track), dots = $$('.dot'), prev = $('#carPrev'), next = $('#carNext');
    function idx() {
      var c = track.scrollLeft + track.clientWidth / 2, best = 0, bd = Infinity;
      cards.forEach(function (el, i) { var m = el.offsetLeft + el.offsetWidth / 2, d = Math.abs(m - c); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    function go(i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      var el = cards[i];
      track.scrollTo({ left: el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    function sync() {
      var i = idx();
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      prev.disabled = i === 0; next.disabled = i === cards.length - 1;
    }
    var raf; track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    prev.addEventListener('click', function () { go(idx() - 1); });
    next.addEventListener('click', function () { go(idx() + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.dataset.i); }); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(idx() + 1); if (e.key === 'ArrowLeft') go(idx() - 1); });
    sync();
  })();

  /* ------------------------------------------------------------ Duas */
  (function duas() {
    var form = $('#duaForm'), send = $('#duaSend'), thanks = $('#duaThanks'), formErr = $('#formErr'), busy = false;
    var F = { name: [$('#duaName'), $('#errName'), 'Please enter your name.'],
              relation: [$('#duaRelation'), $('#errRelation'), 'Please tell us your relation to the family or the couple.'],
              message: [$('#duaMessage'), $('#errMessage'), 'Please write your Dua or blessing.'] };
    function setErr(k, msg) { F[k][1].textContent = msg || ''; F[k][0].closest('.field').classList.toggle('has-err', !!msg); F[k][0].setAttribute('aria-invalid', msg ? 'true' : 'false'); }
    Object.keys(F).forEach(function (k) { F[k][0].addEventListener('input', function () { setErr(k, ''); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      formErr.textContent = '';
      var v = {}, first = null;
      Object.keys(F).forEach(function (k) {
        v[k] = F[k][0].value.trim();
        var bad = v[k].length < (k === 'message' ? 3 : 2);
        setErr(k, bad ? F[k][2] : '');
        if (bad && !first) first = F[k][0];
      });
      if (first) { first.focus(); return; }
      busy = true; send.setAttribute('aria-busy', 'true'); send.textContent = 'Sending…';
      fetch('dua.php', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ invitation: INVITATION, name: v.name, relation: v.relation, message: v.message, website: form.website.value })
      }).then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j.status = r.status; return j; }); })
        .then(function (j) {
          if (j && j.ok) {
            form.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true });
            thanks.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
            var r = thanks.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 30);
          } else {
            if (j && j.field && F[j.field]) { setErr(j.field, j.error); F[j.field][0].focus(); }
            else formErr.textContent = (j && j.error) || 'Your Dua could not be sent just now. Please try again.';
          }
        })
        .catch(function () { formErr.textContent = 'Your Dua could not be sent. Please check your connection and try again.'; })
        .then(function () { busy = false; send.removeAttribute('aria-busy'); send.textContent = 'Send Your Dua'; });
    });
    $('#duaAgain').addEventListener('click', function () {
      form.reset(); Object.keys(F).forEach(function (k) { setErr(k, ''); });
      thanks.hidden = true; form.hidden = false; F.name[0].focus();
    });
  })();
})();
