// Render the cartoon to MP4: node render.js [workers]
// Each worker renders a contiguous chunk of frames into its own segment; segments are concatenated.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const FPS = 30, DUR = 65.5, NF = Math.round(DUR * FPS);
const OUT = path.resolve(__dirname, 'build'); fs.mkdirSync(OUT, { recursive: true });

async function worker(k, a, b, browser) {
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto('file://' + path.resolve(__dirname, 'anim.html'));
  await pg.evaluate(() => window.READY);
  const seg = path.join(OUT, `seg${k}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = a; f < b; f++) {
    const url = await pg.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, f / FPS);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 150 === 0) console.log(`worker ${k}: frame ${f}/${b}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  return seg;
}

(async () => {
  const W = parseInt(process.argv[2] || '3');
  const browser = await chromium.launch();
  const chunk = Math.ceil(NF / W), jobs = [];
  for (let k = 0; k < W; k++) jobs.push(worker(k, k * chunk, Math.min(NF, (k + 1) * chunk), browser));
  const segs = await Promise.all(jobs);
  await browser.close();
  fs.writeFileSync(path.join(OUT, 'list.txt'), segs.map(s => `file '${s}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(OUT, 'list.txt'), '-c', 'copy', path.join(OUT, 'video.mp4')]);
  console.log('done', NF, 'frames');
})();
