/* WelcomeSection — the invitation itself, set like the first leaf of a printed patrika: the invocation, the couple's
   monogram, the guest's own name, then the family's words exactly as written (bride, then groom with his details). */
import { FloralVine, GoldDivider, Mandala, Monogram } from '../decor.js';
import { escScript } from '../util.js';

export const WelcomeSection = (cfg, guest) => {
  const v = cfg.invitation;
  return `
<section class="sec welcome" id="welcome" aria-labelledby="welcome-h">
  ${FloralVine({ side: 'l', top: '-60px', height: '820px', crop: 8, depth: 0.04 })}
  ${FloralVine({ side: 'r', top: '-60px', height: '820px', crop: 8, depth: 0.04 })}
  <div class="sec-inner">
    ${Mandala('welcome-mandala')}
    <p class="invocation" data-reveal>${cfg.invocation}</p>
    <div data-reveal>${Monogram(cfg.brideName, cfg.groomName, 'welcome-mono')}</div>
    <h2 class="script-title" id="welcome-h" data-reveal>${v.title}</h2>
    ${guest ? `<p class="dear" data-reveal>Dear <span>${escScript(guest)}</span>,</p>` : ''}
    <p class="prose inv-lead" data-reveal>${v.lead}</p>
    <div class="inv-person" data-reveal>
      <p class="inv-name">${v.bride}<span class="inv-comma">,</span></p>
      <p class="inv-detail">${v.brideDetail}</p>
    </div>
    <p class="pair-weds inv-with" data-reveal>${v.joiner}</p>
    <div class="inv-person" data-reveal>
      <p class="inv-name">${v.groom}</p>
      ${v.groomDetails.map((d, i) => (i
        ? `<p class="inv-parents">${d.replace(' &amp; ', '<br>&amp; ')}</p>`   /* each parent's name kept on one line */
        : `<p class="inv-detail">${d}</p>`)).join('')}
    </div>
    <div data-reveal>${GoldDivider('diamond')}</div>
  </div>
</section>`;
};
