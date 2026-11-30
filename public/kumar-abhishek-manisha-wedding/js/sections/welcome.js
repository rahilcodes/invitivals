/* WelcomeSection — the first words on the paper, picked up by the pillars that continue from the hero arch.
   Opens like a printed patrika: the blessing of Lord Ganesha & Maa Kamakhya, the guest's own name, the monogram. */
import { FloralVine, GoldDivider, Mandala, Monogram } from '../decor.js';
import { escScript } from '../util.js';

export const WelcomeSection = (cfg, guest) => `
<section class="sec welcome" id="welcome" aria-label="Welcome">
  ${FloralVine({ side: 'l', top: '-60px', height: '820px', crop: 8, depth: 0.04 })}
  ${FloralVine({ side: 'r', top: '-60px', height: '820px', crop: 8, depth: 0.04 })}
  <div class="sec-inner">
    ${Mandala('welcome-mandala')}
    <p class="invocation invocation--deva" data-reveal lang="${cfg.regional.lang}">${cfg.regional.text}</p>
    <p class="blessing-line" data-reveal>${cfg.blessing}</p>
    <div data-reveal>${Monogram(cfg.brideName, cfg.groomName, 'welcome-mono', cfg.monogram)}</div>
    <p class="script-title" data-reveal>${cfg.welcome.title}</p>
    ${guest ? `<p class="dear" data-reveal>Dear <span>${escScript(guest)}</span>,</p>` : ''}
    <p class="prose" data-reveal>${cfg.welcome.lines.join('<br>')}</p>
    <div data-reveal>${GoldDivider('diamond')}</div>
    <p class="pair" data-reveal>
      <span class="pair-name">${cfg.brideName}</span>
      <span class="pair-weds">weds</span>
      <span class="pair-name">${cfg.groomName}</span>
    </p>
    <p class="welcome-dates" data-reveal>${cfg.dateLine.main}</p>
  </div>
</section>`;
