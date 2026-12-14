# Luxel

The site of Luxel LLC at <https://luxel.tech/>: static pages, no build step and no dependencies.

- **Home (`/`):** Luxel LLC and its two companies: a headline, a lede opening with the team's 25 years of
  experience, two tiles that lead to each (Xploders: free for iPhone and iPad, coming soon, with Play the free demo;
  Drone and thermal inspections), then each company's section. Luxel Productions: its mission statement, the Xploders game
  (<https://xploders.net>) and twelve open-source projects on GitHub, followed by a link to the developer's
  profile (winuxnomacs.com). Every page shares one header (`docs/assets/site-header.css`): the wordmark, the two divisions and a
  Contact button. Luxel Inspection Services: a card leading to its page. The repo cards are plain HTML, refreshed by `NODE_PATH=<dir holding playwright> node tools/repos.js` (it reads GitHub's public API) when the list,
  a description or a repo's social preview changes; a repo with its own social preview on GitHub shows it across the
  top of its card (saved in `docs/assets/img/repos/`). Each card's "Show info" opens an enlarged panel describing the
  project (what it does, who it's for, features, how to get it) with "View on GitHub"; arrows (or the arrow keys, or a sideways
  swipe) move to the previous or next project. Each project has its own page at `/projects/<name>/`, with links to
  the previous and next project; their copy is in `tools/projects.json`, and the same tool writes both. Old links to luxel.tech's sections (`/#thermography` and so on) are sent to the inspection
  page.
- **Luxel Inspection Services (`/inspections/`):** drone photogrammetry, aerial mapping and thermography for large
  commercial and residential buildings across Chicagoland, with animated scenes drawn on canvas, and a "Request a survey" button in its
  first screen. The rest of this README is about this
  page.

## Preview

```sh
python3 -m http.server 8000 -d docs
```

Then open <http://localhost:8000/> (the home page) or <http://localhost:8000/inspections/>.

## What is on the page

- **Hero (Home):** the Luxel logo, "See What's Hidden." and a point-cloud building that a scan plane sweeps up, turning each
  point into its thermal colour.
- **Photogrammetry & Mapping:** what the service delivers, beside a drone that circles a building taking photos; the
  photos become a point cloud, a 3D model, and then a top-down orthomosaic map of the site.
- **Thermography:** what the service finds, beside a building facade split into a visible-light and an infrared view,
  with labelled problems (missing insulation, air leakage, moisture, an overheating breaker). Visitors drag the
  divider, or use the slider under it.
- **Who it's for:** a commercial panel (a drone surveys a warehouse roof and finds wet insulation) and a residential
  panel (heat leaks on an apartment block and a row of houses), each with the client types Luxel works for.
- **How it works:** four steps (plan the flight, fly and capture, process, deliver the report), each with a small
  animated icon; one step is active at a time while a bar over it fills.
- **What you receive:** the deliverables beside a sample report page (illustrative data): a thermal image of a flat
  roof and a roof plan with numbered findings, and a findings table. Hovering, tapping or tabbing to a row highlights
  its marker on both images.
- **Contact:** a "Show email address" button that reveals Luxel's address, as a mailto link with a Copy button,
  beside a drone sending packets to an envelope. The address is stored encoded and only assembled on the click, to
  keep it away from address harvesters; nothing on the page sends email.

A rail of icons on the left edge (always visible, also on phones) jumps to each section and lights the one on screen;
hovering or focusing an icon shows its name. The section on screen also shows "Previous" and "Next" links at its top and bottom (other sections hide theirs).

Every animation stops for visitors who ask their system for reduced motion; they see a still frame instead.

Links shared to luxel.tech's home page show `docs/assets/img/home-card.png` (made by `tools/home-card.js`); links to
`/inspections/` show `docs/assets/img/social-card.png`: the hero at 1200×630. After
changing the hero, regenerate it with `NODE_PATH=<folder holding playwright> node tools/social-card.js` (needs
Playwright with Chromium). Unknown addresses get `docs/404.html`.

## Publishing

GitHub Pages serves the `docs/` folder of `main`; a push to `main` is live within about a minute.

For search engines: `docs/robots.txt` points at `docs/sitemap.xml`, which lists every page (add new pages there); the
home and inspections pages carry schema.org structured data. Submit the sitemap in Google Search Console.

One-time setup for the custom domain:

1. Repository **Settings → Pages**: deploy from branch `main`, folder `/docs`. Custom domain: `luxel.tech`
   (`docs/CNAME` already names it).
2. DNS for `luxel.tech`: `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and
   `185.199.111.153` (optionally `AAAA` records to `2606:50c0:8000::153` through `2606:50c0:8003::153`), and a
   `www` `CNAME` to `luxeltech.github.io`.
3. Organization **Settings → Pages**: verify the domain (a `TXT` record GitHub gives you), so no other repository
   can claim it.
4. Back in the repository's Pages settings, once the certificate is issued: **Enforce HTTPS**.
