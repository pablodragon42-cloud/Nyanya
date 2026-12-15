// usage: node shot.js page.html out.png [w h]
const { chromium } = require('playwright');
(async () => {
  const [, , page, out, w = '2400', h = '1500'] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', m => console.log('console:', m.text()));
  p.on('pageerror', e => console.log('PAGEERROR:', e.message));
  await p.goto('file://' + require('path').resolve(page));
  await p.waitForTimeout(300);
  await p.locator('canvas').screenshot({ path: out });
  await b.close();
})();
