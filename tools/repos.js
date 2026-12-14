// Builds Luxel Productions' open-source projects from GitHub's public API (no token: a few dozen requests, inside the
// unauthenticated limit) and the copy in tools/projects.json:
//   - the home page's cards, between <!-- repos:start --> and <!-- repos:end --> in docs/index.html, with each
//     project's pop-out panel as a <template> (docs/assets/projects.js opens it);
//   - one page per project, docs/projects/<name>/index.html, listed in docs/sitemap.xml between its markers;
//   - pictures: each repo's own social preview, cropped to 2:1 (docs/assets/img/repos/<name>.webp at 680 x 340 for
//     the card, <name>-1200.webp for the panel, the page and its link preview), and the screenshots projects.json
//     names, from the repo (docs/assets/img/projects/<name>-<n>.webp, at most 1200 px wide). Resized in Chromium.
// Run by hand when the list, the copy, a description or a picture changes:
//   NODE_PATH=<dir holding playwright> node tools/repos.js
// Everything is static: visitors' browsers never call GitHub.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OWNER = 'WinuxNomacs';
// the twelve, in the page's order (the ten chosen by the user, 2026-12-11; two added, 2026-12-13: twelve fills
// whole rows of two and of three)
const REPOS = [
    'jeeves', 'dji-thermal-cli', 'dji-thermal-ui', 'webodm-dji-thermal', 'webodm-dji-mission-planner',
    'webodm-explorer', 'webodm-splatme', 'webodm-geojson', 'webodm-tweakui', 'geotiffy', 'ezmtls', 'suigen',
];
// used where a repo has no GitHub description (summarised from its README)
const FALLBACK = {
    'dji-thermal-cli': 'Turns DJI radiometric thermal photos (R-JPEG) into temperatures, from the command line.',
    'webodm-dji-thermal': 'WebODM plugin: process DJI radiometric thermal photos into temperature maps.',
    'webodm-explorer': "WebODM plugin: browse a project's outputs and share maps, point clouds, models and splats by link, no login needed.",
    'webodm-splatme': "WebODM plugin: trains a task's Gaussian splats automatically with OpenSplat or LichtFeld Studio.",
    'webodm-geojson': "WebODM plugin: draw, import and share boundary polygons that crop a task's results.",
    ezmtls: 'Easy mutual TLS for Python applications, without the PKI homework.',
    suigen: 'A desktop app that animates events inside a single atom in 3D, for teaching.',
    'webodm-tweakui': "WebODM plugin: small improvements to WebODM's interface, from themes and a faster map to CAD-ready exports.",
    geotiffy: 'View, edit and analyze GeoTIFF and other raster files from one self-contained program: desktop map, command line and SDK.',
};

// wins over GitHub's description: plainer wording for general readers (each supported by the repo's README)
const OVERRIDE = {
    jeeves: 'A Claude Code plugin that versions and syncs your global Claude Code preferences.',
    'dji-thermal-ui':
        'DJI Thermal Analyzer: analyze, convert, mosaic and measure DJI thermal flights in your browser, on your own computer.',
};

// a repo's own social preview is served from here; GitHub's generated text card (not used) from opengraph.githubassets.com
const PREVIEW_HOST = 'repository-images.githubusercontent.com';
const CARD = { width: 680, height: 340 }; // twice the widest card
const LARGE = { width: 1200, height: 600 }; // the panel, the page and its link preview
const SHOT_MAX = 1200;
// where the 2:1 crop sits on a taller image: 0 keeps the top, 1 the bottom (default 0.5, the middle)
const FOCUS = { suigen: 0 }; // suigen's title sits at the very top of its 16:9 preview
const SITE = 'https://luxel.tech';
// a renamed repo's old page address keeps working: it forwards to the new page (old name: new name)
const RENAMED = { geotiffication: 'geotiffy' }; // renamed 2026-12-14
const LICENSES = {
    MIT: 'https://opensource.org/license/mit',
    'AGPL-3.0': 'https://www.gnu.org/licenses/agpl-3.0.html',
};

const docs = path.join(__dirname, '..', 'docs');
const artDir = path.join(docs, 'assets', 'img', 'repos');
const shotDir = path.join(docs, 'assets', 'img', 'projects');
const pagesDir = path.join(docs, 'projects');
const copy = Object.fromEntries(
    JSON.parse(fs.readFileSync(path.join(__dirname, 'projects.json'), 'utf8')).map((p) => [p.name, p]),
);

/** One sentence, straight apostrophes, ending with a period. @param {string} text */
const tidy = (text) => {
    const t = text.trim().replace(/[‘’]/g, "'");
    return /[.!?]$/.test(t) ? t : `${t}.`;
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Escaped text with `code` spans. */
const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
/** Plain text for meta tags and structured data (no backticks). */
const plain = (s) => s.replace(/`/g, '');

/** The repo's own social preview URL, or null when it has only GitHub's generated card. @param {string} url */
async function previewOf(url) {
    const res = await fetch(url, { headers: { 'User-Agent': 'luxel-docs-repos-tool' } });
    if (!res.ok) throw new Error(`${url}: GitHub answered ${res.status}`);
    const m = (await res.text()).match(/<meta property="og:image" content="([^"]+)"/);
    if (!m) throw new Error(`${url}: no og:image`);
    const image = new URL(m[1].replace(/&amp;/g, '&'));
    return image.protocol === 'https:' && image.hostname === PREVIEW_HOST ? image.href : null;
}

/** Downloads an image, refusing anything that isn't one. */
async function download(url, what) {
    const res = await fetch(url, { headers: { 'User-Agent': 'luxel-docs-repos-tool' } });
    if (!res.ok) throw new Error(`${what}: ${url} answered ${res.status}`);
    const type = (res.headers.get('content-type') || '').split(';')[0];
    const ext = path.extname(new URL(url).pathname).toLowerCase();
    const byExt = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif' };
    // raw.githubusercontent.com serves every file as text/plain or octet-stream: trust the extension there
    const real = type.startsWith('image/') ? type : byExt[ext];
    if (!real) throw new Error(`${what}: ${url} is ${type || 'untyped'}, not an image`);
    return { bytes: await res.arrayBuffer(), type: real };
}

/**
 * Draws an image at the given size in the browser and returns WebP bytes and the size written. With `crop`, it fills
 * width x height, cropped (focus: 0 top, 1 bottom); without, it fits within width, keeping its shape.
 */
async function toWebp(page, { bytes, type }, { width, height, crop, focus = 0.5 }) {
    const out = await page.evaluate(
        async ({ data, type, width, height, crop, focus }) => {
            const raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
            const img = await createImageBitmap(new Blob([raw], { type }));
            let w = width;
            let h = height;
            let sx = 0;
            let sy = 0;
            let sw = img.width;
            let sh = img.height;
            if (crop) {
                const scale = Math.max(w / img.width, h / img.height);
                sw = w / scale;
                sh = h / scale;
                sx = (img.width - sw) / 2;
                sy = (img.height - sh) * focus;
            } else {
                w = Math.min(width, img.width);
                h = Math.round((img.height * w) / img.width);
            }
            const canvas = new OffscreenCanvas(w, h);
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
            const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.82 });
            if (blob.type !== 'image/webp') throw new Error(`the browser wrote ${blob.type}, not WebP`);
            const bytes = new Uint8Array(await blob.arrayBuffer());
            let s = '';
            for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
            return { b64: btoa(s), w, h };
        },
        { data: Buffer.from(bytes.bytes ?? bytes).toString('base64'), type, width, height, crop, focus },
    );
    return { data: Buffer.from(out.b64, 'base64'), width: out.w, height: out.h };
}

/** The panel's content (also the start of the page's): the same copy in both places. */
function panelBody(p, r, { pageHref }) {
    const links = [
        `<a class="button" href="${esc(r.html_url)}" target="_blank" rel="noopener">View on GitHub</a>`,
        p.docs ? `<a href="${esc(p.docs)}" target="_blank" rel="noopener">Read the docs</a>` : '',
        pageHref ? `<a href="${esc(pageHref)}">Full details</a>` : '',
    ].filter(Boolean);
    return `<p class="eyebrow">Open-source project</p>
<h2 class="pp-title">${esc(p.title)}</h2>
<p class="pp-tagline">${rich(p.tagline)}</p>
<p>${rich(p.pitch)}</p>
<p><strong>Who it's for:</strong> ${rich(p.audience)}</p>${p.note ? `\n<p class="pp-note">${rich(p.note)}</p>` : ''}
<h3>What it does</h3>
<ul class="pp-features">
${p.features.map((f) => `<li>${rich(f)}</li>`).join('\n')}
</ul>
<h3>Get it</h3>
<p>${rich(p.getting)}${p.requirements ? ` ${rich(p.requirements)}` : ''}</p>
<p class="pp-facts">${esc(r.language || 'Code')} · ${esc(p.license)} licence · free and open source</p>
<p class="links">${links.join(' ')}</p>`;
}

/** A project's own page; `around` names the previous and next projects, for the links at its foot. */
function projectPage(p, r, art, shots, around) {
    const url = `${SITE}/projects/${r.name}/`;
    const title = `${p.pageTitle} | Luxel`;
    const data = {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: p.title,
        description: plain(p.pitch),
        url,
        sameAs: r.html_url,
        applicationCategory: p.category,
        ...(p.os ? { operatingSystem: p.os } : {}),
        ...(LICENSES[p.license] ? { license: LICENSES[p.license] } : {}),
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        ...(art ? { image: `${SITE}/assets/img/repos/${art.large}` } : {}),
        publisher: { '@type': 'Organization', name: 'Luxel Productions', url: `${SITE}/#productions` },
    };
    const hero = art
        ? `<img class="pp-hero" src="../../assets/img/repos/${esc(art.large)}" width="${LARGE.width}" height="${LARGE.height}" alt="">`
        : '';
    const figures = shots
        .map(
            (s) => `            <figure>
                <img src="../../assets/img/projects/${esc(s.file)}" width="${s.width}" height="${s.height}" alt="${esc(s.alt)}" loading="lazy" decoding="async">
                <figcaption>${esc(s.alt)}</figcaption>
            </figure>`,
        )
        .join('\n');
    return `<!doctype html>
<html lang="en">
<!-- written by tools/repos.js from tools/projects.json: edit those, not this file -->
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(plain(p.metaDescription))}">
    <link rel="canonical" href="${url}">
    <meta name="theme-color" content="#05040a">
    <meta property="og:type" content="website">
    <meta property="og:url" content="${url}">
    <meta property="og:title" content="${esc(p.title)}">
    <meta property="og:description" content="${esc(plain(p.metaDescription))}">${
        art
            ? `
    <meta property="og:image" content="${SITE}/assets/img/repos/${esc(art.large)}">
    <meta property="og:image:width" content="${LARGE.width}">
    <meta property="og:image:height" content="${LARGE.height}">
    <meta name="twitter:card" content="summary_large_image">`
            : ''
    }
    <link rel="icon" href="../../assets/img/favicon.png">
    <link rel="stylesheet" href="../../assets/site-header.css">
    <link rel="stylesheet" href="../../home.css">
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5865272435231562"
        crossorigin="anonymous"></script>
    <script type="application/ld+json">
${JSON.stringify(data, null, 4).replace(/</g, '\\u003c')}
    </script>
</head>
<body>
    <header class="top">
        <a class="brand" href="../../"><img src="../../assets/img/luxel-wordmark-700.webp"
                srcset="../../assets/img/luxel-wordmark-700.webp 1x, ../../assets/img/luxel-wordmark-1400.webp 2x" width="664"
                height="97" alt="Luxel, home"></a>
        <nav aria-label="Site">
            <a href="../../inspections/">Inspection Services</a>
            <a href="../../#productions">Productions</a>
            <a class="nav-contact" href="../../inspections/#contact">Contact</a>
        </nav>
    </header>
    <main class="project-page">
        <p class="crumbs"><a href="../../#productions">Luxel Productions</a> › <a href="../../#projects">Open-source projects</a></p>
        <article class="pp">
            ${hero}
            <div class="pp-body">
${panelBody(p, r, {})
    .replace('<h2 class="pp-title">', '<h1 class="pp-title">')
    .replace(/<\/h2>/, '</h1>')
    .replace(/<h3>/g, '<h2>')
    .replace(/<\/h3>/g, '</h2>')
    .split('\n')
    .map((l) => `                ${l}`)
    .join('\n')}
            </div>
        </article>${
            figures
                ? `
        <section class="pp-shots" aria-label="Screenshots">
${figures}
        </section>`
                : ''
        }
        <nav class="pp-pager" aria-label="More projects">
            <a rel="prev" href="../${esc(around.prev)}/">‹ ${esc(around.prev)}</a>
            <a rel="next" href="../${esc(around.next)}/">${esc(around.next)} ›</a>
        </nav>
        <p class="more"><a href="../../#projects">All open-source projects from Luxel Productions</a></p>
    </main>
    <footer class="site-footer">
        <span>© 2026 Luxel LLC</span>
        <nav aria-label="Legal and contact">
            <a href="../../privacy/">Privacy policy</a>
            <a href="https://xploders.net/privacy/">Xploders privacy policy</a>
            <a href="../../inspections/#contact">Contact</a>
        </nav>
    </footer>
</body>
</html>
`;
}

/** Replaces what sits between `<!-- key:start -->` and `<!-- key:end -->` in a file. */
function between(file, key, text) {
    const html = fs.readFileSync(file, 'utf8');
    const re = new RegExp(`(<!-- ${key}:start -->)[\\s\\S]*?(\\n[ \\t]*<!-- ${key}:end -->)`);
    if (!re.test(html)) throw new Error(`no ${key} markers in ${path.relative(docs, file)}`);
    fs.writeFileSync(file, html.replace(re, (_, start, end) => `${start}\n${text}${end}`));
}

async function main() {
    for (const name of REPOS) {
        const p = copy[name];
        if (!p) throw new Error(`${name}: not in tools/projects.json`);
        for (const k of ['title', 'pageTitle', 'tagline', 'pitch', 'audience', 'getting', 'license', 'metaDescription', 'category'])
            if (!p[k]) throw new Error(`${name}: projects.json has no ${k}`);
        if (p.metaDescription.length > 160) throw new Error(`${name}: metaDescription over 160 characters`);
    }
    const cards = [];
    const templates = [];
    const keptArt = new Set();
    const keptShots = new Set();
    for (const d of [artDir, shotDir, pagesDir]) fs.mkdirSync(d, { recursive: true });
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        for (const name of REPOS) {
            const p = copy[name];
            const res = await fetch(`https://api.github.com/repos/${OWNER}/${name}`, {
                headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'luxel-docs-repos-tool' },
            });
            if (!res.ok) throw new Error(`${name}: GitHub answered ${res.status}`);
            const r = await res.json();
            if (r.private || r.fork || r.archived) throw new Error(`${name}: private, a fork or archived`);
            const description = OVERRIDE[name] || (r.description || '').trim() || FALLBACK[name];
            if (!description) throw new Error(`${name}: no description and no fallback`);

            let art = null;
            const preview = await previewOf(r.html_url);
            if (preview) {
                const img = await download(preview, `${name}'s preview`);
                const focus = FOCUS[name] ?? 0.5;
                art = { card: `${name}.webp`, large: `${name}-1200.webp` };
                fs.writeFileSync(path.join(artDir, art.card), (await toWebp(page, img, { ...CARD, crop: true, focus })).data);
                fs.writeFileSync(path.join(artDir, art.large), (await toWebp(page, img, { ...LARGE, crop: true, focus })).data);
                keptArt.add(art.card).add(art.large);
            }
            const shots = [];
            for (const [i, s] of (p.screenshots || []).entries()) {
                const src = `https://raw.githubusercontent.com/${OWNER}/${name}/${r.default_branch}/${s.path
                    .split('/')
                    .map(encodeURIComponent)
                    .join('/')}`;
                const img = await download(src, `${name}'s screenshot`);
                const file = `${name}-${i + 1}.webp`;
                const out = await toWebp(page, img, { width: SHOT_MAX, height: 0, crop: false });
                fs.writeFileSync(path.join(shotDir, file), out.data);
                keptShots.add(file);
                shots.push({ file, alt: s.alt, width: out.width, height: out.height });
            }

            const href = `projects/${name}/`;
            const artTag = art
                ? `
                    <a class="repo-art-link" href="${href}" data-project="${name}" tabindex="-1" aria-hidden="true"><img class="repo-art" src="assets/img/repos/${esc(art.card)}" width="${CARD.width}" height="${CARD.height}" alt="" loading="lazy" decoding="async"></a>`
                : '';
            cards.push(`                <li class="repo" id="project-${name}">${artTag}
                    <h4 class="repo-name"><a href="${href}" data-project="${name}">${esc(r.name)}</a></h4>
                    <p class="repo-desc">${esc(tidy(description))}</p>
                    <p class="repo-foot">
                        <span class="repo-lang">${esc(r.language || 'Code')}</span>
                        <a class="repo-info" href="${href}" data-project="${name}">Show info</a>
                        <a class="repo-gh" href="${esc(r.html_url)}" target="_blank" rel="noopener">GitHub<span class="visually-hidden"> (${esc(r.name)}, opens in a new tab)</span></a>
                    </p>
                </li>`);
            const hero = art
                ? `<img class="pp-hero" src="assets/img/repos/${esc(art.large)}" width="${LARGE.width}" height="${LARGE.height}" alt="">\n`
                : '';
            templates.push(`                <template id="panel-${name}">
${(hero + `<div class="pp-body">\n${panelBody(p, r, { pageHref: href })}\n</div>`)
    .split('\n')
    .map((l) => `                    ${l}`)
    .join('\n')}
                </template>`);

            const dir = path.join(pagesDir, name);
            fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(path.join(dir, 'index.html'), projectPage(p, r, art, shots, {
                prev: REPOS[(REPOS.indexOf(name) + REPOS.length - 1) % REPOS.length],
                next: REPOS[(REPOS.indexOf(name) + 1) % REPOS.length],
            }));
        }
    } finally {
        await browser.close();
    }
    // pictures and pages no longer used (a preview removed on GitHub, a repo dropped from the list) go too
    for (const f of fs.readdirSync(artDir)) if (!keptArt.has(f)) fs.rmSync(path.join(artDir, f));
    for (const f of fs.readdirSync(shotDir)) if (!keptShots.has(f)) fs.rmSync(path.join(shotDir, f));
    for (const [old, now] of Object.entries(RENAMED)) {
        const url = `${SITE}/projects/${now}/`;
        fs.mkdirSync(path.join(pagesDir, old), { recursive: true });
        fs.writeFileSync(
            path.join(pagesDir, old, 'index.html'),
            `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Moved to ${now} | Luxel</title>
    <meta name="robots" content="noindex">
    <link rel="canonical" href="${url}">
    <meta http-equiv="refresh" content="0; url=../${now}/">
</head>
<body>
    <p>${old} is now <a href="../${now}/">${now}</a>.</p>
</body>
</html>
`,
        );
    }
    for (const d of fs.readdirSync(pagesDir))
        if (!REPOS.includes(d) && !(d in RENAMED)) fs.rmSync(path.join(pagesDir, d), { recursive: true });

    between(path.join(docs, 'index.html'), 'repos', cards.join('\n'));
    between(path.join(docs, 'index.html'), 'panels', templates.join('\n'));
    between(
        path.join(docs, 'sitemap.xml'),
        'projects',
        REPOS.map((n) => `  <url><loc>${SITE}/projects/${n}/</loc></url>`).join('\n'),
    );
    console.log(`wrote ${cards.length} cards, panels and pages; ${keptArt.size / 2} previews, ${keptShots.size} screenshots`);
}

main().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
