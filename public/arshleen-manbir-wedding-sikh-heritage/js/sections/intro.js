/* The opening film. The poster (the sealed doors) is on screen at once; a tap
   anywhere starts the film and, inside that same gesture, its soundtrack and the
   priming of the main music. The film plays muted for exactly
   config.intro.playSeconds (4 s; the supplied file is longer) while the
   soundtrack plays audibly, then both stop and the doors dissolve into the hero
   with no blank frame. Fallbacks dissolve the poster straight into the page: an
   error, no playback within a few seconds, reduced motion, or Skip. The film
   never loops and never replays. A refresh starts it again from frame zero. */
export const name = 'intro';

export function mount(root, ctx) {
  const { config, el, music } = ctx;
  const cfg = config.intro;
  if (!cfg || !cfg.video || !cfg.poster) return null;
  const html = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limit = Math.max(1, Number(cfg.playSeconds) || 4);

  const video = el('video', { class: 'intro__video', src: cfg.video, poster: cfg.poster, playsinline: true, muted: true, preload: 'auto', disablepictureinpicture: true, 'aria-hidden': 'true' });
  video.muted = true;
  const track = cfg.soundtrack ? new Audio() : null;
  if (track) { track.preload = 'auto'; track.src = cfg.soundtrack; track.volume = 1; }
  const skip = el('button', { class: 'intro__skip', type: 'button', text: cfg.skipLabel || 'Skip' });
  const wait = el('p', { class: 'intro__wait', 'aria-live': 'polite', text: cfg.loadingLabel || 'Opening' });
  const gate = el('button', { class: 'intro__gate', type: 'button', 'aria-label': cfg.tapLabel || 'Tap to open the invitation' });
  const node = el('div', { class: 'intro', role: 'dialog', 'aria-modal': 'true', 'aria-label': config.site.title }, [
    el('div', { class: 'intro__backdrop', 'aria-hidden': 'true', style: 'background-image:url("' + cfg.poster + '")' }),
    el('div', { class: 'intro__stage' }, [el('img', { class: 'intro__poster', src: cfg.poster, alt: '', decoding: 'async', fetchpriority: 'high' }), video]),
    el('span', { class: 'intro__bloom', 'aria-hidden': 'true' }, [el('span', { class: 'intro__tap', text: cfg.tapLabel || 'Tap to open' })]),
    gate, wait, skip,
  ]);
  root.prepend(node);
  html.classList.add('is-sealed');

  let opened = false, finished = false, playing = false, slowTimer = null, limitTimer = null, fade = null;
  const stopTrack = (quick) => {
    if (!track) return;
    clearInterval(fade);
    if (quick) { track.pause(); return; }
    const from = track.volume, t0 = performance.now();
    fade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 500); try { track.volume = from * (1 - k); } catch {} if (k === 1) { clearInterval(fade); track.pause(); } }, 40);
  };
  const reveal = (fast) => {
    if (opened) return;
    opened = true;
    clearTimeout(slowTimer); clearTimeout(limitTimer);
    try { video.pause(); } catch { /* nothing to stop */ }
    stopTrack(fast);
    node.classList.add('is-leaving', fast ? 'is-fast' : 'is-film');
    html.classList.remove('is-sealed');
    html.classList.add('is-open');
    if (ctx.onOpen) ctx.onOpen();                           // the main music starts here, at the hand-over
    setTimeout(() => node.remove(), fast ? 1000 : 1300);
  };
  const finish = () => { if (finished) return; finished = true; reveal(false); };
  const dissolve = () => { if (finished) return; finished = true; reveal(true); };

  gate.addEventListener('click', () => {
    gate.disabled = true;
    node.classList.add('is-playing');
    if (navigator.vibrate) navigator.vibrate(12);
    /* Arshleen & Manbir (4 Dec): the film's music starts HERE, inside the tap — iPhone and Android allow sound only within
       the gesture itself, so waiting for the film's first frame could leave it silent; the song is unlocked in the same tap
       and starts the moment the film hands over to the first slide (ctx.onOpen), so the two never overlap */
    if (track) { try { track.currentTime = 0; } catch {} const tp = track.play(); if (tp && tp.catch) tp.catch(() => { /* a silent opening is still an opening */ }); }
    if (music && music.prime) music.prime();
    if (reduced || video.error) { dissolve(); return; }
    video.addEventListener('playing', () => {
      playing = true;
      node.classList.remove('is-loading'); node.classList.add('is-rolling');
      if (track) { try { track.currentTime = 0; } catch {} if (track.paused) track.play().catch(() => {}); }   // in step with the first frame
      setTimeout(() => skip.classList.add('is-shown'), 900);
      limitTimer = setTimeout(finish, limit * 1000 + 60);  // the clock: exactly the configured seconds from the first frame
    }, { once: true });
    video.addEventListener('timeupdate', () => { if (video.currentTime >= limit) finish(); });
    video.addEventListener('ended', finish, { once: true });
    video.addEventListener('error', dissolve, { once: true });
    video.addEventListener('stalled', () => { if (!playing) dissolve(); }, { once: true });
    if (video.readyState < 3) node.classList.add('is-loading');
    try { video.currentTime = 0; } catch { /* first frame already */ }
    const p = video.play();
    if (p && p.catch) p.catch(dissolve);
    slowTimer = setTimeout(() => { if (!playing) dissolve(); }, 3500);
    setTimeout(() => reveal(true), 15000);
  }, { once: true });
  skip.addEventListener('click', dissolve);
  return node;
}
