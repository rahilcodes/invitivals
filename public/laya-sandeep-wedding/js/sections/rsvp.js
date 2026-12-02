/* RSVPSection — the reference's form (name, number of guests, two answers), unchanged in look. The reply is STORED on
   this site for this invitation only (rsvp.php → data/rsvp.php) and read by the family at its private RSVP dashboard. */
import { Heading, Button, FloralVine } from '../decor.js';
import { $, esc } from '../util.js';

export const RSVPSection = (cfg) => `
<section class="sec rsvp" id="rsvp" aria-labelledby="rsvp-h">
  ${FloralVine({ side: 'l', top: '-60px', height: '620px', crop: 15, depth: 0.05 })}
  ${FloralVine({ side: 'r', top: '-60px', height: '620px', crop: 15, depth: 0.05 })}
  <div class="sec-inner">
    ${Heading('Kindly RSVP', 'We would love to know if you can join us', { id: 'rsvp-h' })}
    <form class="rsvp-form" id="rsvp-form" data-reveal novalidate>
      <label class="field"><span>Your name</span><input name="name" autocomplete="name" placeholder="Full name" maxlength="80" required></label>
      <div class="field">
        <span id="guests-l">Guests</span>
        <div class="stepper" role="group" aria-labelledby="guests-l">
          <button type="button" data-step="-1" aria-label="Fewer guests">−</button>
          <output name="guests" aria-live="polite">2</output>
          <button type="button" data-step="1" aria-label="More guests">+</button>
        </div>
      </div>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="rsvp-actions">
        ${Button({ label: 'I’ll Be There', id: 'rsvp-yes', attrs: 'data-answer="yes"' })}
        ${Button({ label: 'Unable to Attend', id: 'rsvp-no', cls: 'btn-ghost', attrs: 'data-answer="no"' })}
      </div>
      <p class="form-msg" id="rsvp-msg" role="status" aria-live="polite" hidden></p>
    </form>
    <p class="rsvp-thanks prose" id="rsvp-thanks" tabindex="-1" hidden></p>
  </div>
</section>`;

/* POST one reply; resolves with the server's answer or throws with a message for the guest */
export async function postJSON(url, body) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || 'It could not be sent just now. Please try again.');
    return j;
  } catch (e) {
    throw new Error(e.name === 'AbortError' || e instanceof TypeError ? 'No connection just now. Please check your internet and try again.' : e.message);
  } finally { clearTimeout(timer); }
}

export function initRSVP(cfg, guest) {
  const form = $('#rsvp-form');
  const out = form.querySelector('output');
  const name = form.elements.name;
  const msg = $('#rsvp-msg');
  const say = (t) => { msg.textContent = t; msg.hidden = !t; };
  if (guest) name.value = guest;
  form.addEventListener('submit', (e) => e.preventDefault());
  form.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    out.value = Math.min(cfg.rsvp.maxGuests, Math.max(1, +out.value + +b.dataset.step));
  }));
  let busy = false;
  form.querySelectorAll('[data-answer]').forEach((b) => b.addEventListener('click', async () => {
    if (busy) return;
    const who = name.value.trim().replace(/\s+/g, ' ');
    if (who.length < 2) { name.focus(); name.closest('.field').classList.add('is-invalid'); say('Please enter your name.'); return; }
    name.closest('.field').classList.remove('is-invalid');
    const yes = b.dataset.answer === 'yes';
    busy = true; form.classList.add('is-busy'); say('Sending…');
    try {
      await postJSON(cfg.rsvp.endpoint, { invitation: cfg.invitationId, name: who, attending: yes ? 'yes' : 'no', guests: yes ? +out.value : 0, website: form.elements.website.value });
      const thanks = $('#rsvp-thanks');
      thanks.innerHTML = yes
        ? `Thank you, ${esc(who)}. Your reply has been received — we can’t wait to see you there.`
        : `Thank you, ${esc(who)}. Your reply has been received — you will be in our hearts on the day.`;
      form.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true });
    } catch (err) {
      say(err.message);
    } finally { busy = false; form.classList.remove('is-busy'); }
  }));
}
