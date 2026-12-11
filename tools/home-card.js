// Renders docs/assets/img/home-card.png (1200×630), the link preview of the home page: the Luxel wordmark and the two
// companies, the Xploders icon beside the inspection page's own card. Serves docs/ to the browser through
// page.route (no server). Needs Playwright with Chromium: NODE_PATH=<dir holding playwright> node tools/home-card.js
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..', 'docs');
const out = path.join(root, 'assets', 'img', 'home-card.png');
const types = { '.html': 'text/html', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.ttf': 'font/ttf' };

const CARD = `<!doctype html><html><head><link rel="stylesheet" href="/home.css"><style>
  body { margin: 0; width: 1200px; height: 630px; overflow: hidden; display: grid; grid-template-columns: 560px 1fr;
         align-items: center; gap: 40px; padding: 0 64px; box-sizing: border-box; }
  .mark { width: 420px; display: block; margin-bottom: 26px; }
  h1 { font-size: 64px; margin: 0 0 18px; }
  p { margin: 10px 0; font-size: 23px; line-height: 1.35; color: var(--text-soft); }
  p b { color: var(--text); }
  .art { position: relative; height: 420px; }
  .art .insp { position: absolute; right: 0; top: 40px; width: 480px; border-radius: 14px;
               border: 1px solid rgba(255,126,55,.35); }
  .art .icon { position: absolute; left: 0; bottom: 0; width: 190px; border-radius: 38px; image-rendering: pixelated;
               box-shadow: 0 12px 40px rgba(0,0,0,.6); }
</style></head><body>
  <div><img class="mark" src="/assets/img/luxel-wordmark-1400.webp" alt="">
    <h1>Luxel LLC</h1>
    <p><b>Luxel Productions</b>: games and open-source tools</p>
    <p><b>Luxel Inspection Services</b>: drone mapping and thermography</p></div>
  <div class="art"><img class="insp" src="/assets/img/social-card.png" alt="">
    <img class="icon" src="/assets/img/xploders-logo-512.png" alt=""></div>
</body></html>`;

(async () => {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
        await page.route('http://card.test/**', (route) => {
            const p = new URL(route.request().url()).pathname;
            if (p === '/') return route.fulfill({ body: CARD, contentType: 'text/html' });
            const file = path.join(root, decodeURIComponent(p));
            if (!file.startsWith(root) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
            route.fulfill({ body: fs.readFileSync(file), contentType: types[path.extname(file)] || 'application/octet-stream' });
        });
        await page.goto('http://card.test/');
        await page.waitForTimeout(400);
        await page.screenshot({ path: out });
        console.log('wrote', path.relative(process.cwd(), out));
    } finally {
        await browser.close();
    }
})();
