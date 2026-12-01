// ===== scenes, shots, captions & bubbles =====
const DUR = 49.0;

// voiced segments (from silence detection on the voice-over) -> speaker
const VOICE = [
  [0.00, 5.63, 'N'], [6.07, 7.52, 'P'], [7.96, 13.11, 'N'], [13.50, 15.00, 'D'], [15.50, 18.04, 'N'],
  [18.52, 20.79, 'P'], [21.26, 22.39, 'D'], [22.83, 24.59, 'N'], [25.03, 27.18, 'P'], [27.59, 28.47, 'D'],
  [28.83, 30.56, 'P'], [31.01, 31.95, 'D'], [32.41, 34.77, 'N'], [35.15, 35.50, 'P'], [35.95, 37.43, 'P'],
  [37.83, 39.19, 'D'], [39.63, 44.20, 'N']
];
function envAt(t) { const i = Math.round(t * FPS); return (window.ENV && i >= 0 && i < ENV.length) ? ENV[i] : 0; }
function voiceMouth(who, t) {
  for (const [a, b, w] of VOICE) if (w === who && t >= a - 0.03 && t <= b + 0.05) return clamp(envAt(t + 0.03) * 1.25);
  return 0;
}
// unvoiced (text-only) lines get a synthetic flap
function flap(t, a, b, sp = 13) { return (t >= a && t <= b - 0.1) ? synthMouth(t - a, sp) : 0; }

// ---------------------------------------------------------------- street world
const MX = 1950, MY = 330;          // manhole centre
const GROUND = 0;
function walkX(t) { // friends' group position
  if (t <= 2.6) return 300 + 340 * t;
  const u = clamp((t - 2.6) / 0.8); return 300 + 884 + 340 * 0.8 * (u - u * u / 2);
}
const XS = 1320 - 200, XD = 1320 + 190;   // standing positions after they stop

function drawSky(t, dim = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#070821'); g.addColorStop(0.5, '#1c1347'); g.addColorStop(1, '#3a2266');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const r = rng(5);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = r() * H * 0.6, s = 1 + r() * 2.5, tw = 0.5 + 0.5 * Math.sin(t * (1 + r() * 3) + i);
    ctx.fillStyle = `rgba(255,255,230,${0.3 + 0.6 * tw})`; ctx.fillRect(x, y, s, s);
  }
}
function drawMoon(x, y, r) {
  glow(x, y, r * 3.2, 'rgba(255,240,190,A)', 0.35);
  ell(x, y, r, r); ctx.fillStyle = '#fff3c4'; ctx.fill();
  ctx.fillStyle = 'rgba(210,190,140,0.55)';
  ell(x - r * 0.3, y - r * 0.2, r * 0.18, r * 0.16); ctx.fill(); ell(x + r * 0.35, y + r * 0.25, r * 0.22, r * 0.2); ctx.fill(); ell(x + r * 0.1, y - r * 0.45, r * 0.1, r * 0.1); ctx.fill();
  ell(x, y, r, r); LW = 1; ink(8); ctx.stroke();
}
function house(x, base, w, h, seed, lit) {
  const r = rng(seed);
  const roofH = h * (0.35 + r() * 0.2);
  ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x, base - h); ctx.lineTo(x + w / 2, base - h - roofH); ctx.lineTo(x + w, base - h); ctx.lineTo(x + w, base); ctx.closePath();
  ctx.fillStyle = '#1d1642'; ctx.fill(); ink(7, '#0b0818'); ctx.stroke();
  rrect(x + w * 0.68, base - h - roofH * 0.9, w * 0.1, roofH * 0.6, 3); ctx.fillStyle = '#1d1642'; ctx.fill(); ink(6, '#0b0818'); ctx.stroke();
  const cols = 2 + Math.floor(r() * 2);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < 2; j++) {
      const wx = x + w * (0.15 + i * 0.7 / cols), wy = base - h + 50 + j * h * 0.4, ww = w * 0.16, wh = h * 0.2;
      const on = r() < 0.45;
      if (on && lit) glow(wx + ww / 2, wy + wh / 2, ww * 1.6, 'rgba(255,200,80,A)', 0.4);
      rrect(wx, wy, ww, wh, 4); ctx.fillStyle = on ? '#ffd35a' : '#0f0b26'; ctx.fill(); ink(5, '#0b0818'); ctx.stroke();
      if (on) { ink(4, '#c98e1c'); ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke(); }
    }
  }
}
function tree(x, base, h, seed) {
  const r = rng(seed);
  ctx.strokeStyle = '#120d2c'; ctx.lineCap = 'round';
  const br = (x0, y0, a, len, w, d) => {
    if (d > 5 || len < 20) return;
    const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len;
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    br(x1, y1, a - 0.3 - r() * 0.4, len * 0.7, w * 0.65, d + 1);
    br(x1, y1, a + 0.3 + r() * 0.4, len * 0.68, w * 0.65, d + 1);
  };
  br(x, base, -Math.PI / 2, h * 0.38, 34, 0);
}
function lamp(x, base, t, flick = 1) {
  limb([x, base], [x, base - 1050], 0, 26, '#2c2550', 6);
  ctx.save(); LW = 1;
  ink(14, INK); ctx.beginPath(); ctx.moveTo(x, base - 1040); ctx.quadraticCurveTo(x, base - 1120, x + 110, base - 1110); ctx.stroke();
  ink(10, '#2c2550'); ctx.stroke();
  poly([[x + 70, base - 1112], [x + 150, base - 1112], [x + 135, base - 1070], [x + 85, base - 1070]]); fs('#2c2550', 8);
  ell(x + 110, base - 1066, 30, 10); ctx.fillStyle = flick > 0.5 ? '#fff6c8' : '#6d6a50'; ctx.fill();
  ctx.restore();
}
function lampLight(x, base, flick) {
  if (flick <= 0.3) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(0, base - 1066, 0, base + 80);
  g.addColorStop(0, `rgba(255,220,130,${0.55 * flick})`); g.addColorStop(1, 'rgba(255,200,100,0.04)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 85, base - 1066); ctx.lineTo(x + 135, base - 1066); ctx.lineTo(x + 420, base + 80); ctx.lineTo(x - 200, base + 80); ctx.closePath(); ctx.fill();
  glow(x + 110, base - 1066, 160, 'rgba(255,235,170,A)', 0.8 * flick);
  ctx.globalAlpha = 0.5 * flick; ell(x + 110, base + 40, 360, 70); ctx.fillStyle = 'rgba(255,215,120,0.35)'; ctx.fill();
  ctx.restore();
}
function manhole(t, opt = {}) {
  const lift = opt.lift || 0, open = opt.open || 0, glowA = opt.glow || 0;
  // hole
  ell(MX, MY, 222, 66); ctx.fillStyle = '#05040a'; ctx.fill(); ink(9); ctx.stroke();
  if (glowA > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    glow(MX, MY - 20, 420, 'rgba(90,255,150,A)', 0.35 * glowA);
    ctx.restore();
  }
  if (opt.inside) opt.inside();
  if (open < 1) {
    ctx.save();
    const cx = MX + (opt.cx || 0), cy = MY - lift + (opt.cy || 0);
    ctx.translate(cx, cy); ctx.rotate(opt.crot || 0);
    ell(0, 10, 210, 60); ctx.fillStyle = '#211d33'; ctx.fill(); ink(8); ctx.stroke();
    ell(0, 0, 210, 60); ctx.fillStyle = '#4a4466'; ctx.fill(); ink(9); ctx.stroke();
    ell(0, 0, 168, 46); ink(6, '#2a2540'); ctx.stroke();
    ctx.save(); ell(0, 0, 166, 45); ctx.clip();
    ink(5, '#2a2540');
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 28, -60); ctx.lineTo(i * 28, 60); ctx.stroke(); }
    for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.moveTo(-200, j * 16); ctx.lineTo(200, j * 16); ctx.stroke(); }
    ctx.restore();
    for (const [hx, hy] of [[-60, -8], [60, -8], [0, 18]]) {
      ell(hx, hy, 14, 5); ctx.fillStyle = glowA > 0 ? `rgba(120,255,160,${0.4 + 0.6 * glowA})` : '#0a0812'; ctx.fill();
    }
    ctx.restore();
  }
}
function greenSmoke(t, x, y, amt, spread = 1) {
  if (amt <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 9; i++) {
    const ph = (t * 0.35 + i / 9) % 1;
    const px = x + Math.sin(i * 2.3 + t) * 120 * spread, py = y - ph * 420 * spread;
    glow(px, py, 120 + ph * 160, 'rgba(110,255,170,A)', amt * 0.32 * Math.sin(ph * Math.PI));
  }
  ctx.restore();
}

// draws the whole street; actors() is called at the right depth
function street(t, cam, opt = {}) {
  const [cx, cy, z] = cam, sh = opt.shake || [0, 0];
  const flick = opt.flicker ? (noise1(t * 20) > -0.3 ? 1 : 0.2) : 1;
  ctx.save(); drawSky(t); ctx.restore();
  ctx.save(); drawMoon(820 - (cx - 1400) * 0.03, 330 - (cy + 560) * 0.05, 95); ctx.restore();
  // far layers with parallax
  const layer = (p, fn) => { ctx.save(); camApply(cx * p + 1600 * (1 - p), cy, z, 0, sh[0], sh[1]); autoLW(); fn(); ctx.restore(); };
  layer(0.45, () => { for (let i = -2; i < 9; i++) house(i * 560 + 120, -170, 420 + hash(i) * 120, 360 + hash(i + 9) * 240, i + 30, true); });
  layer(0.7, () => { for (let i = -2; i < 7; i++) tree(i * 1150 + 500, -150, 900, i + 3); });
  layer(1, () => {
    // fence
    ctx.fillStyle = '#251d4c';
    for (let x = -1000; x < 4200; x += 70) { poly([[x, -140], [x, -330], [x + 25, -360], [x + 50, -330], [x + 50, -140]]); fs('#2a2155', 6); }
    ctx.fillRect(-1000, -300, 5200, 22); ctx.fillRect(-1000, -210, 5200, 22);
    // lamps
    for (const lx of [-500, 900, 2500]) lamp(lx, -60, t, flick);
    // sidewalk
    ctx.fillStyle = '#3e3864'; ctx.fillRect(-1500, -150, 6000, 225);
    ink(5, '#2d2850'); for (let x = -1500; x < 4500; x += 240) { ctx.beginPath(); ctx.moveTo(x, -150); ctx.lineTo(x - 30, 75); ctx.stroke(); }
    ctx.fillStyle = '#625b8e'; ctx.fillRect(-1500, 75, 6000, 34); // curb top
    ctx.fillStyle = '#28234a'; ctx.fillRect(-1500, 109, 6000, 30);
    // road
    const g = ctx.createLinearGradient(0, 139, 0, 1500); g.addColorStop(0, '#1d1935'); g.addColorStop(1, '#13101f');
    ctx.fillStyle = g; ctx.fillRect(-1500, 139, 6000, 2000);
    ctx.fillStyle = 'rgba(255,220,90,0.35)'; for (let x = -1500; x < 4500; x += 320) ctx.fillRect(x, 760, 170, 18);
    for (const lx of [-500, 900, 2500]) lampLight(lx, -60, flick);
    manhole(t, opt.manhole || {});
    if (opt.behind) opt.behind();
    if (opt.actors) opt.actors();
    // ground fog
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 7; i++) { const fx = ((i * 900 + t * 60) % 6000) - 1500; ell(fx, 120 + (i % 3) * 60, 520, 70); ctx.fillStyle = 'rgba(80,190,170,0.06)'; ctx.fill(); }
    ctx.restore();
    if (opt.front) opt.front();
  });
  vignette(0.65, 420);
}

// ---------------------------------------------------------------- overlays
// narration caption box (comic style)
const CAPTIONS = [
  [0.0, 5.9, 0.05, 5.5, 'Два друга спокойно шли по ночной улице, пока из канализации не раздался странный смех.'],
  [7.96, 13.25, 7.96, 13.0, 'Саня сразу захотел убежать, но его друг Дима заинтересовался совершенно другим.'],
  [15.45, 18.3, 15.5, 17.9, 'Из канализации появился Пеннивайз.'],
  [22.75, 24.95, 22.83, 24.5, 'Клоун не понял, что происходит.'],
  [32.35, 34.85, 32.41, 34.6, 'Пеннивайз окончательно потерял терпение.'],
  [39.55, 44.22, 39.63, 43.9, 'И тогда древнее зло впервые в жизни решило обратиться к психологу.'],
];
function wrapWords(text, maxW, size, fam = FONT_B, weight = 800) {
  setFont(size, fam, weight);
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test; }
  if (cur) lines.push(cur);
  return lines;
}
function drawCaption(t) {
  for (const [a, b, ra, rb, text] of CAPTIONS) {
    if (t < a || t > b) continue;
    const sc = popScale(t, a, b, 0.18, 0.15);
    const size = 46, maxW = 860;
    const lines = wrapWords(text, maxW, size);
    const words = text.split(' ');
    const nw = Math.min(words.length, Math.floor(words.length * clamp((t - ra) / (rb - ra))) + 1);
    const n = words.slice(0, nw).join(' ').length;
    const bh = lines.length * size * 1.22 + 54, bw = 940;
    ctx.save(); ctx.translate(W / 2, 175 + bh / 2); ctx.rotate(-0.015); ctx.scale(sc, sc);
    LW = 1;
    rrect(-bw / 2 + 10, -bh / 2 + 12, bw, bh, 6); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fill();
    rrect(-bw / 2, -bh / 2, bw, bh, 6); fs('#ffe44d', 9);
    setFont(size, FONT_B, 800); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    let k = 0;
    lines.forEach((ln, i) => {
      const y = -bh / 2 + 27 + size * 0.62 + i * size * 1.22;
      const vis = ln.slice(0, clamp(n - k, 0, ln.length)); k += ln.length + 1;
      ctx.fillStyle = INK; ctx.fillText(vis, -maxW / 2 - 16, y);
    });
    ctx.restore();
  }
}

// speech bubble in screen space. style: talk | scream | creepy | think
function bubble(t, a, b, x, y, text, tail, opt = {}) {
  const sc = popScale(t, a, b, 0.15, 0.1);
  if (sc <= 0) return;
  const style = opt.style || 'talk';
  const size = opt.size || (style === 'scream' ? 70 : 60);
  const fam = style === 'creepy' ? FONT_WET : FONT_B;
  const weight = style === 'creepy' ? 400 : 900;
  setFont(size, fam, weight);
  const lines = text.split('\n');
  const tw = Math.max(...lines.map(l => ctx.measureText(l).width));
  const lh = size * 1.12;
  const bw = tw + (opt.padX || 90), bh = lines.length * lh + (opt.padY || 70);
  const jitter = style === 'scream' ? shakeV(t, 6, 40) : (style === 'creepy' ? [Math.sin(t * 3) * 4, Math.cos(t * 2.4) * 4] : [0, 0]);
  ctx.save(); ctx.translate(x + jitter[0], y + jitter[1]); ctx.scale(sc, sc); ctx.rotate(opt.rot || 0);
  LW = 1;
  const fill = opt.fill || (style === 'scream' ? '#fff35c' : style === 'creepy' ? '#2a0610' : '#ffffff');
  const tx = (tail[0] - x), ty = (tail[1] - y);
  const shape = () => {
    if (style === 'scream') {
      ctx.beginPath(); const n = 22;
      for (let i = 0; i <= n; i++) {
        const ang = i / n * Math.PI * 2, rr = i % 2 ? 0.86 : 1.12 + hash(i + Math.floor(t * 8)) * 0.1;
        const px = Math.cos(ang) * bw * 0.62 * rr, py = Math.sin(ang) * bh * 0.66 * rr;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
    } else if (style === 'think') {
      ctx.beginPath();
      const n = 12; for (let i = 0; i < n; i++) { const ang = i / n * Math.PI * 2; ctx.moveTo(Math.cos(ang) * bw * 0.48 + bw * 0.1, Math.sin(ang) * bh * 0.5); ctx.arc(Math.cos(ang) * bw * 0.48, Math.sin(ang) * bh * 0.5, bh * 0.22, 0, Math.PI * 2); }
      ctx.ellipse(0, 0, bw * 0.5, bh * 0.52, 0, 0, Math.PI * 2);
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, bw * 0.6, bh * 0.62, 0, 0, Math.PI * 2);
    }
  };
  const tailP = () => {
    const ang = Math.atan2(ty, tx), perp = ang + Math.PI / 2, wd = Math.min(bw, bh) * 0.16;
    const bx = Math.cos(ang) * Math.min(bw, bh) * 0.35, by = Math.sin(ang) * Math.min(bw, bh) * 0.35;
    ctx.beginPath(); ctx.moveTo(bx + Math.cos(perp) * wd, by + Math.sin(perp) * wd);
    ctx.quadraticCurveTo((bx + tx) / 2 + Math.cos(perp) * wd * 0.3, (by + ty) / 2 + Math.sin(perp) * wd * 0.3, tx, ty);
    ctx.lineTo(bx - Math.cos(perp) * wd, by - Math.sin(perp) * wd); ctx.closePath();
  };
  // shadow
  ctx.save(); ctx.translate(10, 14); ctx.fillStyle = 'rgba(0,0,0,0.35)'; shape(); ctx.fill(); if (style !== 'think') { tailP(); ctx.fill(); } ctx.restore();
  if (style === 'think') {
    for (let i = 0; i < 3; i++) { const k = 0.55 + i * 0.17; ell(tx * k, ty * k, 26 - i * 7, 22 - i * 6); fs(fill, 7); }
    shape(); fs(fill, 9);
  } else {
    tailP(); ctx.fillStyle = fill; ctx.fill(); ink(9, style === 'creepy' ? '#000' : INK); ctx.stroke();
    shape(); ctx.fillStyle = fill; ctx.fill(); ink(9, style === 'creepy' ? '#000' : INK); ctx.stroke();
    ctx.save(); ctx.translate(-6, -6); ctx.scale(0.97, 0.97); tailP(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
    shape(); ctx.fillStyle = fill; ctx.fill(); ink(9, style === 'creepy' ? '#000' : INK); ctx.stroke();
  }
  if (style === 'creepy') { ctx.save(); shape(); ctx.clip(); glow(0, 0, bw * 0.7, 'rgba(255,40,60,A)', 0.35); ctx.restore(); shape(); ink(5, '#ff3355'); ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    const yy = (i - (lines.length - 1) / 2) * lh + size * 0.04;
    if (style === 'creepy') { setFont(size, fam, weight); ctx.fillStyle = '#ff2a44'; ctx.fillText(ln, 3, yy + 4); ctx.fillStyle = '#ffe9ec'; ctx.fillText(ln, 0, yy); }
    else if (style === 'scream') { outlinedText(ln, 0, yy, size, '#e8202e', { stroke: 7, sc: INK }); }
    else { setFont(size, fam, weight); ctx.fillStyle = opt.color || INK; ctx.fillText(ln, 0, yy); }
  });
  if (opt.icon) opt.icon(bw, bh);
  ctx.restore();
}

// ---------------------------------------------------------------- shots
const SHOTS = [];
function shot(a, b, fn, opt = {}) { SHOTS.push({ a, b, fn, ...opt }); }

// pose helpers
function sanyaWalk(t, x, extra = {}) {
  return Object.assign({ x, y: GROUND, s: 1, walk: x * 0.024, arms: 'walk', turn: 0.35, t, pup: [0.3 + 0.6 * Math.sin(t * 2.2), 0], mouth: 'worry' }, extra);
}

// SH1 0 – 3.4 : walking along the night street
shot(0, 3.4, (t) => {
  const X = walkX(t), moving = t < 3.2;
  const camX = X + 120 + Math.sin(t * 0.8) * 10;
  const sxS = X - 200, sxD = X + 190;
  street(t, [camX, -520, 0.86], {
    manhole: { glow: seg(t, 2.6, 3.4) },
    actors: () => {
      greenSmoke(t, MX, MY, seg(t, 2.6, 3.4) * 0.6);
      const sMouth = flap(t, 0.9, 2.2);
      drawSanya(Object.assign(sanyaWalk(t, sxS, { walk: moving ? X * 0.024 : null, arms: moving ? 'walk' : 'down' }),
        { mouth: sMouth > 0 ? 'talk' : 'worry', open: sMouth, pup: t > 2.8 ? [1, 0] : [0.3 + 0.6 * Math.sin(t * 2.2), -0.2], shiver: t > 3.0 ? 0.5 : 0, brow: 0.8 }));
      const dMouth = flap(t, 2.3, 3.1, 10);
      drawDima({ x: sxD, y: GROUND, walk: moving ? X * 0.024 + 1 : null, arms: 'phone', phone: true, phoneGlow: 0.5, turn: 0.2, t,
        mouth: dMouth > 0 ? 'talk' : 'smug', open: dMouth, pup: [0, 0.8], lid: 0.5 });
    }
  });
  // screen positions: cam centre = W/2; world->screen x = (wx - camX) * 0.78 + 540
  const toS = (wx, wy) => [(wx - camX) * 0.86 + 540, (wy + 520) * 0.86 + 960];
  const ms = toS(sxS, -880), md = toS(sxD, -860);
  bubble(t, 0.85, 2.25, 300, 560, 'Брат, ты\nслышал?', ms, { size: 54 });
  bubble(t, 2.3, 3.3, 800, 580, 'Чё?', md, { size: 64 });
});

// SH2 3.4 – 4.75 : pan to the manhole, laughter from below
shot(3.4, 4.75, (t, lt) => {
  const u = ease(lt / 1.2);
  const camX = lerp(1440, 1545, u), z = lerp(0.86, 0.9, u), camY = lerp(-520, -420, u);
  street(t, [camX, camY, z], {
    manhole: { glow: 1, lift: Math.abs(Math.sin(lt * 26)) * 6 * seg(lt, 0.4, 0.6) },
    actors: () => {
      greenSmoke(t, MX, MY, 1);
      drawSanya({ x: XS, y: GROUND, arms: 'down', t, pup: [1, 0.3], pupR: 0.6, shiver: 0.8, mouth: lt < 1.2 ? 'talk' : 'worry', open: flap(t, 3.45, 4.6), brow: 1, turn: 0.4, sweat: 0.8 });
      drawDima({ x: XD, y: GROUND, arms: 'phone', phone: true, phoneGlow: 0.5, t, pup: [0, 0.8], lid: 0.5, turn: 0.2 });
    }
  });
  // laughing letters
  const toS = (wx, wy) => [(wx - camX) * z + 540, (wy - camY) * z + 960];
  const [mx, my] = toS(MX, MY - 60);
  const words = ['ХИ', 'ХИ', 'ХИ...'];
  words.forEach((w, i) => {
    const a = 0.15 + i * 0.3; if (lt < a) return;
    const k = lt - a, sc = eback(clamp(k / 0.2), 2.5);
    ctx.save(); ctx.translate(mx - 160 + i * 150 + Math.sin(k * 6 + i) * 18, my - 140 - k * 230 - i * 40); ctx.rotate(Math.sin(k * 5 + i) * 0.2); ctx.scale(sc, sc);
    outlinedText(w, 0, 0, 84, '#8dff9e', { stroke: 8, sc: '#0b2a12', fam: FONT_WET, weight: 400 });
    ctx.restore();
  });
  const ms = toS(XS, -900);
  bubble(t, 3.45, 4.72, 330, 600, 'Как будто кто-то\nсмеётся...', ms, { size: 50 });
});

// SH3 4.75 – 5.95 : snap zoom into Sanya's terrified face
shot(4.75, 5.95, (t, lt) => {
  const zi = eback(clamp(lt / 0.16), 1.6);
  const z = lerp(0.95, 2.7, zi);
  const sh = shakeV(t, 22 * (1 - seg(lt, 0.1, 1.2)) + 6);
  street(t, [XS + 10, lerp(-450, -700, zi), z], {
    shake: sh, manhole: { glow: 1 },
    actors: () => drawSanya({ x: XS, y: GROUND, arms: 'down', t, pup: [0.9, 0.2], pupR: 0.45, eyes: 1.15, shiver: 0.6, mouth: 'gasp', open: 0.6, brow: 1.2, hairUp: eout(lt / 0.25), pale: 1, sweat: 1, turn: 0.35 })
  });
  ctx.save(); ctx.globalAlpha = 0.6 * (1 - seg(lt, 0.2, 0.9)); speedLines(540, 900, t, { n: 60, r0: 480 }); ctx.restore();
  flash(0.7 * (1 - seg(lt, 0, 0.12)));
});

// SH4 5.95 – 7.75 : eyes in the dark under the sliding manhole cover
shot(5.95, 7.75, (t, lt) => {
  const slide = eout(seg(lt, 0, 0.45));
  const z = lerp(2.05, 2.4, lt / 1.8);
  const inside = () => {
    const eyesOpen = seg(lt, 0.2, 0.45) * (lt > 1.2 && lt < 1.32 ? 0.1 : 1);
    ctx.save(); ell(MX, MY, 220, 64); ctx.clip();
    const ey0 = MY - 16;
    for (const s of [-1, 1]) {
      const ex = MX - 30 + s * 52, ey = ey0;
      glow(ex, ey, 70, 'rgba(255,210,0,A)', 0.8 * eyesOpen);
      ell(ex, ey, 30, 15 * eyesOpen + 0.5); ctx.fillStyle = '#ffd400'; ctx.fill();
      ell(ex + s * -4, ey, 5, 12 * eyesOpen); ctx.fillStyle = '#300'; ctx.fill();
    }
    const g = seg(lt, 0.35, 0.75);
    if (g > 0) {
      ctx.save(); ctx.translate(MX - 30, ey0 + 34); ctx.scale(g, g);
      ctx.beginPath(); ctx.moveTo(-90, -10); ctx.quadraticCurveTo(0, 40, 90, -10); ctx.quadraticCurveTo(0, 14, -90, -10); ctx.closePath(); ctx.fillStyle = '#fffbe0'; ctx.fill();
      LW = 0.5; ink(3, '#000'); for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 18, 3); ctx.lineTo(i * 18, 18 - Math.abs(i) * 2); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  };
  const cx = slide * 300, cy = -slide * 20;
  street(t, [MX + 60, MY - 60, z], {
    manhole: { glow: 0.6, cx, cy, crot: 0.06 * slide, inside },
    actors: () => {
      greenSmoke(t, MX, MY, 0.7, 0.5);
    }
  });
  bubble(t, 6.02, 7.72, 540, 640, 'Приветствую,\nмальчики...', [470, 860], { style: 'creepy', size: 74 });
  flash(0.4 * (1 - seg(lt, 0, 0.1)), '0,0,0');
});

// SH5 7.75 – 10.3 : Sanya panics
shot(7.75, 10.3, (t, lt) => {
  const sh = shakeV(t, 16);
  radialBG(540 + sh[0], 1150, '#1a5fd6', '#69c3ff', 22, t * 0.6, { glow: 'rgba(255,255,255,0.5)' });
  speedLines(540, 1150, t, { n: 50, r0: 600, col: 'rgba(255,255,255,0.6)' });
  const jump = Math.max(0, Math.sin(clamp(lt / 0.45) * Math.PI)) * 120;
  const sq = lt < 0.45 ? 1 + 0.25 * Math.sin(clamp(lt / 0.45) * Math.PI) : 1 + 0.08 * Math.sin(lt * 30) * Math.exp(-(lt - 0.45) * 4);
  ctx.save(); ctx.translate(sh[0], sh[1]);
  drawSanya({ x: 540, y: 2350, s: 2.05, sq, jump, arms: 'panic', t, mouth: 'scream', open: 0.6 + 0.4 * flap(t, 7.8, 10.2, 18), pupR: 0.4, eyes: 1.2, brow: 1.3, hairUp: 1, pale: 0.7, sweat: 1, shiver: 0.4 });
  ctx.restore();
  bubble(t, 7.85, 10.2, 560, 560, 'БЛЯТЬ,\nПОШЛИ ОТСЮДА!', [540, 900], { style: 'scream', size: 74 });
  flash(0.6 * (1 - seg(lt, 0, 0.12)));
});

// SH6 10.3 – 13.4 : Sanya tries to drag Dima away, Dima is on his phone
shot(10.3, 13.4, (t, lt) => {
  const camX = 1350 + lt * 25, camY = -560, z = 0.9;
  const wifi = popScale(t, 11.7, 13.4, 0.2, 0.05);
  street(t, [camX, camY, z], {
    manhole: { glow: 0.8 },
    actors: () => {
      greenSmoke(t, MX, MY, 0.8);
      // dust puffs behind running Sanya
      for (let i = 0; i < 4; i++) { const ph = (t * 3 + i / 4) % 1; ell(XS - 120 - ph * 220, -20 - ph * 50, 40 + ph * 50, 30 + ph * 30); ctx.fillStyle = `rgba(200,190,230,${0.5 * (1 - ph)})`; ctx.fill(); }
      drawSanya({ x: XS + 30, y: GROUND, run: t * 28, dir: -1, arms: 'pull', t, rot: -0.12, mouth: 'scream', open: 0.5 + 0.3 * Math.sin(t * 20), pupR: 0.5, brow: 1.2, sweat: 1, turn: 0.5, hairUp: 0.4, pup: [1, 0] });
      drawDima({ x: XD + 40, y: GROUND, arms: 'phone', phone: true, phoneGlow: 0.6 + 0.4 * Math.sin(t * 6), t, pup: [-0.1, 0.9], lid: 0.55, turn: 0.15, mouth: 'smug', sparkle: 0, headRot: Math.sin(t * 40) * 0.02 });
      // wifi symbol over the manhole
      if (wifi > 0) drawWifi(1800, -1000, 0.85 * wifi, t);
    }
  });
});
function drawWifi(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW();
  glow(0, 40, 260, 'rgba(120,230,255,A)', 0.45);
  for (let i = 3; i >= 1; i--) {
    ctx.beginPath(); ctx.arc(0, 80, i * 62, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 38 + 18 * LW; ctx.stroke();
    const on = (Math.floor(t * 6) % 4) >= (4 - i) ? '#7ff0ff' : '#e9fdff';
    ctx.strokeStyle = on; ctx.lineWidth = 30; ctx.stroke();
  }
  ell(0, 80, 26, 26); fs('#7ff0ff', 9);
  for (let i = 0; i < 4; i++) { const a = t * 2 + i * 1.6; star4(Math.cos(a) * 220, 20 + Math.sin(a) * 120, 22 + 8 * Math.sin(t * 8 + i), '#fff'); }
  ctx.restore();
}

// SH7 13.4 – 15.35 : "О, бесплатный Wi-Fi?"
shot(13.4, 15.35, (t, lt) => {
  const zi = eback(clamp(lt / 0.18), 2);
  radialBG(540, 1200, '#ffb21e', '#ffe356', 24, t * 0.4, {});
  const s = lerp(1.6, 2.15, zi);
  ctx.save();
  drawDima({ x: 560, y: 1150 + s * 640, s, arms: 'phoneUp', phone: true, phoneGlow: 1, t, mouth: 'talk', open: voiceMouth('D', t), eyesWide: 0.8, sparkle: 1 + 0.2 * Math.sin(t * 10), pup: [0.2, -0.2], browL: 1, browR: 1, turn: -0.05 });
  ctx.restore();
  drawWifi(850, 760, 0.6 + 0.05 * Math.sin(t * 8), t);
  bubble(t, 13.45, 15.3, 400, 520, 'О, бесплатный\nWi-Fi?', [470, 800], { size: 64 });
  flash(0.55 * (1 - seg(lt, 0, 0.1)));
});

// SH8 15.35 – 18.4 : Pennywise rises from the sewer
shot(15.35, 18.4, (t, lt) => {
  const fly = seg(lt, 0.12, 0.9);
  const rise = lt < 0.3 ? 0 : clamp((lt - 0.3) / 0.75);
  const riseE = eback(rise, 1.4);
  const sq = rise < 1 ? 1 + 0.35 * Math.sin(rise * Math.PI) : 1 - 0.12 * Math.sin((lt - 1.05) * 16) * Math.exp(-(lt - 1.05) * 5);
  const shk = lt > 0.3 && lt < 1.6 ? 18 * (1 - seg(lt, 1.0, 1.6)) : 2;
  const sh = shakeV(t, shk);
  const z = lerp(0.74, 0.7, lt / 3);
  const camX = 1640, camY = -760;
  street(t, [camX, camY, z], {
    shake: sh, flicker: lt > 0.3 && lt < 1.5,
    manhole: { glow: 1, open: lt > 0.12 ? 1 : 0 },
    actors: () => {
      drawSanya({ x: XS, y: GROUND, arms: lt > 1.0 ? 'flail' : 'down', t, jump: lt > 1.0 && lt < 1.5 ? Math.sin(seg(lt, 1.0, 1.5) * Math.PI) * 140 : 0,
        sq: lt > 1.0 && lt < 1.5 ? 1.2 : 1, mouth: lt > 1.0 ? 'scream' : 'gasp', open: 0.8, pupR: 0.45, eyes: 1.15, hairUp: lt > 1.0 ? 1 : 0.3, pale: 1, brow: 1.3, sweat: 1, shiver: 0.5, turn: 0.5, pup: [1, 0] });
      drawDima({ x: XD, y: GROUND, arms: 'phone', phone: true, phoneGlow: 0.6, t, pup: lt > 1.6 ? [1, 0] : [0, 0.8], lid: 0.55, turn: 0.2 });
      greenSmoke(t, MX, MY, 1.2, 1.4);
      // Pennywise clipped by the hole
      ctx.save();
      ctx.beginPath(); ctx.rect(MX - 900, MY - 3000, 1800, 3000); ctx.ellipse(MX, MY, 222, 66, 0, 0, Math.PI); ctx.clip();
      const py = MY + 1400 * 1.35 * (1 - riseE) + 40;
      drawPenny({ x: MX, y: py, s: 1.35, sq, t, grin: 0.6 + 0.4 * seg(lt, 1.0, 1.6), arms: lt > 1.0 ? 'claws' : 'balloon', balloon: lt <= 1.0 ? true : false, eyeGlow: seg(lt, 1.0, 1.4), pup: [-0.6, 0] });
      ctx.restore();
      if (lt > 1.0) { // balloon floats up after him
        const b = seg(lt, 1.0, 2.0);
        ink(4); balloon(MX + 330, lerp(MY + 200, -1250, eout(b)) + Math.sin(t * 2) * 10, 110, 0, t);
      }
      // rim of hole in front
      ctx.beginPath(); ctx.ellipse(MX, MY, 222, 66, 0, 0, Math.PI); autoLW(); ink(10); ctx.stroke();
      // flying cover
      if (lt > 0.12) {
        ctx.save(); ctx.translate(MX + fly * 900, MY - Math.sin(fly * Math.PI * 0.9) * 1300 - fly * 300); ctx.rotate(fly * 14);
        ell(0, 0, 210, 60); fs('#4a4466', 9); ell(0, 0, 168, 46); ink(6, '#2a2540'); ctx.stroke(); ctx.restore();
      }
    }
  });
  if (lt > 1.0 && lt < 1.7) { ctx.save(); ctx.globalAlpha = 0.75 * (1 - seg(lt, 1.0, 1.7)); radialBurst(540, 820, t); ctx.restore(); }
  flash(0.8 * (1 - seg(lt, 0.98, 1.12)) * (lt > 0.98 ? 1 : 0), '255,60,60');
  flash(0.5 * (1 - seg(lt, 0, 0.1)));
});
function radialBurst(cx, cy, t) {
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const n = 26; ctx.fillStyle = 'rgba(255,40,40,0.55)';
  for (let i = 0; i < n; i += 2) { const a0 = i * Math.PI * 2 / n + t * 0.3, a1 = a0 + Math.PI / n; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a0) * 2500, cy + Math.sin(a0) * 2500); ctx.lineTo(cx + Math.cos(a1) * 2500, cy + Math.sin(a1) * 2500); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  speedLines(cx, cy, t, { n: 50, r0: 520, col: 'rgba(255,255,255,0.75)' });
}

// SH9 18.4 – 20.85 : "Вы хотите увидеть кое-что страшное?"
shot(18.4, 20.85, (t, lt) => {
  const push = ease(lt / 2.45), jolt = eback(seg(lt, 1.95, 2.1), 2);
  radialBG(540, 1050, '#2a0610', '#5c0d1c', 18, t * 0.25, { glow: 'rgba(255,60,60,0.25)', edge: 'rgba(0,0,0,0.85)' });
  const s = lerp(2.0, 2.45, push) + 0.35 * jolt;
  const sh = shakeV(t, 3 + 10 * jolt);
  ctx.save(); ctx.translate(sh[0], sh[1]);
  drawPenny({ x: 540, y: 1180 + 1010 * s, s, t, grin: lerp(0.5, 1.2, push), mouth: 'grin', open: voiceMouth('P', t) * 0.9, eyes: lerp(0.85, 1.25, push), pupR: lerp(1, 0.7, push), eyeGlow: push * 0.8, arms: 'down', balloon: false, pup: [0, 0.1], headTilt: Math.sin(t * 1.3) * 0.05 });
  ctx.restore();
  vignette(0.75, 380);
  bubble(t, 18.5, 20.82, 540, 440, 'Вы хотите увидеть\nкое-что страшное?', [540, 900], { style: 'creepy', size: 64 });
});

// SH10 20.85 – 21.3 : Sanya: НЕТ!
shot(20.85, 21.3, (t, lt) => {
  const sh = shakeV(t, 28);
  radialBG(540, 1150, '#1a5fd6', '#69c3ff', 22, t, {});
  speedLines(540, 1150, t, { n: 60, r0: 560 });
  ctx.save(); ctx.translate(sh[0], sh[1]);
  drawSanya({ x: 540, y: 2350, s: 2.2, sq: 1.1, arms: 'flail', t, mouth: 'scream', open: 1, pupR: 0.35, eyes: 1.25, brow: 1.4, hairUp: 1, pale: 1, sweat: 1, shiver: 1 });
  ctx.restore();
  bubble(t, 20.86, 21.3, 540, 560, 'НЕТ!', [540, 950], { style: 'scream', size: 120 });
  flash(0.6 * (1 - seg(lt, 0, 0.08)));
});

// SH11 21.3 – 22.65 : Dima "А шаурма у тебя есть?"
function dimaCloseup(t, lt, pose, opts = {}) {
  const zi = eback(clamp(lt / 0.16), 2.4);
  radialBG(540, 1150, opts.colA || '#ffb21e', opts.colB || '#ffe356', 24, t * 0.4, {});
  const s = lerp(1.7, 2.2, zi);
  drawDima(Object.assign({ x: 540, y: 1180 + s * 650, s, t, mouth: 'talk', open: voiceMouth('D', t), lid: 0.5, browL: 0.9, browR: -0.1, pup: [0, 0] }, pose));
  if (opts.after) opts.after();
  flash(0.5 * (1 - seg(lt, 0, 0.1)));
}
shot(21.3, 22.65, (t, lt) => {
  dimaCloseup(t, lt, { arms: 'down', headRot: Math.sin(lt * 3) * 0.04 });
  bubble(t, 21.3, 22.62, 520, 520, 'А шаурма\nу тебя есть?', [600, 790], { size: 66 });
});

// SH12 22.65 – 23.45 : Pennywise confused "Что?"
shot(22.65, 23.45, (t, lt) => {
  const tilt = eback(clamp(lt / 0.3), 2) * 0.22;
  street(t, [MX - 20, -980, 1.55], {
    manhole: { open: 1 },
    actors: () => drawPenny({ x: MX, y: MY + 40, s: 1.15, t, mouth: 'o', confused: 1, headTilt: tilt, arms: 'down', balloon: false, pup: [0.3, -0.4], grin: 0 })
  });
  // question marks
  for (let i = 0; i < 3; i++) {
    const sc = eback(seg(lt, 0.05 + i * 0.1, 0.25 + i * 0.1), 3);
    if (sc <= 0) continue;
    ctx.save(); ctx.translate(250 + i * 260, 640 - (i % 2) * 110); ctx.rotate((i - 1) * 0.3 + Math.sin(t * 6 + i) * 0.1); ctx.scale(sc, sc);
    outlinedText('?', 0, 0, 170, '#ffe44d', { stroke: 12 }); ctx.restore();
  }
  bubble(t, 22.68, 23.45, 830, 640, 'Что?', [720, 880], { size: 70 });
});

// SH13 23.45 – 25.0 : Dima explains (shawarma)
shot(23.45, 25.0, (t, lt) => {
  dimaCloseup(t, lt, { arms: 'point', mouth: 'talk', open: flap(t, 23.5, 24.95, 12), headRot: -0.05, pup: [0.2, -0.3], browL: 1 }, {
    after: () => {}
  });
  bubble(t, 23.5, 24.98, 520, 560, 'Ну ты же из канализации.\nДумал, там рядом\nшаурмичная.', [600, 800], { size: 50, icon: (bw, bh) => { ctx.save(); ctx.translate(bw * 0.52, -bh * 0.48); ctx.rotate(0.3); shawarma(0, 0, 0.9); ctx.restore(); } });
});
function shawarma(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); LW = 1;
  ctx.beginPath(); ctx.moveTo(-40, -70); ctx.quadraticCurveTo(0, -95, 40, -70); ctx.lineTo(28, 80); ctx.quadraticCurveTo(0, 95, -28, 80); ctx.closePath(); fs('#f2c27a', 8);
  ctx.beginPath(); ctx.moveTo(-40, -70); ctx.quadraticCurveTo(-20, -110, 0, -84); ctx.quadraticCurveTo(20, -112, 40, -70); fs('#5fbf3a', 7);
  ell(-14, -78, 12, 8); fs('#e53b2c', 5); ell(16, -80, 12, 8); fs('#e53b2c', 5);
  ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(34, 10); ctx.lineTo(30, 60); ctx.lineTo(-30, 50); ctx.closePath(); fs('#ffffff', 6);
  ctx.restore();
}

// SH14 25.0 – 27.45 : "Я питаюсь вашим страхом!"
shot(25.0, 27.45, (t, lt) => {
  const app = ease(lt / 2.45);
  radialBG(540, 1500, '#3a0008', '#a3001c', 20, -t * 0.5, { glow: 'rgba(255,90,40,0.3)', edge: 'rgba(0,0,0,0.85)' });
  const sh = shakeV(t, 4 + 12 * app);
  const s = lerp(1.15, 1.75, app);
  ctx.save(); ctx.translate(sh[0], sh[1]);
  drawPenny({ x: 540, y: 1960 + 260 * s, s, sq: 1 + 0.04 * Math.sin(t * 8), t, grin: 1, mouth: 'grin', open: voiceMouth('P', t), arms: 'claws', balloon: false, eyeGlow: 1, pupR: 0.7, eyes: 1.1 });
  ctx.restore();
  speedLines(540, 900, t, { n: 40, r0: 650, col: 'rgba(255,200,200,0.45)' });
  vignette(0.7, 420);
  bubble(t, 25.03, 27.42, 540, 420, 'Я питаюсь\nвашим страхом!', [540, 760], { style: 'creepy', size: 74 });
});

// SH15 27.45 – 28.75 : "А белки есть?" (flex)
shot(27.45, 28.75, (t, lt) => {
  dimaCloseup(t, lt, { arms: 'flex', browL: 1.1, browR: 0.6, pup: [-0.2, -0.2] }, {
    after: () => { const sc = popScale(t, 27.7, 28.75, 0.15, 0.1); if (sc) { ctx.save(); ctx.translate(880, 820); ctx.scale(sc, sc); star4(0, 0, 60, '#fff'); star4(-70, 80, 30, '#fff'); ctx.restore(); } }
  });
  bubble(t, 27.5, 28.72, 480, 540, 'А белки есть?', [560, 790], { size: 70 });
});

// SH16 28.75 – 30.85 : "Я ДРЕВНЕЕ ЗЛО!"
shot(28.75, 30.85, (t, lt) => {
  const strobe = Math.floor(t * 12) % 2;
  radialBG(540, 1100, strobe ? '#120003' : '#4a000c', strobe ? '#8a0016' : '#d1001f', 16, t * 1.2, { glow: 'rgba(255,200,40,0.4)', edge: 'rgba(0,0,0,0.9)' });
  speedLines(540, 1100, t, { n: 80, r0: 700 });
  const sh = shakeV(t, 30 * (1 - seg(lt, 1.2, 2.1)) + 6, 34);
  const st = eback(clamp(lt / 0.25), 2.2);
  const s = lerp(2.0, 2.6, st);
  ctx.save(); ctx.translate(sh[0], sh[1]);
  drawPenny({ x: 540, y: 1250 + 1010 * s, s, sq: 1 + 0.12 * Math.sin(clamp(lt / 0.3) * Math.PI), t, mouth: 'roar', open: clamp(0.3 + voiceMouth('P', t)), eyeGlow: 1, pupR: 0.55, eyes: 1.25, arms: 'claws', balloon: false, headScale: 1 });
  ctx.restore();
  vignette(0.6, 400);
  const sc = popScale(t, 28.83, 30.82, 0.2, 0.1);
  if (sc) {
    ctx.save(); ctx.translate(540 + sh[0] * 1.5, 470 + sh[1] * 1.5); ctx.scale(sc, sc); ctx.rotate(-0.05);
    outlinedText('Я ДРЕВНЕЕ', 0, -70, 110, '#ffe14a', { stroke: 14, fam: FONT_MONO, weight: 400, shadow: '#5a000c' });
    outlinedText('ЗЛО!', 0, 80, 190, '#ff2a2a', { stroke: 16, fam: FONT_MONO, weight: 400, shadow: '#000' });
    ctx.restore();
  }
  flash(0.9 * (1 - seg(lt, 0, 0.1)));
});

// SH17 30.85 – 32.0 : "А прописка есть?"
shot(30.85, 32.0, (t, lt) => {
  dimaCloseup(t, lt, { arms: 'doc', browL: 1.2, browR: 0.2, pup: [0.1, -0.1], lid: 0.55 }, { colA: '#ff9a1e', colB: '#ffd84a' });
  bubble(t, 30.9, 31.98, 430, 520, 'А прописка\nесть?', [520, 790], { size: 70 });
});

// SH18 32.0 – 33.55 : Sanya shakes Dima
shot(32.0, 33.55, (t, lt) => {
  radialBG(540, 1300, '#1a5fd6', '#69c3ff', 22, t * 0.7, {});
  const shk = Math.sin(t * 38);
  drawDima({ x: 790 + shk * 18, y: 2060, s: 1.45, t, headRot: shk * 0.12, rot: shk * 0.03, arms: 'down', lid: 0.6, mouth: 'smug', pup: [shk * 0.5, 0], browL: 0.5 });
  drawSanya({ x: 300, y: 2060, s: 1.5, t, arms: 'grab', mouth: 'scream', open: 0.5 + 0.5 * flap(t, 32.0, 33.5, 16), pupR: 0.45, brow: 1.4, hairUp: 1, sweat: 1, turn: 0.45, pup: [1, 0], shiver: 0.3, eyes: 1.15 });
  bubble(t, 32.02, 33.53, 560, 560, 'ДИМА, ЗАТКНИСЬ!\nОН ЖЕ НАС\nСЕЙЧАС СОЖРЁТ!', [330, 760], { style: 'scream', size: 56 });
  flash(0.45 * (1 - seg(lt, 0, 0.1)));
});

// SH19 33.55 – 34.8 : "Да он просто безработный клоун."
shot(33.55, 34.8, (t, lt) => {
  dimaCloseup(t, lt, { arms: 'shrug', mouth: 'talk', open: flap(t, 33.6, 34.75, 12), lid: 0.62, browL: 0.6, browR: 0.6, pup: [-0.4, -0.2] }, { colA: '#ffb21e', colB: '#ffe356' });
  bubble(t, 33.6, 34.78, 540, 530, 'Да он просто\nбезработный клоун.', [580, 790], { size: 60 });
});

// SH20 34.8 – 35.35 : snap zoom, the smile drops
shot(34.8, 35.35, (t, lt) => {
  const zi = eback(clamp(lt / 0.12), 1.8);
  ctx.fillStyle = '#1c1530'; ctx.fillRect(0, 0, W, H);
  radialBG(540, 1050, '#231a3c', '#2f2450', 18, 0, { dots: false });
  const s = lerp(1.8, 2.6, zi);
  const drop = seg(lt, 0.2, 0.42);
  drawPenny({ x: 540, y: 1100 + 1010 * s, s, t, mouth: drop > 0.5 ? 'flat' : 'grin', grin: lerp(1, 0.2, drop), open: 0, eyes: 1, pupR: 0.9, arms: 'down', balloon: false, browUp: 0.3, eyeGlow: 0 });
  ctx.save(); ctx.globalAlpha = 0.5 * (1 - seg(lt, 0.05, 0.4)); speedLines(540, 950, t, { n: 50, r0: 600 }); ctx.restore();
  flash(0.7 * (1 - seg(lt, 0, 0.1)));
});

// SH21 35.35 – 37.7 : sad clown, deflating balloon, rain cloud
shot(35.35, 37.7, (t, lt) => {
  // desaturated blue night
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1a2e'); g.addColorStop(1, '#27405e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.35; for (let i = -2; i < 4; i++) house(i * 420 + 30, 1500, 360, 380 + hash(i) * 200, i + 50, false); ctx.restore();
  ctx.fillStyle = '#1b2a40'; ctx.fillRect(0, 1500, W, 500);
  const s = 1.25;
  drawPenny({ x: 520, y: 2400, s, t, sad: 1, mouth: 'frown', open: voiceMouth('P', t), eyes: 0.9, pupR: 1.3, pup: [0, 0.5], arms: 'sad', balloon: true, deflate: ease(seg(lt, 0.3, 2.2)), headTilt: -0.08, tear: lt > 0.4 ? ((lt - 0.4) % 1.3) / 1.3 : -1 });
  // rain cloud
  const cx = 470, cy = 660 + Math.sin(t * 2) * 8;
  ctx.save(); LW = 1;
  ctx.strokeStyle = '#7fb0e0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const ph = (t * 2.2 + i * 0.37) % 1; const x = cx - 150 + i * 38; const y = cy + 60 + ph * 520; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 40); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const [dx, dy, r] of [[-120, 10, 80], [-40, -40, 105], [70, -20, 95], [150, 20, 70], [20, 30, 90]]) { ell(cx + dx, cy + dy, r, r * 0.85); ctx.fillStyle = '#5d6b85'; ctx.fill(); }
  for (const [dx, dy, r] of [[-120, 10, 80], [-40, -40, 105], [70, -20, 95], [150, 20, 70], [20, 30, 90]]) { ell(cx + dx, cy + dy, r, r * 0.85); ink(9); ctx.stroke(); }
  for (const [dx, dy, r] of [[-120, 10, 80], [-40, -40, 105], [70, -20, 95], [150, 20, 70], [20, 30, 90]]) { ell(cx + dx, cy + dy, r - 5, r * 0.85 - 5); ctx.fillStyle = '#5d6b85'; ctx.fill(); }
  ctx.restore();
  vignette(0.6, 400);
  bubble(t, 35.15, 37.68, 600, 330, 'Я... просто хотел\nвас напугать...', [700, 600], { size: 54, rot: -0.02 });
});

// SH22 37.7 – 39.45 : "Ну так научись сначала."
shot(37.7, 39.45, (t, lt) => {
  dimaCloseup(t, lt, { arms: 'cross', lid: 0.55, browL: 1.0, browR: -0.2, pup: [0.3, 0], headRot: 0.05 });
  bubble(t, 37.78, 39.42, 520, 520, 'Ну так научись\nсначала.', [590, 790], { size: 66 });
});

// SH23 39.45 – 41.15 : Pennywise takes out a phone, "Ты кому звонишь?!"
shot(39.45, 41.15, (t, lt) => {
  const camX = 1640, camY = -620, z = 0.74;
  street(t, [camX, camY, z], {
    manhole: { open: 1 },
    actors: () => {
      drawSanya({ x: XS, y: GROUND, arms: 'point', t, mouth: 'talk', open: flap(t, 39.6, 41.0, 14), pupR: 0.6, brow: 1.1, turn: 0.4, pup: [1, 0], eyes: 1.1 });
      drawDima({ x: XD, y: GROUND, arms: 'cross', t, lid: 0.55, pup: [1, 0], turn: 0.2 });
      drawPenny({ x: MX, y: MY + 40, s: 1.15, t, sad: 1, mouth: 'frown', arms: lt > 0.35 ? 'phoneLook' : 'sad', phone: lt > 0.35, balloon: true, deflate: 1, pup: [0.2, 0.6], eyes: 0.85, headTilt: -0.06 });
    }
  });
  bubble(t, 39.6, 41.12, 330, 650, 'Ты кому\nзвонишь?!', [300, 960], { size: 62 });
});

// SH24 41.15 – 42.25 : phone screen insert
shot(41.15, 42.25, (t, lt) => {
  radialBG(540, 960, '#2a3b6b', '#3a5294', 20, t * 0.3, { dots: true });
  const zi = eback(clamp(lt / 0.18), 2);
  ctx.save(); ctx.translate(540, 980); ctx.scale(lerp(0.7, 1, zi), lerp(0.7, 1, zi)); ctx.rotate(-0.06); LW = 1.4;
  rrect(-260, -470, 520, 940, 60); fs('#17151f', 14);
  rrect(-228, -430, 456, 860, 34); ctx.fillStyle = '#e9f3ff'; ctx.fill();
  ell(0, -210, 110, 110); fs('#ffd6e0', 8);
  // little brain icon
  ctx.save(); ctx.translate(0, -215); for (const [dx, dy] of [[-35, -20], [0, -38], [35, -20], [-30, 22], [30, 22]]) { ell(dx, dy, 40, 32); ctx.fillStyle = '#ff8fb1'; ctx.fill(); } ink(6); ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 50); ctx.stroke(); ctx.restore();
  setFont(62, FONT_B, 900); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('ПСИХОЛОГ', 0, -30);
  setFont(40, FONT_B, 700); ctx.fillStyle = '#56607a'; ctx.fillText('вызов' + '.'.repeat(1 + Math.floor(lt * 4) % 3), 0, 40);
  const pulse = 1 + 0.08 * Math.sin(t * 12);
  ell(0, 280, 70 * pulse, 70 * pulse); fs('#2fd36a', 8);
  ctx.save(); ctx.translate(0, 280); ctx.rotate(-0.6); rrect(-38, -14, 76, 28, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  ctx.restore();
  // gloved thumb
  ctx.save(); ctx.translate(820, 1450); ctx.rotate(-0.6); LW = 1.4; rrect(-60, -150, 120, 260, 60); fs(PAL.glove, 10); ctx.restore();
  flash(0.4 * (1 - seg(lt, 0, 0.1)));
});

// SH25 42.25 – 44.25 : "Психологу..."
shot(42.25, 44.25, (t, lt) => {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1a2e'); g.addColorStop(1, '#2b4566');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.35; for (let i = -2; i < 4; i++) house(i * 420 + 30, 1500, 360, 380 + hash(i) * 200, i + 50, false); ctx.restore();
  ctx.fillStyle = '#1b2a40'; ctx.fillRect(0, 1500, W, 500);
  const push = ease(lt / 2);
  const s = lerp(1.35, 1.5, push);
  drawPenny({ x: 540, y: 1180 + 1010 * s, s, t, sad: 1, mouth: 'frown', open: flap(t, 42.4, 43.5, 9) * 0.6, arms: 'phone', phone: true, balloon: true, deflate: 1, pup: [0, 0.6], eyes: 0.85, headTilt: -0.1, tear: ((lt + 0.5) % 1.6) / 1.6 });
  vignette(0.6, 420);
  bubble(t, 42.3, 44.2, 330, 600, 'Психологу...', [420, 830], { size: 60 });
});

// SH26 44.25 – 49.0 : black + final title
shot(44.25, DUR, (t, lt) => {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (lt < 0.35) return;
  // floating balloon behind the text
  const by = lerp(2150, 300, ease(seg(lt, 0.5, 4.7)));
  ctx.save(); LW = 1; ink(4, '#ddd');
  ctx.beginPath(); ctx.moveTo(900, by + 110); ctx.bezierCurveTo(940, by + 240, 860, by + 340, 910, by + 460); ctx.stroke();
  autoLW(); balloon(900, by, 85, 0, t); ctx.restore();
  const words = ['ДАЖЕ', 'У ДРЕВНЕГО', 'ЗЛА', 'ЕСТЬ ПРЕДЕЛ', 'ТЕРПЕНИЯ'];
  const sizes = [92, 92, 150, 92, 112];
  const cols = ['#ffffff', '#ffffff', '#ff2a3a', '#ffffff', '#ffe14a'];
  let y = 660;
  words.forEach((w, i) => {
    const a = 0.45 + i * 0.32; const sc = eback(seg(lt, a, a + 0.22), 2.6);
    const yy = y + sizes[i] / 2; y += sizes[i] * 1.18;
    if (sc <= 0) return;
    ctx.save(); ctx.translate(540, yy); ctx.scale(sc, sc); ctx.rotate((i % 2 ? 1 : -1) * 0.025);
    outlinedText(w, 0, 0, sizes[i], cols[i], { stroke: 12, fam: FONT_MONO, weight: 400, shadow: '#3a0008' });
    ctx.restore();
  });
  // final fade
  flash(seg(lt, 4.35, 4.75), '0,0,0');
});

// ---------------------------------------------------------------- render
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  let s = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  ctx.save(); s.fn(t, t - s.a); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  drawCaption(t);
};
window.sheet = function () {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#6a7fa8'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(270, 900); ctx.scale(0.55, 0.55); drawSanya({ mouth: 'worry', arms: 'down', t: 0.3 }); ctx.restore();
  ctx.save(); ctx.translate(800, 900); ctx.scale(0.55, 0.55); drawDima({ arms: 'phone', phone: true, t: 0.3 }); ctx.restore();
  ctx.save(); ctx.translate(540, 1880); ctx.scale(0.62, 0.62); drawPenny({ t: 0.3, grin: 0.6 }); ctx.restore();
};
window.DUR = DUR;
