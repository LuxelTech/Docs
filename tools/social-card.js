// Renders docs/assets/img/social-card.png (1200×630, the link preview) from the page itself: the hero at that
// size, on its reduced-motion still frame, with the parts that don't read at thumbnail size hidden.
// Serves docs/ through page.route (no server). Needs Playwright with Chromium: NODE_PATH=<dir holding playwright> node tools/social-card.js
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..', 'docs');
const out = path.join(root, 'assets', 'img', 'social-card.png'); // the inspection page's (/inspections/)
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };

const CARD_CSS = `
    body::after, .top, .sticky-cta, .rail, .step-link, .lede, .hero-cta, .service, .audience, .how, .site-footer { display: none; }
    body.has-rail { padding-left: 0; }
    .hero { min-height: 590px; padding: 0; gap: 40px; }
    .logo { width: 400px; margin-bottom: 22px; }
    .tagline { font-size: 76px; }
`;

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
        // docs/ is served to the browser through page.route: no local server
        await page.route('http://card.test/**', (route) => {
            const file = path.join(root, decodeURIComponent(new URL(route.request().url()).pathname).replace(/\/$/, '/index.html'));
            if (!file.startsWith(root) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
            route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
        });
        await page.route((url) => url.host !== 'card.test', (route) => route.fulfill({ status: 200, body: '' }));
        await page.goto('http://card.test/inspections/');
        await page.addStyleTag({ content: CARD_CSS });
        await page.waitForTimeout(500);
        await page.screenshot({ path: out });
        console.log('wrote', path.relative(process.cwd(), out));
    } finally {
        await browser.close();
    }
})();
