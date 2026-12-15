// node render.js stills out_dir t1 t2 ...      -> PNG stills
// node render.js video out.mp4 [workers]       -> silent 1080x1920@30 H.264 video
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const FPS = 30, DUR = 60.0, N = Math.round(FPS * DUR);
async function openPage(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  p.on('console', m => { if (m.type() === 'error') console.log('console.error', m.text()); });
  await p.goto('file://' + path.resolve(__dirname, 'index.html'));
  await p.waitForFunction(() => window.READY === true, null, { timeout: 60000 });
  return p;
}
async function renderChunk(browser, i0, i1, out) {
  const p = await openPage(browser);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-r', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = i0; i < i1; i++) {
    const data = await p.evaluate(([t, fi]) => { window.renderFrame(t, fi); return window.grab(0.94); }, [i / FPS, i]);
    const ok = ff.stdin.write(Buffer.from(data.split(',')[1], 'base64'));
    if (!ok) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - i0) % 150 === 0) console.log(`chunk ${i0}-${i1}: frame ${i}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await p.close();
}
(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch({ args: ['--disable-gpu-vsync'] });
  if (mode === 'stills') {
    const dir = process.argv[3]; fs.mkdirSync(dir, { recursive: true });
    const p = await openPage(browser);
    for (const ts of process.argv.slice(4)) {
      const t = parseFloat(ts);
      const data = await p.evaluate(([t, fi]) => { window.renderFrame(t, fi); return window.grab(0.9); }, [t, Math.round(t * FPS)]);
      fs.writeFileSync(path.join(dir, `f_${t.toFixed(2).padStart(5, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
    }
  } else {
    const out = process.argv[3], workers = +(process.argv[4] || 4);
    const per = Math.ceil(N / workers), parts = [];
    const jobs = [];
    for (let w = 0; w < workers; w++) {
      const i0 = w * per, i1 = Math.min(N, i0 + per);
      const part = out.replace(/\.mp4$/, `_part${w}.mp4`); parts.push(part);
      jobs.push(renderChunk(browser, i0, i1, part));
    }
    await Promise.all(jobs);
    fs.writeFileSync(out + '.txt', parts.map(p => `file '${path.resolve(p)}'`).join('\n'));
    await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', out + '.txt', '-c', 'copy', out], { stdio: 'inherit' }).on('close', r));
    for (const p of parts) fs.unlinkSync(p); fs.unlinkSync(out + '.txt');
  }
  await browser.close();
})();
