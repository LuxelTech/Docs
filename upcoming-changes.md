# Upcoming changes

## Phases (current and upcoming)

- **Up next:** luxel.tech becomes Luxel LLC's parent site (the user's request, 2026-12-11; planned from the xploders
  session, which has the Xploders context; details in "luxel.tech as the parent site" below). In order:
  0. **AdSense says "Ads.txt not found" for luxel.tech (the user, 2026-12-11, from new.md; resolved: AdSense shows
     it Authorized, the user, 2026-12-12).** Checked 2026-12-11 10:54:
     `https://luxel.tech/ads.txt` answers 200, `text/plain`, with the publisher line exactly as AdSense gave it, and
     `http://` and `http://www.` redirect to it; it went live at about 09:40 the same day, so AdSense's crawler most
     likely hasn't read it yet (it can take a few days; xploders.net's showed Authorized later on the day it was published). If
     it still says not found after a few days, ask AdSense to check again (Sites, the ads.txt status). Found while
     checking: **`https://www.luxel.tech` fails with a certificate error**: its DNS record points `www` at `luxel.tech`,
     so GitHub Pages' certificate covers only `luxel.tech`. The fix is the user's, at Namecheap (Advanced DNS): the
     `www` CNAME record's target becomes `luxeltech.github.io.` (as xploders.net's `www` points at its owner's
     `github.io`); GitHub then adds `www` to the certificate and redirects it to `luxel.tech`. Check afterwards that
     `https://www.luxel.tech/` lands on `https://luxel.tech/`.
     The user changed the record (2026-12-11; `www` now resolves to `luxeltech.github.io.`); the certificate and redirect
     wait on GitHub, then the check above.
  1. **Search (SEO audit, 2026-12-11; the user asked for the quick wins and the rest in the plan).** The
     inspection service area is **Chicagoland** (the user, 2026-12-11). Found: no `robots.txt` or sitemap, no
     structured data, an inspections h1 with no search words and no place named, long titles and descriptions, and
     no result for the company's name in a web search. Built (2026-12-11): `docs/robots.txt` and `docs/sitemap.xml`
     (the three pages; add a page there when one is added); `Organization` structured data on the home page and
     `ProfessionalService` (area served: Chicago and Chicagoland, no street address) on the inspections page; the
     inspections title "Drone Roof and Thermal Inspections in Chicagoland | Luxel", a shorter description, its h1 now
     the line above the tagline ("Drone roof and thermal inspections in Chicagoland"; "See What's Hidden." stays as
     the big tagline), the area in the contact section, US spellings for a Chicago audience; the home page names
     Chicagoland too. Done by the user (2026-12-11): luxel.tech verified in Google Search Console
     (a Domain property, by a DNS TXT record; keep the record) and `https://luxel.tech/sitemap.xml` submitted. Open, the user's: a Google Business Profile for the inspection service as a service-area
     business (the street address can stay hidden there). Later (this quarter): short articles answering buyers'
     questions (when to scan a roof, what a thermal survey can't tell you and how anomalies are confirmed on the
     ground, a survey before buying a building), each its own page linked from the inspections page; one page per
     open-source tool if they should rank beyond GitHub. Search volumes and rankings were not measured (no SEO tool
     connected).
  2. **The rest of the UX review (the user's choice, 2026-12-11; built 2026-12-11, branch `shared-header`):** one
     header on the home, inspections and privacy pages (`docs/assets/site-header.css`: the wordmark, Inspection
     Services, Productions, an orange Contact button); Pixelify Sans only on Xploders content; on phones a "Request a
     survey" bar at the bottom of the inspections page while neither the hero's button nor the contact section is on
     screen, and on touch screens "Show our email address" also opens the mail app; the privacy page names that
     button. The link preview (also the home page's inspections tile) remade with the Chicagoland line.
  3. **AdSense, the rest:** the European regulations message for luxel.tech is published, and the site was verified
     by the AdSense code snippet and its review requested (the user, 2026-12-11). Waiting on approval ("Getting
     ready" on 2026-12-12); then the user
     sends ad unit IDs and the pages get light ad slots (one per page, away from the inspection page's calls to
     action). If AdSense refuses for thin content (as xploders.net's first review was), the home page grows text.
  4. **Home page copy (the user's requests, 2026-12-12, from new.md; built 2026-12-12, branch `home-copy`):** (a) "change the luxel site to say
     xploders is free for iOS, demo in your browser" (today the Xploders tile says "Free in your browser" and the
     Productions section says the iPhone and iPad game is in testing for the App Store); (b) "Add a statement that
     Luxel has over 25 years of technology engineering experience, designing software to bridge the gaps between
     reality and digitization for real world applications." **Decided (the user, 2026-12-12):** until the
     App Store release, "Free for iPhone and iPad, coming soon. Play the demo in your browser." (the buttons "Play the
     free demo"; at release: "Free on iPhone and iPad" with the store link); the experience is the team's ("Luxel
     brings over 25 years of technology engineering experience, designing software that bridges the gap between
     reality and digitization for real-world applications"), opening the home page's lede. Checked in a browser at
     desktop and phone widths.
  5. **Preview art on the open-source cards (the user's request, 2026-12-12; built 2026-12-12 for the six with a
     preview, branch `repo-art`; the other four added by the user and the tool rerun the same day, so all ten have one;
     suigen's crop keeps the top, `FOCUS`).** Each card in the home page's
     "Open-source projects" grid shows its repo's GitHub social preview, scaled to the card's width. Found
     (2026-12-12, GitHub's GraphQL `usesCustomOpenGraphImage`): six repos have their own (jeeves, dji-thermal-cli,
     webodm-dji-thermal, webodm-dji-mission-planner, webodm-splatme, ezmtls; 1029 to 1600 px wide, JPEG or WebP);
     dji-thermal-ui, webodm-explorer, webodm-geojson and suigen only have GitHub's generated text card, which is not
     used. **Decided (the user, 2026-12-12):** the user adds social previews for those four on GitHub (Settings,
     Social preview; webodm-explorer's README has a screenshot, `docs/public/images/viewer.jpg`); until then their
     cards stay text-only. Every image sits in the same 2:1 strip at the top of the card, cropped to fill
     (`object-fit: cover`, with a per-repo crop position where a 4:3 image needs one). **Design:** `tools/repos.js`
     reads each repo page's `og:image` (no token needed) and keeps it only when it is a custom preview (served from
     `repository-images.githubusercontent.com`; the generated card comes from `opengraph.githubassets.com`), then
     writes `docs/assets/img/repos/<name>.webp` at 680 x 340 (twice the widest card, about 330 px), resized and
     cropped in Chromium through Playwright as `tools/home-card.js` does (no new dependency); a card without one gets
     no image. Images are served from luxel.tech itself, so visitors' browsers still never call GitHub and the
     privacy page needs no change. Each `<img>` has `width`/`height` (no layout shift), `loading="lazy"`,
     `decoding="async"` and empty `alt` (decorative: the card's name and description say what it is). Rerun the tool
     when a preview changes. Check in a browser at desktop and phone widths.
  6. **Selling and finding the open-source projects (the user's request, 2026-12-13; built 2026-12-13, branch
     `projects`, checked in Chromium at desktop and phone widths and with reduced motion and without JavaScript;
     the user approved the topic list the same day, and the ten repos now have their topics (from
     `tools/projects.json`) and their website set to their luxel.tech page).** The user asked for a "Show
     info" link on each card that pops the card out, enlarged and animated, with an in-depth description and a link
     to the repo in a new tab, to help sell what the projects do and make them easier to find. Found (2026-12-13):
     none of the ten repos has GitHub topics or a website link; three have docs sites (winuxnomacs.com/
     webodm-explorer/, /webodm-splatme/, /ezmtls/). Text in a pop-out all counts for the home page, so search gains
     come from a page per project. **Decided (the user, 2026-12-13):** (a) pop-out plus project pages: "Show info"
     is a link to `/projects/<name>/` (works without JavaScript and for crawlers); with JavaScript it opens the card
     into an enlarged panel (animated, none under reduced motion; Esc, the close button or a click outside close it;
     focus moves in and back) with the pitch, who it's for, the main features, "View on GitHub" (new tab) and "Full
     details" (the page); each page has its own title, description, canonical link, `SoftwareApplication` data and
     sitemap entry, and links the repo and any docs site; (b) Claude writes the copy from each README for people who
     would use the tools, and publishes; the user reviews it live and sends corrections; (c) Claude sets topics and
     the website link (the project's luxel.tech page) on the ten repos with `gh`, after the user approves the topic
     list. **Design:** the copy lives in one data file (`tools/projects.json`); `tools/repos.js` builds the cards,
     the panels' content and the pages from it, so the home page stays static and visitors' browsers never call
     GitHub. No new hosts, so the privacy page is unchanged. **Added (the user's request, 2026-12-13):** previous
     and next in the panel (arrow buttons, the arrow keys, a sideways swipe; in the cards' order, wrapping) and
     previous and next links at the foot of each project page. **Added (the user, 2026-12-13):** two more projects,
     webodm-tweakui and geotiffication (the only public, non-fork repos not yet shown), after webodm-geojson, so
     twelve cards fill whole rows of two and of three. TweakUI's map-export screenshot is left out: it shows real
     street names around a house. Their GitHub topics, website links and descriptions (the cards' lines) set with `gh`, the user's approval, 2026-12-13. geotiffication renamed geotiffy on GitHub (2026-12-14): the site follows, and the old page address
     forwards to the new one (`RENAMED` in `tools/repos.js`).
- **Later:** a contact form, only if the hidden address isn't enough: Turnstile plus a Cloudflare Worker sending
  through Resend (DNS records at Namecheap; the luxel.tech mailbox stays as it is). Not to be built until the user asks.

## luxel.tech as the parent site

**The request (the user, 2026-12-11, xploders `new.md`):** redesign luxel.tech as the splash page of Luxel LLC, the
parent company, with links to its two DBAs' products and services:

- **Luxel Productions**, a software company: highlights the Xploders game and its site (https://xploders.net), and the
  user's top ten public repos under WinuxNomacs on GitHub (the user helps pick).
- **Luxel Inspection Services**: leads to the inspection site that is luxel.tech today (this repo's page).
- luxel.tech also hosts the privacy policy and the other documents Luxel and Xploders need.
- luxel.tech and the inspection site are lightly ad-supported through AdSense. The user has added luxel.tech in
  AdSense and will not request its review until the site is ready.

**Decided (the user, 2026-12-11):**

- The inspection site moves to `luxel.tech/inspections/` (one repo, one site, one AdSense site to approve).
- Privacy: luxel.tech gets Luxel's own policy (luxel.tech, the inspection pages, AdSense, the email reveal) and a
  Legal section linking to Xploders' policy, which stays at https://xploders.net/privacy/ (already in App Store
  Connect and the AdSense and AdMob consent messages, so nothing there changes).
- Look: a clean, neutral Luxel LLC parent page; the Luxel Productions section carries a touch of Xploders' pixel
  style; the Inspection Services pages keep their current look.
- The site is this repo (LuxelTech/Docs, public), served by GitHub Pages from `main` / `/docs`. (The older multi-page
  site in `~/gitrepos/web/LUXEL`, EtherealMasonry/LUXEL, is not what luxel.tech serves.)

**Phase 1, move the inspection site to `/inspections/`:** `docs/index.html`, `main.js` and `style.css` move under
`docs/inspections/` (relative paths fixed, `assets/` shared at the root). The 404 page's root-relative paths and its
"Back to luxel.tech" link updated. Old links: the page was one page, so the old addresses are `/` and its section
anchors (`/#photogrammetry`, `/#thermography`, `/#who`, `/#how`, `/#deliverables`, `/#contact`); the new root sends
a visitor arriving with one of those anchors to `/inspections/#<anchor>` (a few lines of script, as Pages has no
server redirects). Canonical URL, `og:url` and the social card for the new address; a second social card for the
parent. CLAUDE.md's "What is served" and paths updated.

**Phase 2, the parent splash:** a header with the Luxel logo, then:

- **Luxel LLC**: one short paragraph on what the company is.
- **Luxel Productions**: Xploders (its app icon, one line, links to xploders.net and its guide; the App Store link once
  released), then the ten repos as cards: name, description, language, link. The list is static, written by a script
  in `tools/` from GitHub's API when run by hand (proposed over fetching from the visitor's browser: no request to
  GitHub from visitors, so nothing about them reaches a third party and nothing to add to the privacy policy, no
  rate limit, works without JavaScript).
- **Luxel Inspection Services**: a card with the hero's still frame and the services in a line, linking to
  `/inspections/`.
- **Footer**: Legal (Luxel's privacy policy, Xploders' privacy policy), contact (the same email reveal).

**Phase 3, legal pages:** `/privacy/` for Luxel: who is responsible (Luxel LLC; the user gives the details to publish),
what luxel.tech collects (nothing itself; GitHub Pages' server logs; AdSense cookies and personalized ads with
consent where the law asks; the email address revealed only on request), the visitor's choices, rights, the link to
Xploders' policy. "Other necessary docs": to decide (terms of use are not required for a site with no accounts or
sales; an accessibility statement is optional).

**Phase 4, AdSense:** the AdSense tag in every page's head, `docs/ads.txt` (the same publisher line as xploders.net's,
copied from AdSense when built), and the European regulations message for luxel.tech (the user, in AdSense: Privacy
& messaging; the published one names only xploders.net). Ad slots placed lightly (one per page, away from the
inspection pages' calls to action) once AdSense approves. Before requesting the review: every page has real text
(xploders.net's first review was refused for thin content), and the privacy page is live.

**Compliance notes (checked against this plan, 2026-12-11):**

- No AdSense tag goes live before the privacy page and the consent message for luxel.tech: personalized ads in the
  EEA, UK and Switzerland need Google's consent message on that domain.
- The repo cards are static, so visitors' browsers never call GitHub.
- Ads on the inspection pages may show other inspection companies' ads; AdSense's blocking controls can block
  advertiser URLs or categories (the user's call once ads run).

**The ten repos (the user, 2026-12-11):** jeeves, ezmtls, webodm-splatme, webodm-dji-mission-planner, dji-thermal-cli,
webodm-explorer, webodm-dji-thermal, dji-thermal-ui, webodm-geojson, suigen. Left out: dji-thermal-ui-docs (the docs
of dji-thermal-ui), webodm-tweakui, EtherealMasonry/django-letsencrypt (not updated since 2021), and the personal site.

**Open, to decide with the user:**

- The company details for the privacy page (Luxel LLC's legal name and the address to publish, if any).
- Whether Xploders' pages' "Luxel Productions" links point at `luxel.tech/#productions` once it exists.
- Which other documents to host.

## Decisions

- Custom domain `luxel.tech` (`docs/CNAME`).
- Layout: hero, then one section per core service, each with a scene drawn in code (no photos).
- Hero: a thermal scan sweeping up a point-cloud building.
- Logo, favicon and palette reused from Luxel's main site.
- Contact: the luxel.tech email address, revealed on request rather than a form (no accounts, DNS changes or third
  parties; the site sends nothing, so it can't be used for phishing). Never written as plain text in the repo.
- New sections go after the two service demos: who it's for, how it works, sample deliverables.
- Scenes use 2D canvas rather than WebGL: the point counts are small, and it needs no fallback.

## Done

- **Review-driven polish (the user approved the merged UX and copy reviews, 2026-12-11):** home: plain headline
  ("Games, open-source tools and drone inspections, from one small company."), shorter intro, two image tiles with
  filled buttons, Inspection Services moved above the repo cards (all ten kept), plainer repo intro and card wording
  (`OVERRIDE` and tidying in `tools/repos.js`), og:title matching the title. Inspections: a searchable title and meta
  description, a concrete subline, a "Request a survey" button in the hero, "INSPECTION SERVICES" in the HUD (also
  the 404), real labels at 12 px or more, the rail hidden below 768 px, "Show our email address". Both link previews
  remade (`tools/social-card.js` now serves through `page.route`, like `tools/home-card.js`). Not done, waiting on the
  user: the area served, a typical reply time, real credentials (drone pilot licence, thermography training), and 2-3
  real anonymised thermal images or maps; none is invented.

- **Legal page and AdSense tag (phases 3 and the start of 4, built 2026-12-11):** `docs/privacy/index.html` (Luxel
  LLC's privacy policy: hosting, what the pages do in the browser, AdSense with the consent message, legal bases,
  retention, children, rights; contact through the inspection page's email reveal; links to the Xploders policy),
  `docs/ads.txt`, the AdSense tag in the home, inspection and privacy pages' heads, privacy links in the footers.
  **Decided (the user, 2026-12-11):** no street address published unless the law requires it (as far as checked, it
  doesn't: the GDPR asks for the controller's identity and contact details, which the name and the email give).

- **The inspection site moved to `/inspections/` and the parent home page (phases 1 and 2 of "luxel.tech as the
  parent site", built 2026-12-11):** `docs/inspections/` (the old page, paths fixed, canonical URL, its footer linking
  Luxel LLC), `docs/index.html` and `docs/home.css` (the home page, the old-anchor redirect in its head),
  `tools/repos.js` (the repo cards), `tools/home-card.js` and `assets/img/home-card.png` (its link preview),
  `assets/img/luxel-wordmark-*.webp`, `assets/fonts/`, `assets/img/xploders-logo-512.png`. Checked in headless
  Chromium at 1440x900 and 390x844: images load, ten cards, no sideways scroll, `/#thermography` lands on
  `/inspections/#thermography`, the inspection page's twelve canvases, the 404 page; no console errors.

- **Scaffold and hero** (`docs/index.html`, `docs/style.css`, `docs/main.js` hero section): page chrome, logo,
  favicon, CNAME, the scene runner and the hero thermal scan.
- **Photogrammetry & Mapping** (`#photogrammetry` in `docs/index.html`, the photogrammetry section of
  `docs/main.js`): a drone circles a tower and wing leaving camera frusta, then sparse and dense points, a shaded
  mesh, and a top-down orthomosaic tiling in with a survey grid, ground control points and a scale bar.
  Still frame: the finished mesh.
- **Thermography** (`#thermography` in `docs/index.html`, the thermography section of `docs/main.js`): an
  apartment block over shops in visible light and infrared, a divider moving by itself until dragged or set with
  the `#ir-wipe` slider, pulsing callouts with temperatures, a °C scale. Still frame: divider at the slider (50%).
- **Sharing and polish** (`docs/assets/img/social-card.png` from `tools/social-card.js`, the `og:`/`twitter:` tags
  in `docs/index.html`, `docs/404.html` and `.lost` in `docs/style.css`): a 1200×630 PNG link preview of the hero,
  and a 404 page. Still open, for the user: a look on a real phone and desktop browser (smoothness, the slider by
  touch).
- **Who it's for** (`#who` in `docs/index.html`, `.audience` in `docs/style.css`, the "Who it's for" section of
  `docs/main.js`): heading "Built for big buildings.", a commercial panel (a drone flies lanes over a warehouse roof,
  a thermal grid fills in and shows wet insulation) and a residential panel (heat leaks glow on an apartment block
  and houses, a crosshair labels each), with client-type lists. The hero keeps its two links. Still frames: lane 4
  with the wet patch labelled; the window-frame leak labelled.
- **How it works** (`#how` in `docs/index.html`, `.how-*` in `docs/style.css`, the "How it works" section of
  `docs/main.js`): heading "From flight plan to report.", four steps (plan the flight, fly and capture, process,
  deliver the report) with animated icons, one active at a time with a filling bar, the others dimmed in their
  finished state; no durations. Still: every icon finished, none dimmed.
- **Sample deliverables** (`#deliverables` in `docs/index.html`, `.report` in `docs/style.css`, the "What you
  receive" section of `docs/main.js`): heading "A report, not a pile of images.", the deliverables (no file formats)
  beside a sample report page: letterhead, "Sample · illustrative data" stamp, a thermal image of a flat roof and a
  roof plan with findings 1–3, and a findings table whose rows highlight their markers (hover, focus, tap).
- **Section navigation** (`nav.rail` and the `.step-link`s in `docs/index.html`, the rail and step-link styles in
  `docs/style.css`, the section rail at the end of `docs/main.js`): six icons on the left (Home, Photogrammetry &
  Mapping, Thermography, Who it's for, How it works, Report), always visible, also on phones, with pop-out labels and
  the current section lit; "▴ Previous · <section>" / "▾ Next · <section>" links at each section's top and bottom,
  replacing the hero's "01"/"02" buttons; only the section on screen shows its links (by request, so two sections'
  links never sit side by side at a boundary). The link preview is unchanged.
- **Contact** (`#contact` in `docs/index.html`, the contact styles in `docs/style.css`, the Contact section of
  `docs/main.js`): heading "Tell us about your building.", a "Show email address" button that assembles the address
  (stored as reversed, XOR-ed character codes) into a mailto link with a Copy button; a note for visitors without
  JavaScript. Beside it a scene: a drone over a building sends packets along an arc to an envelope, which lights up
  with a tick. Rail icon: an envelope. Still frame: packets in flight.
