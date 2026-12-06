/* QuickMenu: a Khanda seal beside the music button opens a sheet of the
   invitation's chapters, with share, calendar files and the map at hand. Only
   chapters that exist on the page are listed. */
import { el, $, $$, shareInvite, couple } from './util.js';
import { icon, khanda } from '../decor.js';
import { calendarLink, calendarAllLink } from './calendar.js';

export function createMenu(config, events) {
  const w = config.wedding, m = w.menu || {};
  const main = events.find((e) => e.main) || events[0];
  const names = Object.assign({ invitation: 'Invitation', family: 'Families', events: 'Celebrations', countdown: 'Countdown', wishes: 'Warm Wishes', finale: 'Blessings' }, m.chapters);
  const A = Object.assign({ share: 'Share', all: 'All events', map: 'Map', top: 'Top' }, m.actions);
  const order = ['invitation', 'family', 'savethedate', 'events', ...events.map((e) => e.id), 'countdown', 'wishes', 'rsvp', 'finale'];
  const links = order.filter((id) => document.getElementById(id)).map((id) => [id, names[id] || (events.find((e) => e.id === id) || {}).menu || id]);

  const btn = el('button', { class: 'menu-btn', type: 'button', 'aria-label': m.label || 'Open invitation menu', 'aria-expanded': 'false' }, [khanda('menu-khanda')]);
  const closeBtn = el('button', { class: 'sheet__close', type: 'button', 'aria-label': 'Close menu', html: '&times;' });
  const sheet = el('div', { class: 'sheet', hidden: true, role: 'dialog', 'aria-label': 'Invitation menu' }, [
    el('div', { class: 'sheet__card' }, [
      khanda('sheet__khanda'),
      el('p', { class: 'eyebrow', text: couple(w, true).join(' & ') }),
      el('nav', { class: 'sheet__links' }, links.map(([id, label]) => el('a', { href: '#' + id, text: label }))),
      el('div', { class: 'sheet__actions' }, [
        el('button', { type: 'button', class: 'js-share', onclick: () => shareInvite(config.site.shareText) }, [icon('send', 'ico ico-xs'), A.share]),
        main ? calendarLink(w, main, { label: main.menu || main.name, cls: 'sheet__act', tz: config.site.timeZone }) : null,
        events.length > 1 ? calendarAllLink(w, events, { label: A.all, cls: 'sheet__act' }) : null,
        main && main.maps ? el('a', { href: main.maps, target: '_blank', rel: 'noopener' }, [icon('pin', 'ico ico-xs'), A.map]) : null,
        el('a', { href: '#top', class: 'js-top' }, [icon('up', 'ico ico-xs'), A.top]),
      ]),
      closeBtn,
    ]),
  ]);
  const open = () => { sheet.hidden = false; btn.setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => { sheet.classList.add('is-on'); const f = $('.sheet__links a', sheet); if (f) f.focus({ preventScroll: true }); }); };
  const close = () => { sheet.classList.remove('is-on'); btn.setAttribute('aria-expanded', 'false'); setTimeout(() => { sheet.hidden = true; }, 350); };
  btn.addEventListener('click', open);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
  closeBtn.addEventListener('click', close);
  $$('.sheet__links a, .js-top', sheet).forEach((a) => a.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) close(); });
  return { show() { document.body.append(btn, sheet); requestAnimationFrame(() => btn.classList.add('is-shown')); }, close };
}
