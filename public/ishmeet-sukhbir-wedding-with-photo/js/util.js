/* Small shared helpers: DOM building, dates in the wedding's time zone, the
   couple's order and initials, WhatsApp and share links, clipboard, a quiet toast. */

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of [].concat(children)) if (c != null && c !== false) node.append(c);
  return node;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── dates: every label is formed in the wedding's time zone, whatever the guest's clock ── */
export function makeWhen({ timeZone = 'Asia/Kolkata', locale = 'en-IN' } = {}) {
  const f = (d, opts) => new Intl.DateTimeFormat(locale, Object.assign({ timeZone }, opts)).format(d);
  const when = (iso) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (isNaN(d)) return null;
    const time = f(d, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?m\.?$/i, (m, ap) => ' ' + ap.toUpperCase() + 'M');
    const day = f(d, { day: 'numeric' });
    const o = { date: d, time, day, weekday: f(d, { weekday: 'long' }), weekdayShort: f(d, { weekday: 'short' }), month: f(d, { month: 'long' }), monthShort: f(d, { month: 'short' }), year: f(d, { year: 'numeric' }) };
    o.ordinal = day + (['th', 'st', 'nd', 'rd'][(day % 100 > 10 && day % 100 < 14) ? 0 : Math.min(day % 10, 4) % 4] || 'th');
    o.long = o.weekday + ', ' + o.day + ' ' + o.month + ' ' + o.year;
    o.longOrdinal = o.weekday + ', ' + o.ordinal + ' ' + o.month + ' ' + o.year;
    o.dayKey = f(d, { year: 'numeric', month: '2-digit', day: '2-digit' });
    return o;
  };
  when.dayState = (iso) => { const a = when(iso), b = when(new Date().toISOString()); return a.dayKey < b.dayKey ? 'past' : a.dayKey === b.dayKey ? 'today' : 'future'; };
  return when;
}

/* the couple in the order the hosting family writes them */
export const couple = (w, short = false) => {
  const g = short ? (w.couple.groom.short || w.couple.groom.first) : w.couple.groom.full;
  const b = short ? (w.couple.bride.short || w.couple.bride.first) : w.couple.bride.full;
  return w.couple.hostSide === 'bride' ? [b, g] : [g, b];
};
/* the emblem's initials: configured, or the first letters in host order */
export const initials = (w) => (w.couple.initials && w.couple.initials.length === 2) ? w.couple.initials : couple(w, true).map((n) => n.trim().charAt(0).toUpperCase());

export const whatsappLink = (number, text) => 'https://wa.me/' + String(number || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(text);

export async function shareInvite(text) {
  const url = location.origin + location.pathname;
  if (navigator.share) { try { await navigator.share({ title: document.title, text, url }); } catch { /* dismissed */ } return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
  try { const t = el('textarea', { readonly: true, style: 'position:fixed;opacity:0' }); t.value = text; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } catch { return false; }
}

let toastEl, toastTimer;
export function toast(msg, ms = 2600) {
  if (!toastEl) { toastEl = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(toastEl); }
  toastEl.textContent = msg;
  clearTimeout(toastTimer);
  requestAnimationFrame(() => toastEl.classList.add('is-on'));
  toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), ms);
}
