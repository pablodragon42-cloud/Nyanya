import * as THREE from 'three';
import { W, H, FPS, TOTAL, clamp, seg } from './core.js';
import { SHOTS, TRANS, initShots } from './shots.js';
import { drawOverlay, loadFonts } from './overlay.js';

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.localClippingEnabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const out = mk(), ctx = out.getContext('2d');
const bufA = mk(), bufB = mk(), gbuf = mk(), small = mk(W / 6, H / 6);
const ANCH = {};

function shotAt(t) { for (const s of SHOTS) if (t >= s.a && t < s.b) return s; return SHOTS[SHOTS.length - 1]; }
function renderShot(s, t, target) {
  for (const k in ANCH) delete ANCH[k];
  const r = s.render(t - s.a, t, s, renderer, ANCH) || {};
  renderer.setRenderTarget(null); renderer.render(r.scene, r.cam);
  const g = target.getContext('2d');
  const post = r.post || {};
  if (post.defocus) { // дешёвое размытие: уменьшение + увеличение
    const sg = small.getContext('2d'); sg.drawImage(renderer.domElement, 0, 0, small.width, small.height);
    g.drawImage(renderer.domElement, 0, 0); g.globalAlpha = clamp(post.defocus); g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, W, H); g.globalAlpha = 1;
  } else g.drawImage(renderer.domElement, 0, 0);
  if (post.darken) { g.fillStyle = `rgba(4,6,20,${post.darken})`; g.fillRect(0, 0, W, H); }
  if (post.white) { g.fillStyle = `rgba(255,255,255,${clamp(post.white)})`; g.fillRect(0, 0, W, H); }
  if (post.glitch) { // «перемотка»: сдвиг полос + цветовой сдвиг + сканлайны
    const sg = gbuf; const sc = sg.getContext('2d'); sc.drawImage(target, 0, 0);
    const gk = clamp(post.glitch), seed = Math.floor(t * 24);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 * gk; g.drawImage(sg, 10 * gk, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 7; i++) { const r = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; const fr = r - Math.floor(r); const y = Math.floor(fr * H), h = 12 + Math.floor(fr * 977 % 70); const dx = (fr - 0.5) * 120 * gk; g.drawImage(sg, 0, y, W, h, dx, y, W, h); }
    g.fillStyle = `rgba(127,247,255,${0.05 * gk})`; for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 2);
  }
  return { post, anchors: { ...ANCH } };
}
function smear(g, amt) { // горизонтальный «смаз» для whip-pan
  if (amt < 1) return; bufB.getContext('2d').drawImage(out, 0, 0);
  g.globalAlpha = 0.22; for (let i = 1; i <= 5; i++) g.drawImage(bufB, -amt * i / 5, 0); for (let i = 1; i <= 3; i++) g.drawImage(bufB, amt * i / 6, 0); g.globalAlpha = 1;
}
function vignette(g) {
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 1.05);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,10,0.42)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}

function composeFrame(t) {
  const s = shotAt(t);
  const tr = TRANS.find(x => t >= x.at - x.pre && t < x.at + x.post);
  let res;
  if (tr && (tr.type === 'dissolve' || tr.type === 'wipe' || tr.type === 'water')) {
    const A = SHOTS.find(x => Math.abs(x.b - tr.at) < 1e-6), B = SHOTS.find(x => Math.abs(x.a - tr.at) < 1e-6);
    const k = seg(t, tr.at - tr.pre, tr.at + tr.post);
    const ra = renderShot(A, t, bufA); const rb = renderShot(B, t, bufB);
    res = k < 0.5 ? ra : rb;
    ctx.drawImage(bufA, 0, 0);
    if (tr.type === 'dissolve') { ctx.globalAlpha = k * k * (3 - 2 * k); ctx.drawImage(bufB, 0, 0); ctx.globalAlpha = 1; }
    else if (tr.type === 'water') { // бирюзовая волна слева направо
      const x = -300 + k * (W + 600); ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0);
      for (let y = 0; y <= H; y += 20) ctx.lineTo(x - 150 + Math.sin(y / 90 + k * 8) * 60, y);
      ctx.lineTo(0, H); ctx.closePath(); ctx.clip(); ctx.drawImage(bufB, 0, 0); ctx.restore();
      ctx.save(); ctx.beginPath(); for (let y = 0; y <= H; y += 20) ctx.lineTo(x - 150 + Math.sin(y / 90 + k * 8) * 60, y);
      for (let y = H; y >= 0; y -= 20) ctx.lineTo(x + 60 + Math.sin(y / 70 + k * 9) * 50, y); ctx.closePath();
      const gr = ctx.createLinearGradient(x - 200, 0, x + 120, 0); gr.addColorStop(0, 'rgba(34,195,201,0.95)'); gr.addColorStop(0.6, 'rgba(127,247,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0.6)');
      ctx.fillStyle = gr; ctx.fill(); ctx.restore();
    } else { const x = k * W; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x, H); ctx.clip(); ctx.drawImage(bufB, 0, 0); ctx.restore(); }
  } else {
    res = renderShot(s, t, bufA); ctx.drawImage(bufA, 0, 0);
    if (tr) {
      const k = seg(t, tr.at - tr.pre, tr.at + tr.post), peak = t < tr.at ? seg(t, tr.at - tr.pre, tr.at) : 1 - seg(t, tr.at, tr.at + tr.post);
      if (tr.type === 'flash') { ctx.fillStyle = `rgba(255,255,255,${peak})`; ctx.fillRect(0, 0, W, H); }
      if (tr.type === 'whip') smear(ctx, peak * 260);
      if (tr.type === 'black') { ctx.fillStyle = `rgba(0,0,0,${peak})`; ctx.fillRect(0, 0, W, H); }
    }
  }
  if (res.post.smear) smear(ctx, res.post.smear);
  vignette(ctx);
  drawOverlay(ctx, t, res.anchors, bufA);
  if (res.post.fade) { ctx.fillStyle = `rgba(0,0,0,${clamp(res.post.fade)})`; ctx.fillRect(0, 0, W, H); }
}

window.frame = (f, q = 0.9) => { composeFrame(f / FPS); return out.toDataURL('image/jpeg', q); };
window.frameAt = (t, q = 0.9) => { composeFrame(t); return out.toDataURL('image/jpeg', q); };
(async () => { await loadFonts(); initShots(renderer); window.TOTAL = TOTAL; window.ready = true; })()
  .catch(e => { window.initError = String(e && e.stack || e); });
