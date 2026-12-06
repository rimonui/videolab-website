// Renders: base.png (mockup with empty screen), toolbar state clips, cursor.png
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const states = JSON.parse(fs.readFileSync('toolbar_states.json', 'utf8'));
fs.mkdirSync('tb', { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.resolve('mockup.html'));
  await p.waitForTimeout(500);
  await p.screenshot({ path: 'base.png' });
  const clip = { x: 100, y: 64, width: 1400, height: 52 };
  for (const [i, a, pr, op] of states) {
    await p.evaluate(([a, pr, op]) => window.setState(a, pr, op), [a, pr, op]);
    await p.screenshot({ path: `tb/${String(i).padStart(4, '0')}.png`, clip });
  }
  // cursor (macOS style), rendered at 2x for clean downsampling
  const c = await b.newPage({ viewport: { width: 40, height: 48 }, deviceScaleFactor: 2 });
  await c.setContent(`<html><body style="margin:0;background:transparent">
    <svg width="40" height="48" viewBox="0 0 40 48" style="filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))">
      <path d="M6 4 L6 34 L13.5 27 L18.5 38.5 L23.5 36.3 L18.6 25 L28.5 25 Z" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>
    </svg></body></html>`);
  await c.screenshot({ path: 'cursor.png', omitBackground: true });
  await b.close();
})();
