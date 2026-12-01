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
import { RsvpSection } from './sections/rsvp.js';
import { ClosingSection, initClosing } from './sections/closing.js';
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
  allIcs: 'assets/cal/harwinder-simran-wedding.ics',   // every event, in India time (tools/harwinder-simran.mjs)
};

/* a section whose config is null is left out, and the gold threads close up around it */
const SECTIONS = {
  hero: () => HeroScene(view), invite: () => InviteBlock(view, guest), blessing: () => BlessingSection(view),
  families: () => FamilySection(view), story: () => (view.story ? StorySection(view) : ''),
  schedule: () => ScheduleSection(view), events: () => EventsSection(view), countdown: () => CountdownSection(view),
  gallery: () => (view.gallery ? GallerySection(view) : ''), rsvp: () => (view.rsvp ? RsvpSection(view) : ''),
};
/* this page's own order (config `chapters`); sections joined by '+' share one chapter, with no gold thread between */
const chapters = (view.chapters || ['hero+invite', 'blessing', 'families', 'schedule+events', 'countdown', 'rsvp'])
  .map((c) => c.split('+').map((k) => SECTIONS[k]()).join('')).filter(Boolean);
const markup = GoldDefs() + (view.sideBorders ? PageBorders(view.sideBorders) : '')
  + chapters.join(GoldThread())
  + ClosingSection(view);

const page = document.getElementById('invitation');
page.innerHTML = markup;
document.body.insertAdjacentHTML('afterbegin', IntroExperience(view, guest));
document.getElementById('boot')?.remove();
document.title = view.pageTitle || `${couple(view).join(' & ')} · Wedding Invitation`;

/* Gurmukhi (the invocation, the intro's Gurbani, Punjabi quote and card): load only the glyphs needed — or the
   whole font for Punjabi sentences, whose vowel signs and nuktas need shaping a text= subset can drop */
const gurProse = [view.blessing.quote?.lang === 'pa' && [...view.blessing.quote.lines, view.blessing.quote.source, view.blessing.quote.ref || ''].join(''), view.blessing.linesLang === 'pa' && view.blessing.lines.join('')].filter(Boolean).join('');
const gurText = [view.invocation?.text, ...(view.intro.gurbani || []), gurProse].filter(Boolean).join('');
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
  textAt: view.intro.textAt ?? 2,
  hold: view.intro.hold ?? 0,
  onTap: () => music.prime(),
  onOpen: () => {
    window.scrollTo(0, 0);
    music.show();
    music.play();   // 2026-12-02 (client): the song starts the moment the first slide appears (the film is paused at this point)
    menu.show();
    enhanceCalendarLinks();
    initReveals();
    remeasure = initParallax();
    initParticles();
    onScroll();
  },
});

window.addEventListener('load', () => remeasure?.());
