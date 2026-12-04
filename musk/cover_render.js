// node cover_render.js out_dir [a b]  -> cover_<v>.png
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [out, ...vs] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'cover.html'));
  await pg.evaluate(() => window.READY);
  for (const v of (vs.length ? vs : ['a', 'b'])) {
    const url = await pg.evaluate(v => { window.cover(v); return document.getElementById('c').toDataURL('image/png'); }, v);
    fs.writeFileSync(path.join(out, `cover_${v}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
