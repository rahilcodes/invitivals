/* A live countdown to the Anand Karaj inside a double rule with corner marks:
   serif numerals, thin separators, the date beneath. The guest's own clock,
   anchored to the wedding's time zone; a greeting on the day and a thank-you
   once it has passed. */
import { heading, icon, ruled, kmark } from '../../decor.js';

export const name = 'countdown';

export function mount(root, ctx) {
  const { config, el, when } = ctx;
  const w = config.wedding, c = w.countdown || {};
  const iso = w.couple.weddingDate;
  const d = when(iso);
  if (!d) return null;
  const L = Object.assign({ days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds' }, c.labels);
  const cells = {};
  const grid = el('div', { class: 'cd-grid', role: 'timer', 'aria-live': 'off' }, ['days', 'hours', 'minutes', 'seconds'].map((k) => el('div', { class: 'cd-cell' }, [cells[k] = el('div', { class: 'cd-num', text: '—' }), el('div', { class: 'cd-lab', text: L[k] })])));
  const dateEl = el('p', { class: 'cd-date' }, [icon('calendar', 'ico ico-xs'), el('span', { text: d.long })]);
  const passed = el('p', { class: 'cd-passed', hidden: true });
  const node = el('section', { class: 'section countdown', id: name }, [
    heading(c.title || 'Until We Celebrate', c.sub || ''),
    el('div', { 'data-reveal': true }, [ruled([kmark('cd-mark'), grid, dateEl, passed], 'cd-panel')]),
  ]);
  const target = d.date.getTime();
  const pad = (n) => String(n).padStart(2, '0');
  let timer;
  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      grid.hidden = true; dateEl.hidden = true; passed.hidden = false;
      passed.textContent = when.dayState(iso) === 'today' ? (c.today || 'Today is the day.') : (c.passed || 'Thank you for your blessings.');
      clearInterval(timer); return;
    }
    const s = Math.floor(diff / 1000);
    cells.days.textContent = Math.floor(s / 86400);
    cells.hours.textContent = pad(Math.floor((s % 86400) / 3600));
    cells.minutes.textContent = pad(Math.floor((s % 3600) / 60));
    cells.seconds.textContent = pad(s % 60);
  };
  tick(); timer = setInterval(tick, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  root.appendChild(node);
  return node;
}
