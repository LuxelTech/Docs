# CLAUDE.md

Luxel LLC's site (<https://luxel.tech/>): a static GitHub Pages site, plain HTML/CSS/JS, no build, no dependencies.

- **The home page** (`docs/index.html`, `docs/home.css`; scripts: the old-anchor redirect in its head and `assets/projects.js`, the project pop-out): Luxel LLC
  and its two companies: a plain headline and two tiles (`.tiles`, one per company, each with a filled button), then
  the Inspection Services section, then Luxel Productions. **Luxel Productions**: Xploders (links to https://xploders.net) and twelve open-source repos as
  static cards between `<!-- repos:start -->` and `<!-- repos:end -->`, written by `node tools/repos.js` (GitHub's
  public API, run by hand; its `REPOS` list is the user's pick, `OVERRIDE` wins over GitHub's description, `FALLBACK`
  fills in for repos without one, and every description is tidied to one sentence ending with a period).
  A repo with its own GitHub social preview (its page's `og:image` on `repository-images.githubusercontent.com`; the
  generated text card is skipped) gets it as `docs/assets/img/repos/<name>.webp`, 680 x 340, cropped to 2:1 in
  Chromium (`FOCUS` moves a crop up or down) and drawn edge to edge across the card's top (`.repo-art`); the tool
  deletes pictures and pages no longer used. It needs Playwright: `NODE_PATH=<dir holding playwright> node tools/repos.js`.
  Visitors' browsers never call GitHub. **The projects' copy** lives in `tools/projects.json` (title, `pageTitle` for
  the page's `<title>`, tagline, pitch, audience, an optional `note` such as an experimental warning, features,
  how to get it, requirements, licence, docs site, screenshots from the repo, GitHub topics, meta description,
  schema.org category and OS), written from each repo's published README: claims only what the repo's docs support.
  From it the tool writes each card's "Show info" panel as a `<template id="panel-<name>">` between `<!-- panels:start -->`
  and `<!-- panels:end -->`, and a page per project, `docs/projects/<name>/index.html` (its own title, description,
  canonical, link preview `<name>-1200.webp`, `SoftwareApplication` data, screenshots in `docs/assets/img/projects/`),
  listed in `docs/sitemap.xml` between `<!-- projects:start -->` and `<!-- projects:end -->`. Never edit those pages
  by hand. The card's name, picture and "Show info" link to the page; `assets/projects.js` opens the panel instead
  in the `<dialog id="project-pop">`, grown from the card (no animation under reduced motion; Esc, the close button
  or a backdrop click close it and focus returns to the link; a modifier or middle click still opens the page). In
  the panel, the `.pop-prev`/`.pop-next` buttons (beside it on wide screens, in a bar below it on narrow ones), the
  arrow keys and a sideways swipe move through the projects in the cards' order, wrapping; closing shrinks back to
  the card of the project shown. Each project page ends with previous and next links in the same order. **Luxel Inspection Services**: a card linking to `/inspections/`. The
  Xploders card uses Pixelify Sans (`assets/fonts/`, SIL OFL, with its licence), the game's own type.
  The header uses `luxel-wordmark-*.webp`, the logo without the "Inspection Services" line (cropped from it).
  Its link preview is `assets/img/home-card.png`, made by `tools/home-card.js`; the inspection page's is
  `social-card.png`, made by `tools/social-card.js`. Both serve `docs/` through `page.route` (no server).
- **The shared header** (`docs/assets/site-header.css`, class `top`): the same on the home, inspections and privacy
  pages (the wordmark, Inspection Services, Productions and an orange Contact button); a change to it goes to all
  three. Pixel type (Pixelify Sans) is the game's: only Xploders content wears it.
- **Old links:** luxel.tech was the inspection page until 2026-12-11; the home page's head sends its old section
  anchors (`/#thermography` and the others) to `/inspections/#<anchor>`. A new inspection section id needs adding there.
- **The inspection page** (`docs/inspections/`: `index.html`, `style.css`, `main.js`; shared images in `docs/assets/`):
  Luxel Inspection Services does drone photogrammetry, aerial mapping and thermography for large commercial and
  residential buildings; the page shows those services with animated scenes drawn in code (no photos). The notes
  below about scenes, sections and the rail are about this page. Its hero has a filled "Request a survey" button
  (`.cta-button`) to `#contact`; below 768 px the rail is hidden (the Previous/Next links remain). Real text is at
  least 12 px; the 10-11 px monospace HUD text is decorative and `aria-hidden`.
- **Privacy and ads:** `docs/privacy/index.html` is Luxel LLC's privacy policy (styled by `home.css`); it links the
  Xploders policy at https://xploders.net/privacy/, which stays there (App Store Connect and AdMob point at it). Every
  page but the 404 loads the AdSense tag in its head; `docs/ads.txt` holds the publisher line (public, as AdSense gives
  it). Luxel LLC's street address is not published (the user's wish: only if the law requires it). Anything that
  changes what the site collects or loads from other hosts updates the privacy page in the same change.
- **Search:** `docs/robots.txt` and `docs/sitemap.xml` (list every page: a new page is added there); each page has
  a canonical link, and the home and inspections pages carry schema.org data in a `ld+json` script (never a street
  address or the contact email). The inspection service area is Chicagoland.
- **What is served:** everything in `docs/`. Pages deploys from `main` / `/docs`; `docs/.nojekyll` turns off Jekyll;
  `docs/CNAME` holds the custom domain. The 404 page is site-wide and uses the inspection page's stylesheet.
- **What a push publishes:** a push to `main` puts the site live within about a minute. There are no workflows, so a
  push uses no Actions minutes.
- **Preview:** `python3 -m http.server <port> -d docs` (it opens a local server: confirm with the user first). A check
  that needs no server serves `docs/` to Playwright through `page.route`, as `tools/home-card.js` does.
- **Brand:** colours (`:root` in `style.css`) and the logo come from Luxel's main site. `assets/img/luxel-logo-700.webp`
  and `-1400.webp` (2× screens) are re-encoded from its 2172 px `luxel-logo.png`; `favicon.png` is copied as is.
- **Scenes:** `main.js` draws every scene on a 2D canvas. `addScene(canvas, { draw, still })` registers one: it is
  resized to the device pixel ratio, and drawn every frame only while on screen and the tab is visible. Each scene
  keeps its own clock (`t`, seconds while visible). `camera()` is the shared perspective projection (y up, `yaw`
  turns around the target, `pitch` looks down, up to top-down) and `ironbow()` the shared thermal colour ramp
  (also `--ironbow` in CSS). `hud(name, text)` sets the `[data-hud=name]` readouts in the overlay. Random values
  come from `seeded()`, so every visit looks the same.
- **Hero:** points sampled on a mid-rise block and a gabled house, each with a face normal (back faces are skipped)
  and a made-up temperature; sorted by temperature so each colour is drawn as one batch. A scan plane climbs over
  `HERO_SWEEP` s and recolours the points it has passed, holds, then fades back (`HERO_PERIOD`).
- **Photogrammetry:** one timeline in seconds (`PG`: capture, sparse, dense/mesh, tilt to top-down, tiles, hold,
  end). `pg` holds the blocks' faces (flat-shaded, with window quads), the points sampled on them (shuffled, so a
  growing prefix is a growing random subset), the drone's capture points and the site's ground features. The
  orthomosaic is the site drawn through the top-down camera, clipped to the tiles revealed so far. `setStage()`
  highlights the HUD stage list.
- **Thermography:** `irTemp(x, y)` is the facade's made-up surface temperature (°C, facade units 800 × 560);
  `irImages` draws the visible facade and samples `irTemp` at 200 × 140 (a thermal camera's resolution) for the
  infrared one, both once. `IR_MIN`/`IR_MAX` set the colour scale and must match the `.ramp-scale` labels in
  `index.html`. Callout temperatures are read from `irTemp`. The divider (`irState.wipe`) moves by itself until the
  visitor drags the canvas, or focuses or moves the `#ir-wipe` slider; under reduced motion it stays at the slider's value.
- **Who it's for:** `oblique()` fits a 480 × 300 unit drawing to the canvas in an oblique projection (x right, y up,
  z back); `auBox`, `auHouse` and `auRect` draw blueprint-line buildings, `auCallout` a ring with a label. The
  commercial scene's roof grid (`comCells`) fills in lane by lane behind the drone (`COM_*` timings); the residential
  scene's glows and crosshair stops come from `RES_LEAKS`. HUD readouts: `lane`, `leaks`.
- **How it works:** `addHowStep(id, i, drawIcon)` registers each step's canvas; all four share the page clock
  (`performance.now()`, `HOW_STEP` s per step), so only step `i` animates (`u` 0→1) while the others draw their
  finished state, dimmed by `.how-steps.is-running .how-step:not(.is-active)`. It sets each `.how-bar`'s `--fill`.
  Icons draw in 200 × 150 units. Checking: an icon changes only during its own step, so watch a full cycle (4 × `HOW_STEP`).
- **What you receive:** the sample report is HTML (`.report` in `style.css`, a light page with its own `--ink`
  colours); its two canvases share one top-down view in 400 × 300 units. `repTemp(x, y)` is the roof's made-up
  temperature (0–1 on the ironbow ramp), sampled once into `repIR`; `REP_FINDINGS` places the markers, in the order
  of the table's `data-finding` rows. `setFinding(i)` (row hover, focus, tap) highlights a row and its markers and
  redraws both canvases, so it also works under reduced motion. All report data is invented and labelled as a sample.
- **Navigation:** `nav.rail` in `index.html` (`body.has-rail` keeps the page clear of it with `--rail` padding) links
  each section by id (`#top`, `#photogrammetry`, `#thermography`, `#who`, `#how`, `#deliverables`,
  `#contact`); its icons are
  inline SVG drawn with `currentColor`. An `IntersectionObserver` in `main.js` sets `aria-current` on the icon of the
  section crossing the middle of the window and `.is-current` on that section; once it runs (`body.section-spy`),
  only the current section's step links show, so without JavaScript they all stay visible. `.step-link.prev` / `.next` are anchor links placed absolutely in each
  section's top and bottom padding; a new section needs a rail item and its neighbours' links updated.
- **Contact:** the address is `CON_ADDR` in `main.js`, its character codes reversed and XOR-ed with `0x2a`, and is
  only assembled when the visitor clicks "Show email address". Never write it as plain text in the repo (page,
  docs, commit messages). The scene (`drawContact`, `CON_*` timings) reuses the "Who it's for" oblique helpers.
- **Link preview:** `og:image` is `assets/img/social-card.png`, a 1200×630 screenshot of the hero's still frame made
  by `tools/social-card.js` (Playwright; not served). Regenerate it when the hero, logo or headline changes.
- **404:** `docs/404.html` uses root-relative paths (`/style.css`), since Pages serves it at any unknown path.
- **Motion:** every animation must stop under `prefers-reduced-motion: reduce`, in both `style.css` and `main.js`;
  in `main.js` each scene then draws its `still` time once.
- **Checking:** headless Chromium (Playwright) against the preview server: screenshots at 1440×900 and 390×844, no
  console errors, each canvas changes between two frames, and stays the same under `reducedMotion: 'reduce'`.
  Headless Chromium renders canvases in software, so judge smoothness on a real browser.
