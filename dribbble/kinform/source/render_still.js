const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: +(process.argv[3]||1) });
  const shot = process.argv[2] ? '&shot=' + encodeURIComponent('file://' + path.resolve(process.argv[2])) : '';
  await p.goto('file://' + path.resolve('mockup.html') + '?x=1' + shot);
  await p.waitForTimeout(500);
  await p.screenshot({ path: process.argv[4] || 'still.png' });
  await b.close();
})();
