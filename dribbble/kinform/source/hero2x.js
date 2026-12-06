const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--hide-scrollbars'] });
  const p = await b.newPage({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: 2 });
  await p.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style'); s.textContent = '#__framer-badge-container{display:none!important}'; document.head.appendChild(s); }));
  await p.goto('https://kinform.framer.website/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(14000);
  await p.screenshot({ path: 'hero2x.png' });
  await b.close();
})();
