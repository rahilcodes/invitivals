/* written by tools/priya-archis-wedding.mjs — Priya & Archis RSVP: name, Accept / Regret, number of guests (when
   accepting), an optional message; stored by rsvp.php (this site only). The button is locked while sending, every
   failure is said in words (nothing fails silently), and the form gives way to the thank-you once the reply is stored. */
const form = document.getElementById('rsvpForm');
if (form) {
  const msg = document.getElementById('rsvpMsg'), send = document.getElementById('rsvpSend'), thanks = document.getElementById('rsvpThanks');
  const guests = document.getElementById('rsvpGuests'), out = document.getElementById('gCount'), minus = document.getElementById('gMinus'), plus = document.getElementById('gPlus');
  const MAX = 10; let n = 1;
  const setN = (v) => { n = Math.max(1, Math.min(MAX, v)); out.value = out.textContent = String(n); minus.disabled = n <= 1; plus.disabled = n >= MAX; };
  minus.addEventListener('click', () => setN(n - 1)); plus.addEventListener('click', () => setN(n + 1)); setN(1);
  const say = (t, err) => { msg.textContent = t; msg.hidden = !t; msg.classList.toggle('is-err', !!err); };
  for (const r of form.querySelectorAll('input[name="attending"]')) r.addEventListener('change', () => { guests.hidden = form.querySelector('input[name="attending"]:checked').value !== 'yes'; say(''); });
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = form.elements.name.value.trim().replace(/\s+/g, ' ');
    const choice = form.querySelector('input[name="attending"]:checked');
    if (name.length < 2) { say('Please enter your name.', true); form.elements.name.focus(); return; }
    if (!choice) { say('Please choose Accept or Regret.', true); form.querySelector('input[name="attending"]').focus(); return; }
    const yes = choice.value === 'yes';
    busy = true; send.disabled = true; form.classList.add('is-busy'); say('Sending…');
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch('rsvp.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ invitation: 'priya-archis-wedding', name, attending: choice.value, guests: yes ? n : 0, message: form.elements.message.value.trim(), website: form.elements.website.value }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || 'Your reply could not be sent just now. Please try again.');
      thanks.innerHTML = yes ? `Thank you, ${esc(name)}! Your RSVP for ${n} ${n === 1 ? 'guest' : 'guests'} has been received — we can't wait to celebrate with you.`
        : `Thank you, ${esc(name)}. We will miss you, and we are grateful for your wishes.`;
      say(''); form.hidden = true; form.style.display = 'none'; thanks.hidden = false; thanks.focus({ preventScroll: true });
    } catch (err) {
      say(err.name === 'AbortError' || err instanceof TypeError ? 'No connection just now. Please check your internet and try again.' : err.message, true);
    } finally { clearTimeout(timer); busy = false; send.disabled = false; form.classList.remove('is-busy'); }
  });
}
