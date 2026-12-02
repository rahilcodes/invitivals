/* InvitationPage — composes one continuous invitation from weddingConfig (bride side: Dr. Laya Bitla &
   Chi. Sandeep Kumar Pathi). Built on the anirudh-sreya-groom design; its Our Story, Gallery, festivities timeline,
   Save the Date, Getting There, contact and gifting modules are not part of this invitation. */
import { weddingConfig as cfg } from '../config.js';
import { GoldDefs, GoldThread } from './decor.js';
import { guestName } from './util.js';
import { IntroExperience, initIntro } from './sections/intro.js';
import { HeroSection } from './sections/hero.js';
import { WelcomeSection } from './sections/welcome.js';
import { CeremonySection, weddingCalendarUrl } from './sections/ceremony.js';
import { HostsSection } from './sections/hosts.js';
import { VenueSection } from './sections/venue.js';
import { ReceptionSection } from './sections/reception.js';
import { CountdownSection, initCountdown } from './sections/countdown.js';
import { RSVPSection, initRSVP } from './sections/rsvp.js';
import { WishesSection, initWishes } from './sections/wishes.js';
import { ThankYouSection } from './sections/thank-you.js';
import { initReveals, initParallax, initParticles } from './motion.js';
import { createMusic } from './music.js';
import { createMenu } from './menu.js';

/* sections in reading order; GoldThread stitches them without a horizontal break,
   every third stitch is a kolam instead of a plain diamond */
const SECTIONS = [
  HeroSection, WelcomeSection, CeremonySection, HostsSection, VenueSection, ReceptionSection,
  CountdownSection, RSVPSection, WishesSection, ThankYouSection,
];
const NO_THREAD_AFTER = new Set([HeroSection, ThankYouSection]);
const guest = guestName();

const page = document.getElementById('invitation');
page.innerHTML = GoldDefs() + SECTIONS.map((S, i) => S(cfg, guest) + (NO_THREAD_AFTER.has(S) ? '' : GoldThread(i % 3 === 1))).join('');
document.body.insertAdjacentHTML('afterbegin', IntroExperience(cfg, guest));
document.getElementById('boot')?.remove(); // static poster that covered the page while modules loaded

initCountdown(cfg);
initRSVP(cfg, guest);
initWishes(cfg, guest);

const music = cfg.music ? createMusic(cfg.music) : null;
const menu = createMenu(cfg, weddingCalendarUrl(cfg));
let remeasure;
initIntro({
  onTap: () => music?.play(),
  onOpen: () => {
    window.scrollTo(0, 0);
    music?.show();
    menu.show();
    initReveals();
    remeasure = initParallax();
    initParticles();
    requestAnimationFrame(placeCue);   // again now that the parallax has set the couple's place
  },
});
/* the cover's scroll cue sits in the open sky between the date and the couple (client, 3 Dec, marked on the cover):
   centred in that gap; where a screen leaves too little room, the words above move up just enough (never the couple).
   The date is measured with offsets (its entrance transform ignored); the couple where it is drawn at the top of
   the page (its parallax included, its entrance lift left out). */
const placeCue = () => {
  const stage = document.querySelector('.hero-stage'), copy = document.querySelector('.hero-copy');
  const date = document.querySelector('.hero-date'), couple = document.querySelector('.hero-couple'), el = document.querySelector('.scroll-cue');
  if (!stage || !copy || !date || !couple || !el || window.scrollY > 10) return;
  copy.style.marginTop = '';
  const lift = new DOMMatrixReadOnly(getComputedStyle(couple).transform === 'none' ? undefined : getComputedStyle(couple).transform).m42;
  const coupleTop = couple.getBoundingClientRect().top - stage.getBoundingClientRect().top - lift;
  const h = el.offsetHeight, need = h + 16;
  let dateBottom = copy.offsetTop + date.offsetTop + date.offsetHeight;
  const short = need - (coupleTop - dateBottom);
  if (short > 0) { const up = Math.min(short, Math.max(0, copy.offsetTop - 40)); copy.style.marginTop = `${-up}px`; dateBottom -= up; }
  el.style.top = `${Math.round(dateBottom + Math.max(4, (coupleTop - dateBottom - h) / 2))}px`;
  el.classList.add('is-placed');
};
placeCue();
document.fonts?.ready.then(placeCue);
window.addEventListener('resize', placeCue);
/* the cover's scroll cue bows out once the guest starts scrolling (and comes back at the very top) */
const cue = () => document.documentElement.classList.toggle('cue-away', window.scrollY > 40);
window.addEventListener('scroll', cue, { passive: true });
// late-loading images change section heights; keep parallax anchors honest
window.addEventListener('load', () => remeasure?.());
