// usage: node stills.js out_dir t1 t2 ...   (or "sheet" to render the character sheet)
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('console', m => console.log('[page]', m.text()));
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'anim.html'));
  await pg.evaluate(() => window.READY);
  for (const t of ts) {
    if (t === 'sheet') await pg.evaluate(() => window.sheet());
    else await pg.evaluate(tt => window.render(tt), parseFloat(t));
    const url = await pg.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', 0.85));
    fs.writeFileSync(path.join(out, `f_${t}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
