/* written by tools/siddhi-yash-wedding.mjs — Siddhi & Yash RSVP: name + attendance, stored by rsvp.php (this site only).
   The button is locked while sending and the form is replaced by the thank-you once the reply is stored, so a reply is
   not sent twice by accident (rsvp.php also stores the same reply only once within two minutes). */
const form = document.getElementById('rsvpForm');
if (form) {
  const msg = document.getElementById('rsvpMsg'), send = document.getElementById('rsvpSend'), thanks = document.getElementById('rsvpThanks');
  const say = (t) => { msg.textContent = t; msg.hidden = !t; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = form.elements.name.value.trim().replace(/\s+/g, ' ');
    const choice = form.querySelector('input[name="attending"]:checked');
    if (name.length < 2) { say('Please enter your name.'); form.elements.name.focus(); return; }
    if (!choice) { say('Please choose Joyfully Accept or Regretfully Decline.'); return; }
    busy = true; send.disabled = true; form.classList.add('is-busy'); say('Sending…');
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch('rsvp.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ invitation: 'siddhi-yash-wedding', name, attending: choice.value, website: form.elements.website.value }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'Your reply could not be sent just now. Please try again.');
      thanks.innerHTML = choice.value === 'yes'
        ? `Thank you, ${esc(name)}! Your RSVP has been received — we can't wait to celebrate with you.`
        : `Thank you, ${esc(name)}. Your RSVP has been received — you will be missed, and in our hearts.`;
      form.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true });
    } catch (err) {
      say(err.name === 'AbortError' || err instanceof TypeError ? 'No connection just now. Please check your internet and try again.' : err.message);
    } finally { clearTimeout(timer); busy = false; send.disabled = false; form.classList.remove('is-busy'); }
  });
}
