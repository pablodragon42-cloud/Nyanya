// Shared helpers for the chibi horror video (Canvas 2D).
const W = 1080, H = 1920, FPS = 30, DUR = 60.0;
const OL = '#140c18';            // ink / outline colour
const TAU = Math.PI * 2;

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const ein = x => { x = clamp(x); return x * x * x; };
const eback = x => { x = clamp(x); const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const eelastic = x => { x = clamp(x); if (x === 0 || x === 1) return x; return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3)) + 1; };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const noise1 = (x, s = 0) => (Math.sin(x * 1.7 + s) + Math.sin(x * 2.9 + s * 1.3) * 0.6 + Math.sin(x * 5.3 + s * 2.1) * 0.3) / 1.9;

function mkCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// filled + outlined path
function shape(ctx, pathFn, fill, olw = 6, ol = OL) {
  ctx.beginPath(); pathFn(ctx);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (olw > 0) { ctx.lineWidth = olw; ctx.strokeStyle = ol; ctx.lineJoin = 'round'; ctx.stroke(); }
}
// fill path only inside clip of another path (for cel shading)
function shadeIn(ctx, clipFn, shadeFn, fill) {
  ctx.save(); ctx.beginPath(); clipFn(ctx); ctx.clip();
  ctx.beginPath(); shadeFn(ctx); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
}
// outlined smooth tube through points (quadratic through middle points)
function tubePath(ctx, pts) {
  ctx.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 2) { ctx.lineTo(pts[1][0], pts[1][1]); return; }
  if (pts.length === 3) { ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); return; }
  for (let i = 1; i < pts.length - 2; i++) {
    const xc = (pts[i][0] + pts[i + 1][0]) / 2, yc = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], xc, yc);
  }
  const n = pts.length;
  ctx.quadraticCurveTo(pts[n - 2][0], pts[n - 2][1], pts[n - 1][0], pts[n - 1][1]);
}
function tube(ctx, pts, w, col, olw = 5, shadeCol = null) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); tubePath(ctx, pts);
  ctx.strokeStyle = OL; ctx.lineWidth = w + olw * 2; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  if (shadeCol) {
    ctx.save(); ctx.translate(w * 0.18, w * 0.1);
    ctx.beginPath(); tubePath(ctx, pts);
    ctx.strokeStyle = shadeCol; ctx.lineWidth = w * 0.35; ctx.stroke();
    ctx.restore();
  }
}
// two-segment limb from (x0,y0): angles absolute (radians, 0 = down), returns joint & end
function limb(x0, y0, a1, l1, a2, l2) {
  const x1 = x0 + Math.sin(a1) * l1, y1 = y0 + Math.cos(a1) * l1;
  const x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
  return [[x0, y0], [x1, y1], [x2, y2]];
}
function ellipsePath(ctx, x, y, rx, ry, rot = 0) { ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); }
function circlePath(ctx, x, y, r) { ctx.arc(x, y, Math.max(0.1, r), 0, TAU); }

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function glow(ctx, x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0));
  ctx.fillStyle = g; ctx.beginPath(); circlePath(ctx, x, y, r); ctx.fill();
}
