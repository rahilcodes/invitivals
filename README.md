# Invitivals

The studio site at [invitivals.com](https://invitivals.com) and every invitation it serves.
Astro, static output, no runtime framework.

```bash
npm install
npm run dev        # http://localhost:4321
npm run check      # build, then make sure no live link has broken
npm run deploy     # build, check, upload what changed
```

## The one rule

**An address that has been sent to a family keeps working, for ever.**
`tools/live-files.txt` lists every file that is live. `npm run check` fails, and
`npm run deploy` refuses to upload, if any of them is missing from the build.
After new invitations go live, add them to the list with `npm run links:update`.
The deploy never deletes anything on the server.

## Where things are

```
src/
  data/site.ts              everything the studio site says: plans, FAQs, WhatsApp number
  data/designs/*.json       one file per design in the gallery
  data/occasions.ts         the occasions designs are browsed by
  layouts/SiteLayout.astro  the studio site's shell, shared styles, SEO
  components/site/          gallery card, plans, sticky bar …
  pages/                    /, /invitations/…, /plans/, /about/, 404
  pages/{hindu,nikah,sikh,christian,modern,mountain,luxe}.astro
                            the earlier illustrated templates — live addresses, keep
  layouts/Layout.astro, components/*.astro, wedding.config.ts
                            the /luxe template (see docs/luxe-template/)

public/
  <family-folder>/          a family's invitation — LIVE, shared on WhatsApp
  showcase/<design>/        anonymised copies shown in the gallery (built by a tool)
  engagement/_engine, _themes   the shared engine and themes for generated invitations
  engagement/<slug>/        generated invitations — edit invites/<slug>.json instead
  brand/                    logo and seal
  .htaccess                 our own 404 page, no caching of pages

invites/                    one json per couple → tools/new-invite.mjs (see invites/README.md)
invites/src/                designer source packs — not committed, not deployed
tools/                      scripts, below
docs/                       older guides and the original design spec
```

## Tools

| command | what it does |
| --- | --- |
| `npm run invite <slug>` | build an invitation from `invites/<slug>.json` |
| `node tools/make-showcase.mjs` | rebuild the anonymised gallery samples from families' folders |
| `node tools/capture-preview.mjs <url> <name>` | take the gallery pictures of a sample |
| `node tools/make-og.mjs <slug>` | draw a link-preview banner |
| `npm run links` | check `dist/` against the list of live files |
| `npm run deploy` | build, check, upload (`--all` via `node tools/deploy.mjs --all`) |

## Adding a design to the gallery

1. Build its sample with fictional names (`tools/make-showcase.mjs`, or an `invites/*.json`).
2. `node tools/capture-preview.mjs <sample url> <name>`
3. Copy any file in `src/data/designs/` and change the details.

Never link the gallery to a family's own folder, and never show real photos of people.

## Deploying

Copy `.env.deploy.example` to `.env.deploy` and fill it in. The file is ignored by git —
connection details never belong in the repository.

## Sai Charan & Lakshmi — Engagement (`public/saicharan-lakshmi-engagement/`)

A six-page scrolling engagement invitation built from the designer's "engagement AG" pack (cream, blush and gold
embroidery): a sealed envelope that opens with one tap into a short film and the music, then the couple, the
November calendar with Reveal the Date, the pavilion, the ring ceremony and venue, the photographs, and With Love.

- `config.js` — the event (date, time, `durationMinutes`, venue, the exact Google Maps link); the words are in `index.html`
- `js/app.js` — the tap-to-open, scroll-in animations, Reveal the Date, Save the Date (.ics + Google Calendar), music, petals
- `css/invite.css` — the pages at the paintings' own proportion; every piece sits at percentages of its painting
- `assets/bg/`, `assets/el/` — the paintings and the separated pieces as WebP, built by
  `node tools/build-saicharan-lakshmi-art.mjs` from `invites/src/saicharan-lakshmi-engagement/` (the zip, not committed);
  pieces that came on a baked white or checkerboard background are keyed there
- `assets/media/` — the opening film (muted, 10 s) and the music; `assets/og.jpg` by `node tools/saicharan-lakshmi-og.mjs`
- `?open` skips the envelope while working on the page; in `astro dev` open `…/index.html` (the folder URL only works on the built site)

## Rose Red Engagement (`public/rose-red-engagement/`)

A layered engagement template built from the designer's separated element packs (burgundy, blush and gold:
sealed envelope, the couple on the lake terrace, Save Our Date with the swans, the venue, thank you).
Unlike the engine themes, every flower, drape, lantern and petal is its own piece set on a 900-px stage, so the
pages move: petals fall, lanterns swing and glow, drapes drift, the date hides under a gold cover the guest rubs away.

- `config.js` — the only file a new couple changes (names, hosts, date, venue, music, share text)
- `js/app.js` — lays the pieces out and runs the page; `css/invite.css` — the stage, type and motion
- `assets/el/` — the pieces as WebP, built by `node tools/build-rose-red-engagement-art.mjs` from
  `invites/src/rose-red-engagement/` (the client's zip, not committed) with a `manifest.json` of sizes
- `assets/og.jpg` — the WhatsApp banner, photographed from `og.html` by
  `node --experimental-websocket tools/rose-red-engagement-og.mjs <dev url of og.html>`
- `event.ics` — the calendar file behind "Add to calendar" (update it with the couple's date)
- `?to=Name` personalises the envelope card and the thank-you page; `?open` skips the envelope while working

## Bengali Wedding (`public/bengali-wedding/`)

An Invitivals design demo (not a client's invitation). Its nine pages are the designer's finished references,
`invites/src/bengali-wedding/with text temp/1.png … 9.png`, used as drawn: the references are the specification.
A tap plays the sealed-envelope film with sound (fullscreen where the browser allows it), then: hero, scratch-to-reveal
date, functions menu, গায়ে হলুদ, লক্ষ্মী পূজা, সঙ্গীত সন্ধ্যা, বিবাহ, ভোজন, moments & thanks; after them a venues list and RSVP.

- `assets/bg/r1…r9.webp` — built by `node tools/build-bengali-wedding-ref.mjs`, which also corrects six slips in the
  references' Bengali with the references' own letters (listed at the top of the tool)
- page 2: the cover the guest rubs away is the page's own gold; beneath it lies the scratch-off reference's date
- the painted buttons and menu rows carry invisible real controls (`.hit`, boxes in % of the 941×1672 page); the words are
  repeated for screen readers from `config.js`, which also feeds maps, calendar (.ics + Google, Asia/Dhaka) and the venues list
- `tools/build-bengali-wedding-art.mjs` builds the older pieces still used by the venues section and the banner;
  `assets/og.jpg` by `node tools/bengali-wedding-og.mjs`
- `?open` skips the envelope while working on the page; in `astro dev` open `…/index.html`

## Christian Wedding — Golden Aisle (`public/christian-wedding/`)

An Invitivals design demo (Adrian & Elina are the designer's sample names, not a client). The pack's backgrounds are
used whole and in their numbered order, one per screen, and the sections follow the designer's MOCKUP on them:
1.png the doors (tap to open → VIDEO.mp4, fullscreen where allowed) · 2.png the hero with the couple cut-out and live
names · SCREENING 8 scratch-to-reveal date + wedding details · 9 love story · 10 families · 11 the schedule (each
function opens a details sheet with Directions and Add to Calendar) · 12 venues + the verse · 13 countdown + memories ·
14 RSVP · 15 wishes + gift · ENDING.png Thank You.

- `config.js` — every word, date, link and file path; fields marked ⚠️ are not in the pack (map links, RSVP/wishes
  destination, gift details, the real wedding date)
- `css/invite.css` — each screen is its plate at 941:1672; `.p8 … .p15` set the content box to the plate's clear
  area (plates 8, 13, 14, 15 are framed on both sides; 9–12 have one floral column on the left). Sizes are in cqw.
- `js/` — `app.js` assembles the screens; `opening.js` doors/film/replay; `audio.js` music with pause, mute and
  volume; `scratch.js`, `countdown.js`, `detail.js` (the sheet), `rsvp.js`. Every import carries `?v=N`: bump them
  together with the two in index.html on each change.
- `assets/` by `node tools/build-christian-wedding-art.mjs` from `invites/src/christian-wedding/` (the zip, not committed);
  photos are cut inside their baked frames; `og` mode redraws the link preview only
- `?open` skips the doors while working on the page; in `astro dev` open `…/index.html`

## Marathi Wedding — English edition (`public/marathi-wedding/`)

An Invitivals design demo built from the designer's "marathi wedding" pack, converted to English on the client's
instruction (14 Nov 2026): one English page, no language switcher. Aditi & Siddharth, Royal Palace, Pune and the
21–24 November 2024 dates are the pack's sample text translated, not a client. The eight clean screens are used whole
and in order, one per section, with the pack's cut-out elements placed where the designer's "with text" references
put them, and every English line in the region its Marathi line occupies there: 1 hero (tassels, bell, the couple,
the flower sprigs cut from the reference; names in Great Vibes for the reference's embroidered calligraphy) · 2 the
three embroidered frames with English captions · 3 the calendar (live month grid; "Reveal the Date" closes the pearl
heart on the day, then saves to the calendar) · 4 the four functions with their pictures and map buttons · 5 the
venue · 6 "Confirm Attendance" (attendance sheet) + the wishes bar · 7 "Gift as a Blessing" · 8 Gratitude.
`opening page.png` is the door: one tap starts the song and plays `ai video.mp4` (muted) which dissolves into the
hero. Small dark-pink petals fall over the whole page (`js/petals.js`, a fixed canvas kept inside the column).

- `config.js` — every word, date, venue, link and file path; empty fields are what the pack does not supply (the
  venues' Google Maps links, the gift details, the couple's photos for the frames)
- `rsvp.php` — stores attendance and wishes in `data/` next to the page; the family reads them at
  `rsvp.php?key=…` (the key is at the top of the file — change it before sharing)
- `css/invite.css`, `js/` — the same canvas engine as the emerald Muslim template (941:1671 pages, cqw text).
  Reveals: the `.el` wrapper holds the reference position, only its first child animates (`a-wipe` headings,
  `a-rise` dates and venue, `a-soft` pictures and buttons, plain fade-up for the rest). Every import carries
  `?v=N`: bump them together with the two in index.html on each change (`?v=2` now).
- `assets/` by `node tools/build-marathi-wedding-art.mjs` from `invites/src/marathi-wedding/` (the zip, not
  committed): three elements had a baked checkerboard instead of alpha (keyed out); every printed Marathi word is
  painted out — the calendar's November grid, the four buttons' embossed labels, the wishes bar's placeholder, the
  frames' captions — and the page writes its own. `tools/marathi-wedding-og.mjs` cuts og.jpg from a shoot of the hero.
- in `astro dev` open `…/marathi-wedding/index.html`; `public-php` in `.claude/launch.json` serves the folder with
  PHP so the RSVP works locally

## The Palace Garden (`public/showcase/palace-garden/`)

A design demo in the gallery (`/invitations/hindu-wedding/palace-garden/`), not a family's invitation: Aarav & Meera,
their families, 14–16 February 2027 and "Palace Garden, Jaipur" are sample details, and the design file says so
(`"demo": true` in `src/data/designs/palace-garden.json`). The designer's finished v3 pack, used as delivered: a painted
palace entrance with the initials on the medallion, doors that hinge open on the names inside the same arch, then one
ivory scroll of ceremony cards, the venue panel, the RSVP and a swan pond.

- `invitation-config.js` — the only file a couple's details go into (names, parents, monogram, dates, timezone, events
  with their `id`s, venue and map link, contacts, RSVP, countdown, share address); the wording is in `index.html`
- the stylesheets load in the pack's order (`styles`, `refinements`, `guest-tools`, `entrance`, `finishing-touches`),
  the scripts too (`invitation-config`, `invitation`, `rsvp`, `guest-tools`); every path is relative, so the folder
  can be copied to any address
- `designing/sky/responsive/` — the runtime WebP art only; `fonts/` — the woff2 files and their licences
- the full pack — the zip, `START-HERE.html`, the 21 original PNGs, the previews and the export scripts — is kept in
  `invites/src/palace-garden/` (not committed), for the next couple's customisation
- `?replay=1` shows the doors again for a returning visitor; `#venue`, `#rsvp` … open straight at that section
- gallery pictures by `node --experimental-websocket tools/capture-preview.mjs <dev url>?replay=1 palace-garden --click=#open-invitation`;
  the 1200×630 banner `showcase/previews/palace-garden.jpg` is both the design's `share` and the page's `og:image`

## Gulzar — The Palace Garden (`public/showcase/gulzar/`)

The designer's "Gulzar" v2 pack (deep teal doors on warm ivory, antique gold, dusty rose) as a gallery demo
(`/invitations/nikah/gulzar/`, `"demo": true` in `src/data/designs/gulzar.json`). Since 2 Dec 2026 it carries the
Nikah of **Noor Basha & Noor e Ayen**: every fact (names, parents, the N & M monogram, Bismillah and Qur'an 78:8, the
Nikah on 2 Oct 2026 11:30 AM at Prince Function Hall, Gadwal, the Valima on 4 Oct 2026 1:30 PM at A.B Convention Hall,
Guntakal, both map links, the Hijri dates, the du'as and the closing words) is taken from the family's own page
`public/nikah-noorbasha/`, never from the pack's sample. The design stays the pack's; the experience is the 2 Dec
rebuild:

- the cover is only "You are invited" and the door: a tap on the door itself (the "Tap to open" pill on the handles)
  swings the leaves open over 2.3 s with a soft synthesised swell and two bells (`doorSound()` in `app.js`, no file);
  the decorations stay still until then
- the family's song (`assets/music.mp3`, the supplied `Video-87497_1.mp3`, 2:37, a copy in `invites/src/gulzar/`) is
  unlocked by that tap (the `gulzar:unlock` event, played silently) and heard from its first note as the first slide
  docks; the note button pauses and resumes it and the choice is remembered in localStorage; if a browser still blocks
  it, the button pulses and a toast says to tap it
- 5 Dec 2026 rebuild — one continuous scroll, no slides: a gold thread draws itself between the sections as the guest
  scrolls (`.thread`, `--p`), a gold progress line runs across the top, a few rose petals drift down (a canvas, burst
  when the date is revealed or an RSVP sent), and every line of text has its own motion: words rise out of a blur
  (`data-split="words"`), small capitals arrive letter by letter (`data-split="letters"`), the script names are
  inked left to right (`data-ink`), flourishes draw from the centre (`data-reveal="draw"`), the Arabic shimmers gold
  (`.shimmer`, Amiri from `assets/fonts/amiri-*.woff2`), day numbers count up (`data-count`), art drifts with a
  light parallax (`data-parallax`). Ink and draw elements are watched through their parent: an IntersectionObserver
  never reports an element its own clip-path hides
- all 17 pack pieces are used: rose sprays bridge the sections, two floral urns flank "The Celebrations", lanterns hang
  over the countdown, the medallion holds the ampersand between the families, the mehndi tray crowns the du'as, the
  arch crown holds "RSVP", two peacocks walk into the closing garden; wide screens add roses and lanterns at the sides.
  Lighter copies for the scroll live in `assets/webp/m/` (`node tools/gulzar-art.mjs`); the entrance keeps its originals
- the scratch card reveals after two or three side-to-side rubs (or "tap to reveal"); it is `touch-action: pan-y` and
  the page has `overscroll-behavior-x: none`, so a vertical swipe on it still scrolls and a rub never becomes Chrome's
  swipe-back navigation. Save the Date, each card's View Location / Add to Google Calendar, Get Directions and Send
  your du'a are plain `<a target="_blank">` links (they open on the tap itself); "Add every celebration" links to
  `celebrations.ics`, a real file written by `tools/gulzar.mjs` (WhatsApp's browser refuses script-made downloads)
- after the Nikah the countdown counts the time since it ("Alhamdulillah", days/hours/minutes/seconds, "since the
  Nikah · …"); the time between the celebrations is written between their cards ("Two days later")
- `invitation.css` loads last and holds the whole pass; `experience.css` and `guest-experience.css` are no longer
  linked but stay on disk because the live-files list names them. `invitation-config.js` still holds every word and
  fact; `?guest=Name` greets the guest by name; the links carry `?v=<date>`
- `node tools/gulzar.mjs showcase/gulzar --url https://invitivals.com/showcase/gulzar/ --image https://invitivals.com/showcase/previews/gulzar.jpg`
  writes the title, description, Open Graph and Twitter tags and `celebrations.ics`; the banner itself is drawn by
  `node --experimental-websocket tools/gulzar-og.mjs` from `tools/gulzar-og.html` (the doors with the medallion beside
  the names, date and venue, 1200×630); gallery pictures by
  `node --experimental-websocket tools/capture-preview.mjs http://localhost:4321/showcase/gulzar/index.html gulzar --click=#open-invitation --wait=8`
- the family's 16 "Journey so far" photographs are the one thing not carried over: the gallery never shows real people

## Publishing a site change without the full build

`astro build` copies the whole of `public/` and takes about an hour. For a change to the studio pages alone:

```bash
npx astro build --config tools/astro.pages.config.mjs     # the pages only, into dist-pages/site (seconds)
cp -r dist-pages/site/. dist/                              # lay them over the last build
node tools/check-links.mjs --update && node tools/check-links.mjs
node tools/deploy-paths.mjs invitations _astro index.html sitemap.xml   # send just those
```

`tools/deploy-paths.mjs` sends any files or folders named under `dist/`; nothing on the server is deleted.
