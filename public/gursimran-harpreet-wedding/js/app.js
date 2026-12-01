/* InvitationPage — composes one continuous Sikh wedding invitation from
   weddingConfig, in the order of the design mockup.

   Two links from one folder: an event with `gate: 'mehndi'` in config appears
   only when the address carries ?mehndi. Everything (programme, cards, menu,
   calendar files) follows that one filtered list. */
import { weddingConfig as cfg } from '../config.js';
import { GoldDefs, GoldThread, PageBorders } from './decor.js';
import { guestName, toast, couple } from './util.js';
import { IntroExperience, initIntro } from './sections/intro.js';
import { HeroScene, InviteBlock, fitNames } from './sections/hero.js';
import { BlessingSection, FamilySection, StorySection } from './sections/welcome.js';
import { EventsSection, ScheduleSection } from './sections/events.js';
import { CountdownSection, initCountdown } from './sections/countdown.js';
import { GallerySection, initGallery } from './sections/gallery.js';
import { GettingHereSection, initGettingHere } from './sections/getting-here.js';
import { ClosingSection, initClosing } from './sections/closing.js';
import { RsvpSection } from './sections/rsvp.js';
import { VenueSection } from './sections/venue.js';
import { initReveals, initParallax, initParticles } from './motion.js';
import { createMusic } from './music.js';
import { createMenu } from './menu.js';
import { enhanceCalendarLinks } from './calendar.js';
import { initMapLinks } from './links.js';
import { initCalendarAll } from './cal-all.js';

const params = new URLSearchParams(location.search);
const guest = guestName();
const events = cfg.events.filter((e) => !e.gate || params.has(e.gate));
const view = {
  ...cfg,
  events,
  allIcs: 'assets/cal/gursimran-harpreet-wedding.ics',   // the whole day, in India time (tools/gursimran-harpreet-wedding.mjs)
};

/* a section whose config is null is left out, and the gold threads close up around it */
const chapters = [
  HeroScene(view) + InviteBlock(view, guest),
  BlessingSection(view),
  FamilySection(view),
  view.story ? StorySection(view) : '',
  ScheduleSection(view) + EventsSection(view),
  view.venue ? VenueSection(view) : '',
  CountdownSection(view),
  view.gallery ? GallerySection(view) : '',
  view.gettingHere ? GettingHereSection(view) : '',
  view.rsvp ? RsvpSection(view) : '',
].filter(Boolean);
const markup = GoldDefs() + (view.sideBorders ? PageBorders(view.sideBorders) : '')
  + chapters.join(GoldThread())
  + ClosingSection(view);

const page = document.getElementById('invitation');
page.innerHTML = markup;
document.body.insertAdjacentHTML('afterbegin', IntroExperience(view, guest));
document.getElementById('boot')?.remove();
document.title = `${couple(view).join(' & ')} · Wedding Invitation`;

/* Gurmukhi (the invocation, the intro's Gurbani, Punjabi quote and card): load only the glyphs needed — or the
   whole font for Punjabi sentences, whose vowel signs and nuktas need shaping a text= subset can drop */
const gurProse = [view.blessing.quote?.lang === 'pa' && [...view.blessing.quote.lines, view.blessing.quote.source, view.blessing.quote.ref || ''].join(''), view.blessing.linesLang === 'pa' && view.blessing.lines.join('')].filter(Boolean).join('');
const gurText = [view.invocation?.text, ...(view.intro.gurbani || []), gurProse, ...view.events.map((e) => e.venueLocal || '')].filter(Boolean).join('');
if (gurText) {
  const font = view.invocation?.font || 'Noto Serif Gurmukhi';
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@500;600;700&${gurProse ? '' : `text=${encodeURIComponent(gurText)}&`}display=swap`;
  document.head.appendChild(l);
  document.documentElement.style.setProperty('--gur', `'${font}', serif`);
}

/* a hairline of gold tracking how far the guest has read */
const progress = document.createElement('div');
progress.className = 'progress'; progress.setAttribute('aria-hidden', 'true');
document.body.appendChild(progress);
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
};
addEventListener('scroll', onScroll, { passive: true });

/* 2026-12-02 (client): the opening slide's scroll cue sits in view at the lower left (css: "scroll cue in view") and
   stays until the guest scrolls; it comes back at the very top */
const cueState = () => document.documentElement.classList.toggle('cue-away', scrollY > 40);
addEventListener('scroll', cueState, { passive: true });

enhanceCalendarLinks();
initCalendarAll(view);
initMapLinks();
initCountdown(view);
if (view.gallery) initGallery(view);
if (view.gettingHere) initGettingHere(view);
initClosing(view);

const music = createMusic(view.music, { onBlocked: () => toast('Tap ♪ to play the music') });
const menu = createMenu(view);
let remeasure;

fitNames();
initIntro({
  filmMuted: !!view.intro.filmMuted,
  textAt: view.intro.textAt ?? 2,
  hold: view.intro.hold ?? 0,
  onTap: () => { if (view.intro.filmMuted) { music.play(); } else music.prime(); },   // filmMuted:false (as the reference): only unlocked here
  onOpen: () => {
    window.scrollTo(0, 0);
    music.show();
    music.play();   // the doors have opened and the film (with its own sound) is paused: the song starts now
    menu.show();
    enhanceCalendarLinks();
    initReveals();
    remeasure = initParallax();
    initParticles();
    onScroll();
  },
});

window.addEventListener('load', () => remeasure?.());
