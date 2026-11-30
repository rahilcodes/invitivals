/* RSVPSection — the design's own RSVP form (as on /swarnit-kaumudi-wedding/): name, contact number, number of guests
   and two answers. This page has no server for replies (client, 30 Nov: replies go on WhatsApp), so an answer
   opens WhatsApp to the family's number with the reply written out; the guest sends it there. The page never
   claims a reply was received — it only says WhatsApp was opened. Nothing is kept in the browser. */
import { Heading, Button, FloralVine, Icon } from '../decor.js';
import { $ } from '../util.js';

const waLink = (cfg, text) => `https://wa.me/${cfg.rsvp.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const RSVPSection = (cfg) => `
<section class="sec rsvp" id="rsvp" aria-labelledby="rsvp-h">
  ${FloralVine({ side: 'l', top: '-60px', height: '620px', crop: 15, depth: 0.05 })}
  ${FloralVine({ side: 'r', top: '-60px', height: '620px', crop: 15, depth: 0.05 })}
  <div class="sec-inner">
    ${Heading('Kindly RSVP', 'We would love to know if you can join us', { id: 'rsvp-h' })}
    <form class="rsvp-form" id="rsvp-form" data-reveal novalidate>
      <label class="field" data-f="name"><span>Your name</span><input name="name" autocomplete="name" placeholder="Full name" maxlength="80" required><em class="field-err" hidden>Please enter your full name.</em></label>
      <label class="field" data-f="phone"><span>Contact number</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="e.g. 98765 43210" maxlength="24" required><em class="field-err" hidden>Please enter a valid contact number.</em></label>
      <div class="field">
        <span id="guests-l">Number of guests</span>
        <div class="stepper" role="group" aria-labelledby="guests-l">
          <button type="button" data-step="-1" aria-label="Fewer guests">−</button>
          <output name="guests" aria-live="polite">2</output>
          <button type="button" data-step="1" aria-label="More guests">+</button>
        </div>
      </div>
      <div class="rsvp-actions">
        ${Button({ label: 'I’ll Be There', id: 'rsvp-yes', attrs: 'data-answer="yes"' })}
        ${Button({ label: 'Unable to Attend', id: 'rsvp-no', cls: 'btn-ghost', attrs: 'data-answer="no"' })}
      </div>
      <p class="rsvp-status" id="rsvp-status" role="status" aria-live="polite"></p>
    </form>
    <p class="rsvp-direct" data-reveal>
      <span class="rsvp-direct-k">RSVP on WhatsApp</span>
      <a class="rsvp-wa" href="${waLink(cfg)}" target="_blank" rel="noopener">${Icon('whatsapp', 'ico ico-btn')}<span>${cfg.rsvp.label}</span></a>
    </p>
  </div>
</section>`;

export function initRSVP(cfg, guest) {
  const form = $('#rsvp-form'), out = form.querySelector('output'), status = $('#rsvp-status');
  const name = form.elements.name, phone = form.elements.phone;
  const MAX = cfg.rsvp.maxGuests || 20;
  form.reset();
  if (guest && !/&| and |family/i.test(guest)) name.value = guest;
  form.addEventListener('submit', (e) => e.preventDefault());
  form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    out.value = Math.min(MAX, Math.max(1, +out.value + +b.dataset.step));
  }));
  const flag = (key, bad) => {
    const f = form.querySelector(`[data-f="${key}"]`);
    f.classList.toggle('is-invalid', bad); f.querySelector('.field-err').hidden = !bad;
    return bad;
  };
  name.addEventListener('input', () => flag('name', false));
  phone.addEventListener('input', () => flag('phone', false));

  form.querySelectorAll('[data-answer]').forEach((b) => b.addEventListener('click', () => {
    const who = name.value.trim().replace(/\s+/g, ' '), tel = phone.value.trim(), digits = tel.replace(/\D/g, '');
    const bad = [flag('name', who.length < 2), flag('phone', !/^\+?[0-9\s().-]+$/.test(tel) || digits.length < 7 || digits.length > 15)];
    if (bad.some(Boolean)) { status.className = 'rsvp-status is-error'; status.textContent = ''; form.querySelector('.is-invalid input')?.focus(); return; }
    const yes = b.dataset.answer === 'yes';
    const text = [
      `RSVP — Wedding of ${cfg.groomFull} & ${cfg.brideFull}`,
      '',
      `Name: ${who}`,
      `Contact number: ${tel}`,
      `Attendance: ${yes ? 'I’ll be there' : 'Unable to attend'}`,
      `Number of guests: ${yes ? out.value : 0}`,
    ].join('\n');
    const url = waLink(cfg, text);
    /* opened inside the tap itself, so phones and browsers allow it; if a new tab is refused, go there directly */
    const w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;
    status.className = 'rsvp-status';
    status.innerHTML = `WhatsApp has opened with your reply. Please tap <b>Send</b> there to share it with the family.
      <a class="rsvp-reopen" href="${url.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">Open WhatsApp again</a>`;
  }));
}
