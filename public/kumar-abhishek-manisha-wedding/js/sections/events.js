/* EventsSection — the four days of celebration on one vertical gold line, a day heading before each day.
   Every celebration is its own card, tinted in its own dress-theme colours (the client's suggested colours shown as
   swatches), with the family's exact timings, venue, a Map button for the right venue and its own
   "Add to Google Calendar" button (the Janev Sanskar has two: the ceremony and the feast). */
import { Heading, Icon, FloralVine } from '../decor.js';
import { $$, day, month, year, weekday, weekdayShort, monthShort, dayState } from '../util.js';
import { googleCalendarUrl } from '../cal.js';

const WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
const ymd = (iso) => iso.slice(0, 10);
/* #rrggbb → "r, g, b" for the soft tints of each card */
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ');

const Card = (cfg, e, i) => `
        <li class="t-item ev ${e.main ? 'is-main' : ''}" id="ev-${e.id}" data-reveal data-event="${i}" style="--acc:${e.accent};--acc-rgb:${rgb(e.accent)}">
          <span class="t-medal">${Icon(e.icon)}</span>
          <div class="t-body ev-card">
            <p class="t-date">${weekdayShort(e.date)} · ${day(e.date)} ${monthShort(e.date)}<b class="t-status" hidden></b></p>
            <h3 class="t-name">${e.name.replace(/&/g, '<span class="amp-i">&amp;</span>')}</h3>
            <dl class="ev-times">${e.times.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
            <p class="t-venue">${Icon('pin', 'ico ico-xs')}<span>${e.where}</span></p>
            ${e.theme ? `
            <div class="ev-theme">
              <p class="ev-theme-k">Dress theme</p>
              <p class="ev-theme-v">${e.theme}</p>
              <ul class="ev-swatches" aria-label="Suggested colours">${e.colours.map(([n, c]) => `<li><i style="background:${c}" aria-hidden="true"></i>${n}</li>`).join('')}</ul>
            </div>` : ''}
            <div class="ev-actions">
              <a class="ev-btn ev-btn--map" href="${e.venue.maps}" target="_blank" rel="noopener" data-map="${e.venue.id}">${Icon('pin', 'ico ico-xs')}<span>Map · ${e.venue.name}</span></a>
              ${e.cal.length > 1 ? `</div><p class="ev-cal-k">Add to Google Calendar</p><div class="ev-actions">` : ''}
              ${e.cal.map((c) => `<a class="ev-btn ev-btn--cal${c.label ? ' ev-btn--two' : ''}" href="${googleCalendarUrl(cfg, e, c).replace(/&/g, '&amp;')}" target="_blank" rel="noopener" data-gcal="${c.id}">${Icon('calendar', 'ico ico-xs')}<span>${c.label || 'Add to Google Calendar'}</span></a>`).join('')}
            </div>
          </div>
        </li>`;

export const EventsSection = (cfg) => {
  const days = [...new Set(cfg.events.map((e) => ymd(e.date)))];
  return `
<section class="sec events" id="events" aria-labelledby="events-h">
  ${FloralVine({ side: 'r', top: '60px', height: '640px', crop: 0, depth: 0.05, cls: 'vine-soft' })}
  <div class="sec-inner wide-events">
    ${Heading('Wedding Festivities', `${WORDS[days.length]} days of rituals, music and blessings`, { id: 'events-h' })}
    <ol class="timeline">
      ${days.map((d, k) => {
        const first = cfg.events.find((e) => ymd(e.date) === d).date;
        return `
        <li class="t-day" data-reveal><span class="t-day-k">Day ${WORDS[k + 1]}</span><span class="t-day-v">${weekday(first)}, ${day(first)} ${month(first)} ${year(first)}</span></li>
        ${cfg.events.map((e, i) => (ymd(e.date) === d ? Card(cfg, e, i) : '')).join('')}`;
      }).join('')}
    </ol>
    <p class="ev-note" data-reveal>Each “Add to Google Calendar” button opens Google Calendar with that celebration filled in. For Apple Calendar or Outlook, the Save the Date below adds all of them at once.</p>
  </div>
</section>`;
};

export function initEvents(cfg) {
  let next = false;
  $$('.t-item').forEach((li) => {
    const e = cfg.events[+li.dataset.event];
    const st = dayState(e.date), badge = li.querySelector('.t-status');
    if (st === 'past') { li.classList.add('is-past'); badge.textContent = 'Completed'; badge.hidden = false; }
    if (st === 'today') { li.classList.add('is-today'); badge.textContent = 'Today'; badge.hidden = false; next = true; }
    if (st === 'future' && !next) { li.classList.add('is-next'); badge.textContent = 'Up next'; badge.hidden = false; next = true; }
  });
}
