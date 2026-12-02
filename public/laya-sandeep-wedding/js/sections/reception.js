/* ReceptionSection — the reception: the family's sentence word for word, then its own venue (no photograph of RVS
   Convention was supplied, so the design's kolam seal stands for it), its own map and its own calendar entry. */
import { Heading, Button, FloralVine, Kolam, Icon } from '../decor.js';
import { weekday, day, month, year, googleCalendarUrl, plain } from '../util.js';

export const receptionCalendarUrl = (cfg) => googleCalendarUrl({
  title: cfg.reception.calendarTitle, start: cfg.reception.date, minutes: cfg.calendarMinutes,
  details: cfg.reception.calendarDetails, location: `${cfg.reception.venue} ${plain(cfg.reception.address)}`,
});

export const ReceptionSection = (cfg) => {
  const r = cfg.reception;
  return `
<section class="sec venue reception" id="reception" aria-labelledby="reception-h">
  ${FloralVine({ side: 'r', top: '120px', height: '620px', crop: 85, depth: 0.05 })}
  <div class="sec-inner">
    ${Heading(r.label, `${weekday(r.date)}, ${day(r.date)} ${month(r.date)} ${year(r.date)}`, { id: 'reception-h' })}
    <div class="venue-seal" data-reveal>${Kolam('venue-kolam')}${Icon('reception', 'ico venue-pin')}</div>
    <p class="prose rec-text" data-reveal><span class="c-label">${r.label}:</span><br>${r.text}</p>
    <div class="rec-card" data-reveal>
      <p class="venue-name">${r.venue}</p>
      <p class="venue-addr">${r.address}</p>
      <p class="rec-time">${r.timeLine}</p>
    </div>
    <div class="btn-row" data-reveal>
      ${Button({ label: 'View on Google Maps', icon: 'map', href: r.maps, cls: 'js-map-reception' })}
      ${Button({ label: 'Add to Google Calendar', icon: 'calendar', href: receptionCalendarUrl(cfg), cls: 'btn-ghost js-cal-reception' })}
    </div>
  </div>
</section>`;
};
