// Frame renderer: scene -> transition accents -> captions -> grain/vignette.
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
window.READY = false;

async function init() {
  await Promise.all(['400 60px Wet', '900 60px Rubik', '400 60px Russo', '400 60px Mono'].map(f => document.fonts.load(f)));
  buildForest(); buildPost(); buildCaptions();
  window.READY = true;
}

// ---------------------------------------------------------------- captions
let CAPS = [];
function buildCaptions() {
  const out = []; let cur = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const endP = /[,.?!]$/.test(w[2]);
    const gap = i + 1 < WORDS.length ? WORDS[i + 1][0] - w[1] : 9;
    const len = cur.reduce((s, x) => s + x[2].length + 1, 0);
    if (endP || cur.length >= 3 || len > 15 || gap > 0.3) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  CAPS = out.map((c, i) => {
    const st = c[0][0] - 0.05;
    const en = i + 1 < out.length ? Math.min(c[c.length - 1][1] + 0.3, out[i + 1][0][0] - 0.05) : c[c.length - 1][1] + 0.4;
    return { st, en, c };
  });
}
const NO_CAP = [[44.05, 45.3], [57.75, 61]];
function capY(t) { return t < 12.5 ? 968 : 1530; }
function drawCaptions(t) {
  for (const [a, b] of NO_CAP) if (t >= a && t < b) return;
  const cap = CAPS.find(c => t >= c.st && t < c.en);
  if (!cap) return;
  let act = -1; cap.c.forEach((w, i) => { if (t >= w[0] - 0.03) act = i; });
  const words = cap.c.map(w => w[2].toUpperCase().replace(/[,.]$/, ''));
  ctx.save();
  let size = 84; ctx.font = `900 ${size}px Rubik`;
  const sp = 40; let tw = words.reduce((s, w) => s + ctx.measureText(w).width, 0) + sp * (words.length - 1);
  if (tw > 1000) { size *= 1000 / tw; ctx.font = `900 ${size}px Rubik`; tw = 1000; }
  const k = eout((t - cap.st) / 0.12), sc = lerp(0.8, 1, k);
  ctx.translate(540, capY(t)); ctx.scale(sc, sc);
  let x = -tw / 2;
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  words.forEach((w, i) => {
    const ww = ctx.measureText(w).width;
    const on = i === act;
    ctx.save(); ctx.translate(x + ww / 2, on ? -4 : 0); if (on) ctx.scale(1.08, 1.08);
    ctx.textAlign = 'center';
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#08040c'; ctx.strokeText(w, 0, 0);
    ctx.fillStyle = on ? '#ffe14a' : '#ffffff'; ctx.fillText(w, 0, 0);
    ctx.restore();
    x += ww + sp;
  });
  ctx.restore();
}

// ---------------------------------------------------------------- transitions / post
function copyToTmp() { const d = ASSETS.tmp.getContext('2d'); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'copy'; d.drawImage(cv, 0, 0); d.globalCompositeOperation = 'source-over'; return ASSETS.tmp; }
function post(t, fi) {
  for (const key in CUTS) {
    const c = +key, kind = CUTS[key], dt = t - c;
    if (dt < -0.12 || dt > 0.3) continue;
    if (kind === 'flash' && dt >= 0 && dt < 0.22) tintAll(ctx, '#fff', 0.85 * (1 - dt / 0.22));
    if (kind === 'red' && dt >= 0 && dt < 0.3) tintAll(ctx, '#ff0018', 0.6 * (1 - dt / 0.3));
    if (kind === 'punch' && dt >= 0 && dt < 0.25) {
      const tmp = copyToTmp(), z = 1 + 0.14 * (1 - eout(dt / 0.25));
      ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.drawImage(tmp, -540, -960); ctx.restore();
    }
    if (kind === 'whip' && Math.abs(dt) < 0.12) {
      const amt = 1 - Math.abs(dt) / 0.12, tmp = copyToTmp(), n = 7;
      ctx.save();
      for (let i = 0; i < n; i++) { ctx.globalAlpha = 1 / (i + 1); ctx.drawImage(tmp, (i - n / 2) * 34 * amt, 0); }
      ctx.restore();
    }
    if (kind === 'glitch' && dt > -0.08 && dt < 0.16) {
      const amt = 1 - Math.abs(dt) / 0.16, tmp = copyToTmp(), r = mulberry32(fi * 7 + 1);
      ctx.save();
      for (let i = 0; i < 12; i++) { const y = r() * H, h = 20 + r() * 120, off = (r() - 0.5) * 240 * amt; ctx.drawImage(tmp, 0, y, W, h, off, y, W, h); }
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * amt; ctx.drawImage(tmp, 18 * amt, 0);
      ctx.restore();
      tintAll(ctx, r() < 0.5 ? '#ff0040' : '#00e0ff', 0.12 * amt);
    }
  }
}

function renderFrame(t, fi = 0) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  let fn = SCENES[0][1];
  for (const [st, f] of SCENES) if (t >= st) fn = f;
  ctx.save(); fn(ctx, t); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  post(t, fi);
  ctx.drawImage(ASSETS.vignette, 0, 0);
  drawCaptions(t);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.09;
  ctx.drawImage(ASSETS.grain[fi % 4], 0, 0, W, H); ctx.restore();
}
window.renderFrame = renderFrame;
window.grab = (q = 0.93) => cv.toDataURL('image/jpeg', q);
init();
