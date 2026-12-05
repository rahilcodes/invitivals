/* Our Memories: the couple's four photographs as framed prints in two rows; a tap opens each one whole in a
   viewer with previous / next, swipe, the arrow keys and Escape. Focus goes into the viewer and back to the print. */
import { h, reducedMotion } from './util.js';

export function Memories(photos, boxStyle) {
  const prints = photos.map((p, i) => h('button', { class: 'mem-print', type: 'button', style: { '--i': i }, 'aria-label': `View photo ${i + 1} of ${photos.length}: ${p.alt}`, onclick: () => open(i) },
    h('img', { src: p.src, alt: p.alt, loading: 'lazy', decoding: 'async', draggable: 'false', width: 600, height: 800 })));
  const grid = h('div', { class: 's hit mem-grid reveal', style: { ...boxStyle, zIndex: 5, '--d': '0.45s' } }, ...prints);

  let view = null, at = 0, back = null;
  const show = (i) => {
    at = (i + photos.length) % photos.length;
    const img = view.querySelector('.mem-full');
    img.classList.remove('in');
    img.src = photos[at].full; img.alt = photos[at].alt;
    view.querySelector('.mem-count').textContent = `${at + 1} / ${photos.length}`;
    const go = () => requestAnimationFrame(() => img.classList.add('in'));
    if (img.complete) go(); else img.onload = go;
  };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(at + 1);
    else if (e.key === 'ArrowLeft') show(at - 1);
    else if (e.key === 'Tab') { // keep focus inside the viewer
      const f = [...view.querySelectorAll('button')]; const k = f.indexOf(document.activeElement);
      e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  };
  function open(i) {
    if (view) return;
    back = prints[i];
    let x0 = null;
    view = h('div', { class: 'mem-view', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Our Memories' },
      h('img', { class: 'mem-full', alt: '', decoding: 'async', draggable: 'false' }),
      h('button', { class: 'mem-x', type: 'button', 'aria-label': 'Close', onclick: () => close() }, '×'),
      h('button', { class: 'mem-nav prev', type: 'button', 'aria-label': 'Previous photo', onclick: () => show(at - 1) }, h('i')),
      h('button', { class: 'mem-nav next', type: 'button', 'aria-label': 'Next photo', onclick: () => show(at + 1) }, h('i')),
      h('p', { class: 'mem-count', 'aria-live': 'polite' }));
    view.addEventListener('click', (e) => { if (e.target === view) close(); });
    view.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    view.addEventListener('touchend', (e) => {
      if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1));
    });
    document.body.append(view);
    document.addEventListener('keydown', onKey);
    show(i);
    requestAnimationFrame(() => view.classList.add('shown'));
    view.querySelector('.mem-x').focus({ preventScroll: true });
  }
  function close() {
    if (!view) return;
    const v = view; view = null;
    document.removeEventListener('keydown', onKey);
    v.classList.remove('shown');
    setTimeout(() => v.remove(), reducedMotion() ? 0 : 350);
    if (back) try { back.focus({ preventScroll: true }); } catch { /* gone */ }
  }
  return grid;
}
