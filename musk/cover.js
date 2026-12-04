// ===== Shorts cover (1080x1920). window.cover('a' | 'b') draws one variant =====
function spaceBG(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0b2a'); g.addColorStop(1, '#2a1650');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  const r = rng(12); for (let i = 0; i < 140; i++) { const x = -300 + r() * (W + 600), y = -300 + r() * (H + 600), s = 1 + r() * 3; ctx.fillStyle = `rgba(255,255,240,${0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + r() * 2) + i))})`; ctx.fillRect(x, y, s, s); }
}
function fitText(txt, x, y, maxSize, maxW, fill, opt = {}) {
  setFont(maxSize, opt.fam || FONT_MONO, opt.weight || 400);
  const w = ctx.measureText(txt).width;
  const size = Math.min(maxSize, maxSize * maxW / w);
  outlinedText(txt, x, y, size, fill, Object.assign({ fam: FONT_MONO, weight: 400, stroke: size * 0.11 }, opt));
  return size;
}
function shockLines(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); LW = 1;
  for (const [a, l] of [[-0.5, 70], [0, 90], [0.5, 70]]) { ctx.save(); ctx.rotate(a); ink(14 * s); ctx.beginPath(); ctx.moveTo(0, -40 * s); ctx.lineTo(0, -(40 + l) * s); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function plate(x, y, text, rot, size, col = '#ffffff', txtCol = '#e8207a') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); LW = 1;
  setFont(size, FONT_MONO, 400); const w = ctx.measureText(text).width + 110, h = size * 1.75;
  rrect(-w / 2 + 16, -h / 2 + 20, w, h, 30); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fill();
  rrect(-w / 2, -h / 2, w, h, 30); fs(col, 12);
  rrect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 18); ink(5, 'rgba(0,0,0,0.25)'); ctx.stroke();
  outlinedText(text, 0, 8, size, txtCol, { fam: FONT_MONO, weight: 400, stroke: size * 0.09 });
  ctx.restore();
}

const COVERS = {
  // A: shocked kid + proud dad + the name plate
  a() {
    const t = 1.3;
    radialBG(540, 1050, '#ff7a00', '#ffc31f', 24, 0.1, { glow: 'rgba(255,255,230,0.55)', edge: 'rgba(120,20,0,0.5)' });
    glow(540, 1000, 700, 'rgba(255,255,220,A)', 0.45);
    // small rocket streaking through the sky
    ctx.save(); LW = 1; ink(10, 'rgba(255,255,255,0.8)');
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(760 + i * 26, 640 + i * 10); ctx.lineTo(560 + i * 26, 790 + i * 10); ctx.stroke(); }
    ctx.restore();
    rocket(900, 600, 0.36, { t, flame: 1.1, rot: 0.95 });
    // characters
    drawPerson({ who: 'elon', age: 'adult', x: 790, y: 2330, s: 1.38, t, arms: 'thumbs', mouth: 'grin', pup: [-0.6, 0.2], brow: 0.6, sparkle: 1 });
    drawPerson({ who: 'hero', age: 'kid', x: 300, y: 2010, s: 1.5, t, arms: 'cheek', mouth: 'shock', open: 0.75, eyes: 1.0, brow: 1, sweat: 1, pup: [0.5, -0.4] });
    shockLines(120, 1060, 1.1, -1.05); shockLines(470, 980, 0.9, 0.75);
    for (const [x, y, r] of [[600, 760, 34], [990, 1000, 26], [120, 900, 28], [1010, 1390, 22]]) star4(x, y, r, '#fff');
    // headline
    fitText('МОЙ ПАПА —', 540, 215, 100, 860, '#ffffff', { shadow: '#7a1d00' });
    fitText('ИЛОН МАСК', 540, 380, 150, 990, '#ffe14a', { shadow: '#7a1d00' });
    // the name
    badge(540, 1430, 'ЭТО МОЁ ИМЯ?!', 1, '#ff2d55', -0.05, 50);
    plate(540, 1600, 'X Æ A-Xii', -0.04, 118);
    vignette(0.35, 700);
  },
  // B: launched to Mars
  b() {
    const t = 2.1;
    spaceBG(t);
    glow(800, 1500, 700, 'rgba(255,120,60,A)', 0.35);
    mars(820, 1620, 360, t);
    // rocket with flame and smoke trail
    ctx.save(); LW = 1;
    for (let i = 0; i < 9; i++) { const k = i / 8; ell(lerp(260, 680, k), lerp(1850, 1440, k), 70 + 60 * (1 - k), 50 + 40 * (1 - k)); ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * k})`; ctx.fill(); }
    ctx.restore();
    rocket(760, 1420, 1.15, { t, flame: 1.3, rot: 0.55 });
    speedLines(600, 900, t, { n: 40, r0: 520, col: 'rgba(255,255,255,0.35)' });
    // big inset: the hero in the capsule
    ctx.save(); ctx.translate(400, 790); ctx.rotate(0.04); LW = 1;
    ell(0, 0, 250, 250); fs('#9fdcff', 14);
    ctx.save(); ell(0, 0, 240, 240); ctx.clip(); ctx.fillStyle = '#c3d6ee'; ctx.fillRect(-260, -260, 520, 520);
    drawPerson({ who: 'hero', age: 'teen', x: 0, y: 960, s: 1.08, t, spacesuit: true, mouth: 'shock', open: 0.6, brow: 1, sweat: 1, pup: [0.2, -0.3] });
    ctx.restore();
    ell(0, 0, 250, 250); ink(14); ctx.stroke(); ell(0, 0, 222, 222); ink(6, 'rgba(255,255,255,0.7)'); ctx.stroke();
    ctx.restore();
    // dad waving goodbye
    drawPerson({ who: 'elon', age: 'adult', x: 230, y: 2280, s: 0.95, t, arms: 'wave', armsL: 'thumbs', mouth: 'grin', pup: [0.6, -0.6], brow: 0.6, sparkle: 1 });
    fitText('ПАПА ОТПРАВИЛ', 540, 230, 110, 960, '#ffffff', { shadow: '#3a0060' });
    fitText('МЕНЯ НА МАРС', 540, 380, 140, 990, '#ff9a3d', { shadow: '#3a0060' });
    badge(560, 1110, 'ПАП, Я НЕ ХОЧУ!', 1, '#ff2d55', 0.06, 40);
  },
};
window.cover = (v) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); COVERS[v](); };
