/* HeroSection — the arch the doors opened onto: temple across the lake, names written in its sky,
   the couple walking towards it. Same framing as the last frame of the intro film.
   Bride side: the bride's name first; the invocation exactly as the family wrote it. */
import { GoldDivider, GoldBell, WeddingCouple, PetalShower } from '../decor.js';
import { day, month, year, weekday } from '../util.js';

export const HeroSection = (cfg) => `
<section class="hero" id="top" aria-labelledby="hero-names">
  <div class="hero-stage">
    <img class="hero-arch" src="assets/hero-arch.webp" alt="" fetchpriority="high" decoding="async" data-parallax="-0.06">
    ${GoldBell({ side: 'l', cls: 'hero-bell' })}
    ${GoldBell({ side: 'r', cls: 'hero-bell' })}
    ${PetalShower(8)}
    <div class="hero-copy">
      <div class="h-in" style="--h:0"><img class="hero-ganesha" src="assets/ganesha.webp" width="240" height="194" alt="Lord Ganesha" decoding="async"></div>
      <p class="invocation h-in" style="--h:1">${cfg.invocation}</p>
      <p class="eyebrow h-in" style="--h:2">${cfg.heroEyebrow}</p>
      <h1 class="names" id="hero-names" aria-label="${cfg.brideFull} and ${cfg.groomFull}">
        <span class="name h-in" style="--h:3">${cfg.brideName}</span>
        <span class="amp h-in" style="--h:4">&amp;</span>
        <span class="name h-in" style="--h:5">${cfg.groomName}</span>
      </h1>
      <div class="h-in" style="--h:7">${GoldDivider('lotus', 'hero-divider')}</div>
      <p class="hero-date h-in" style="--h:8">
        <span>${weekday(cfg.weddingDate)} · ${cfg.wedding.timeLine.replace(/^at /, '')}</span>
        <b>${day(cfg.weddingDate)} ${month(cfg.weddingDate)} ${year(cfg.weddingDate)}</b>
        <em>${cfg.wedding.city}</em>
      </p>
    </div>
    <div class="hero-couple-wrap" data-parallax="0.05">${WeddingCouple({ cls: 'hero-couple', eager: true })}</div>
    <a class="scroll-cue" href="#welcome" aria-label="Scroll down to the invitation"><span>Scroll</span><b aria-hidden="true"></b></a>
  </div>
</section>`;
