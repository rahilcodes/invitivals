/* WishesSection — the reference's note to the couple, unchanged in look. The wish is STORED on this site for this
   invitation only (wishes.php → data/wishes.php) and read by the family at its private Warm Wishes dashboard. */
import { Heading, Button, BrassLamp } from '../decor.js';
import { $ } from '../util.js';
import { postJSON } from './rsvp.js';

export const WishesSection = (cfg) => `
<section class="sec wishes" id="wishes" aria-labelledby="wishes-h">
  <div class="sec-inner">
    ${BrassLamp('wishes-lamp')}
    ${Heading('Warm Wishes', cfg.wishes.prompt, { id: 'wishes-h' })}
    <form class="wish-form" id="wish-form" data-reveal novalidate>
      <label class="field"><span>Your name</span><input name="name" autocomplete="name" placeholder="Full name" maxlength="80"></label>
      <label class="field"><span>Your blessing</span><textarea name="msg" rows="4" maxlength="600" placeholder="Type your message here…" required></textarea></label>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${Button({ label: 'Send Wishes', icon: 'send', id: 'wish-send' })}
      <p class="form-msg" id="wish-msg" role="status" aria-live="polite" hidden></p>
    </form>
    <p class="wish-thanks prose" id="wish-thanks" tabindex="-1" hidden>Your blessing has been received. Thank you for your love.</p>
  </div>
</section>`;

export function initWishes(cfg, guest) {
  const form = $('#wish-form');
  const msgEl = $('#wish-msg');
  const say = (t) => { msgEl.textContent = t; msgEl.hidden = !t; };
  if (guest) form.elements.name.value = guest;
  form.addEventListener('submit', (e) => e.preventDefault());
  let busy = false;
  $('#wish-send').addEventListener('click', async () => {
    if (busy) return;
    const field = form.elements.msg;
    const message = field.value.trim();
    if (message.length < 2) { field.focus(); field.closest('.field').classList.add('is-invalid'); say('Please write your blessing.'); return; }
    field.closest('.field').classList.remove('is-invalid');
    busy = true; form.classList.add('is-busy'); say('Sending…');
    try {
      await postJSON(cfg.wishes.endpoint, { invitation: cfg.invitationId, name: form.elements.name.value.trim(), message, website: form.elements.website.value });
      form.hidden = true; const t = $('#wish-thanks'); t.hidden = false; t.focus({ preventScroll: true });
    } catch (err) {
      say(err.message);
    } finally { busy = false; form.classList.remove('is-busy'); }
  });
}
