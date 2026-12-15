// Pre-rendered background assets: night forest layers, wheel backdrop, grain, vignette.
const ASSETS = {};

function pine(ctx, x, base, h, w, col, rnd) {
  ctx.fillStyle = col; ctx.beginPath();
  const tiers = 5 + Math.floor(rnd() * 3);
  ctx.moveTo(x, base - h);
  for (let i = 1; i <= tiers; i++) {
    const y = base - h + (h * 0.88) * i / tiers, ww = w * (0.25 + 0.75 * i / tiers);
    ctx.lineTo(x + ww * 0.5, y); ctx.lineTo(x + ww * 0.22, y - h * 0.04);
  }
  for (let i = tiers; i >= 1; i--) {
    const y = base - h + (h * 0.88) * i / tiers, ww = w * (0.25 + 0.75 * i / tiers);
    ctx.lineTo(x - ww * 0.22, y - h * 0.04); ctx.lineTo(x - ww * 0.5, y);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillRect(x - w * 0.04, base - h * 0.15, w * 0.08, h * 0.16);
}

function branch(ctx, x, y, ang, len, w, depth, rnd, col) {
  if (depth === 0 || len < 6) return;
  const bend = (rnd() - 0.5) * 0.5;
  const mx = x + Math.cos(ang + bend) * len * 0.5, my = y + Math.sin(ang + bend) * len * 0.5;
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
  const n = depth > 2 ? 2 + (rnd() < 0.4 ? 1 : 0) : 2;
  for (let i = 0; i < n; i++) {
    const na = ang + (rnd() - 0.5) * 1.5 + (i - (n - 1) / 2) * 0.5;
    branch(ctx, ex, ey, na, len * (0.55 + rnd() * 0.25), w * 0.62, depth - 1, rnd, col);
  }
}

// gnarly dead tree with a trunk polygon + recursive branches, optional moon rim light
function deadTree(ctx, x, base, h, w, col, rnd, rim = null) {
  const lean = (rnd() - 0.5) * 0.25;
  const top = [x + Math.sin(lean) * h, base - h];
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x - w * 0.9, base + 4);
  ctx.quadraticCurveTo(x - w * 0.55, base - h * 0.15, x - w * 0.42, base - h * 0.4);
  ctx.quadraticCurveTo(top[0] - w * 0.35, base - h * 0.75, top[0] - w * 0.12, top[1]);
  ctx.lineTo(top[0] + w * 0.12, top[1]);
  ctx.quadraticCurveTo(top[0] + w * 0.35, base - h * 0.75, x + w * 0.42, base - h * 0.4);
  ctx.quadraticCurveTo(x + w * 0.55, base - h * 0.15, x + w * 0.9, base + 4);
  ctx.closePath(); ctx.fill();
  // roots
  for (let i = 0; i < 4; i++) {
    const s = i < 2 ? -1 : 1;
    ctx.strokeStyle = col; ctx.lineWidth = w * 0.25; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + s * w * 0.3, base - 10); ctx.quadraticCurveTo(x + s * w * (0.9 + rnd()), base - 4, x + s * w * (1.4 + rnd() * 0.8), base + 6); ctx.stroke();
  }
  // branches from upper trunk
  const nb = 5 + Math.floor(rnd() * 3);
  for (let i = 0; i < nb; i++) {
    const k = 0.35 + 0.65 * (i / nb);
    const bx = lerp(x, top[0], k), by = base - h * k;
    const side = i % 2 ? 1 : -1;
    branch(ctx, bx, by, -Math.PI / 2 + side * (0.55 + rnd() * 0.6), h * (0.22 + rnd() * 0.18) * (1.1 - k * 0.4), w * 0.32 * (1.15 - k * 0.5), 4, rnd, col);
  }
  branch(ctx, top[0], top[1], -Math.PI / 2 + (rnd() - 0.5) * 0.4, h * 0.2, w * 0.22, 4, rnd, col);
  if (rim) {
    ctx.strokeStyle = rim; ctx.lineWidth = Math.max(2, w * 0.08); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + w * 0.62, base - 6); ctx.quadraticCurveTo(x + w * 0.42, base - h * 0.3, x + w * 0.36, base - h * 0.45);
    ctx.quadraticCurveTo(top[0] + w * 0.28, base - h * 0.75, top[0] + w * 0.1, top[1] + 10); ctx.stroke();
    // bark lines
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = Math.max(1.5, w * 0.05);
    for (let i = 0; i < 6; i++) {
      const yy = base - h * (0.1 + rnd() * 0.6), xx = lerp(x, top[0], (base - yy) / h) + (rnd() - 0.5) * w * 0.5;
      ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + (rnd() - 0.5) * 10, yy - 40, xx + (rnd() - 0.5) * 6, yy - 80 - rnd() * 60); ctx.stroke();
    }
    // a knot hole
    const ky = base - h * 0.32;
    ctx.fillStyle = '#05040a'; ctx.beginPath(); ellipsePath(ctx, x - w * 0.05, ky, w * 0.14, w * 0.22); ctx.fill();
  }
}

function buildForest() {
  const FW = 3000, FH = 1920, rnd = mulberry32(42);
  // sky
  const sky = mkCanvas(FW, FH), s = sky.getContext('2d');
  let g = s.createLinearGradient(0, 0, 0, FH);
  g.addColorStop(0, '#070a1c'); g.addColorStop(0.35, '#121a3a'); g.addColorStop(0.62, '#2a2f5c'); g.addColorStop(0.75, '#3b3a68'); g.addColorStop(1, '#141329');
  s.fillStyle = g; s.fillRect(0, 0, FW, FH);
  for (let i = 0; i < 420; i++) {
    const x = rnd() * FW, y = rnd() * FH * 0.6, r = rnd() * 2.2 + 0.4;
    s.fillStyle = `rgba(255,255,240,${0.3 + rnd() * 0.7})`; s.beginPath(); circlePath(s, x, y, r); s.fill();
  }
  ASSETS.sky = sky;
  // far pines (bluish, foggy)
  const far = mkCanvas(FW, FH), f = far.getContext('2d');
  for (let i = 0; i < 70; i++) { const x = rnd() * FW, h = 260 + rnd() * 260; pine(f, x, 1260 + rnd() * 40, h, h * 0.42, '#232a52', rnd); }
  for (let i = 0; i < 60; i++) { const x = rnd() * FW, h = 300 + rnd() * 300; pine(f, x, 1310 + rnd() * 30, h, h * 0.4, '#1c2146', rnd); }
  f.fillStyle = '#1c2146'; f.fillRect(0, 1320, FW, FH);
  g = f.createLinearGradient(0, 1000, 0, 1400); g.addColorStop(0, 'rgba(90,96,150,0)'); g.addColorStop(1, 'rgba(90,96,150,0.45)');
  f.fillStyle = g; f.fillRect(0, 1000, FW, 400);
  ASSETS.far = far;
  // mid dead trees
  const mid = mkCanvas(FW, FH), m = mid.getContext('2d');
  for (let i = 0; i < 16; i++) { const x = 80 + i * 190 + rnd() * 80; deadTree(m, x, 1420 + rnd() * 30, 640 + rnd() * 300, 34 + rnd() * 16, '#11132a', rnd); }
  m.fillStyle = '#11132a'; m.fillRect(0, 1430, FW, FH);
  for (let i = 0; i < 40; i++) { const x = rnd() * FW; m.beginPath(); ellipsePath(m, x, 1436, 60 + rnd() * 90, 30 + rnd() * 30); m.fill(); }
  ASSETS.mid = mid;
  // ground strip (drawn under near trees)
  const gr = mkCanvas(FW, 700), q = gr.getContext('2d');
  g = q.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#1b1a2e'); g.addColorStop(0.3, '#16142a'); g.addColorStop(1, '#0a0912');
  q.fillStyle = g; q.fillRect(0, 0, FW, 700);
  // dirt path
  q.fillStyle = '#2a2436'; q.beginPath(); q.moveTo(0, 140); for (let x = 0; x <= FW; x += 100) q.lineTo(x, 120 + Math.sin(x * 0.004) * 30); for (let x = FW; x >= 0; x -= 100) q.lineTo(x, 330 + Math.sin(x * 0.003 + 1) * 40); q.closePath(); q.fill();
  for (let i = 0; i < 260; i++) { // leaves / pebbles
    const x = rnd() * FW, y = 100 + rnd() * 560;
    q.fillStyle = ['#3a2a3a', '#4a3324', '#2e2a40', '#523a26'][Math.floor(rnd() * 4)];
    q.beginPath(); ellipsePath(q, x, y, 6 + rnd() * 9, 3 + rnd() * 4, rnd() * 3); q.fill();
  }
  for (let i = 0; i < 160; i++) { // grass tufts
    const x = rnd() * FW, y = 60 + rnd() * 600, hh = 16 + rnd() * 30;
    q.strokeStyle = rnd() < 0.5 ? '#25304a' : '#1e2a3a'; q.lineWidth = 3; q.lineCap = 'round';
    for (let k = -2; k <= 2; k++) { q.beginPath(); q.moveTo(x + k * 4, y); q.quadraticCurveTo(x + k * 6, y - hh * 0.6, x + k * 10 + (rnd() - 0.5) * 8, y - hh); q.stroke(); }
  }
  for (let i = 0; i < 26; i++) { // glowing mushrooms
    const x = rnd() * FW, y = 80 + rnd() * 560, r = 7 + rnd() * 8;
    q.fillStyle = '#d9d2c0'; q.fillRect(x - 2, y - r, 4, r);
    q.fillStyle = rnd() < 0.5 ? '#6fd3ff' : '#9a7cff'; q.beginPath(); q.arc(x, y - r, r, Math.PI, 0); q.fill();
    const gg = q.createRadialGradient(x, y - r, 0, x, y - r, r * 5); gg.addColorStop(0, 'rgba(120,200,255,0.35)'); gg.addColorStop(1, 'rgba(120,200,255,0)');
    q.fillStyle = gg; q.beginPath(); circlePath(q, x, y - r, r * 5); q.fill();
  }
  ASSETS.ground = gr;
  // near big trunks (with rim light), placed sparsely
  const near = mkCanvas(FW, FH), n = near.getContext('2d');
  const xs = [120, 760, 1350, 1900, 2500, 2900];
  for (const x of xs) deadTree(n, x + rnd() * 80, 1520 + rnd() * 40, 1250 + rnd() * 300, 90 + rnd() * 40, '#07060f', rnd, 'rgba(110,130,210,0.55)');
  ASSETS.near = near;
  // ferns for the very front
  const fern = mkCanvas(FW, 500), fe = fern.getContext('2d');
  for (let i = 0; i < 40; i++) {
    const x = rnd() * FW, base = 500, hh = 160 + rnd() * 200;
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (k - 2) * 0.35 + (rnd() - 0.5) * 0.2;
      fe.strokeStyle = '#05050b'; fe.lineWidth = 7; fe.lineCap = 'round';
      const ex = x + Math.cos(a) * hh, ey = base + Math.sin(a) * hh;
      fe.beginPath(); fe.moveTo(x, base); fe.quadraticCurveTo(x + Math.cos(a) * hh * 0.5 + 20, base + Math.sin(a) * hh * 0.6, ex, ey); fe.stroke();
      for (let j = 1; j < 9; j++) {
        const u = j / 9, px = lerp(x, ex, u), py = lerp(base, ey, u), L = (1 - u) * 46 + 8;
        fe.lineWidth = 5; fe.beginPath(); fe.moveTo(px, py); fe.lineTo(px + Math.cos(a - 1.2) * L, py + Math.sin(a - 1.2) * L); fe.moveTo(px, py); fe.lineTo(px + Math.cos(a + 1.2) * L, py + Math.sin(a + 1.2) * L); fe.stroke();
      }
    }
  }
  ASSETS.fern = fern;
}

function drawMoon(ctx, x, y, r, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  glow(ctx, x, y, r * 3.2, 'rgba(190,200,255,A)', 0.22);
  glow(ctx, x, y, r * 1.6, 'rgba(230,235,255,A)', 0.35);
  ctx.fillStyle = '#f2efda'; ctx.beginPath(); circlePath(ctx, x, y, r); ctx.fill();
  ctx.fillStyle = 'rgba(190,184,150,0.55)';
  for (const [dx, dy, rr] of [[-0.35, -0.2, 0.22], [0.25, 0.3, 0.16], [0.3, -0.35, 0.1], [-0.1, 0.45, 0.09], [-0.5, 0.25, 0.08]]) { ctx.beginPath(); circlePath(ctx, x + dx * r, y + dy * r, rr * r); ctx.fill(); }
  ctx.restore();
}

// Draw the forest with camera offset cx (world px, 0..~1900) and a vertical offset cy; zoom around center
function drawForest(ctx, cx, o = {}) {
  const cy = o.cy || 0, z = o.zoom || 1, t = o.t || 0;
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2 + cy);
  ctx.drawImage(ASSETS.sky, -(cx * 0.05) % 1000 - 200, 0);
  drawMoon(ctx, o.moonX ?? 760 - cx * 0.04, o.moonY ?? 430, 120);
  ctx.drawImage(ASSETS.far, -cx * 0.25 - 200, 0);
  // drifting fog band
  for (let i = 0; i < 3; i++) {
    const fx = ((t * 30 * (i + 1) + i * 700 - cx * 0.4) % 2400) - 600;
    const gg = ctx.createRadialGradient(fx, 1260, 0, fx, 1260, 700);
    gg.addColorStop(0, 'rgba(140,150,210,0.18)'); gg.addColorStop(1, 'rgba(140,150,210,0)');
    ctx.fillStyle = gg; ctx.fillRect(fx - 700, 900, 1400, 700);
  }
  ctx.drawImage(ASSETS.mid, -cx * 0.5 - 200, 0);
  ctx.drawImage(ASSETS.ground, -cx * 1.0 - 200, 1400);
  if (!o.noNear) ctx.drawImage(ASSETS.near, -cx * 1.0 - 200, 0);
  ctx.restore();
}

function drawFogFront(ctx, t, a = 1, y0 = 1350) {
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 4; i++) {
    const fx = ((t * 40 * (i % 2 ? 1 : -1) + i * 500) % 2200 + 2200) % 2200 - 500;
    const gg = ctx.createRadialGradient(fx, y0 + i * 60, 0, fx, y0 + i * 60, 520);
    gg.addColorStop(0, 'rgba(160,170,220,0.16)'); gg.addColorStop(1, 'rgba(160,170,220,0)');
    ctx.fillStyle = gg; ctx.fillRect(fx - 520, y0 - 520 + i * 60, 1040, 1040);
  }
  ctx.restore();
}

function fireflies(ctx, t, n = 26, seed = 3, col = '200,255,170') {
  const r = mulberry32(seed);
  for (let i = 0; i < n; i++) {
    const bx = r() * W, by = 500 + r() * 1300, sp = 0.3 + r() * 0.6, ph = r() * 10;
    const x = bx + Math.sin(t * sp + ph) * 60, y = by + Math.cos(t * sp * 0.8 + ph) * 40;
    const a = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2.5 + ph * 3));
    glow(ctx, x, y, 22, `rgba(${col},A)`, 0.5 * a);
    ctx.fillStyle = `rgba(240,255,220,${a})`; ctx.beginPath(); circlePath(ctx, x, y, 3); ctx.fill();
  }
}

function buildPost() {
  const v = mkCanvas(W, H), c = v.getContext('2d');
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.78)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  ASSETS.vignette = v;
  ASSETS.grain = [];
  const r = mulberry32(9);
  for (let k = 0; k < 4; k++) {
    const gc = mkCanvas(W / 2, H / 2), x = gc.getContext('2d'), id = x.createImageData(W / 2, H / 2);
    for (let i = 0; i < id.data.length; i += 4) { const val = 128 + (r() - 0.5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = val; id.data[i + 3] = 255; }
    x.putImageData(id, 0, 0); ASSETS.grain.push(gc);
  }
  ASSETS.tmp = mkCanvas(W, H);
}
