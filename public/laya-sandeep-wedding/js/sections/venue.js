/* VenueSection — the wedding venue: the client's own photograph of Auspacious Convention, whole (never cropped),
   in a softly arched gold frame; name, address and its own map. */
import { Heading, Button, FloralVine } from '../decor.js';

export const VenueSection = (cfg) => {
  const w = cfg.wedding, p = w.photo;
  return `
<section class="sec venue" id="venue" aria-labelledby="venue-h">
  ${FloralVine({ side: 'l', top: '200px', height: '620px', crop: 85, depth: 0.05 })}
  <div class="sec-inner">
    ${Heading('The Venue', `${w.label} · ${w.dateLine.replace(/^On /, '').replace(/,$/, '')}`, { id: 'venue-h' })}
    <figure class="venue-photo" data-reveal>
      <img src="${p.small}" srcset="${p.small} 800w, ${p.src} ${p.w}w" sizes="(min-width: 600px) 440px, calc(100vw - 48px)"
           width="${p.w}" height="${p.h}" alt="${w.venue}, ${w.address.replace(/\.$/, '')}" loading="lazy" decoding="async">
    </figure>
    <p class="eyebrow" data-reveal>${w.venueLabel}</p>
    <p class="venue-name" data-reveal>${w.venue}</p>
    <p class="venue-addr" data-reveal>${w.address}</p>
    <div class="btn-row" data-reveal>${Button({ label: 'View on Google Maps', icon: 'map', href: w.maps, cls: 'js-map-wedding' })}</div>
  </div>
</section>`;
};
