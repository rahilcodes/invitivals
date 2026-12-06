/* A single doorway travels from the invitation cover into the permanent hero. */
(() => {
  'use strict';
  const config = window.INVITATION_CONFIG;
  const entrance = document.querySelector('#entrance');
  const stage = document.querySelector('#gate-stage');
  const berth = document.querySelector('#gate-berth');
  const host = document.querySelector('#hero-frame-host');
  const main = document.querySelector('#invitation');
  const button = document.querySelector('#open-invitation');
  const status = document.querySelector('#entrance-status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const identity = String(config.invitationId || '').trim() || `${config.couple.first}:${config.couple.second}:${config.weddingDate}`;
  const key = `gulzar:${identity}:opened`;
  const legacyKey = `gulzar:${config.couple.first}:${config.couple.second}:${config.weddingDate}:opened`;
  let state = 'sealed';
  let generation = 0;
  let travel;
  let timers = [];
  let heroObserver;
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  const fire = name => document.dispatchEvent(new CustomEvent(name));
  const storage = {
    get() { try { const current = localStorage.getItem(key); if (current !== null) return current === 'yes'; const previous = localStorage.getItem(legacyKey); if (previous === 'yes') localStorage.setItem(key, previous); return previous === 'yes'; } catch { return false; } },
    remember() { try { localStorage.setItem(key, 'yes'); } catch {} }
  };

  // Keep the cover accessible until it is activated; the guest controls remain inert.
  main.inert = true;
  main.setAttribute('aria-hidden', 'true');
  stage.setAttribute('aria-hidden', 'true');
  stage.dataset.scene = 'persistent-doorway';

  function fitNames() {
    const names = document.querySelector('#couple-names');
    names.style.fontSize = '';
    names.classList.remove('is-long-name');
    const base = parseFloat(getComputedStyle(names).fontSize);
    const lines = [...names.querySelectorAll('[data-bind]')];
    const ratio = Math.max(1, ...lines.map(line => line.scrollWidth / Math.max(1, line.clientWidth)));
    if (ratio > 1.01) {
      const fitted = Math.max(24, base / ratio * .97);
      names.style.fontSize = `${fitted}px`;
      if (lines.some(line => line.scrollWidth > line.clientWidth + 1)) names.classList.add('is-long-name');
    }
  }

  const critical = [...stage.querySelectorAll('img')];
  // the cover appears whole and still; a slow picture never keeps it blank for more than 3 s
  const readyFallback = setTimeout(() => entrance.classList.add('is-ready'), 3000);
  const artworkReady = Promise.allSettled([
    ...critical.map(img => img.decode ? img.decode() : Promise.resolve()),
    document.fonts?.load('1em "Pinyon Script"'),
    document.fonts?.load('italic 1em "Cormorant Garamond"')
  ]).then(() => {
    entrance.classList.add('is-ready');
    clearTimeout(readyFallback);
    fitNames();
    return critical.every(img => img.complete && img.naturalWidth > 0);
  });

  // The script face can arrive after the first fit (a fast ?opened=1 dock, reduced motion): fit again then.
  document.fonts?.ready.then(() => requestAnimationFrame(fitNames));
  document.fonts?.addEventListener?.('loadingdone', () => requestAnimationFrame(fitNames));
  document.addEventListener('gulzar:fit', fitNames);
  window.addEventListener('load', () => setTimeout(fitNames, 60));

  function observeArchitecture() {
    heroObserver?.disconnect();
    if (!('IntersectionObserver' in window)) return;
    heroObserver = new IntersectionObserver(entries => {
      stage.classList.toggle('is-paused', !entries[0].isIntersecting);
    }, { threshold: 0 });
    heroObserver.observe(host);
  }

  function dock({ focus = true } = {}) {
    clearTimers();
    travel?.cancel();
    travel = undefined;
    // There is no clone: the very same image and its ornaments enter their final slot.
    host.prepend(stage);
    stage.removeAttribute('style');
    stage.classList.remove('is-travelling', 'is-resetting', 'is-paused');
    stage.classList.add('is-door-open', 'is-unsealing', 'is-settling', 'is-docked');
    main.classList.add('is-visible');
    main.inert = false;
    main.removeAttribute('aria-hidden');
    entrance.hidden = true;
    document.body.classList.remove('is-sealed', 'is-entering');
    document.body.classList.add('is-opened');
    fitNames();
    state = 'open';
    status.textContent = '';
    if (config.entrance.rememberOpening) storage.remember();
    fire('gulzar:opened');
    observeArchitecture();
    if (focus) document.querySelector('#couple-names').focus({ preventScroll: true });
  }

  async function cameraPush(token) {
    if (token !== generation || state !== 'opening') return;
    const target = host.getBoundingClientRect();
    const start = stage.getBoundingClientRect();
    // Both frames have the same aspect ratio, so only a uniform scale is needed.
    const scale = target.width / start.width;
    const dx = target.left - start.left;
    const dy = target.top - start.top;
    stage.classList.add('is-settling');
    entrance.classList.add('is-revealing');
    if (!stage.animate || reducedMotion.matches) { dock(); return; }
    travel = stage.animate([
      { transform: 'translate3d(0,0,0) scale(1)' },
      { transform: `translate3d(${dx}px,${dy}px,0) scale(${scale})` }
    ], { duration: 1400, easing: 'cubic-bezier(.2,.68,.18,1)', fill: 'forwards' });
    try { await travel.finished; } catch { return; }
    if (token === generation && state === 'opening') dock();
  }

  async function openInvitation() {
    if (state !== 'sealed') return;
    state = 'opening';
    const token = ++generation;
    button.disabled = true;
    // The guest's tap is the gesture that lets sound play: the door sound now, the song at the first slide.
    fire('gulzar:unlock');
    status.textContent = 'Preparing your invitation';
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.body.classList.add('is-entering');
    main.classList.add('is-visible');
    let readinessTimeout;
    const ready = await Promise.race([
      artworkReady,
      new Promise(resolve => { readinessTimeout = setTimeout(() => resolve(false), 2500); })
    ]);
    clearTimeout(readinessTimeout);
    if (token !== generation || state !== 'opening') return;
    // Slow or unavailable artwork receives a complete static route, never half a scene in motion.
    if (!ready) { dock(); return; }
    status.textContent = 'Opening your invitation';
    if (reducedMotion.matches) { dock(); return; }
    const rect = stage.getBoundingClientRect();
    // Lift this same scene above the cover before the cover recedes behind it.
    document.body.append(stage);
    stage.classList.add('is-travelling');
    stage.style.cssText = `left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;`;
    stage.classList.add('is-unsealing');
    entrance.classList.add('is-leaving');
    later(() => stage.classList.add('is-door-open'), 220);
    // The leaves swing for 2.3 s; the camera follows once they are most of the way open.
    later(() => cameraPush(token), 1900);
    // A backgrounded page or cancelled browser animation must never trap the guest.
    later(() => { if (state === 'opening' && token === generation) dock(); }, 5600);
  }

  function replay() {
    ++generation;
    clearTimers();
    travel?.cancel();
    travel = undefined;
    heroObserver?.disconnect();
    fire('gulzar:closed');
    state = 'sealed';
    document.body.classList.remove('is-opened', 'is-entering');
    document.body.classList.add('is-sealed');
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.inert = true;
    main.setAttribute('aria-hidden', 'true');
    main.classList.remove('is-visible');
    entrance.hidden = false;
    entrance.classList.add('is-resetting');
    entrance.classList.remove('is-leaving', 'is-revealing');
    stage.className = 'gate-stage is-resetting';
    stage.removeAttribute('style');
    berth.append(stage);
    button.disabled = false;
    status.textContent = '';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      stage.classList.remove('is-resetting');
      entrance.classList.remove('is-resetting');
    }));
    button.focus({ preventScroll: true });
  }

  button.addEventListener('click', openInvitation);
  document.querySelector('#replay-entrance')?.addEventListener('click', replay);
  // Resolve to a complete static composition if the viewport changes mid-flight.
  window.addEventListener('resize', () => { if (state === 'opening') { ++generation; dock(); } fitNames(); }, { passive: true });
  reducedMotion.addEventListener?.('change', () => { if (reducedMotion.matches && state === 'opening') { ++generation; dock(); } });
  document.addEventListener('visibilitychange', () => document.documentElement.classList.toggle('is-page-hidden', document.hidden));

  if (new URLSearchParams(location.search).get('opened') === '1' || (config.entrance.rememberOpening && storage.get())) {
    dock({ focus: false });
  }
})();
