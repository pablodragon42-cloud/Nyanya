// ===== core helpers: math, ink, shapes, camera, fx =====
const W = 1080, H = 1920, FPS = 30;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const INK = '#15101d';
let LW = 1;                       // ink width multiplier (auto from current transform)

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eout = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const ein = t => { t = clamp(t); return t * t * t; };
const eback = (t, s = 1.70158) => { t = clamp(t); const c3 = s + 1; return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
const elastic = t => { t = clamp(t); if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1; };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const win = (t, a, b) => t >= a && t < b;
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; }
function rng(seed) { let s = (Math.floor(seed) % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

function autoLW(mult = 1.45) {
  const m = ctx.getTransform();
  const k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
  LW = mult / Math.sqrt(k);
}
function ink(w = 10, col = INK) { ctx.lineWidth = w * LW; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function fs(fill, w = 10) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (w > 0) { ink(w); ctx.stroke(); } }
function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, Math.abs(rx)), Math.max(0.01, Math.abs(ry)), rot, 0, Math.PI * 2); }
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function poly(pts, close = true) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); if (close) ctx.closePath(); }

// Catmull-Rom spline through points
function spline(pts, closed = true) {
  const n = pts.length;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  const N = closed ? n : n - 1;
  for (let i = 0; i < N; i++) {
    const p1 = pts[i], p2 = pts[(i + 1) % n];
    const p0 = closed ? pts[(i - 1 + n) % n] : pts[Math.max(i - 1, 0)];
    const p3 = closed ? pts[(i + 2) % n] : pts[Math.min(i + 2, n - 1)];
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) ctx.closePath();
}
const T = (pts, dx, dy, sx = 1, sy = 1) => pts.map(p => [dx + p[0] * sx, dy + p[1] * sy]);

// cel-shaded fill: shade colour shows as a crescent on the side opposite to (dx,dy)
function cel(pathFn, base, shade, dx = -16, dy = -6, w = 10) {
  pathFn(); ctx.fillStyle = shade; ctx.fill();
  ctx.save(); pathFn(); ctx.clip();
  ctx.translate(dx, dy); pathFn(); ctx.fillStyle = base; ctx.fill();
  ctx.restore();
  if (w > 0) { pathFn(); ink(w); ctx.stroke(); }
}

// outlined tube (limbs, sleeves, strings)
function tubePath(a, b, bend) {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const ex = mx - dy / L * bend, ey = my + dx / L * bend;
  const cx = 2 * ex - mx, cy = 2 * ey - my;
  return () => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(cx, cy, b[0], b[1]); };
}
function limb(a, b, bend, width, color, out = 9) {
  const p = tubePath(a, b, bend);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  p(); ctx.strokeStyle = INK; ctx.lineWidth = width + 2 * out * LW; ctx.stroke();
  p(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

// ---------- camera
function camApply(cx, cy, zoom, rot = 0, sx = 0, sy = 0) {
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.rotate(rot); ctx.scale(zoom, zoom); ctx.translate(-cx, -cy);
}
function shakeV(t, amp, f = 28) { return [noise1(t * f) * amp, noise1(t * f + 77.7) * amp]; }

// ---------- fx
let HALF = null;
function halftonePattern(col = 'rgba(0,0,0,0.35)', size = 22, r = 5) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); g.fillStyle = col;
  g.beginPath(); g.arc(size / 4, size / 4, r, 0, 7); g.fill();
  g.beginPath(); g.arc(size * 3 / 4, size * 3 / 4, r, 0, 7); g.fill();
  return ctx.createPattern(c, 'repeat');
}
function radialBG(cx, cy, colA, colB, n, rot, opt = {}) {
  ctx.fillStyle = colA; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = colB;
  const R = 3000;
  for (let i = 0; i < n; i++) {
    const a0 = rot + i * Math.PI * 2 / n, a1 = a0 + Math.PI / n;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R);
    ctx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); ctx.closePath(); ctx.fill();
  }
  // center glow + dark edges
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1300);
  g.addColorStop(0, opt.glow || 'rgba(255,255,255,0.35)');
  g.addColorStop(0.45, 'rgba(255,255,255,0)');
  g.addColorStop(1, opt.edge || 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (opt.dots !== false) {
    if (!HALF) HALF = halftonePattern();
    ctx.save();
    const m = ctx.createRadialGradient(cx, cy, 300, cx, cy, 1200);
    ctx.globalAlpha = 0.55; ctx.fillStyle = HALF;
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, 520, 0, Math.PI * 2, true); ctx.fill('evenodd');
    ctx.restore();
  }
}
function speedLines(cx, cy, t, opt = {}) {
  const n = opt.n || 70, r0 = opt.r0 || 430, col = opt.col || 'rgba(255,255,255,0.9)';
  const r = rng(Math.floor(t * 15) * 13 + (opt.seed || 1));
  ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, w = (0.004 + r() * 0.012);
    const rin = r0 + r() * 380, rout = 2400;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rin, cy + Math.sin(a) * rin);
    ctx.lineTo(cx + Math.cos(a - w) * rout, cy + Math.sin(a - w) * rout);
    ctx.lineTo(cx + Math.cos(a + w) * rout, cy + Math.sin(a + w) * rout);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function flash(a, col = '255,255,255') { if (a <= 0) return; ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fillRect(0, 0, W, H); }
function vignette(a = 0.6, inner = 500) {
  const g = ctx.createRadialGradient(W / 2, H / 2, inner, W / 2, H / 2, 1250);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function glow(x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
// little "pop" scale for elements appearing at time a and leaving at b
function popScale(t, a, b, inD = 0.16, outD = 0.12) {
  if (t < a || t > b) return 0;
  if (t < a + inD) return eback(seg(t, a, a + inD), 2.6);
  if (t > b - outD) return 1 - ein(seg(t, b - outD, b));
  return 1;
}

// ---------- text
const FONT_B = 'Rubik', FONT_WET = 'Rubik Wet Paint', FONT_MONO = 'Rubik Mono One';
function setFont(size, fam = FONT_B, weight = 900) { ctx.font = `${weight} ${size}px "${fam}"`; }
function outlinedText(txt, x, y, size, fill, opt = {}) {
  setFont(size, opt.fam || FONT_B, opt.weight || 900);
  ctx.textAlign = opt.align || 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.miterLimit = 2;
  if (opt.shadow) { ctx.fillStyle = opt.shadow; ctx.fillText(txt, x + size * 0.06, y + size * 0.08); ctx.strokeStyle = opt.shadow; ctx.lineWidth = (opt.stroke || size * 0.16) * 2; ctx.strokeText(txt, x + size * 0.06, y + size * 0.08); }
  if (opt.stroke !== 0) { ctx.strokeStyle = opt.sc || INK; ctx.lineWidth = (opt.stroke || size * 0.16) * 2; ctx.strokeText(txt, x, y); }
  ctx.fillStyle = fill; ctx.fillText(txt, x, y);
}
