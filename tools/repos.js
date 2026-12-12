// Writes the Luxel Productions repo cards into docs/index.html, between <!-- repos:start --> and <!-- repos:end -->,
// from GitHub's public API (no token: about a dozen requests, well inside the unauthenticated limit), and each repo's
// own social preview, if it has one, as docs/assets/img/repos/<name>.webp (680 x 340, cropped to 2:1 in Chromium).
// Run by hand when the list, a description or a preview changes:
//   NODE_PATH=<dir holding playwright> node tools/repos.js
// The page stays static, so visitors' browsers never call GitHub.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const OWNER = 'WinuxNomacs';
// the ten, in the page's order (chosen by the user, 2026-12-11)
const REPOS = [
    'jeeves', 'dji-thermal-cli', 'dji-thermal-ui', 'webodm-dji-thermal', 'webodm-dji-mission-planner',
    'webodm-explorer', 'webodm-splatme', 'webodm-geojson', 'ezmtls', 'suigen',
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
};

// wins over GitHub's description: plainer wording for general readers (each supported by the repo's README)
const OVERRIDE = {
    jeeves: 'A Claude Code plugin that versions and syncs your global Claude Code preferences.',
    'dji-thermal-ui':
        'DJI Thermal Analyzer: analyze, convert, mosaic and measure DJI thermal flights in your browser, on your own computer.',
};

// a repo's own social preview is served from here; GitHub's generated text card (not used) from opengraph.githubassets.com
const PREVIEW_HOST = 'repository-images.githubusercontent.com';
const ART = { width: 680, height: 340 }; // twice the widest card
// where the 2:1 crop sits on a taller image: 0 keeps the top, 1 the bottom (default 0.5, the middle)
const FOCUS = { suigen: 0 }; // suigen's title sits at the very top of its 16:9 preview
const artDir = path.join(__dirname, '..', 'docs', 'assets', 'img', 'repos');

/** One sentence, straight apostrophes, ending with a period. @param {string} text */
const tidy = (text) => {
    const t = text.trim().replace(/[‘’]/g, "'");
    return /[.!?]$/.test(t) ? t : `${t}.`;
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The repo's own social preview URL, or null when it has only GitHub's generated card. @param {string} url */
async function previewOf(url) {
    const res = await fetch(url, { headers: { 'User-Agent': 'luxel-docs-repos-tool' } });
    if (!res.ok) throw new Error(`${url}: GitHub answered ${res.status}`);
    const m = (await res.text()).match(/<meta property="og:image" content="([^"]+)"/);
    if (!m) throw new Error(`${url}: no og:image`);
    const image = new URL(m[1].replace(/&amp;/g, '&'));
    return image.protocol === 'https:' && image.hostname === PREVIEW_HOST ? image.href : null;
}

/** Scales and crops an image to ART in the browser, returning WebP bytes. */
async function toArt(page, bytes, type, focus) {
    const b64 = await page.evaluate(
        async ({ data, type, w, h, focus }) => {
            const raw = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
            const img = await createImageBitmap(new Blob([raw], { type }));
            const scale = Math.max(w / img.width, h / img.height);
            const sw = w / scale;
            const sh = h / scale;
            const canvas = new OffscreenCanvas(w, h);
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) * focus, sw, sh, 0, 0, w, h);
            const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.82 });
            if (blob.type !== 'image/webp') throw new Error(`the browser wrote ${blob.type}, not WebP`);
            const out = new Uint8Array(await blob.arrayBuffer());
            let s = '';
            for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode(...out.subarray(i, i + 0x8000));
            return btoa(s);
        },
        { data: Buffer.from(bytes).toString('base64'), type, w: ART.width, h: ART.height, focus },
    );
    return Buffer.from(b64, 'base64');
}

/** The card's picture, or '' when the repo has no preview of its own. */
async function artFor(page, name, htmlUrl, kept) {
    const preview = await previewOf(htmlUrl);
    if (!preview) return '';
    const img = await fetch(preview);
    if (!img.ok) throw new Error(`${name}: its preview answered ${img.status}`);
    const type = (img.headers.get('content-type') || '').split(';')[0];
    if (!type.startsWith('image/')) throw new Error(`${name}: its preview is ${type || 'untyped'}, not an image`);
    const file = `${name}.webp`;
    fs.writeFileSync(path.join(artDir, file), await toArt(page, await img.arrayBuffer(), type, FOCUS[name] ?? 0.5));
    kept.add(file);
    return `
                        <img class="repo-art" src="assets/img/repos/${esc(file)}" width="${ART.width}" height="${ART.height}" alt="" loading="lazy" decoding="async">`;
}

async function main() {
    const cards = [];
    const kept = new Set();
    fs.mkdirSync(artDir, { recursive: true });
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        for (const name of REPOS) {
            const res = await fetch(`https://api.github.com/repos/${OWNER}/${name}`, {
                headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'luxel-docs-repos-tool' },
            });
            if (!res.ok) throw new Error(`${name}: GitHub answered ${res.status}`);
            const r = await res.json();
            if (r.private || r.fork || r.archived) throw new Error(`${name}: private, a fork or archived`);
            const description = OVERRIDE[name] || (r.description || '').trim() || FALLBACK[name];
            if (!description) throw new Error(`${name}: no description and no fallback`);
            const art = await artFor(page, name, r.html_url, kept);
            cards.push(`                <li class="repo">
                    <a href="${esc(r.html_url)}">${art}
                        <span class="repo-name">${esc(r.name)}</span>
                        <span class="repo-desc">${esc(tidy(description))}</span>
                        <span class="repo-lang">${esc(r.language || 'Code')}</span>
                    </a>
                </li>`);
        }
    } finally {
        await browser.close();
    }
    // a preview removed on GitHub (or a repo dropped from the list) loses its picture here too
    for (const f of fs.readdirSync(artDir)) if (!kept.has(f)) fs.rmSync(path.join(artDir, f));
    const file = path.join(__dirname, '..', 'docs', 'index.html');
    const html = fs.readFileSync(file, 'utf8');
    const re = /(<!-- repos:start -->)[\s\S]*?(\n[ \t]*<!-- repos:end -->)/;
    if (!re.test(html)) throw new Error('no repos markers in docs/index.html');
    fs.writeFileSync(file, html.replace(re, (_, start, end) => `${start}\n${cards.join('\n')}${end}`));
    console.log(`wrote ${cards.length} repo cards, ${kept.size} with a preview`);
}

main().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
