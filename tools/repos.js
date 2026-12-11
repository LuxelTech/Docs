// Writes the Luxel Productions repo cards into docs/index.html, between <!-- repos:start --> and <!-- repos:end -->,
// from GitHub's public API (no token: about a dozen requests, well inside the unauthenticated limit). Run by hand when
// the list or a repo's description changes: node tools/repos.js
// The page stays static, so visitors' browsers never call GitHub.
const fs = require('fs');
const path = require('path');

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

/** One sentence, straight apostrophes, ending with a period. @param {string} text */
const tidy = (text) => {
    const t = text.trim().replace(/[\u2018\u2019]/g, "'");
    return /[.!?]$/.test(t) ? t : `${t}.`;
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function main() {
    const cards = [];
    for (const name of REPOS) {
        const res = await fetch(`https://api.github.com/repos/${OWNER}/${name}`, {
            headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'luxel-docs-repos-tool' },
        });
        if (!res.ok) throw new Error(`${name}: GitHub answered ${res.status}`);
        const r = await res.json();
        if (r.private || r.fork || r.archived) throw new Error(`${name}: private, a fork or archived`);
        const description = OVERRIDE[name] || (r.description || '').trim() || FALLBACK[name];
        if (!description) throw new Error(`${name}: no description and no fallback`);
        cards.push(`                <li class="repo">
                    <a href="${esc(r.html_url)}">
                        <span class="repo-name">${esc(r.name)}</span>
                        <span class="repo-desc">${esc(tidy(description))}</span>
                        <span class="repo-lang">${esc(r.language || 'Code')}</span>
                    </a>
                </li>`);
    }
    const file = path.join(__dirname, '..', 'docs', 'index.html');
    const html = fs.readFileSync(file, 'utf8');
    const re = /(<!-- repos:start -->)[\s\S]*?(\n[ \t]*<!-- repos:end -->)/;
    if (!re.test(html)) throw new Error('no repos markers in docs/index.html');
    fs.writeFileSync(file, html.replace(re, (_, start, end) => `${start}\n${cards.join('\n')}${end}`));
    console.log(`wrote ${cards.length} repo cards`);
}

main().catch((e) => {
    console.error(e.message);
    process.exit(1);
});
