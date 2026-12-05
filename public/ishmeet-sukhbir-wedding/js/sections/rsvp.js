/* The reply card (Ishmeet & Sukhbir, client brief 2026-12-06). The design's ruled reply panel: the guest's full name,
   whether they will attend, and an optional line of blessings for the couple. The reply is STORED by rsvp.php (this folder) and read by the
   family on their private dashboard; the thank-you shows only once the server confirms it was saved. The button is
   locked while sending, so a reply is not sent twice by accident (rsvp.php also keeps a repeat only once). No RSVP
   contact was supplied, so none is shown (the contact block appears only when config.wedding.rsvp.contact is set). */
import { heading, icon, button, ruled } from '../../decor.js';

export const name = 'rsvp';

export function mount(root, ctx) {
  const { config, el } = ctx;
  const r = config.wedding.rsvp;
  if (!r || r.enabled === false) return null;
  const L = Object.assign({
    name: 'Your Full Name', attending: 'Will you attend?', yes: 'Joyfully attending', no: 'Unable to attend', submit: 'Send RSVP',
    sending: 'Sending…', needName: 'Please enter your full name.', needAnswer: 'Please choose whether you will attend.',
    thanksYes: 'Thank you, {name}! Your RSVP has been received — we look forward to celebrating with you.',
    thanksNo: 'Thank you, {name}. Your RSVP has been received — you will be missed.',
    offline: 'No connection just now. Please check your internet and try again.', failed: 'Your reply could not be sent just now. Please try again.',
  }, r.labels);

  const nameIn = el('input', { class: 'line__input', id: 'rsvp-name', name: 'name', type: 'text', autocomplete: 'name', maxlength: 80, required: true });
  const choice = (value, label) => el('label', { class: 'chip chip--answer' }, [el('input', { type: 'radio', name: 'attending', value, required: value === 'yes' }), el('span', { text: label })]);
  const answers = el('div', { class: 'chips chips--answers', role: 'radiogroup', 'aria-labelledby': 'rsvp-att' }, [choice('yes', L.yes), choice('no', L.no)]);
  const msgIn = el('textarea', { class: 'line__input line__input--area', id: 'rsvp-msg', name: 'message', rows: 2, maxlength: 500 });
  const trap = el('input', { class: 'sr-only', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
  const feedback = el('p', { class: 'rsvp__feedback', role: 'status', 'aria-live': 'polite' });
  const submit = button({ label: L.submit, icon: 'heart', cls: 'btn--primary', attrs: { type: 'submit' } });
  const form = el('form', { class: 'reply', novalidate: true }, [
    r.note ? el('p', { class: 'reply__note', text: r.note }) : null,
    el('label', { class: 'line', for: 'rsvp-name' }, [el('span', { class: 'line__label', text: L.name }), nameIn]),
    el('div', { class: 'reply__field' }, [el('span', { class: 'line__label', id: 'rsvp-att', text: L.attending }), answers]),
    L.message ? el('label', { class: 'line', for: 'rsvp-msg' }, [el('span', { class: 'line__label', text: L.message }), msgIn]) : null,
    trap,
    el('div', { class: 'reply__submit' }, [submit]),
    feedback,
  ]);
  const thanks = el('p', { class: 'reply__thanks', tabindex: '-1', hidden: true });
  const contact = r.contact ? el('p', { class: 'reply__contact' }, [
    el('span', { class: 'reply__contactLabel', text: r.contact.label || 'For RSVP' }),
    el('span', { class: 'reply__contactName', text: r.contact.name }),
    r.contact.phone ? el('a', { class: 'reply__contactPhone', href: 'tel:' + r.contact.phone.replace(/[^\d+]/g, '') }, [el('span', { text: r.contact.phone })]) : null,
  ]) : null;
  const node = el('section', { class: 'section rsvp', id: name }, [
    heading(r.heading || 'Kindly Respond', r.sub || ''),
    el('div', { 'data-reveal': true }, [ruled([form, thanks, contact], 'reply__panel')]),
  ]);
  root.appendChild(node);

  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    feedback.classList.remove('is-error');
    const fail = (msg, focus) => { feedback.textContent = msg; feedback.classList.add('is-error'); if (focus) focus.focus(); };
    const nm = nameIn.value.trim().replace(/\s+/g, ' ');
    const picked = form.querySelector('input[name="attending"]:checked');
    if (nm.length < 2) return fail(L.needName, nameIn);
    if (!picked) return fail(L.needAnswer, answers.querySelector('input'));
    busy = true; submit.disabled = true; form.classList.add('is-busy'); feedback.textContent = L.sending;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const res = await fetch('rsvp.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ invitation: config.site.slug, name: nm, attending: picked.value, message: msgIn.value.trim(), website: trap.value }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.ok) throw new Error(j.error || L.failed);
      thanks.textContent = (picked.value === 'yes' ? L.thanksYes : L.thanksNo).replace('{name}', nm);
      feedback.textContent = ''; form.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true });
    } catch (err) {
      fail(err.name === 'AbortError' || err instanceof TypeError ? L.offline : err.message);
    } finally { clearTimeout(timer); busy = false; submit.disabled = false; form.classList.remove('is-busy'); }
  });
  return node;
}
