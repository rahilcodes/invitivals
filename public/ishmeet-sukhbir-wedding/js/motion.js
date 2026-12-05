/* Motion: scroll reveals, a gentle parallax on the scenes, jasmine petals drifting
   down, a progress hairline. Never hijacks scrolling; with prefers-reduced-motion
   everything is simply shown. */
import { $$, reducedMotion, el } from './util.js';

export function initReveals(root = document) {
  const items = $$('[data-reveal]', root);
  const groups = new Map();
  items.forEach((n) => { const k = n.parentElement; const i = groups.get(k) || 0; n.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms'); groups.set(k, i + 1); });
  if (reducedMotion() || !('IntersectionObserver' in window)) { items.forEach((n) => n.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach((n) => io.observe(n));
}

export function initParallax() {
  if (reducedMotion()) return () => {};
  const els = $$('[data-parallax]').map((n) => ({ n, depth: parseFloat(n.dataset.parallax) || 0, top: 0, h: 0 }));
  const measure = () => {
    const y = scrollY;
    for (const p of els) { const prev = p.n.style.transform; p.n.style.transform = 'none'; const r = p.n.getBoundingClientRect(); p.top = r.top + y; p.h = r.height; p.n.style.transform = prev; }
  };
  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight, mid = y + vh / 2;
    for (const p of els) {
      if (p.top > y + vh * 1.5 || p.top + p.h < y - vh * 0.5) continue;
      p.n.style.transform = 'translate3d(0,' + (-(p.top + p.h / 2 - mid) * p.depth).toFixed(1) + 'px,0)';
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  measure(); frame();
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); frame(); });
  addEventListener('load', () => { measure(); frame(); });
  return () => { measure(); frame(); };
}

/* petals falling through a scene: few, slow, randomised once */
export function petalShower(n = 8) {
  const wrap = el('div', { class: 'petals', 'aria-hidden': 'true' });
  for (let i = 0; i < n; i++) {
    const x = (i * 37 + 11) % 100, d = 12 + (i * 7) % 9, delay = -((i * 2.3) % 14), s = 0.7 + ((i * 13) % 6) / 10;
    wrap.append(el('i', { class: 'petal' + (i % 3 === 0 ? ' petal--leaf' : ''), style: 'left:' + x + '%;--d:' + d + 's;--delay:' + delay + 's;--s:' + s }));
  }
  return wrap;
}

/* a hairline of sandstone tracking how far the guest has read */
export function initProgress() {
  const bar = el('div', { class: 'progress', 'aria-hidden': 'true' });
  document.body.appendChild(bar);
  const onScroll = () => { const max = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')'; };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  return onScroll;
}
