/* VenueSection — the two venues, each with its address, the celebrations held there and the family's own map link.
   No venue photographs were supplied, so each is marked with the design's kolam seal and pin. */
import { Heading, Button, FloralVine, Kolam, Icon, GoldDivider } from '../decor.js';

const Venue = (cfg, v) => `
    <div class="venue-card" data-reveal>
      <div class="venue-seal">${Kolam('venue-kolam')}${Icon('pin', 'ico venue-pin')}</div>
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
