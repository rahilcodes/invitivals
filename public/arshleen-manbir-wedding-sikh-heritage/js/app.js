/* Entry point. Composes the invitation from config.js in the order of
   config.sections, hands every section the same small toolkit, then wires the
   opening film, the page frame, the music, the menu, motion and share metadata. */
import { config } from '../config.js';
import { el, makeWhen, toast } from './util.js';
import { goldDefs, pageFrame } from '../decor.js';
import { createMusic } from './music.js';
import { createMenu } from './menu.js';
import { initReveals, initParallax, initProgress } from './motion.js';
import * as intro from './sections/intro.js';
import * as hero from './sections/hero.js';
import * as savethedate from './sections/savethedate.js';
import * as invitation from './sections/invitation.js';
import * as family from './sections/family.js';
import * as events from './sections/events.js';
import * as countdown from './sections/countdown.js';
import * as wishes from './sections/wishes.js';
import * as finale from './sections/finale.js';

const MODULES = { intro, hero, savethedate, invitation, family, events, countdown, wishes, finale };   // Arshleen & Manbir: no gallery, no RSVP (client); Warm Wishes on WhatsApp

/* ── names: fitted to one line each, the pair balanced to the smaller size ── */
export function fitText(node, { min = 26, step = 1, onFit } = {}) {
  const parent = node.parentElement;
  if (!parent) return () => {};
  const run = () => {
    node.style.fontSize = ''; node.classList.remove('is-wrapping');
    let size = parseFloat(getComputedStyle(node).fontSize);
    while (size - step >= min && node.scrollWidth > parent.clientWidth) { size -= step; node.style.fontSize = size + 'px'; }
    if (node.scrollWidth > parent.clientWidth) node.classList.add('is-wrapping');
    if (onFit) onFit(size);
  };
  run();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(run);
  const ro = new ResizeObserver(run); ro.observe(parent);
  return () => ro.disconnect();
}
export function coupleNames({ first, second, and = '&', size = 'xl', cls = '', style = '' } = {}) {
  const a = el('span', { class: 'names__name', text: first }), b = el('span', { class: 'names__name', text: second });
  const block = el('div', { class: 'names names--' + size + ' ' + cls, style: style || null, 'aria-label': first + ' ' + and + ' ' + second }, [a, el('span', { class: 'names__and', 'aria-hidden': 'true', text: and }), b]);
  const sizes = new Map(); let pending = 0;
  const balance = () => { pending = 0; if (sizes.size < 2) return; const s = Math.min(...sizes.values()); for (const n of [a, b]) if (!n.classList.contains('is-wrapping')) n.style.fontSize = s + 'px'; };
  const onFit = (n) => (s) => { sizes.set(n, s); if (!pending) pending = requestAnimationFrame(balance); };
  queueMicrotask(() => { fitText(a, { onFit: onFit(a) }); fitText(b, { onFit: onFit(b) }); });
  return block;
}

/* page title, description and share metadata from config */
function applyHead(site, w) {
  if (site.title) document.title = site.title;
  const meta = (sel, attr, value) => { if (!value) return; let m = document.head.querySelector(sel); if (!m) { m = document.createElement('meta'); m.setAttribute(attr[0], attr[1]); document.head.appendChild(m); } m.setAttribute('content', value); };
  meta('meta[name="description"]', ['name', 'description'], site.description);
  meta('meta[property="og:title"]', ['property', 'og:title'], site.title);
  meta('meta[property="og:description"]', ['property', 'og:description'], site.description);
  if (site.siteUrl) {
    meta('meta[property="og:url"]', ['property', 'og:url'], site.siteUrl);
    const og = document.head.querySelector('meta[property="og:image"]');
    if (og && !/^https?:/.test(og.content)) og.content = new URL(og.content, site.siteUrl).href;
  }
  if (w.invocation || (w.invitation && (w.invitation.quote || w.invitation.linesLang === 'pa'))) {
    const fam = (config.typography.gurmukhi || {}).family || 'Noto Serif Gurmukhi';
    document.head.appendChild(el('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(fam) + ':wght@500;600;700&display=swap' }));
    document.documentElement.style.setProperty('--font-gurmukhi', "'" + fam + "', serif");
  }
}

function boot() {
  const root = document.getElementById('app');
  if (!root) return;
  const w = config.wedding;
  const params = new URLSearchParams(location.search);
  const list = (w.events || []).filter((e) => e && e.name && e.enabled !== false && (!e.gate || params.has(e.gate)));
  const when = makeWhen(config.site);
  const music = createMusic(config.music, { onBlocked: () => toast(config.music.hint || 'Tap ♪ to play the music') });
  applyHead(config.site, w);
  if (music.tryAutoplay) music.tryAutoplay();        // Arshleen & Manbir (4 Dec): the song from the first slide where the browser allows
  root.appendChild(goldDefs());

  const order = (config.sections || []).filter((s) => s.enabled !== false).map((s) => s.key);
  const hasIntro = order.includes('intro') && config.intro && config.intro.video;
  let opened = false, remeasure;
  const ctx = { config, el, when, music, coupleNames, fitText, events: list };
  ctx.onOpen = () => {
    if (opened) return;
    opened = true;
    scrollTo(0, 0);
    music.show();
    music.play();                                  // the moment the first slide opens
    menu.show();
    initReveals();
    remeasure = initParallax();
    progress();
  };

  for (const key of order) {
    if (key === 'intro') continue;                 // mounted last so it sits above everything
    const mod = MODULES[key];
    if (mod && typeof mod.mount === 'function') mod.mount(root, ctx);
  }
  document.body.appendChild(pageFrame());
  const menu = createMenu(config, list);
  const progress = initProgress();
  if (hasIntro) intro.mount(root, ctx);
  else { document.documentElement.classList.add('is-open'); ctx.onOpen(); }
  addEventListener('load', () => { if (remeasure) remeasure(); });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
