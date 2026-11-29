/* SaveTheDateSection — the four days set large; one tap adds every celebration (all ten calendar entries) to the
   guest's calendar from a single file: Apple Calendar on iPhone/iPad/Mac, Outlook, and Google Calendar on Android.
   The file is written by tools/kumar-abhishek-manisha-wedding.mjs (start times only, India time). */
import { Heading, Kolam, Icon } from '../decor.js';

export const SaveTheDateSection = (cfg) => `
<section class="sec save" id="save" aria-labelledby="save-h">
  <div class="sec-inner">
    ${Heading('Save the Dates', 'Add every celebration to your calendar', { id: 'save-h' })}
    <div class="save-wrap" data-reveal>
      ${Kolam('save-kolam')}
      <p class="save-date save-date--range"><span>${cfg.saveDate[0]}</span><i></i><span>${cfg.saveDate[1]}</span><i></i><span>${cfg.saveDate[2]}</span></p>
    </div>
    <div data-reveal><a class="btn" id="add-cal" href="assets/cal/all.ics" download="kumar-abhishek-manisha-wedding.ics">${Icon('calendar', 'ico ico-btn')}<span>Add All to Calendar</span></a></div>
    <p class="save-note" data-reveal>All ten entries in one file · Apple Calendar, Outlook &amp; Android</p>
  </div>
</section>`;
