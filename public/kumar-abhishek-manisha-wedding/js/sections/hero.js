/* HeroSection — what the doors open onto. Kumar Abhishek & Manisha: the Devanagari blessing on top, the names, the
   four days and both places, and under them the client's own illustration of the couple at Aarunya by Tivoli
   (1 Dec; it replaces the design's temple-and-lake scene and walking couple). The picture is shown whole, at its
   own proportions; only its sky melts into the paper behind the names. */
import { Kalasha, GoldDivider, GoldBell, PetalShower } from '../decor.js';

/* the couple picture fills the space under the date line: its faded top tenth lies behind the last line of text,
   the rest below it, as large as the column allows. Measured with offsets (not affected by the entrance motion). */
export function fitHeroPhoto() {
  const stage = document.querySelector('.hero-stage'), img = document.querySelector('.hero-photo');
  const copy = document.querySelector('.hero-copy'), date = document.querySelector('.hero-date');
  if (!stage || !img || !copy || !date) return;
  const fit = () => {
    const below = stage.clientHeight - (copy.offsetTop + date.offsetTop + date.offsetHeight) - 6;
    const h = Math.max(below, 240) / 0.9;
    img.style.width = `${Math.min(stage.clientWidth, h * 1194 / 1600)}px`;
  };
  fit();
  document.fonts?.ready.then(fit);
  addEventListener('resize', fit, { passive: true });
}

export const HeroSection = (cfg) => `
<section class="hero" id="top" aria-labelledby="hero-names">
  <div class="hero-stage">
    <img class="hero-photo" src="assets/hero-couple-1194.webp" srcset="assets/hero-couple-800.webp 800w, assets/hero-couple-1194.webp 1194w"
         sizes="(min-width: 600px) 480px, 100vw" width="1194" height="1600" alt="${cfg.brideName} and ${cfg.groomName} in their wedding finery at Aarunya by Tivoli at sunset" fetchpriority="high" decoding="async">
    ${GoldBell({ side: 'l', cls: 'hero-bell' })}
    ${GoldBell({ side: 'r', cls: 'hero-bell' })}
    ${PetalShower(8)}
    <div class="hero-copy">
      <div class="h-in" style="--h:0">${Kalasha()}</div>
      <p class="regional regional--deva h-in" style="--h:1" lang="${cfg.regional.lang}" title="${cfg.regional.meaning}">${cfg.regional.text}</p>
      <p class="eyebrow h-in" style="--h:2">The Wedding of</p>
      <h1 class="names" id="hero-names">
        <span class="name h-in" style="--h:3">${cfg.brideName}</span>
        <span class="amp h-in" style="--h:4">&amp;</span>
        <span class="name name-long h-in" style="--h:5">${cfg.groomName}</span>
      </h1>
      <div class="h-in" style="--h:7">${GoldDivider('lotus', 'hero-divider')}</div>
      <p class="hero-date h-in" style="--h:8">
        <span>${cfg.dateLine.top}</span>
        <b>${cfg.dateLine.main}</b>
        <em>${cfg.dateLine.place}</em>
      </p>
    </div>
    <a class="scroll-cue" href="#welcome" aria-label="Scroll down to the invitation"><span>Scroll</span><i></i></a>
  </div>
</section>`;
