/* CeremonySection — the grand finale (Swagat, Jai Mala & Grand Wedding Celebrations) framed by the gold temple
   arch, bells either side, deepams lit beneath; its dress theme, map and calendar under it. */
import { TempleOrnament, GoldBell, BrassLamp, Kalasha, GoldDivider, Icon } from '../decor.js';
import { day, month, year, weekday } from '../util.js';
import { googleCalendarUrl } from '../cal.js';

export const CeremonySection = (cfg) => {
  const e = cfg.events.find((x) => x.id === cfg.ceremony.event);
  return `
<section class="sec ceremony" id="ceremony" aria-labelledby="ceremony-h" style="--acc:${e.accent}">
  <div class="sec-inner">
    <div class="shrine" data-reveal>
      ${GoldBell({ side: 'l', cls: 'shrine-bell' })}
      ${GoldBell({ side: 'r', cls: 'shrine-bell' })}
      ${TempleOrnament()}
      <div class="shrine-copy">
        ${Kalasha()}
        <p class="eyebrow c-title" id="ceremony-h">${[].concat(cfg.ceremony.title).join('<br>')}</p>
        <p class="c-weekday">${weekday(e.date)}</p>
        <p class="c-day">${day(e.date)}</p>
        <p class="c-month">${month(e.date)} ${year(e.date)}</p>
        ${GoldDivider('diamond', 'c-div')}
        <p class="c-time">${e.times[0][1]}</p>
        <p class="c-muhurtham">The Glass House<br>Aarunya by Tivoli</p>
      </div>
    </div>
    ${BrassLamp('ceremony-lamp')}
    <p class="finale-name" data-reveal>${cfg.ceremony.line.replace(/&/g, '<span class="amp-i">&amp;</span>')}</p>
    ${e.theme ? `<p class="finale-theme" data-reveal><span>Dress theme</span>${e.theme}</p>
    <ul class="ev-swatches ev-swatches--c" data-reveal aria-label="Suggested colours">${e.colours.map(([n, c]) => `<li><i style="background:${c}" aria-hidden="true"></i>${n}</li>`).join('')}</ul>` : ''}
    <div class="ev-actions ev-actions--c" data-reveal>
      <a class="ev-btn ev-btn--map" href="${e.venue.maps}" target="_blank" rel="noopener" data-map="${e.venue.id}">${Icon('pin', 'ico ico-xs')}<span>Map · ${e.venue.name}</span></a>
      <a class="ev-btn ev-btn--cal" href="${googleCalendarUrl(cfg, e, e.cal[0]).replace(/&/g, '&amp;')}" target="_blank" rel="noopener" data-gcal="${e.cal[0].id}-finale">${Icon('calendar', 'ico ico-xs')}<span>Add to Google Calendar</span></a>
    </div>
  </div>
</section>`;
};
