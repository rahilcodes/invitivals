/* CeremonySection — the Sumuhurtham, framed by a gold temple arch, bells either side, deepams lit beneath; the date
   revealed large, then the family's own line for it and one tap to Google Calendar. */
import { TempleOrnament, GoldBell, BrassLamp, Kalasha, GoldDivider, Button } from '../decor.js';
import { day, month, year, weekday, googleCalendarUrl, plain } from '../util.js';

export const weddingCalendarUrl = (cfg) => googleCalendarUrl({
  title: cfg.wedding.calendarTitle, start: cfg.weddingDate, minutes: cfg.calendarMinutes,
  details: cfg.wedding.calendarDetails, location: `${cfg.wedding.venue} ${plain(cfg.wedding.address)}`,
});

export const CeremonySection = (cfg) => `
<section class="sec ceremony" id="ceremony" aria-labelledby="ceremony-h">
  <div class="sec-inner">
    <div class="shrine" data-reveal>
      ${GoldBell({ side: 'l', cls: 'shrine-bell' })}
      ${GoldBell({ side: 'r', cls: 'shrine-bell' })}
      ${TempleOrnament()}
      <div class="shrine-copy">
        ${Kalasha()}
        <h2 class="eyebrow" id="ceremony-h">${cfg.wedding.label}</h2>
        <p class="c-weekday">${weekday(cfg.weddingDate)}</p>
        <p class="c-day">${day(cfg.weddingDate)}</p>
        <p class="c-month">${month(cfg.weddingDate)} ${year(cfg.weddingDate)}</p>
        ${GoldDivider('diamond', 'c-div')}
        <p class="c-time">${cfg.wedding.timeLine}</p>
        <p class="c-muhurtham">${cfg.wedding.venue}<br>${cfg.wedding.city}</p>
      </div>
    </div>
    ${BrassLamp('ceremony-lamp')}
    <p class="prose c-words" data-reveal><span class="c-label">${cfg.wedding.label}:</span><br>${cfg.wedding.dateLine}<br>${cfg.wedding.timeLine}</p>
    <div class="btn-row" data-reveal>${Button({ label: 'Add to Google Calendar', icon: 'calendar', href: weddingCalendarUrl(cfg), cls: 'js-cal-wedding' })}</div>
  </div>
</section>`;
