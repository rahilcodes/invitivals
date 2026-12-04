/* Warm Wishes (Arshleen & Manbir, client 4 Dec 2026): one button straight into WhatsApp with the family's number
   and a greeting the guest can change before sending. No form, no sign-in. Written from config.wedding.wishes. */
import { heading, ruled, button } from '../../decor.js';
import { whatsappLink } from '../util.js';

export const name = 'wishes';

export function mount(root, ctx) {
  const { config, el } = ctx;
  const ws = config.wedding.wishes;
  if (!ws || !ws.whatsapp) return null;
  const node = el('section', { class: 'section wishes', id: name }, [
    heading(ws.heading || 'Warm Wishes', ws.sub || '', { eyebrow: ws.eyebrow || '' }),
    el('div', { class: 'wishes__wrap', 'data-reveal': true }, [ruled(el('div', { class: 'wishes__body' }, [
      ws.note ? el('p', { class: 'wishes__note', text: ws.note }) : null,
      button({ label: ws.label || 'Send Warm Wishes', icon: 'whatsapp', href: whatsappLink(ws.whatsapp, ws.message || ''), cls: 'btn--primary', attrs: { 'data-wa': ws.whatsapp } }),
      ws.hint ? el('p', { class: 'wishes__hint', text: ws.hint }) : null,
    ]), 'wishes__panel')]),
  ]);
  root.appendChild(node);
  return node;
}
