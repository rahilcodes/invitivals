/* VenueSection — the two venues, each with its address, the celebrations held there and the family's own map link.
   A venue with the client's photograph shows it in the design's arched frame (whole, never cropped);
   one without is marked with the design's kolam seal and pin. */
import { Heading, Button, FloralVine, Kolam, Icon, GoldDivider } from '../decor.js';

const Venue = (cfg, v) => `
    <div class="venue-card" data-reveal>
      ${v.photo ? `<figure class="venue-photo">
        <img src="${v.photo.src}" srcset="${v.photo.srcset}" sizes="(min-width: 600px) 380px, calc(100vw - 72px)" width="${v.photo.w}" height="${v.photo.h}" alt="${v.photo.alt}" loading="lazy" decoding="async">
      </figure>` : `<div class="venue-seal">${Kolam('venue-kolam')}${Icon('pin', 'ico venue-pin')}</div>`}
      <p class="venue-name">${v.name}</p>
      <p class="venue-addr">${v.address}</p>
      <p class="venue-for-k">Celebrations here</p>
      <ul class="venue-for">${cfg.events.filter((e) => e.venue === v).map((e) => `<li>${e.id === 'baraat' ? `${e.name} (departure)` : e.name}</li>`).join('')}</ul>
      ${Button({ label: 'View on Google Maps', icon: 'map', href: v.maps, attrs: `data-map="${v.id}"` })}
    </div>`;

export const VenueSection = (cfg) => `
<section class="sec venue" id="venue" aria-labelledby="venue-h">
  ${FloralVine({ side: 'l', top: '200px', height: '620px', crop: 85, depth: 0.05 })}
  <div class="sec-inner">
    ${Heading('The Venues', 'Two beautiful places, four days of celebration', { id: 'venue-h' })}
    ${cfg.venues.map((v) => Venue(cfg, v)).join(`<div class="venue-gap" aria-hidden="true">${GoldDivider('lotus')}</div>`)}
  </div>
</section>`;
