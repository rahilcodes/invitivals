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

A second design demo in the gallery (`/invitations/nikah/gulzar/`), from the designer's separate "Gulzar" v2 pack:
deep teal doors on warm ivory paper, antique gold and dusty rose, Mehndi, Nikah and Walima. Ayaan & Inaya, the Rahman
and Hussain families, 18–20 December 2027 and "The Noor Courtyard, Bengaluru" are the pack's sample details
(`"demo": true` in `src/data/designs/gulzar.json`). The cover shows only "You are invited", the initials on the
medallion, Open and "Tap to begin the celebration"; the doors hinge open on the courtyard and the very same arch,
pillars, canopy, lanterns and peacocks travel into the hero, where the names appear. Then one ivory scroll: the
families and a countdown, the three celebrations on illustrated cards with full time ranges, the venue, the family's
note, the RSVP, and the closing garden.

- `invitation-config.js` — the only file a couple's details go into: `invitationId` (keep it unchanged once shared;
  calendar entries and local RSVP drafts key on it), names, families, monogram, `weddingDate` + `timeZone`, blessing and
  wording, venue (`address`, exact `mapUrl`), events with `id`, `start`/`end` and an optional own `venue`, host contacts,
  RSVP deadline / `maxGuests` / `whatsappNumber` or `email` / host message, entrance words, music. Keep the event id
  `nikah`: the hero's Save the Date targets it.
- `node tools/gulzar.mjs <folder> --url https://invitivals.com/<folder>/ [--image <url>]` checks the config and writes
  the static title, description, Open Graph and Twitter tags for that address (the page sets title and description
  again at runtime from the same config). The demo's image is `showcase/previews/gulzar.jpg`, the venue painting on
  the paper at 1200×630, which is also the design's `share`.
- the stylesheets load in the pack's order (`assets/fonts/fonts.css`, `styles`, `guest-experience`, `palace-entrance`),
  the scripts too (`invitation-config`, `template-utils`, `app`, `entrance`); every path is relative
- `assets/webp/` — the 17 runtime WebP layers; `assets/fonts/` — Cormorant Garamond and Pinyon Script as woff with
  their OFL notices. The full pack — the zip, the 17 original PNGs, the ttf fonts, `asset-gallery.html`,
  `design-review.html`, docs and the original scripts — is kept in `invites/src/gulzar/` (not committed).
- RSVP: no server. With `rsvp.whatsappNumber` (digits only) the reviewed reply opens a prefilled WhatsApp message;
  with `rsvp.email` a mail draft; with neither (the demo) the guest can share, copy or save the reply. The page never
  says a reply was delivered. Map and contact buttons say what they can do: with no `mapUrl` the venue button reads
  "Location Details" and opens a sheet; with no phone or email the contact sheet asks the guest to reply to whoever
  shared the link.
- `?opened=1` lands on the opened page; the footer's "Open the doors again" replays the entrance
- gallery pictures by `node --experimental-websocket tools/capture-preview.mjs http://localhost:4399/showcase/gulzar/index.html gulzar --click=#open-invitation --wait=6`
- for a couple: copy `public/showcase/gulzar/` to their own folder, edit `invitation-config.js`, run `tools/gulzar.mjs`
  with the final address, test, then `node tools/deploy-folder.mjs <folder>` (after copying it into `dist/`)

## Publishing a site change without the full build

`astro build` copies the whole of `public/` and takes about an hour. For a change to the studio pages alone:

```bash
npx astro build --config tools/astro.pages.config.mjs     # the pages only, into dist-pages/site (seconds)
cp -r dist-pages/site/. dist/                              # lay them over the last build
node tools/check-links.mjs --update && node tools/check-links.mjs
node tools/deploy-paths.mjs invitations _astro index.html sitemap.xml   # send just those
```

`tools/deploy-paths.mjs` sends any files or folders named under `dist/`; nothing on the server is deleted.
