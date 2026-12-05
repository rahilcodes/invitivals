/* Ambient music for the scroll. Browsers allow sound only inside a user gesture,
   so the opening tap primes (unlocks) the one audio element, and the track fades
   in as the doors give way to the invitation. If a browser still refuses, the
   button pulses and a note asks for a tap. One element, one instance: the button
   always mirrors the real state, scrolling never restarts the song, and the
   track pauses while the tab is hidden.
   Ishmeet & Sukhbir (2026-12-06), the music fix: the muted "unlock" play started at the opening tap could resolve
   AFTER the invitation had already asked for the song; its pause() then silenced the track (or left it playing
   muted) while the button showed it playing. Now, when the guest already wants music by the time the unlock resolves,
   it simply unmutes and fades in instead of pausing, and start() unmutes a track that is still muted. The page's
   track is also cut where the song ends (see tools/ishmeet-sukhbir-wedding.mjs), so the loop no longer waits through
   ten seconds of silence after the last note. */
import { el } from './util.js';
import { icon } from '../decor.js';

export function createMusic(cfg, { onBlocked } = {}) {
  if (!cfg || !cfg.enabled || !cfg.src) return { enabled: false, prime() {}, play() {}, pause() {}, show() {}, button: null };
  const audio = new Audio();
  audio.preload = 'none'; audio.src = cfg.src; audio.loop = !!cfg.loop && cfg.endAt == null;
  const target = cfg.volume == null ? 0.5 : cfg.volume;
  const startAt = cfg.startAt || 0;
  if (cfg.endAt != null) audio.addEventListener('timeupdate', () => { if (audio.currentTime >= cfg.endAt) { audio.currentTime = startAt; if (!cfg.loop) audio.pause(); } });
  let primed = false, wants = false, stopping = false, fade, failed = false;
  audio.addEventListener('error', () => { failed = true; reflect(); });

  const btn = el('button', { class: 'music', type: 'button', 'aria-label': 'Play music', 'aria-pressed': 'false' }, [
    icon('music', 'ico'), el('span', { class: 'bars', 'aria-hidden': 'true' }, [el('i'), el('i'), el('i')]),
  ]);
  const reflect = () => {
    const on = !audio.paused && !stopping;
    btn.classList.toggle('is-playing', on);
    btn.classList.toggle('is-inviting', !on && !failed);
    btn.classList.toggle('is-failed', failed);
    btn.setAttribute('aria-label', failed ? 'Music unavailable' : on ? 'Pause music' : 'Play music');
    btn.setAttribute('aria-pressed', String(on));
    btn.disabled = failed;
  };
  ['playing', 'pause', 'ended'].forEach((e) => audio.addEventListener(e, reflect));
  const fadeTo = (v, ms = 1600) => {
    clearInterval(fade);
    const from = audio.volume, t0 = performance.now();
    fade = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); try { audio.volume = from + (v - from) * k; } catch { /* iOS: read-only */ } if (k === 1) clearInterval(fade); }, 40);
  };
  const start = () => {
    if (failed) return;
    if (!audio.paused && !stopping) {                         // already playing (started on load or at the tap): never restart or dip it
      if (audio.muted) { audio.muted = false; fadeTo(target); }   // …but if it is still the muted unlock play, make it heard
      reflect(); return;
    }
    stopping = false; btn.classList.add('is-loading');
    try { audio.volume = 0; if (startAt && audio.readyState) audio.currentTime = Math.max(audio.currentTime, startAt); } catch { /* not seekable */ }
    audio.play().then(() => { btn.classList.remove('is-loading'); fadeTo(target); reflect(); })
      .catch(() => { btn.classList.remove('is-loading'); reflect(); if (wants && onBlocked) onBlocked(); });
  };
  const stop = () => { stopping = true; clearInterval(fade); try { audio.volume = 0; } catch {} audio.pause(); reflect(); };
  btn.addEventListener('click', () => { if (!audio.paused) { wants = false; stop(); } else { wants = true; start(); } });
  document.addEventListener('visibilitychange', () => { if (!wants) return; if (document.hidden) audio.pause(); else audio.play().catch(() => {}); });
  reflect();

  return {
    enabled: true, button: btn, audio,
    /* inside the opening tap: a muted play unlocks deferred playback on iOS and Android */
    prime() {
      if (primed) return; primed = true;
      audio.preload = 'auto'; audio.muted = true; audio.volume = 0;
      audio.play().then(() => {
        if (wants && !stopping) { audio.muted = false; fadeTo(target); reflect(); return; }   // music already asked for: keep it, never pause it
        audio.pause(); try { audio.currentTime = startAt; } catch {} audio.muted = false;
      }).catch(() => { audio.muted = false; });
    },
    play() { wants = true; start(); },
    /* on load: try to start at once; most phones refuse sound before a tap, and then the opening tap starts it */
    tryAutoplay() {
      if (failed || !audio.paused) return;
      audio.preload = 'auto'; try { audio.volume = 0; } catch {}
      audio.play().then(() => { wants = true; fadeTo(target); reflect(); }).catch(() => { /* blocked: the tap will start it */ });
    },
    pause() { if (!audio.paused) { wants = false; stop(); } },
    show() { document.body.appendChild(btn); requestAnimationFrame(() => btn.classList.add('is-shown')); },
  };
}
