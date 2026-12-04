/* The wedding journal. Every celebration is a numbered chapter on a sandstone
   spine: the chapter numeral and the day badge, a small brass emblem, the name
   in Playfair caps, the details, and the map and calendar actions. A small
   arch-shaped vignette of the function's courtyard sits beside the words, never
   behind them. Chapters alternate sides on wide screens; the Anand Karaj is set
   apart with the Khanda mark, the etiquette line and more room. */
import { heading, kmark, detailRow, button, icon } from '../../decor.js';
import { calendarLink, calendarAllLink } from '../calendar.js';

export const name = 'events';

export function mount(root, ctx) {
  const { config, el, when, events } = ctx;
  const w = config.wedding, j = w.journal || {}, L = Object.assign({ map: 'View on Map', calendar: 'Add to Calendar', day: 'Day' }, j.labels);
  if (!events.length) return null;
  const dayKeys = [...new Set(events.map((e) => when(e.start).dayKey))];
  const words = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
  const sub = j.sub || (dayKeys.length > 1 ? (words[dayKeys.length - 1] || dayKeys.length) + ' days of joy, one blessed union' : 'One blessed day');

  const chapters = events.map((ev, i) => {
    const d = when(ev.start);
    const num = String(i + 1).padStart(2, '0');
    const vignette = ev.scene ? el('div', { class: 'chapter__vignette', 'data-reveal': true }, [
      el('img', { src: ev.scene, alt: '', loading: 'lazy', decoding: 'async', style: ev.scenePosition ? 'object-position:' + ev.scenePosition : null }),
    ]) : null;
    const body = el('div', { class: 'chapter__body' }, [
      el('p', { class: 'chapter__label', 'data-reveal': true }, [el('span', { text: (j.chapterLabel || 'Chapter') + ' ' + num }), el('i'), el('span', { text: j.dayNumbers === false ? d.weekday : L.day + ' ' + (dayKeys.indexOf(d.dayKey) + 1) + ' · ' + d.weekday })   /* Arshleen & Manbir: the days are not consecutive, so no Day 1, Day 2… */]),
      el('div', { class: 'chapter__emblem', 'data-reveal': true }, [ev.main ? kmark('chapter__mark') : icon(ev.art || 'heart', 'ico ico-chapter')]),
      el('h3', { class: 'chapter__name', id: ev.id + '-h', 'data-reveal': true, text: ev.name }),
      ev.subtitle ? el('p', { class: 'chapter__sub', 'data-reveal': true, text: ev.subtitle }) : null,
      el('div', { class: 'details', 'data-reveal': true }, [
        detailRow('calendar', ev.dateLabel || d.longOrdinal),
        ev.allDay && !ev.time ? null : detailRow('clock', ev.time || d.time),   // no time supplied: no clock row
        ev.venue ? detailRow('pin', ev.venue, ev.address || '') : (ev.address ? detailRow('pin', ev.address) : null),
      ]),
      ev.note ? el('p', { class: 'chapter__note', 'data-reveal': true, text: ev.note }) : null,
      ev.dressCode ? el('p', { class: 'chapter__dress', 'data-reveal': true }, [el('b', { text: 'Dress code · ' }), ev.dressCode]) : null,
      ev.etiquette ? el('p', { class: 'etiquette', 'data-reveal': true }, [icon('faith', 'ico ico-xs'), el('span', { text: ev.etiquette })]) : null,
      el('div', { class: 'chapter__actions', 'data-reveal': true }, [
        ev.maps ? button({ label: L.map, icon: 'directions', href: ev.maps, cls: 'btn--primary' }) : null,
        calendarLink(w, ev, { label: L.calendar, cls: 'btn btn--ghost', tz: config.site.timeZone }),
      ]),
    ]);
    return el('article', { class: 'chapter' + (ev.main ? ' chapter--main' : '') + (i % 2 ? ' chapter--alt' : ''), id: ev.id, 'aria-labelledby': ev.id + '-h' }, [
      el('span', { class: 'chapter__num', 'aria-hidden': 'true', text: num }),
      el('span', { class: 'chapter__dot', 'aria-hidden': 'true' }),
      vignette, body,
    ]);
  });

  const node = el('section', { class: 'section journal', id: name }, [
    heading(j.heading || 'The Celebrations', sub, { eyebrow: j.eyebrow || '' }),
    el('div', { class: 'journal__spine' }, chapters),
    events.length > 1 ? el('div', { class: 'journal__all', 'data-reveal': true }, [calendarAllLink(w, events, { label: j.allLabel || 'Add All to Calendar' })]) : null,
  ]);
  root.appendChild(node);
  return node;
}
