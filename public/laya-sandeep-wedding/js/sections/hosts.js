/* HostsSection — "Invited by": the bride's parents, set like the inside leaf of a printed patrika, word for word. */
import { Heading, Mandala, FloralVine } from '../decor.js';

export const HostsSection = (cfg) => `
<section class="sec families hosts" id="hosts" aria-labelledby="hosts-h">
  ${FloralVine({ side: 'l', top: '60px', height: '600px', crop: 30, depth: 0.05 })}
  <div class="sec-inner">
    ${Heading(cfg.invitedBy.title, '', { id: 'hosts-h' })}
    ${Mandala('hosts-mandala')}
    ${cfg.invitedBy.hosts.map((h) => `
    <div class="host" data-reveal>
      <p class="host-name">${h.name}</p>
      ${h.role ? `<p class="host-role">${h.role.replace(', ', ',<br>')}</p>` : ''}
    </div>`).join('<span class="host-dot" aria-hidden="true" data-reveal>✦</span>')}
  </div>
</section>`;
