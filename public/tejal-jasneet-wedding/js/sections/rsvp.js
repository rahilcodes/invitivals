/* RsvpSection — RSVP as the client gave it (30 Nov): the two names and one number, which is a tap-to-call
   link (tel: opens the dialler on a phone, and the calling app on a computer that has one). */
import { Heading, Icon } from '../decor.js';
import { esc } from '../util.js';

export const RsvpSection = (cfg) => `
<section class="section rsvp" id="rsvp">
  ${Heading(cfg.rsvp.title)}
  <div class="card card-rsvp" data-reveal>
    ${cfg.rsvp.names.map((n) => `<p class="rsvp-who">${esc(n)}</p>`).join('')}
    <p class="rsvp-contact-k">Contact</p>
    <div class="rsvp-calls">
      <a class="btn btn-primary rsvp-call" href="tel:${cfg.rsvp.phone.tel}" aria-label="Call ${esc(cfg.rsvp.phone.label)}">${Icon('phone', 'ico ico-btn')}<span>${esc(cfg.rsvp.phone.label)}</span></a>
    </div>
  </div>
</section>`;
