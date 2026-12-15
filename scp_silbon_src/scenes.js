// Scene functions. Each takes (ctx, t) with t = global time in seconds (voice-synced).

function txt(ctx, s, x, y, size, o = {}) {
  ctx.save();
  const fam = o.font || 'Rubik', wt = o.weight ?? (fam === 'Rubik' ? 900 : 400);
  ctx.font = `${wt} ${size}px ${fam}`;
  if (o.maxW) { const w = ctx.measureText(s).width; if (w > o.maxW) { size *= o.maxW / w; ctx.font = `${wt} ${size}px ${fam}`; } }
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
  if (o.stroke !== null) {
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowR || 30; }
    ctx.lineWidth = o.sw || size * 0.17; ctx.strokeStyle = o.stroke || OL; ctx.strokeText(s, x, y);
    ctx.shadowBlur = 0;
  }
  ctx.fillStyle = o.fill || '#fff'; ctx.fillText(s, x, y);
  ctx.restore();
}
function put(ctx, x, y, s, fn, flip = false, rot = 0) {
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(flip ? -s : s, s); const r = fn(); ctx.restore(); return r;
}
function fillBg(ctx, top, bot) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function tintAll(ctx, col, a, op = 'source-over') { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = op; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// darkness with light holes. lights: {x,y,r} radial or {cone:true,x,y,ang,len,spread}
function darkness(ctx, dark, lights = [], col = '4,4,14') {
  const c = ASSETS.dark || (ASSETS.dark = mkCanvas(W, H)), d = c.getContext('2d');
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, W, H); d.fillStyle = `rgba(${col},${dark})`; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    if (L.cone) {
      const g = d.createRadialGradient(L.x, L.y, 10, L.x, L.y, L.len);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.7, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.beginPath(); d.moveTo(L.x, L.y);
      d.arc(L.x, L.y, L.len, L.ang - L.spread, L.ang + L.spread); d.closePath(); d.fill();
    } else {
      const g = d.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r);
      g.addColorStop(0, `rgba(0,0,0,${L.a ?? 1})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = g; d.beginPath(); circlePath(d, L.x, L.y, L.r); d.fill();
    }
  }
  ctx.drawImage(c, 0, 0);
  // warm additive beam
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const L of lights) if (L.cone) {
    const g = ctx.createRadialGradient(L.x, L.y, 10, L.x, L.y, L.len);
    g.addColorStop(0, 'rgba(255,240,180,0.32)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L.x, L.y); ctx.arc(L.x, L.y, L.len, L.ang - L.spread, L.ang + L.spread); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function silhouette(ctx, fn, col = '#030208', alpha = 1) {
  const c = ASSETS.sil || (ASSETS.sil = mkCanvas(W, H)), d = c.getContext('2d');
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H);
  fn(d);
  d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = 'source-atop'; d.fillStyle = col; d.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(c, 0, 0); ctx.restore();
}
// glowing Silbón eyes at a character placed at (x,y) scale s (approximate head position)
function silbonEyes(ctx, x, y, s, a = 1) {
  for (const ex of [-39, 47]) {
    const px = x + ex * s, py = y - 762 * s;
    glow(ctx, px, py, 70 * s + 10, 'rgba(255,236,150,A)', 0.7 * a);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fffbe2'; ctx.shadowColor = '#ffe68a'; ctx.shadowBlur = 20;
    ctx.beginPath(); ellipsePath(ctx, px, py, 24 * s + 2, 9 * s + 1); ctx.fill(); ctx.restore();
  }
}
function notesStream(ctx, t, x0, y0, dirx, diry, n, size, alpha, seed = 1, spread = 120) {
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const off = r(), sp = 0.25 + r() * 0.2, k = ((t * sp + off) % 1);
    const x = x0 + dirx * k + Math.sin(t * 3 + i * 2) * spread * k;
    const y = y0 + diry * k + Math.cos(t * 2.4 + i) * spread * 0.4 * k;
    const a = alpha * Math.sin(Math.PI * k);
    drawNote(ctx, x, y, size * (0.7 + 0.6 * r()), a, i % 3 === 0 ? 1 : 0);
  }
}
function crow(ctx, x, y, s, ph) {
  const f = Math.sin(ph) * 0.8;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#050409';
  ctx.beginPath(); ellipsePath(ctx, 0, 0, 22, 9); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, -2); ctx.quadraticCurveTo(-30, -30 * f - 10, -56, -40 * f); ctx.quadraticCurveTo(-28, -6, -6, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(6, -2); ctx.quadraticCurveTo(30, -30 * f - 10, 56, -40 * f); ctx.quadraticCurveTo(28, -6, 6, 4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, -4); ctx.lineTo(34, 0); ctx.lineTo(20, 4); ctx.fill();
  ctx.restore();
}
function speedLines(ctx, t, cx, cy, n, r0, col, seed = 1, w = 5) {
  const r = mulberry32(seed + Math.floor(t * 24));
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = r() * TAU, r1 = r0 + r() * 260, r2 = r1 + 200 + r() * 700;
    ctx.lineWidth = 1 + r() * w; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
  }
  ctx.restore();
}
function hLines(ctx, t, n, col, seed = 2) {
  const r = mulberry32(seed + Math.floor(t * 30));
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) { const y = r() * H, x = r() * W, L = 150 + r() * 500; ctx.lineWidth = 2 + r() * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L, y); ctx.stroke(); }
  ctx.restore();
}
function burst(ctx, x, y, r, n, col, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? r * 0.55 : r; i ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = OL; ctx.stroke(); ctx.restore();
}
function rays(ctx, x, y, n, c1, c2, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (let i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? c1 : c2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2400, i / n * TAU, (i + 1) / n * TAU); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function sparkle(ctx, x, y, r, a = 1, col = '#fff8d0') {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
  ctx.restore();
}
function dust(ctx, x, y, k, s = 1) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI + i / 8 * Math.PI, d = eout(k) * 160 * s;
    ctx.fillStyle = `rgba(150,140,170,${0.6 * (1 - k)})`;
    ctx.beginPath(); circlePath(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.4 - k * 40 * s, (30 + 40 * k) * s); ctx.fill();
  }
}

// ======================================================================= S1: wheels
const WHEEL_RED = { a: '#d01d27', b: '#8f0e16', rim: '#f2c14e', glow: 'rgba(255,40,50,A)', hub: '#2a0a0e' };
const WHEEL_BLUE = { a: '#2b6fe0', b: '#163f99', rim: '#f2c14e', glow: 'rgba(60,140,255,A)', hub: '#0a1430' };
const SECT = 8, TH = TAU / SECT;

function wheelRot(t, t0, t1, idle, turns) {
  const end = -Math.PI / 2 - TH / 2 + TAU * turns;
  const start = end - TAU * turns;
  if (t < t0) return start + idle * (t - t0) * 0 + Math.sin(t * 0.8) * 0.05;
  const k = clamp((t - t0) / (t1 - t0));
  // ease-out with a gentle overshoot at the end
  const e = 1 - Math.pow(1 - k, 3.2);
  const over = Math.sin(clamp((t - t1) / 0.5) * Math.PI) * 0.05 * (t > t1 ? 1 : 0) * (1 - clamp((t - t1) / 0.5));
  return start + (end - start) * e + over;
}
function drawWheel(ctx, cx, cy, r, rot, P, t, win) {
  ctx.save(); ctx.translate(cx, cy);
  glow(ctx, 0, 0, r * 1.55, P.glow, 0.5 + 0.1 * Math.sin(t * 4));
  // body
  ctx.save(); ctx.rotate(rot);
  for (let i = 0; i < SECT; i++) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * TH, (i + 1) * TH); ctx.closePath();
    ctx.fillStyle = i % 2 ? P.b : P.a; ctx.fill();
    if (win && i === 0) { ctx.fillStyle = `rgba(255,240,170,${0.35 + 0.25 * Math.sin(t * 14)})`; ctx.fill(); }
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,8,12,0.9)'; ctx.stroke();
  }
  // inner shading ring
  const g = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
  g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = g; ctx.beginPath(); circlePath(ctx, 0, 0, r); ctx.fill();
  for (let i = 0; i < SECT; i++) {
    ctx.save(); ctx.rotate((i + 0.5) * TH); ctx.translate(r * 0.66, 0); ctx.rotate(Math.PI / 2);
    txt(ctx, '?', 0, 0, r * 0.3, { fill: '#fff', sw: 12 });
    ctx.restore();
  }
  ctx.restore();
  // rim + bulbs
  ctx.lineWidth = 26; ctx.strokeStyle = OL; ctx.beginPath(); circlePath(ctx, 0, 0, r + 10); ctx.stroke();
  ctx.lineWidth = 18; ctx.strokeStyle = P.rim; ctx.beginPath(); circlePath(ctx, 0, 0, r + 10); ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, on = ((i + Math.floor(t * 6)) % 2) === 0;
    const bx = Math.cos(a) * (r + 10), by = Math.sin(a) * (r + 10);
    if (on) glow(ctx, bx, by, 22, 'rgba(255,240,170,A)', 0.8);
    ctx.fillStyle = on ? '#fff7d6' : '#9c7a2a'; ctx.beginPath(); circlePath(ctx, bx, by, 7); ctx.fill();
  }
  // hub
  shape(ctx, c => circlePath(c, 0, 0, r * 0.2), P.rim, 7);
  shape(ctx, c => circlePath(c, 0, 0, r * 0.15), P.hub, 0);
  if (P === WHEEL_RED) drawSkull(ctx, 0, 2, r * 0.0034 * 1.0 * 100 / 100 * 1.15, 0);
  else drawNote(ctx, -6, 16, 0.75, 1, 0, '#ffffff');
  // pointer at top (flaps when sectors pass)
  const frac = (((rot + Math.PI / 2) / TH) % 1 + 1) % 1;
  const flap = -Math.max(0, 1 - frac * 5) * 0.5;
  ctx.save(); ctx.translate(0, -r - 22); ctx.rotate(flap);
  shape(ctx, c => { c.moveTo(-30, -40); c.lineTo(30, -40); c.lineTo(0, 34); c.closePath(); }, '#fff2c0', 7);
  shape(ctx, c => circlePath(c, 0, -30, 10), P.a, 4);
  ctx.restore();
  ctx.restore();
}
function drawCard(ctx, cx, cy, s, kind, t, a = 1) {
  if (s <= 0.01) return;
  const red = kind === 'scp';
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(red ? -0.04 : 0.04);
  const w = 600, h = 640;
  glow(ctx, 0, 0, 520, red ? 'rgba(255,30,40,A)' : 'rgba(60,140,255,A)', 0.55);
  shape(ctx, c => roundRectPath(c, -w / 2, -h / 2, w, h, 40), '#fff6e0', 10);
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  if (red) { g.addColorStop(0, '#5a0a10'); g.addColorStop(1, '#14040a'); } else { g.addColorStop(0, '#173a7a'); g.addColorStop(1, '#070c22'); }
  const inner = c => roundRectPath(c, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 26);
  shape(ctx, inner, g, 6);
  ctx.save(); ctx.beginPath(); inner(ctx); ctx.clip();
  rays(ctx, 0, -40, 18, red ? 'rgba(255,60,60,0.10)' : 'rgba(120,180,255,0.10)', 'rgba(0,0,0,0)', t * 0.3);
  if (red) put(ctx, -10, 330, 1.42, () => drawSCP096(ctx, { t, pose: 'stand', noShadow: true }));
  else put(ctx, -30, 340, 0.6, () => drawSilbon(ctx, { t, mouth: 'whistle', noShadow: true }));
  ctx.restore();
  // ribbon
  shape(ctx, c => { c.moveTo(-w / 2 - 30, h / 2 - 120); c.lineTo(w / 2 + 30, h / 2 - 120); c.lineTo(w / 2 + 10, h / 2 - 30); c.lineTo(-w / 2 - 10, h / 2 - 30); c.closePath(); }, red ? '#d01d27' : '#2b6fe0', 8);
  txt(ctx, red ? 'SCP-096' : 'ЭЛЬ СИЛЬБОН', 0, h / 2 - 76, 62, { font: 'Russo', fill: '#fff', sw: 10, maxW: w - 20 });
  shape(ctx, c => roundRectPath(c, -150, -h / 2 - 30, 300, 66, 30), red ? '#14040a' : '#070c22', 7);
  txt(ctx, red ? 'КОШМАР' : 'ЗАЩИТНИК', 0, -h / 2 + 3, 40, { font: 'Russo', fill: red ? '#ff5560' : '#7fb6ff', stroke: null });
  if (red) txt(ctx, '«СКРОМНИК»', 0, -h / 2 + 90, 44, { font: 'Russo', fill: '#ffd0d0', sw: 9 });
  ctx.restore();
}

function sWheels(ctx, t) {
  fillBg(ctx, '#12040a', '#040816');
  const gr = ctx.createRadialGradient(540, 560, 50, 540, 560, 800); gr.addColorStop(0, 'rgba(160,10,30,0.55)'); gr.addColorStop(1, 'rgba(160,10,30,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  const gb = ctx.createRadialGradient(540, 1290, 50, 540, 1290, 800); gb.addColorStop(0, 'rgba(20,70,190,0.55)'); gb.addColorStop(1, 'rgba(20,70,190,0)');
  ctx.fillStyle = gb; ctx.fillRect(0, 0, W, H);
  // drifting embers / dust
  const r = mulberry32(5);
  for (let i = 0; i < 50; i++) { const x = r() * W, y = (r() * H - t * (30 + r() * 50)) % H; const yy = y < 0 ? y + H : y; ctx.fillStyle = i % 2 ? 'rgba(255,120,120,0.5)' : 'rgba(140,180,255,0.5)'; ctx.beginPath(); circlePath(ctx, x, yy, 1.5 + r() * 2.5); ctx.fill(); }
  // header
  const hk = eback(seg(t, 0.0, 0.5));
  ctx.save(); ctx.translate(540, 120); ctx.scale(hk, hk);
  txt(ctx, 'КРАСНОЕ — ТВОЙ КОШМАР', 0, -26, 66, { font: 'Wet', fill: '#ff3b47', sw: 12, maxW: 1000, alpha: 0.4 + 0.6 * (t < 2.3 ? 1 : 0.55) });
  txt(ctx, 'СИНЕЕ — ТВОЙ СПАСИТЕЛЬ', 0, 58, 66, { font: 'Wet', fill: '#5aa0ff', sw: 12, maxW: 1000, alpha: t > 2.3 ? 1 : 0.55 });
  ctx.restore();
  const k1 = eback(seg(t, 0.1, 0.7)), k2 = eback(seg(t, 0.35, 0.95));
  const rr = wheelRot(t, 4.2, 9.0, 0, 6), rb = wheelRot(t, 7.35, 11.75, 0, 6);
  const pulseR = t > 0 && t < 2.3 ? 1 + 0.03 * Math.sin(t * 9) : 1, pulseB = t > 2.3 && t < 4.0 ? 1 + 0.03 * Math.sin(t * 9) : 1;
  const sh = t > 4.2 && t < 9 ? (1 - seg(t, 4.2, 9)) * 3 : 0;
  put(ctx, 540 + Math.sin(t * 50) * sh, 600, k1 * pulseR, () => drawWheel(ctx, 0, 0, 300, rr, WHEEL_RED, t, t > 9.0));
  put(ctx, 540, 1330, k2 * pulseB, () => drawWheel(ctx, 0, 0, 300, rb, WHEEL_BLUE, t, t > 11.75));
  // reveal cards
  const c1 = eback(seg(t, 9.05, 9.45)), c2 = eback(seg(t, 11.8, 12.15));
  if (t > 9.0 && t < 9.25) sparkBurst(ctx, 540, 600, seg(t, 9.0, 9.25), '#ffdf7a');
  if (t > 11.75 && t < 12.0) sparkBurst(ctx, 540, 1330, seg(t, 11.75, 12.0), '#bfe0ff');
  drawCard(ctx, 540, 600, c1 * 0.86, 'scp', t);
  drawCard(ctx, 540, 1330, c2 * 0.86, 'sil', t);
  // fade out
  if (t > 12.2) tintAll(ctx, '#000', seg(t, 12.2, 12.5));
}
function sparkBurst(ctx, x, y, k, col) {
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, d = 120 + eout(k) * 380;
    sparkle(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 26 * (1 - k) + 6, 1 - k, col);
  }
}

// ======================================================================= S2/S3: forest walk + photo
const PHOTO_WX = 1440;
function polaroid(ctx, x, y, s, rot, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-140, -150, 300, 340);
  shape(ctx, c => { c.moveTo(-150, -170); c.lineTo(150, -170); c.lineTo(150, 150); c.lineTo(120, 190); c.lineTo(-150, 190); c.closePath(); }, '#e8dfc6', 6);
  // photo area
  const ph = c => c.rect(-125, -145, 250, 250);
  ctx.save(); ctx.beginPath(); ph(ctx); ctx.clip();
  const g = ctx.createLinearGradient(0, -145, 0, 105); g.addColorStop(0, '#5a5348'); g.addColorStop(1, '#2a2520');
  ctx.fillStyle = g; ctx.fillRect(-125, -145, 250, 250);
  // corridor lines
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-125, -145); ctx.lineTo(-40, -40); ctx.lineTo(-40, 60); ctx.lineTo(-125, 105); ctx.moveTo(125, -145); ctx.lineTo(40, -40); ctx.lineTo(40, 60); ctx.lineTo(125, 105); ctx.stroke();
  put(ctx, 0, 250, 0.82, () => drawSCP096(ctx, { t: o.t ?? t, pose: 'stand', noShadow: true, jaw: o.jaw || 0, shake: o.shake || 0, pupX: o.pupX || 0, headRot: 0.02, lean: 0.12 }));
  // sepia + scratches
  ctx.globalCompositeOperation = 'color'; ctx.fillStyle = '#7a5a30'; ctx.fillRect(-125, -145, 250, 250);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#c9b08a'; ctx.fillRect(-125, -145, 250, 250);
  ctx.globalCompositeOperation = 'source-over';
  const vg = ctx.createRadialGradient(0, -20, 40, 0, -20, 190); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,0,0.7)');
  ctx.fillStyle = vg; ctx.fillRect(-125, -145, 250, 250);
  ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 1.5;
  const r = mulberry32(77);
  for (let i = 0; i < 10; i++) { const xx = -125 + r() * 250; ctx.beginPath(); ctx.moveTo(xx, -145); ctx.lineTo(xx + (r() - 0.5) * 30, 105); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = OL; ctx.lineWidth = 4; ctx.strokeRect(-125, -145, 250, 250);
  // stains & handwriting
  ctx.fillStyle = 'rgba(120,90,50,0.35)'; ctx.beginPath(); ellipsePath(ctx, 90, 150, 30, 18); ctx.fill();
  txt(ctx, 'SCP-096', -10, 148, 40, { font: 'Wet', fill: '#7a1010', stroke: null });
  ctx.restore();
}

function sForestWalk(ctx, t) {
  const lt = t - 12.5;
  const walkEnd = 15.55;
  const cx = 200 + 620 * ease(seg(t, 12.5, walkEnd));
  drawForest(ctx, cx, { t });
  fireflies(ctx, t, 18, 4);
  // photo on the ground
  const px = PHOTO_WX - cx, py = 1630;
  polaroid(ctx, px, py, 0.32, 0.5, t);
  ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.35); ctx.restore();
  const walking = t < walkEnd;
  const heroX = 380, heroY = 1600;
  const res = put(ctx, heroX, heroY, 1.65, () => drawHero(ctx, { t, mode: walking ? 'walk' : 'idle', phase: lt * 7.5, face: t > 15.1 ? 'curious' : 'calm', look: t > 15.1 ? 0.8 : 0.4, pupY: t > 15.1 ? 6 : 2, flash: true, flashAng: t > 15.1 ? 0.75 : 0.25, headTilt: t > 15.2 ? 0.12 : 0 }));
  ASSETS.flashEnd = res.flashEnd;
  ctx.drawImage(ASSETS.fern, -cx * 1.4 - 300, H - 380);
  const fe = res.flashEnd;
  const ang = t > 15.1 ? 0.75 : 0.25;
  darkness(ctx, 0.62, [{ cone: true, x: fe.x, y: fe.y, ang, len: 900, spread: 0.32 }, { x: 760, y: 430, r: 420, a: 0.6 }, { x: heroX, y: heroY - 250, r: 330, a: 0.55 }]);
  if (t > 15.0) { const k = (t - 15.0) * 3; sparkle(ctx, px + 30, py - 40, 34 + Math.sin(k * 6) * 10, 0.8 + 0.2 * Math.sin(k * 5)); sparkle(ctx, px - 40, py - 10, 16, 0.6 + 0.4 * Math.sin(k * 7 + 1)); }
  drawFogFront(ctx, t, 1, 1500);
  if (t < 12.8) tintAll(ctx, '#000', 1 - seg(t, 12.5, 12.8));
}

function sPickUp(ctx, t) {
  // zoomed: hero bends, picks the photo up
  const z = 1.55;
  ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-560, -1280);
  drawForest(ctx, 820, { t });
  const k = t < 17.0 ? ease(seg(t, 16.35, 16.95)) : 1 - ease(seg(t, 17.0, 17.55));
  const holding = t > 16.95;
  const res = put(ctx, 380, 1600, 1.45, () => drawHero(ctx, { t, mode: 'bend', k, face: 'curious', look: 0.8, pupY: 6, flash: false, hF: holding && k < 0.6 ? [lerp(60, 70, k), lerp(-10, 96, k)] : undefined }));
  const hp = res.hand;
  if (!holding) polaroid(ctx, PHOTO_WX - 820, 1630, 0.32, 0.5, t);
  else polaroid(ctx, hp.x + 20, hp.y - 30, lerp(0.42, 0.32, k), lerp(-0.1, 0.5, k), t);
  ctx.restore();
  darkness(ctx, 0.5, [{ x: 600, y: 1000, r: 700, a: 0.9 }]);
  drawFogFront(ctx, t, 0.7, 1500);
}

function sPhoto(ctx, t) {
  // POV: holding the photograph; push in on the face
  ctx.save(); ctx.filter = 'blur(6px)';
  drawForest(ctx, 1300, { t, zoom: 1.3, cy: 100 });
  ctx.restore();
  tintAll(ctx, '#05030a', 0.55);
  const push = ease(seg(t, 18.9, 20.85));
  const z = 1 + push * 1.9;
  const bob = Math.sin(t * 2.2) * 6;
  const fx = 540, fy = 900 + bob;
  ctx.save();
  // zoom towards the face inside the photo (face at photo-local ~ (0,-55)*s)
  const s = 2.6;
  const faceY = fy + (-60) * s;
  ctx.translate(540, 820); ctx.scale(z, z); ctx.translate(-540, -lerp(820, faceY, push));
  // hands holding the photo
  const handsY = fy + 230 * s * 0.75;
  for (const sx of [-1, 1]) {
    tube(ctx, [[fx + sx * 760, H + 260], [fx + sx * 560, fy + 520], [fx + sx * 430, fy + 300]], 150, HERO.hood, 7, HERO.hoodSh);
    shape(ctx, c => ellipsePath(c, fx + sx * 405, fy + 250, 78, 96, sx * 0.2), HERO.skinSh, 7);
  }
  const sh = seg(t, 20.2, 20.95);
  polaroid(ctx, fx, fy, s, -0.03 + Math.sin(t * 1.3) * 0.01, t, { jaw: sh * 0.25, shake: sh * 3, pupX: Math.sin(t * 40) * sh * 2 });
  for (const sx of [-1, 1]) {
    shape(ctx, c => ellipsePath(c, fx + sx * 372, fy + 196, 30, 62, sx * 0.25), HERO.skin, 6);
    ctx.strokeStyle = HERO.skinSh; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(fx + sx * 372, fy + 160, 14, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }
  ctx.restore();
  // creeping red vignette + heartbeat pulse
  const hb = Math.pow(Math.max(0, Math.sin(t * 7.5)), 8);
  const rv = ctx.createRadialGradient(540, 960, 300, 540, 960, 1100);
  rv.addColorStop(0, 'rgba(120,0,10,0)'); rv.addColorStop(1, `rgba(120,0,10,${0.25 + push * 0.4 + hb * 0.2})`);
  ctx.fillStyle = rv; ctx.fillRect(0, 0, W, H);
}

// ======================================================================= S4/S5: scream & hunt
function sScreamFar(ctx, t) {
  const z = 1 + 0.25 * ease(seg(t, 20.95, 22.3));
  ctx.save(); ctx.translate(540, 1300); ctx.scale(z, z); ctx.translate(-540, -1300);
  drawForest(ctx, 1100, { t, noNear: false });
  put(ctx, 560, 1470, 0.62, () => drawSCP096(ctx, { t, pose: 'shy', cry: 1 }));
  drawFogFront(ctx, t, 1.2, 1420);
  ctx.restore();
  darkness(ctx, 0.5, [{ x: 560, y: 1300, r: 500, a: 0.7 }, { x: 760, y: 430, r: 400, a: 0.6 }]);
  // crows burst out of the trees
  if (t > 21.9) {
    const k = t - 21.9, r = mulberry32(8);
    for (let i = 0; i < 12; i++) {
      const x0 = 200 + r() * 700, y0 = 900 + r() * 200, vx = (r() - 0.3) * 600, vy = -300 - r() * 400;
      crow(ctx, x0 + vx * k, y0 + vy * k, 0.7 + r() * 0.6, t * 22 + i);
    }
  }
}
function sScreamClose(ctx, t) {
  const lt = t - 22.3;
  const sh = 22 * (1 - seg(t, 22.3, 23.8) * 0.5);
  ctx.save(); ctx.translate(Math.sin(t * 60) * sh, Math.cos(t * 47) * sh);
  drawForest(ctx, 1400, { t, zoom: 1.4, cy: 200 });
  tintAll(ctx, '#2a0006', 0.55);
  // shock rings
  for (let i = 0; i < 4; i++) {
    const k = ((lt * 1.6 + i / 4) % 1);
    ctx.strokeStyle = `rgba(255,220,220,${0.5 * (1 - k)})`; ctx.lineWidth = 18 * (1 - k) + 2;
    ctx.beginPath(); ellipsePath(ctx, 540, 860, 120 + k * 900, 90 + k * 700); ctx.stroke();
  }
  const jaw = eout(seg(t, 22.3, 22.55));
  put(ctx, 540, 2150, 3.0, () => drawSCP096(ctx, { t, pose: 'scream', jaw, cry: 1, shake: 3 }));
  ctx.restore();
  // jagged scream text
  const k = eback(seg(t, 22.45, 22.75));
  ctx.save(); ctx.translate(540 + Math.sin(t * 80) * 8, 230); ctx.rotate(-0.06); ctx.scale(k, k);
  txt(ctx, 'АААААА!!!', 0, 0, 150, { font: 'Wet', fill: '#ff2a35', sw: 16, glow: 'rgba(255,0,0,0.8)', maxW: 1000 });
  ctx.restore();
  if (Math.floor(t * 12) % 3 === 0) tintAll(ctx, '#ff0010', 0.12);
}
function sCharge(ctx, t) {
  const k = seg(t, 23.8, 25.85);
  const sh = 10 + k * 16;
  ctx.save(); ctx.translate(Math.sin(t * 50) * sh, Math.cos(t * 37) * sh);
  drawForest(ctx, 1600 + k * 140, { t, zoom: 1.25 + k * 0.25, cy: 60 });
  speedLines(ctx, t, 540, 1200, 50, 220, 'rgba(220,220,255,0.35)', 3, 4);
  const s = lerp(0.35, 2.7, ein(k));
  const bob = Math.abs(Math.sin(t * 16)) * 30 * s;
  put(ctx, 540 + Math.sin(t * 8) * 40 * k, 1330 + 600 * ein(k) - bob, s, () => drawSCP096(ctx, { t, pose: 'scream', jaw: 0.85, cry: 1, shake: 2 }));
  ctx.restore();
  const hb = Math.pow(Math.max(0, Math.sin(t * 9)), 10);
  const rv = ctx.createRadialGradient(540, 960, 250, 540, 960, 1150);
  rv.addColorStop(0, 'rgba(150,0,10,0)'); rv.addColorStop(1, `rgba(150,0,10,${0.45 + hb * 0.35})`);
  ctx.fillStyle = rv; ctx.fillRect(0, 0, W, H);
}
function sChase(ctx, t) {
  const lt = t - 25.85;
  const cx = 300 + lt * 520;
  drawForest(ctx, cx, { t });
  hLines(ctx, t, 18, 'rgba(200,200,255,0.25)');
  const gain = ease(seg(t, 25.85, 27.95));
  put(ctx, lerp(-160, 170, gain), 1640, 1.25, () => drawSCP096(ctx, { t, pose: 'run', phase: lt * 13, jaw: 0.8, cry: 1 }));
  for (let i = 0; i < 3; i++) dust(ctx, 600 - ((lt * 3 + i / 3) % 1) * 300, 1620, (lt * 3 + i / 3) % 1, 0.4);
  put(ctx, 690, 1640, 1.35, () => drawHero(ctx, { t, mode: 'run', phase: lt * 15, face: 'scared', look: -0.6, pupX: -5, headTilt: -0.05 }));
  ctx.drawImage(ASSETS.fern, -cx * 1.5 - 300, H - 360);
  darkness(ctx, 0.45, [{ x: 600, y: 1300, r: 700, a: 0.8 }]);
  tintAll(ctx, '#300008', 0.22);
}

// ======================================================================= S6: whistle
function sWhistleHeard(ctx, t) {
  drawForest(ctx, 1500, { t });
  fireflies(ctx, t, 20, 9, '170,230,255');
  const look = ease(seg(t, 28.2, 28.8));
  put(ctx, 560, 1640, 1.6, () => drawHero(ctx, { t, mode: 'idle', face: 'curious', look: lerp(0.4, -0.9, look), pupX: lerp(2, -5, look), pupY: -3, headTilt: -0.1 * look }));
  notesStream(ctx, t, -100, 700, 1300, -200, 9, 1.4, 0.95, 3, 160);
  drawFogFront(ctx, t, 1, 1500);
  darkness(ctx, 0.45, [{ x: 560, y: 1200, r: 650, a: 0.85 }, { x: 760, y: 430, r: 420, a: 0.6 }], '2,6,20');
  tintAll(ctx, '#0a2a50', 0.18);
}
function sSilhouette(ctx, t) {
  fillBg(ctx, '#060a1e', '#1e2350');
  ctx.drawImage(ASSETS.sky, 0, 0);
  const z = 1 + 0.08 * seg(t, 29.3, 30.65);
  ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960);
  drawMoon(ctx, 540, 820, 330);
  // hill
  ctx.fillStyle = '#04030a'; ctx.beginPath(); ctx.moveTo(0, 1500); ctx.quadraticCurveTo(540, 1180, 1080, 1500); ctx.lineTo(1080, H); ctx.lineTo(0, H); ctx.fill();
  for (const x of [80, 980]) deadTree(ctx, x, 1560, 900, 60, '#04030a', mulberry32(x));
  silhouette(ctx, d => put(d, 540 * 1, 1330, 0.95, () => drawSilbon(d, { t, mouth: 'whistle' })), '#04030a');
  silbonEyes(ctx, 540, 1330, 0.95, 1);
  notesStream(ctx, t, 560, 600, 500, -500, 7, 1.2, 1, 5, 120);
  ctx.restore();
}
function speakerIcon(ctx, x, y, s, waves, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, c => { c.moveTo(-40, -18); c.lineTo(-14, -18); c.lineTo(16, -44); c.lineTo(16, 44); c.lineTo(-14, 18); c.lineTo(-40, 18); c.closePath(); }, col, 6);
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = i < waves ? col : 'rgba(255,255,255,0.15)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(20, 0, 28 + i * 22, -0.8, 0.8); ctx.stroke();
  }
  ctx.restore();
}
function volumeMeter(ctx, x, y, level, col) {
  for (let i = 0; i < 10; i++) {
    const on = i < level * 10;
    shape(ctx, c => roundRectPath(c, x + i * 58, y - 20 - i * 6, 44, 40 + i * 12, 8), on ? col : 'rgba(255,255,255,0.12)', 4);
  }
}
function sLoudQuiet(ctx, t) {
  const quiet = t > 33.65;
  const qk = ease(seg(t, 33.65, 34.1));
  drawForest(ctx, 600, { t });
  // Silbón silhouette: far & small when loud, near & big when quiet
  const s = lerp(0.2, 1.25, qk), x = lerp(760, 760, qk), y = lerp(1330, 1830, qk);
  silhouette(ctx, d => put(d, x, y, s, () => drawSilbon(d, { t, mouth: 'whistle' })), '#03020a', 0.96);
  silbonEyes(ctx, x, y, s, quiet ? 1 : 0.85);
  // notes: big & many when loud, tiny & few when quiet
  if (!quiet) notesStream(ctx, t, x, y - 800 * s, -500, -400, 10, 1.6, 1, 11, 200);
  else notesStream(ctx, t, x - 40 * s, y - 700 * s, -120, -60, 3, 0.5, 0.55, 12, 40);
  const fear = quiet ? 'scared' : 'curious';
  put(ctx, 270, 1700, 1.5, () => drawHero(ctx, { t, mode: quiet ? 'cower' : 'idle', face: fear, look: quiet ? 0.9 : 0.6, pupX: 5, pupY: -4, headTilt: quiet ? -0.08 : 0 }));
  drawFogFront(ctx, t, 1, 1450);
  darkness(ctx, 0.45, [{ x: 400, y: 1300, r: 700, a: 0.8 }, { x: 760, y: 430, r: 420, a: 0.6 }], '2,6,20');
  // info panel
  const pk = eback(seg(t, quiet ? 33.7 : 30.7, quiet ? 34.05 : 31.05));
  ctx.save(); ctx.translate(540, 330); ctx.scale(pk, pk);
  shape(ctx, c => roundRectPath(c, -470, -200, 940, 400, 40), 'rgba(6,10,28,0.82)', 8, quiet ? '#ff5560' : '#7fd8ff');
  speakerIcon(ctx, -370, -60, 1.35, quiet ? 1 : 3, quiet ? '#ff8a8a' : '#9fe6ff');
  txt(ctx, quiet ? 'ТИХИЙ СВИСТ' : 'ГРОМКИЙ СВИСТ', 110, -112, 72, { font: 'Russo', fill: quiet ? '#ff8a8a' : '#9fe6ff', sw: 10, maxW: 600 });
  txt(ctx, quiet ? '= ОН БЛИЗКО!' : '= ОН ДАЛЕКО', 110, -14, 80, { font: 'Russo', fill: '#ffffff', sw: 10, maxW: 600 });
  volumeMeter(ctx, -300, 120, quiet ? 0.2 + 0.05 * Math.sin(t * 9) : 0.9 + 0.1 * Math.sin(t * 9), quiet ? '#ff5560' : '#6fe39a');
  ctx.restore();
}

// ======================================================================= S7: reveal
function sReveal(ctx, t) {
  const k = eout(seg(t, 36.45, 37.7));
  drawForest(ctx, 1000, { t, noNear: true });
  const step = seg(t, 36.6, 38.5);
  put(ctx, 540, 1800 - step * 40, lerp(1.05, 1.2, step), () => drawSilbon(ctx, { t, mouth: 'whistle', walk: true, phase: step * 4, eyeGlow: 1 }));
  drawFogFront(ctx, t, 1.3, 1600);
  // two foreground trunks sliding apart
  for (const s of [-1, 1]) {
    const x = 540 + s * (170 + k * 620);
    ctx.fillStyle = '#030208';
    ctx.beginPath(); ctx.moveTo(x - 210, H + 10); ctx.quadraticCurveTo(x - 160, 900, x - 120 + s * 40, -10); ctx.lineTo(x + 120 + s * 40, -10); ctx.quadraticCurveTo(x + 160, 900, x + 210, H + 10); ctx.fill();
    ctx.strokeStyle = 'rgba(110,130,210,0.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - s * 190, H); ctx.quadraticCurveTo(x - s * 150, 900, x - s * 100 + s * 40, 0); ctx.stroke();
  }
  darkness(ctx, 0.35, [{ x: 540, y: 1100, r: 800, a: 0.8 }], '2,4,16');
  if (t < 36.6) tintAll(ctx, '#000', 1 - seg(t, 36.3, 36.6));
}
function sTilt(ctx, t) {
  const k = ease(seg(t, 38.5, 40.4));
  const s = 2.55;
  fillBg(ctx, '#070a1c', '#2a2f5c');
  ctx.drawImage(ASSETS.sky, 0, -200 + k * 200);
  drawMoon(ctx, 820, 300 + k * 260, 150);
  const feetY = lerp(1720, 1720 + 1450, k);
  ctx.save(); ctx.translate(0, feetY - 1720);
  ctx.drawImage(ASSETS.far, -800, 1720 - 1310);
  ctx.drawImage(ASSETS.ground, -300, 1720 - 120);
  put(ctx, 330, 1760, 1.0, () => drawHero(ctx, { t, mode: 'idle', face: 'shock', look: 0.6, pupY: -6, headTilt: -0.25 }));
  ctx.restore();
  put(ctx, 640, feetY, s, () => drawSilbon(ctx, { t, mouth: 'whistle', headRot: -0.05 }));
  // height marker
  const a = seg(t, 39.4, 39.8);
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffe07a'; ctx.lineWidth = 6; ctx.setLineDash([18, 14]);
    ctx.beginPath(); ctx.moveTo(90, 280); ctx.lineTo(90, 1700); ctx.stroke(); ctx.setLineDash([]);
    txt(ctx, 'ОГРОМНЫЙ!', 330, 200, 80, { font: 'Russo', fill: '#ffe07a', sw: 12 });
    ctx.restore();
  }
  darkness(ctx, 0.3, [{ x: 600, y: 900, r: 900, a: 0.7 }], '2,4,16');
}
function sSack(ctx, t) {
  fillBg(ctx, '#0b0712', '#030208');
  const z = 1 + 0.12 * seg(t, 40.65, 42.35);
  ctx.save(); ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-540, -960);
  rays(ctx, 540, 900, 20, 'rgba(120,20,30,0.18)', 'rgba(0,0,0,0)', t * 0.2);
  const tw = Math.max(0, Math.sin(t * 5)) * 0.25;
  put(ctx, 100, 2230, 2.45, () => drawSilbon(ctx, { t, mouth: 'grin', sack: { mode: 'shoulder', bulge: tw } }));
  ctx.restore();
  // rattle marks near the bones
  for (let i = 0; i < 3; i++) {
    const a = Math.sin(t * 20 + i) > 0 ? 1 : 0.3;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    const x = 760 + i * 70, y = 380 + i * 50;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y - 30); ctx.stroke(); ctx.restore();
  }
  const r = ctx.createRadialGradient(540, 960, 350, 540, 960, 1200); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(60,0,10,0.6)');
  ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
}

// ======================================================================= S8: charge + VS
function sAttack(ctx, t) {
  drawForest(ctx, 1300, { t });
  put(ctx, 800, 1730, 1.05, () => drawSilbon(ctx, { t, mouth: 'neutral', lean: -0.03 }));
  let x, y, pose, s = 1.05;
  if (t < 43.0) { const k = seg(t, 42.35, 43.0); x = lerp(-120, 220, k); y = 1730; pose = 'run'; }
  else { const k = ease(seg(t, 43.0, 44.05)); x = lerp(220, 560, k); y = 1730 - Math.sin(k * Math.PI) * 380 - k * 120; pose = 'leap'; }
  if (pose === 'leap') hLines(ctx, t, 14, 'rgba(255,255,255,0.3)');
  put(ctx, x, y, s, () => drawSCP096(ctx, { t, pose, phase: t * 13, jaw: 0.95, cry: 1, noShadow: pose === 'leap' }));
  darkness(ctx, 0.35, [{ x: 600, y: 1200, r: 800, a: 0.8 }], '2,4,16');
}
function sVS(ctx, t) {
  const k = eout(seg(t, 44.05, 44.35)), sh = 10 * (1 - seg(t, 44.05, 45.3));
  ctx.save(); ctx.translate(Math.sin(t * 70) * sh, Math.cos(t * 53) * sh);
  // top-left red panel
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 760); ctx.lineTo(0, 1160); ctx.closePath(); ctx.clip();
  ctx.translate(-(1 - k) * 900, 0);
  rays(ctx, 380, 520, 24, '#b3121c', '#6a0710', t * 0.6);
  put(ctx, 440, 1120, 1.75, () => drawSCP096(ctx, { t, pose: 'scream', jaw: 1, cry: 1, shake: 2, noShadow: true }));
  txt(ctx, 'SCP-096', 780, 140, 92, { font: 'Russo', fill: '#fff', sw: 12 });
  ctx.restore();
  // bottom-right blue panel
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, 1180); ctx.lineTo(W, 780); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
  ctx.translate((1 - k) * 900, 0);
  rays(ctx, 700, 1450, 24, '#1d4fb0', '#0c2563', -t * 0.6);
  put(ctx, 640, 2420, 1.22, () => drawSilbon(ctx, { t, mouth: 'grin', noShadow: true }));
  txt(ctx, 'ЭЛЬ СИЛЬБОН', 330, 1820, 84, { font: 'Russo', fill: '#fff', sw: 12 });
  ctx.restore();
  // divider + VS
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(0, 1170); ctx.lineTo(W, 770); ctx.stroke();
  const v = eback(seg(t, 44.15, 44.45));
  ctx.save(); ctx.translate(540, 970); ctx.scale(v * (1 + 0.04 * Math.sin(t * 20)), v * (1 + 0.04 * Math.sin(t * 20))); ctx.rotate(-0.2);
  burst(ctx, 0, 0, 230, 12, '#ffd23a', t * 2);
  txt(ctx, 'VS', 0, 8, 200, { font: 'Russo', fill: '#fff', sw: 20 });
  ctx.restore();
  ctx.restore();
}

// ======================================================================= S9: fight
function sDodge(ctx, t) {
  const sh = t > 46.45 && t < 46.8 ? 18 * (1 - seg(t, 46.45, 46.8)) : 0;
  ctx.save(); ctx.translate(Math.sin(t * 60) * sh, Math.cos(t * 45) * sh);
  drawForest(ctx, 1700, { t });
  const lean = -0.38 * Math.sin(Math.PI * seg(t, 45.55, 46.55));
  const sx = 600 - 120 * Math.sin(Math.PI * seg(t, 45.55, 46.55));
  for (let i = 2; i >= 1; i--) { // afterimages
    ctx.save(); ctx.globalAlpha = 0.18 * (lean !== 0 ? 1 : 0);
    put(ctx, sx + i * 60, 1730, 1.1, () => drawSilbon(ctx, { t, lean: lean * (1 - i * 0.3), mouth: 'grin' }));
    ctx.restore();
  }
  put(ctx, sx, 1730, 1.1, () => drawSilbon(ctx, { t, lean, mouth: 'grin', hL: [-120, 200] }));
  // SCP-096 lunges across and crashes into the tree on the right
  const k = seg(t, 45.4, 46.45);
  if (t < 46.45) {
    hLines(ctx, t, 14, 'rgba(255,255,255,0.3)');
    put(ctx, lerp(-250, 930, k), 1180 + Math.sin(k * Math.PI) * -120, 1.0, () => drawSCP096(ctx, { t, pose: 'leap', jaw: 1, noShadow: true }));
  } else {
    const c = seg(t, 46.45, 46.95);
    put(ctx, 960, 1700, 1.0, () => drawSCP096(ctx, { t, pose: 'flail', jaw: 0.4, cry: 1 }), false, -1.2);
    burst(ctx, 840, 1200, 200 * eback(c) * (1 - c * 0.3), 10, '#fff2a8', 0.2);
    txt(ctx, 'БАХ!', 840, 1200, 120 * eback(c), { font: 'Russo', fill: '#ff3b47', sw: 14 });
    dust(ctx, 960, 1700, c, 1.2);
  }
  ctx.restore();
  darkness(ctx, 0.3, [{ x: 600, y: 1200, r: 800, a: 0.8 }], '2,4,16');
}
function sGrab(ctx, t) {
  drawForest(ctx, 1700, { t });
  const reach = ease(seg(t, 46.95, 47.35)), lift = ease(seg(t, 47.4, 47.95));
  // left (screen) arm reaches far right-down to grab, then lifts the creature up
  const tx = lerp(-40, lerp(620, 300, lift), reach), ty = lerp(300, lerp(560, -40, lift), reach);
  let hand = null;
  const r = put(ctx, 420, 1730, 1.1, () => drawSilbon(ctx, { t, mouth: 'grin', hL: [tx, ty], armLen: lerp(170, 240, reach), gripL: reach > 0.9, lean: 0.05 }));
  hand = r.handL;
  // the creature: lying on ground until grabbed, then dangling upside down by the ankle
  if (reach < 0.95) put(ctx, 960, 1700, 1.0, () => drawSCP096(ctx, { t, pose: 'flail', jaw: 0.4, cry: 1 }), false, -1.2);
  else {
    const sw = Math.sin(t * 7) * 0.25;
    put(ctx, hand.x, hand.y, 1.0, () => drawSCP096(ctx, { t, pose: 'flail', jaw: 0.9, cry: 1, noShadow: true }), false, Math.PI + sw);
  }
  darkness(ctx, 0.3, [{ x: 600, y: 1200, r: 800, a: 0.8 }], '2,4,16');
}
function sStuff(ctx, t) {
  drawForest(ctx, 1900, { t, zoom: 1.2, cy: -60 });
  const k = ease(seg(t, 48.1, 49.45));
  const tie = seg(t, 49.5, 50.0);
  const r = put(ctx, 470, 1800, 1.32, () => drawSilbon(ctx, {
    t, mouth: tie > 0 ? 'grin' : 'neutral', hL: [lerp(150, 130, k), lerp(-90, 100, k)], gripL: true, armLen: 190,
    sack: { mode: 'front', k, tie, bulge: tie > 0 ? 1 : k * 0.6 }, hR: [-60, 220],
    inside: (c, info) => {
      if (tie > 0.05) return;
      c.save(); c.beginPath(); c.rect(-2000, -3000, 4000, 3000 + info.openY); c.clip();
      const sw = Math.sin(t * 9) * 0.2 * (1 - k);
      put(c, info.handL[0], info.handL[1], 0.7, () => drawSCP096(c, { t, pose: 'flail', jaw: 0.9, cry: 1, noShadow: true }), false, Math.PI + sw);
      c.restore();
    }
  }));
  if (tie > 0) {
    const pk = seg(t, 49.95, 50.35);
    dust(ctx, 600, 1420, pk, 1.0);
    txt(ctx, 'ХЛОП!', 800, 1250, 130 * eback(pk), { font: 'Russo', fill: '#ffe07a', sw: 14 });
  }
  darkness(ctx, 0.3, [{ x: 560, y: 1100, r: 800, a: 0.8 }], '2,4,16');
}

// ======================================================================= S10: victory
function sVictory(ctx, t) {
  fillBg(ctx, '#0a1640', '#050a20');
  rays(ctx, 540, 900, 28, 'rgba(90,160,255,0.22)', 'rgba(255,210,90,0.12)', t * 0.25);
  const ho = Math.sin(t * 3) > 0.6 ? seg(Math.sin(t * 3), 0.6, 1) : 0;
  put(ctx, 540, 1820, 1.25, () => drawSilbon(ctx, { t, mouth: 'grin', sack: { mode: 'shoulder', bulge: 0.9, handOut: ho } }));
  for (let i = 0; i < 14; i++) { const r = mulberry32(i + 30); sparkle(ctx, r() * W, 300 + r() * 1300, 14 + r() * 20, 0.5 + 0.5 * Math.sin(t * 6 + i)); }
  notesStream(ctx, t, 500, 700, 600, -500, 6, 1.0, 0.9, 21, 100);
  const k1 = eback(seg(t, 50.36, 50.7));
  if (t < 51.3) {
    ctx.save(); ctx.translate(540, 360); ctx.rotate(-0.05); ctx.scale(k1, k1);
    txt(ctx, 'НЕВЕРОЯТНО!', 0, 0, 130, { font: 'Russo', fill: '#ffe07a', sw: 16, glow: 'rgba(255,200,60,0.9)', maxW: 1000 });
    ctx.restore();
  } else {
    const k2 = eback(seg(t, 51.3, 51.6));
    ctx.save(); ctx.translate(540, 330); ctx.scale(k2, k2);
    shape(ctx, c => { c.moveTo(-480, -80); c.lineTo(480, -80); c.lineTo(440, 0); c.lineTo(480, 80); c.lineTo(-480, 80); c.lineTo(-440, 0); c.closePath(); }, '#2b6fe0', 10);
    txt(ctx, 'ПОБЕДА!', 0, 4, 120, { font: 'Russo', fill: '#fff', sw: 14 });
    ctx.restore();
    txt(ctx, 'ЭЛЬ СИЛЬБОН', 540, 500, 84 * k2, { font: 'Russo', fill: '#9fd0ff', sw: 12 });
  }
}
function sSaved(ctx, t) {
  drawForest(ctx, 900, { t });
  fireflies(ctx, t, 30, 14);
  put(ctx, 700, 1760, 1.2, () => drawSilbon(ctx, { t, mouth: 'neutral', headRot: 0.12, sack: { mode: 'shoulder', bulge: 0.5 } }));
  put(ctx, 260, 1720, 1.5, () => drawHero(ctx, { t, mode: 'cheer', phase: t * 3, face: 'relieved', look: 0.7 }));
  // callback: the nightmare card is crossed out
  const k = eback(seg(t, 52.8, 53.15));
  ctx.save(); ctx.translate(270, 430); ctx.scale(0.42 * k, 0.42 * k); ctx.rotate(-0.08);
  drawCard(ctx, 0, 0, 1, 'scp', t);
  const x = seg(t, 53.3, 53.6);
  ctx.strokeStyle = '#ff2030'; ctx.lineWidth = 46; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-260, -280); ctx.lineTo(-260 + 520 * x, -280 + 560 * x); ctx.stroke();
  if (x >= 1) { const y = seg(t, 53.6, 53.9); ctx.beginPath(); ctx.moveTo(260, -280); ctx.lineTo(260 - 520 * y, -280 + 560 * y); ctx.stroke(); }
  ctx.restore();
  const k2 = eback(seg(t, 53.0, 53.35));
  ctx.save(); ctx.translate(780, 430); ctx.scale(0.42 * k2, 0.42 * k2); ctx.rotate(0.08); drawCard(ctx, 0, 0, 1, 'sil', t); ctx.restore();
  if (t > 53.9) txt(ctx, 'ТЫ СПАСЁН!', 540, 790, 96 * eback(seg(t, 53.9, 54.2)), { font: 'Russo', fill: '#9fe6ff', sw: 12 });
  darkness(ctx, 0.28, [{ x: 500, y: 1300, r: 800, a: 0.8 }], '2,6,20');
}

// ======================================================================= S11: ending
function sEnding(ctx, t) {
  const k = ease(seg(t, 55.4, 57.7));
  const z = 1 + k * 1.15;
  ctx.save(); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -lerp(960, 640, k));
  drawForest(ctx, 2100, { t });
  const turn = lerp(-0.7, 0, ease(seg(t, 55.6, 56.9)));
  const rot = lerp(0.3, 0, ease(seg(t, 55.6, 56.9)));
  const grin = t > 56.9;
  put(ctx, 600, 1760, 1.3, () => drawSilbon(ctx, { t, mouth: grin ? 'grin' : 'whistle', turn, headRot: rot, eyeGlow: 1 + k * 0.5, sack: { mode: 'shoulder', bulge: 0.2 } }));
  if (!grin) notesStream(ctx, t, 560, 720, -100, -120, 3, lerp(0.7, 0.3, k), lerp(0.8, 0.3, k), 31, 30);
  put(ctx, 170, 1900, 1.6, () => drawHero(ctx, { t, mode: 'cower', face: 'scared', look: 0.9, pupX: 5, pupY: -5 }));
  ctx.restore();
  darkness(ctx, lerp(0.45, 0.8, k), [{ x: 600, y: 700, r: 600, a: 0.8 }], '2,2,10');
  const rv = ctx.createRadialGradient(540, 900, 300, 540, 900, 1100); rv.addColorStop(0, 'rgba(0,0,0,0)'); rv.addColorStop(1, `rgba(0,0,0,${0.4 + k * 0.5})`);
  ctx.fillStyle = rv; ctx.fillRect(0, 0, W, H);
}
function sFinal(ctx, t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // eyes linger in the dark, then fade
  const ea = 1 - seg(t, 58.6, 59.4);
  const blink = (t > 58.25 && t < 58.35) ? 0.1 : 1;
  for (const ex of [-120, 120]) {
    ctx.save(); ctx.globalAlpha = ea;
    glow(ctx, 540 + ex, 760, 160, 'rgba(255,236,150,A)', 0.5);
    ctx.fillStyle = '#fffbe2'; ctx.shadowColor = '#ffe68a'; ctx.shadowBlur = 40;
    ctx.beginPath(); ellipsePath(ctx, 540 + ex, 760, 70, 24 * blink); ctx.fill();
    ctx.restore();
  }
  const a = seg(t, 57.85, 58.35);
  const j = Math.sin(t * 40) * 2;
  txt(ctx, 'ТЫ БЫ', 540 + j, 1120, 150, { font: 'Wet', fill: '#ffffff', sw: 12, alpha: a, glow: 'rgba(255,0,0,0.6)', glowR: 40 });
  txt(ctx, 'ВЫЖИЛ?', 540 - j, 1290, 190, { font: 'Wet', fill: '#ff2a35', sw: 14, alpha: a, glow: 'rgba(255,0,0,0.8)', glowR: 50 });
}

const SCENES = [
  [0.0, sWheels], [12.5, sForestWalk], [16.3, sPickUp], [17.6, sPhoto], [20.95, sScreamFar], [22.3, sScreamClose],
  [23.8, sCharge], [25.85, sChase], [27.95, sWhistleHeard], [29.3, sSilhouette], [30.65, sLoudQuiet],
  [36.3, sReveal], [38.5, sTilt], [40.65, sSack], [42.35, sAttack], [44.05, sVS], [45.3, sDodge], [46.95, sGrab],
  [47.95, sStuff], [50.35, sVictory], [52.7, sSaved], [55.35, sEnding], [57.75, sFinal],
];
// transition accents at cuts: flash | punch | glitch | whip | red
const CUTS = {
  16.3: 'punch', 17.6: 'whip', 20.95: 'glitch', 22.3: 'red', 23.8: 'glitch', 25.85: 'whip', 27.95: 'flash',
  29.3: 'flash', 30.65: 'punch', 38.5: 'whip', 40.65: 'punch', 42.35: 'whip', 44.05: 'flash', 45.3: 'flash',
  46.95: 'punch', 47.95: 'punch', 50.35: 'flash', 52.7: 'whip', 57.75: 'glitch',
};
