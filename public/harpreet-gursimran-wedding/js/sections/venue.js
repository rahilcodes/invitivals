/* VenueSection — the one venue of the whole day (client, 2026-12-01): its name, its road, and the only Maps
   button on the invitation, which opens the family's own Google Maps link. */
import { Heading, Icon, RestingPetals } from '../decor.js';
import { esc } from '../util.js';

export const VenueSection = (cfg) => {
  const v = cfg.venue;
  return `
<section class="section venue" id="venue">
  ${RestingPetals(10)}
  ${Heading(esc(v.title), 'Every celebration of the day')}
  <div class="card card-venue" data-reveal>
    <span class="venue-pin" aria-hidden="true">${Icon('pin', 'ico')}</span>
    <p class="venue-name">${esc(v.name)}</p>
    <p class="venue-area">${esc(v.area)}</p>
    <a class="btn btn-primary venue-map" href="${esc(v.maps)}" data-map target="_blank" rel="noopener" aria-label="Open ${esc(v.name)}, ${esc(v.area)} in Google Maps">${Icon('pin', 'ico ico-btn')}<span>View on Google Maps</span></a>
  </div>
</section>`;
};
