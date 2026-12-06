// Records the page reload animation with CDP screencast.
// usage: node cast.js <outDir> <rate>   (rate <1 slows every animation down)
const { chromium } = require('playwright');
const fs = require('fs');
const out = process.argv[2] || 'sc';
const rate = parseFloat(process.argv[3] || '1');
fs.mkdirSync(out, { recursive: true });

// Slows JS time (rAF / performance.now / Date.now / timers) by `rate`, so
// framer-motion springs run in slow motion and we capture more frames per real second.
const slowTime = (rate) => {
  if (rate === 1) return;
  const realPerf = performance.now.bind(performance);
  const realDate = Date.now;
  const p0 = realPerf(), d0 = realDate();
  performance.now = () => p0 + (realPerf() - p0) * rate;
  Date.now = () => d0 + (realDate() - d0) * rate;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf(() => cb(performance.now()));
  const st = window.setTimeout.bind(window);
  window.setTimeout = (fn, ms, ...a) => st(fn, (ms || 0) / rate, ...a);
  const si = window.setInterval.bind(window);
  window.setInterval = (fn, ms, ...a) => si(fn, (ms || 0) / rate, ...a);
};

(async () => {
  const b = await chromium.launch({ args: ['--hide-scrollbars'] });
  const ctx = await b.newContext({ viewport: { width: 1440, height: +(process.env.VH||900) }, deviceScaleFactor: +(process.env.DPR||1) });
  const p = await ctx.newPage();
  await p.goto('https://kinform.framer.website/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(3000); // warm cache
  await p.addInitScript(slowTime, rate);
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Animation.enable');
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    frames.push({ t: f.metadata.timestamp, d: f.data });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  // hide the "Made in Framer" badge on every load
  await p.addInitScript(() => {
    const s = document.createElement('style');
    s.textContent = '#__framer-badge-container{display:none!important}';
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(s));
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1, maxWidth: 2880, maxHeight: 2200 });
  await p.waitForTimeout(400);
  const navDone = p.reload({ waitUntil: 'commit' });
  // slow down WAAPI / CSS animations too, as soon as the new document exists
  await navDone;
  await cdp.send('Animation.setPlaybackRate', { playbackRate: rate }).catch(() => {});
  await p.waitForTimeout((+process.env.DUR||9000) / rate);
  await cdp.send('Page.stopScreencast');
  const t0 = frames[0].t;
  frames.forEach((f, i) => fs.writeFileSync(`${out}/f${String(i).padStart(5, '0')}.jpg`, Buffer.from(f.d, 'base64')));
  // store "content time" = real time * rate
  fs.writeFileSync(`${out}/times.json`, JSON.stringify(frames.map((f) => (f.t - t0) * rate)));
  console.log('frames', frames.length, 'span(content s)', ((frames.at(-1).t - t0) * rate).toFixed(2));
  await b.close();
})();
