// Рендер кадров в headless Chromium. Использование:
//   node render.js frames <out_dir> t1 t2 ...        — отдельные кадры (JPEG) по времени
//   node render.js range <out.mp4> <f0> <f1>          — диапазон кадров в видеофайл (без звука)
// VERT=1 в окружении — вертикальная версия 1080×1920
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const root = __dirname, types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const [, , mode, out, ...rest] = process.argv;
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(p, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); s.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: process.env.VERT ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('PAGE ERROR', e.message)); pg.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
  await pg.goto(`http://localhost:${port}/index.html${process.env.VERT ? '?v=1' : ''}`);
  await pg.waitForFunction('window.ready || window.initError', null, { timeout: 180000 });
  const err = await pg.evaluate('window.initError'); if (err) { console.log('INIT ERROR', err); process.exit(1); }
  const t0 = Date.now();
  if (mode === 'frames') {
    fs.mkdirSync(out, { recursive: true });
    for (const ts of rest) { const u = await pg.evaluate(`frameAt(${ts})`); fs.writeFileSync(path.join(out, `t${(+ts).toFixed(2).padStart(7, '0')}.jpg`), Buffer.from(u.split(',')[1], 'base64')); }
    console.log(`frames: ${rest.length}, ${((Date.now() - t0) / rest.length).toFixed(0)} ms/frame`);
  } else if (mode === 'range') {
    const [f0, f1] = rest.map(Number);
    const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '24', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', '24', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) {
      const u = await pg.evaluate(`frame(${f}, 0.95)`); const buf = Buffer.from(u.split(',')[1], 'base64');
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 48 === 0) console.log(`${out}: ${f - f0}/${f1 - f0} (${((Date.now() - t0) / Math.max(1, f - f0)).toFixed(0)} ms/f)`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log(`done ${out} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await b.close(); srv.close();
});
