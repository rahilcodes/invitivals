/* RSVPSection — name, number of guests, the celebrations the guest will attend, stay, dietary notes.
   There is no server behind this page: the answers are written into a WhatsApp message to the family's number
   (config.rsvp.whatsapp), and the guest sends it. Nothing is stored here, and the note afterwards says "press Send",
   never "received". */
import { Heading, Button, FloralVine, Icon } from '../decor.js';
import { $, $$, whatsappLink, day, monthShort, weekdayShort } from '../util.js';

const STAY = [['no', 'No stay needed'], ['yes', 'Need arrival / stay help']];

export const RSVPSection = (cfg) => `
<section class="sec rsvp" id="rsvp" aria-labelledby="rsvp-h">
  ${FloralVine({ side: 'l', top: '-60px', height: '620px', crop: 15, depth: 0.05 })}
  ${FloralVine({ side: 'r', top: '-60px', height: '620px', crop: 15, depth: 0.05 })}
  <div class="sec-inner">
    ${Heading('Kindly RSVP', 'Let the family know you are coming', { id: 'rsvp-h' })}
    <form class="rsvp-form" id="rsvp-form" data-reveal novalidate>
      <label class="field"><span>Your name</span><input name="name" autocomplete="name" placeholder="Full name" required></label>
      <div class="field">
        <span id="guests-l">Number of guests</span>
        <div class="stepper" role="group" aria-labelledby="guests-l">
          <button type="button" data-step="-1" aria-label="Fewer guests">−</button>
          <output name="guests" aria-live="polite">1</output>
          <button type="button" data-step="1" aria-label="More guests">+</button>
        </div>
      </div>
      <fieldset class="field rsvp-events">
        <legend>Celebrations you will attend <small>22 – 25 February</small></legend>
        <button type="button" class="rsvp-all" id="rsvp-all">Select all</button>
        ${cfg.events.map((e) => `
        <label class="check"><input type="checkbox" name="ev" value="${e.id}"><i aria-hidden="true"></i><span><b>${e.name}</b><small>${weekdayShort(e.date)} ${day(e.date)} ${monthShort(e.date)} · ${e.times.map((t) => t[1]).join(' & ')}</small></span></label>`).join('')}
      </fieldset>
      <fieldset class="field rsvp-stay">
        <legend>Arrival / stay</legend>
        <div class="pills">${STAY.map(([v, l], i) => `<label class="pill"><input type="radio" name="stay" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</div>
      </fieldset>
      <label class="field"><span>Dietary notes <small>(optional)</small></span><textarea name="diet" rows="3" placeholder="e.g. Jain food, no onion & garlic, allergies…"></textarea></label>
      <p class="rsvp-err" id="rsvp-err" role="alert" hidden></p>
      <div class="rsvp-actions">
        ${Button({ label: 'Send RSVP on WhatsApp', icon: 'whatsapp', id: 'rsvp-yes', attrs: 'data-answer="yes"' })}
        ${Button({ label: 'Unable to Attend', cls: 'btn-ghost', id: 'rsvp-no', attrs: 'data-answer="no"' })}
      </div>
      <p class="rsvp-note">Your reply opens in WhatsApp to <b>${cfg.rsvp.contact}</b> (${cfg.rsvp.phone}) — just press Send.</p>
    </form>
    <div class="rsvp-thanks" id="rsvp-thanks" hidden>
      <p class="prose" id="rsvp-thanks-t"></p>
      <button type="button" class="rsvp-again" id="rsvp-again">Change my reply</button>
    </div>
  </div>
</section>`;

export function initRSVP(cfg, guest) {
  const form = $('#rsvp-form'), out = form.querySelector('output'), name = form.elements.name, err = $('#rsvp-err');
  if (guest) name.value = guest;
  form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    out.value = Math.min(20, Math.max(1, +out.value + +b.dataset.step));
  }));
  const boxes = $$('input[name=ev]', form);
  $('#rsvp-all').addEventListener('click', () => { const all = boxes.every((x) => x.checked); boxes.forEach((x) => { x.checked = !all; }); $('#rsvp-all').textContent = all ? 'Select all' : 'Clear all'; });
  const fail = (msg, el) => { err.textContent = msg; err.hidden = false; el?.focus(); };
  form.querySelectorAll('[data-answer]').forEach((b) => b.addEventListener('click', () => {
    err.hidden = true;
    const who = name.value.trim();
    if (!who) { name.closest('.field').classList.add('is-invalid'); fail('Please write your name.', name); return; }
    name.closest('.field').classList.remove('is-invalid');
    const yes = b.dataset.answer === 'yes';
    const chosen = cfg.events.filter((e) => boxes.find((x) => x.value === e.id).checked);
    if (yes && !chosen.length) { fail('Please tick the celebrations you will attend.', boxes[0]); return; }
    const stay = form.elements.stay.value === 'yes' ? 'Yes — please help with arrival / stay' : 'No stay needed';
    const diet = form.elements.diet.value.trim();
    const msg = yes
      ? [`Namaste! RSVP for the wedding of ${cfg.groomName} & ${cfg.brideName}`, '',
        `Name: ${who}`, `Number of guests: ${out.value}`, '',
        'Attending:', ...chosen.map((e) => `• ${e.name} (${weekdayShort(e.date)} ${day(e.date)} ${monthShort(e.date)})`), '',
        `Arrival / stay: ${stay}`, `Dietary notes: ${diet || 'None'}`].join('\n')
      : `Namaste! ${who} is unable to attend the wedding of ${cfg.groomName} & ${cfg.brideName}, but sends warm blessings.`;
    const url = whatsappLink(cfg.rsvp.whatsapp, msg);
    const w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;   // pop-ups blocked (some in-app browsers): open WhatsApp in this tab
    $('#rsvp-thanks-t').textContent = yes
      ? `Thank you, ${who}. Your RSVP is ready in WhatsApp — please press Send so the family receives it.`
      : `Thank you, ${who}. Please press Send in WhatsApp so the family receives your message.`;
    form.hidden = true; $('#rsvp-thanks').hidden = false;
  }));
  $('#rsvp-again').addEventListener('click', () => { $('#rsvp-thanks').hidden = true; form.hidden = false; });
}
