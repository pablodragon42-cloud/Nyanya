// Chibi character rigs. Each draw function draws the character with its feet at (0,0),
// facing the viewer / right, in "character units". Scenes scale & place them.
// Designs follow the reference images:
//  - SCP-096: pale, hairless, emaciated humanoid, grossly long arms, white pigmentless eyes in dark
//    sockets, small ears, jaw that opens ~4x; covers its face with its hands and cries.
//  - El Silbón: very tall gaunt man of the Llanos, huge wide-brimmed dark hat, long stringy grey hair,
//    torn peasant shirt with rolled sleeves, ragged rolled trousers, rope belt, barefoot,
//    burlap sack with his father's bones over his shoulder; whistles.

// ------------------------------------------------------------------ generic bits
function ik(sx, sy, tx, ty, l1, l2, bend) {
  let dx = tx - sx, dy = ty - sy;
  let d0 = Math.hypot(dx, dy) || 0.001;
  const d = clamp(d0, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const a = Math.atan2(dy, dx);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const ang = a + bend * A;
  const ex = sx + Math.cos(ang) * l1, ey = sy + Math.sin(ang) * l1;
  return [[sx, sy], [ex, ey], [sx + dx / d0 * d, sy + dy / d0 * d]];
}
function poly(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); }
function bonyLimb(ctx, pts, w, col, olw = 5, shade = null) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); poly(ctx, pts);
  ctx.strokeStyle = OL; ctx.lineWidth = w + olw * 2; ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  if (shade) {
    ctx.save(); ctx.translate(w * 0.2, w * 0.12);
    ctx.beginPath(); poly(ctx, pts); ctx.strokeStyle = shade; ctx.lineWidth = w * 0.32; ctx.stroke();
    ctx.restore();
  }
}
// bony hand: palm at p, pointing in direction ang (radians, atan2 style), spread 0..1, curl 0..1
function bonyHand(ctx, x, y, ang, size, skin, tip, spread = 0.6, curl = 0.2, olw = 4) {
  const n = 4;
  for (let i = 0; i < n; i++) {
    const off = (i - (n - 1) / 2) * 0.32 * spread;
    const a1 = ang + off, a2 = a1 + curl * 0.9;
    const L = size * (i === 0 || i === 3 ? 0.85 : 1);
    const p1 = [x + Math.cos(a1) * size * 0.35, y + Math.sin(a1) * size * 0.35];
    const p2 = [p1[0] + Math.cos(a1) * L * 0.55, p1[1] + Math.sin(a1) * L * 0.55];
    const p3 = [p2[0] + Math.cos(a2) * L * 0.5, p2[1] + Math.sin(a2) * L * 0.5];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); poly(ctx, [p1, p2, p3]);
    ctx.strokeStyle = OL; ctx.lineWidth = size * 0.17 + olw * 2; ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = size * 0.17; ctx.stroke();
    if (tip) { ctx.beginPath(); ctx.moveTo(p2[0] * 0.3 + p3[0] * 0.7, p2[1] * 0.3 + p3[1] * 0.7); ctx.lineTo(p3[0], p3[1]); ctx.strokeStyle = tip; ctx.lineWidth = size * 0.17; ctx.stroke(); }
  }
  // thumb
  const at = ang - 1.1 * spread - 0.3;
  const t1 = [x + Math.cos(at) * size * 0.3, y + Math.sin(at) * size * 0.3];
  const t2 = [t1[0] + Math.cos(at + 0.4) * size * 0.45, t1[1] + Math.sin(at + 0.4) * size * 0.45];
  ctx.beginPath(); poly(ctx, [[x, y], t1, t2]); ctx.strokeStyle = OL; ctx.lineWidth = size * 0.18 + olw * 2; ctx.stroke();
  ctx.strokeStyle = skin; ctx.lineWidth = size * 0.18; ctx.stroke();
  shape(ctx, c => ellipsePath(c, x, y, size * 0.33, size * 0.27, ang), skin, olw);
}
function drawBone(ctx, x1, y1, x2, y2, w, col = '#efe6cf') {
  const a = Math.atan2(y2 - y1, x2 - x1), px = Math.cos(a + Math.PI / 2), py = Math.sin(a + Math.PI / 2);
  for (const [x, y] of [[x1, y1], [x2, y2]])
    for (const s of [-1, 1]) shape(ctx, c => circlePath(c, x + px * s * w * 0.45, y + py * s * w * 0.45, w * 0.62), col, 4);
  tube(ctx, [[x1, y1], [x2, y2]], w, col, 4);
  for (const [x, y] of [[x1, y1], [x2, y2]])
    for (const s of [-1, 1]) { ctx.beginPath(); circlePath(ctx, x + px * s * w * 0.45, y + py * s * w * 0.45, w * 0.5); ctx.fillStyle = col; ctx.fill(); }
}
function drawSkull(ctx, x, y, s, rot = 0, col = '#efe6cf') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, c => { c.moveTo(-30, 8); c.bezierCurveTo(-36, -40, 36, -40, 30, 8); c.lineTo(20, 18); c.lineTo(18, 32); c.lineTo(-18, 32); c.lineTo(-20, 18); c.closePath(); }, col, 4);
  shadeIn(ctx, c => { c.moveTo(-30, 8); c.bezierCurveTo(-36, -40, 36, -40, 30, 8); c.lineTo(20, 18); c.lineTo(18, 32); c.lineTo(-18, 32); c.lineTo(-20, 18); c.closePath(); },
    c => ellipsePath(c, 22, 10, 22, 40), 'rgba(120,100,70,0.35)');
  for (const ex of [-13, 13]) shape(ctx, c => ellipsePath(c, ex, 2, 9, 10), '#2a1d16', 0);
  shape(ctx, c => { c.moveTo(0, 12); c.lineTo(-4, 19); c.lineTo(4, 19); c.closePath(); }, '#2a1d16', 0);
  ctx.strokeStyle = OL; ctx.lineWidth = 2.5;
  for (const tx of [-10, -3, 4, 11]) { ctx.beginPath(); ctx.moveTo(tx, 24); ctx.lineTo(tx, 32); ctx.stroke(); }
  ctx.restore();
}
function drawNote(ctx, x, y, s, a = 1, kind = 0, col = '#dff6ff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.15); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(140,220,255,0.9)'; ctx.shadowBlur = 18;
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round';
  if (kind === 0) { // eighth
    ctx.beginPath(); ellipsePath(ctx, 0, 0, 16, 11, -0.4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(13, -3); ctx.lineTo(13, -62); ctx.quadraticCurveTo(30, -48, 34, -28); ctx.stroke();
  } else { // beamed
    ctx.beginPath(); ellipsePath(ctx, 0, 0, 15, 10, -0.4); ctx.fill();
    ctx.beginPath(); ellipsePath(ctx, 44, -8, 15, 10, -0.4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, -3); ctx.lineTo(12, -62); ctx.lineTo(56, -70); ctx.lineTo(56, -11); ctx.stroke();
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(12, -60); ctx.lineTo(56, -68); ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ HERO (chibi kid)
const HERO = { skin: '#ffd8b5', skinSh: '#e9ae88', hair: '#6a3d22', hairSh: '#4a2814', hood: '#ff8a2a', hoodSh: '#d9631a',
  jeans: '#334f86', jeansSh: '#243a66', shoe: '#f1f1f1', shoeAcc: '#d6343a' };

function heroHead(ctx, o) {
  const r = 76, face = o.face || 'calm', lx = o.look ?? 0.35, t = o.t || 0;
  // ears
  shape(ctx, c => circlePath(c, -r + 6, 8, 15), HERO.skin, 5);
  // head
  const head = c => circlePath(c, 0, 0, r);
  shape(ctx, head, HERO.skin, 6);
  shadeIn(ctx, head, c => { c.rect(-200, -200, 400, 400); c.moveTo(0, 0); circlePath(c, -10, -8, r * 0.98); }, HERO.skinSh);
  // hair
  const hairP = c => {
    c.moveTo(-r - 5, 6);
    c.bezierCurveTo(-r - 14, -r - 22, r + 14, -r - 30, r + 6, 0);
    c.lineTo(r * 0.82, -r * 0.18); c.lineTo(r * 0.62, -r * 0.02); c.lineTo(r * 0.48, -r * 0.4); c.lineTo(r * 0.22, -r * 0.12);
    c.lineTo(r * 0.02, -r * 0.46); c.lineTo(-r * 0.24, -r * 0.16); c.lineTo(-r * 0.46, -r * 0.42); c.lineTo(-r * 0.7, -r * 0.08);
    c.lineTo(-r * 0.82, -r * 0.3); c.closePath();
  };
  shape(ctx, hairP, HERO.hair, 6);
  shadeIn(ctx, hairP, c => { c.rect(-200, -200, 400, 400); ellipsePath(c, -14, -r * 0.55, r * 0.9, r * 0.5); }, HERO.hairSh);
  // cowlick
  shape(ctx, c => { c.moveTo(-6, -r - 8); c.quadraticCurveTo(-2, -r - 40, 26, -r - 44); c.quadraticCurveTo(8, -r - 28, 14, -r - 6); c.closePath(); }, HERO.hair, 5);
  // blush
  ctx.fillStyle = face === 'scared' || face === 'shock' ? 'rgba(160,190,255,0.0)' : 'rgba(255,120,130,0.45)';
  ctx.beginPath(); ellipsePath(ctx, -42 + lx * 10, 30, 13, 7); ellipsePath(ctx, 50 + lx * 10, 30, 13, 7); ctx.fill();
  // eyes
  const ex = [-26 + lx * 12, 28 + lx * 12], ey = 6;
  if (face === 'relieved') {
    ctx.strokeStyle = OL; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const x of ex) { ctx.beginPath(); ctx.arc(x, ey + 6, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  } else {
    const big = face === 'scared' || face === 'shock' ? 1.15 : 1;
    const blink = (!o.noBlink && (t % 3.7) < 0.1) ? 0.12 : 1;
    for (const x of ex) {
      shape(ctx, c => ellipsePath(c, x, ey, 16 * big, 20 * big * blink), '#ffffff', 4.5);
      if (blink > 0.5) {
        const ir = face === 'shock' ? 6 : (face === 'scared' ? 8.5 : 12);
        const px = x + (o.pupX ?? lx * 4), py = ey + (o.pupY ?? 2);
        shape(ctx, c => circlePath(c, px, py, ir), '#4a2c1a', 0);
        shape(ctx, c => circlePath(c, px, py, ir * 0.55), '#0d0808', 0);
        ctx.fillStyle = '#fff'; ctx.beginPath(); circlePath(ctx, px - ir * 0.35, py - ir * 0.45, Math.max(2, ir * 0.32)); ctx.fill();
      }
    }
  }
  // brows
  ctx.strokeStyle = HERO.hairSh; ctx.lineWidth = 6; ctx.lineCap = 'round';
  const bro = face === 'scared' || face === 'shock' ? [[-14, -24, -2, -32], [16, -32, 4, -24]] : face === 'curious' ? [[-40, -20, -14, -22], [16, -30, 40, -24]] : [[-40, -20, -14, -21], [16, -21, 42, -20]];
  for (const [x1, y1, x2, y2] of bro) {
    if (face === 'scared' || face === 'shock') { ctx.beginPath(); ctx.moveTo(x1 - 24 + lx * 12 + (x1 < 0 ? 0 : 26), y1); ctx.lineTo(x2 + lx * 12 + (x1 < 0 ? 0 : 26), y2); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(x1 + lx * 12, y1); ctx.lineTo(x2 + lx * 12, y2); ctx.stroke(); }
  }
  // mouth
  const mx = 4 + lx * 14, my = 42;
  if (face === 'calm') { ctx.beginPath(); ctx.arc(mx, my - 6, 10, 0.2 * Math.PI, 0.8 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = OL; ctx.stroke(); }
  else if (face === 'relieved') { shape(ctx, c => { c.moveTo(mx - 16, my - 4); c.quadraticCurveTo(mx, my + 22, mx + 16, my - 4); c.closePath(); }, '#7a2230', 4.5); }
  else if (face === 'curious') { shape(ctx, c => ellipsePath(c, mx, my, 6, 7), '#7a2230', 4); }
  else if (face === 'scared') {
    shape(ctx, c => { c.moveTo(mx - 14, my); for (let i = 0; i <= 6; i++) c.lineTo(mx - 14 + i * 4.7, my - 4 + (i % 2) * 5); c.lineTo(mx + 14, my + 12); c.quadraticCurveTo(mx, my + 18, mx - 14, my + 10); c.closePath(); }, '#7a2230', 4);
  } else if (face === 'shock') { shape(ctx, c => ellipsePath(c, mx, my + 4, 12, 17), '#5a1420', 4.5); shape(ctx, c => ellipsePath(c, mx, my + 14, 7, 5), '#e0606a', 0); }
  // sweat drop
  if (face === 'scared' || face === 'shock') {
    const sy = (t * 60) % 30;
    shape(ctx, c => { c.moveTo(r * 0.78, -r * 0.35 + sy); c.quadraticCurveTo(r * 0.98, -r * 0.05 + sy, r * 0.8, -r * 0.02 + sy); c.quadraticCurveTo(r * 0.62, -r * 0.05 + sy, r * 0.78, -r * 0.35 + sy); }, '#bfe8ff', 3.5);
  }
}

function drawHero(ctx, o = {}) {
  const ph = o.phase || 0, mode = o.mode || 'idle';
  let bob = 0, lean = o.lean || 0;
  let fB, fF, hB, hF; // feet back/front, hands back/front (relative to hip / shoulder)
  if (mode === 'walk') {
    const s = Math.sin(ph);
    bob = -Math.abs(Math.cos(ph)) * 6;
    fF = [s * 26, -Math.max(0, Math.cos(ph)) * 12]; fB = [-s * 26, -Math.max(0, -Math.cos(ph)) * 12];
    hF = [-s * 22 + 6, 64]; hB = [s * 22 + 6, 64];
  } else if (mode === 'run') {
    const s = Math.sin(ph);
    bob = -Math.abs(Math.cos(ph)) * 10; lean = lean || 0.22;
    fF = [s * 40, -Math.max(0, Math.cos(ph)) * 26]; fB = [-s * 40, -Math.max(0, -Math.cos(ph)) * 26];
    hF = [-s * 40 + 10, 46 - Math.abs(s) * 6]; hB = [s * 40 + 10, 46];
  } else if (mode === 'bend') { // picking something up, k 0..1
    const k = o.k ?? 1;
    bob = k * 26; lean = 0.55 * k;
    fF = [16, 0]; fB = [-12, 0];
    hF = [lerp(8, 70, k), lerp(64, 96, k)]; hB = [lerp(-4, 40, k), lerp(64, 92, k)];
  } else if (mode === 'hold') { // holding photo in front of face
    fF = [12, 0]; fB = [-12, 0];
    hF = [44, 10]; hB = [30, 16];
  } else if (mode === 'cower') {
    bob = 8; fF = [20, 0]; fB = [-18, 0];
    hF = [26, -40]; hB = [8, -44];
  } else if (mode === 'cheer') {
    const s = Math.sin(ph * 2);
    bob = -Math.abs(s) * 14; fF = [14, -Math.abs(s) * 14]; fB = [-14, -Math.abs(s) * 14];
    hF = [36, -86]; hB = [-30, -86];
  } else {
    bob = Math.sin(ph * 2) * 2; fF = [12, 0]; fB = [-12, 0]; hF = [10, 64]; hB = [-6, 64];
  }
  if (o.hF) hF = o.hF; if (o.hB) hB = o.hB;
  const hipY = -84 + bob;
  ctx.save();
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ellipsePath(ctx, 0, 2, 52, 10); ctx.fill();
  // legs (back then front)
  const legB = ik(-8, hipY, fB[0] - 6, fB[1] - 10, 42, 40, 1);
  const legF = ik(10, hipY, fF[0] + 8, fF[1] - 10, 42, 40, 1);
  const shoe = (p, dark) => { shape(ctx, c => ellipsePath(c, p[0] + 8, p[1] + 4, 21, 12), dark ? '#cfcfcf' : HERO.shoe, 5); shape(ctx, c => { c.moveTo(p[0] - 10, p[1] + 2); c.quadraticCurveTo(p[0] + 6, p[1] - 12, p[0] + 22, p[1] + 2); c.closePath(); }, HERO.shoeAcc, 0); };
  tube(ctx, legB, 30, HERO.jeansSh, 5); shoe(legB[2], true);
  tube(ctx, legF, 30, HERO.jeans, 5, HERO.jeansSh); shoe(legF[2], false);
  // upper body
  ctx.translate(0, hipY); ctx.rotate(lean);
  const sh = [-6, -66];
  const armB = ik(sh[0] - 20, sh[1] + 8, sh[0] - 20 + hB[0], sh[1] + hB[1], 34, 34, -1);
  tube(ctx, armB, 24, HERO.hoodSh, 5);
  shape(ctx, c => circlePath(c, armB[2][0], armB[2][1], 13), HERO.skinSh, 5);
  // torso hoodie
  const torso = c => { c.moveTo(-44, -74); c.quadraticCurveTo(0, -90, 44, -74); c.quadraticCurveTo(54, -20, 52, 4); c.quadraticCurveTo(0, 14, -52, 4); c.quadraticCurveTo(-54, -20, -44, -74); };
  shape(ctx, torso, HERO.hood, 6);
  shadeIn(ctx, torso, c => { c.rect(14, -100, 60, 120); }, HERO.hoodSh);
  shape(ctx, c => { c.moveTo(-28, -18); c.lineTo(30, -18); c.lineTo(26, 0); c.lineTo(-24, 0); c.closePath(); }, HERO.hoodSh, 3.5);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-10, -66); ctx.lineTo(-12, -40); ctx.moveTo(10, -66); ctx.lineTo(12, -40); ctx.stroke();
  // hood bunch
  shape(ctx, c => ellipsePath(c, -6, -80, 48, 14), HERO.hoodSh, 5);
  // head
  ctx.save(); ctx.translate(4, -150); ctx.rotate(o.headTilt || 0); heroHead(ctx, o); ctx.restore();
  // front arm
  const armF = ik(sh[0] + 30, sh[1] + 8, sh[0] + 30 + hF[0], sh[1] + hF[1], 34, 34, o.frontBend ?? 1);
  tube(ctx, armF, 24, HERO.hood, 5, HERO.hoodSh);
  let flashEnd = null;
  if (o.flash) {
    const a = o.flashAng ?? 0;
    ctx.save(); ctx.translate(armF[2][0], armF[2][1]); ctx.rotate(a);
    shape(ctx, c => roundRectPath(c, -6, -9, 40, 18, 5), '#4a4d57', 4.5);
    shape(ctx, c => { c.moveTo(32, -13); c.lineTo(44, -15); c.lineTo(44, 15); c.lineTo(32, 13); c.closePath(); }, '#9aa0ad', 4);
    shape(ctx, c => ellipsePath(c, 44, 0, 4, 13), '#fff7c8', 0);
    const m = ctx.getTransform(); flashEnd = m.transformPoint(new DOMPoint(46, 0));
    ctx.restore();
  }
  shape(ctx, c => circlePath(c, armF[2][0], armF[2][1], 13), HERO.skin, 5);
  const handPt = ctx.getTransform().transformPoint(new DOMPoint(armF[2][0], armF[2][1]));
  ctx.restore();
  return { flashEnd, hand: handPt };
}

// ------------------------------------------------------------------ SCP-096 ("Shy Guy")
const S96 = { skin: '#efebe3', sh: '#cbc2b5', deep: '#a39a8d', socket: '#38343d', tip: '#7c2f2f', mouth: '#2a0609', throat: '#5e0f15' };

function head096(ctx, o) {
  const j = o.jaw || 0, cry = o.cry ?? 0, sh = o.shake || 0;
  const jx = sh ? (Math.sin(o.t * 90) * sh) : 0;
  ctx.translate(jx, 0);
  // ears
  for (const s of [-1, 1]) shape(ctx, c => ellipsePath(c, s * 70, 6, 11, 18, s * 0.2), S96.sh, 5);
  // lower jaw (opens ~4x)
  const jawY = 52 + j * 150;
  const jawP = c => { c.moveTo(-56, 6); c.bezierCurveTo(-60, jawY * 0.7, -34, jawY + 26, 0, jawY + 30); c.bezierCurveTo(34, jawY + 26, 60, jawY * 0.7, 56, 6); c.closePath(); };
  shape(ctx, jawP, S96.skin, 6);
  shadeIn(ctx, jawP, c => ellipsePath(c, 40, jawY, 40, 60), S96.sh);
  // cranium (tall, bald, slightly lumpy)
  const cran = c => { c.moveTo(-70, 20); c.bezierCurveTo(-82, -60, -60, -128, -6, -132); c.bezierCurveTo(46, -134, 82, -70, 72, 18); c.bezierCurveTo(68, 52, 40, 66, 0, 68); c.bezierCurveTo(-40, 66, -66, 52, -70, 20); };
  shape(ctx, cran, S96.skin, 6);
  shadeIn(ctx, cran, c => { c.rect(-200, -200, 400, 400); ellipsePath(c, -16, -30, 74, 110); }, S96.sh);
  ctx.strokeStyle = 'rgba(120,110,100,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-30, -78); ctx.quadraticCurveTo(-6, -86, 18, -80); ctx.moveTo(-22, -96); ctx.quadraticCurveTo(0, -102, 12, -98); ctx.stroke();
  // mouth
  if (j > 0.02) {
    const mh = 10 + j * 108, mw = 22 + j * 22, my = 34 + j * 58;
    const mP = c => ellipsePath(c, 2, my, mw, mh);
    const g = ctx.createLinearGradient(0, my - mh, 0, my + mh);
    g.addColorStop(0, S96.throat); g.addColorStop(0.45, S96.mouth); g.addColorStop(1, '#120204');
    shape(ctx, mP, g, 5);
    if (j > 0.25) { // blunt teeth rows
      ctx.save(); ctx.beginPath(); mP(ctx); ctx.clip();
      ctx.fillStyle = '#e8e2cf';
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); roundRectPath(ctx, 2 + i * mw * 0.27 - 6, my - mh - 2, 12, 12 + j * 6, 3); ctx.fill(); }
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); roundRectPath(ctx, 2 + i * mw * 0.3 - 6, my + mh - 12 - j * 6, 12, 14 + j * 6, 3); ctx.fill(); }
      ctx.fillStyle = '#8c1d26'; ctx.beginPath(); ellipsePath(ctx, 2, my + mh * 0.55, mw * 0.55, mh * 0.25); ctx.fill();
      ctx.restore();
    }
  } else {
    shape(ctx, c => { c.moveTo(-14, 40); c.quadraticCurveTo(2, 30, 18, 40); c.quadraticCurveTo(2, 48, -14, 40); }, S96.mouth, 3.5);
  }
  // nose (two slits)
  ctx.fillStyle = S96.deep; ctx.beginPath(); ellipsePath(ctx, -5, 10, 3, 5); ellipsePath(ctx, 9, 10, 3, 5); ctx.fill();
  // eyes: dark sunken sockets, pigmentless white eyes
  const ey = -14, er = 1 + j * 0.25;
  for (const [x, s] of [[-26, -1], [28, 1]]) {
    shape(ctx, c => { c.moveTo(x - 20 * er, ey - 2); c.quadraticCurveTo(x, ey - 18 * er, x + 20 * er, ey - 2 + s * 3); c.quadraticCurveTo(x, ey + 16 * er, x - 20 * er, ey - 2); }, S96.socket, 4);
    const px = x + (o.pupX || 0) + (sh ? Math.sin(o.t * 70 + x) * 2 : 0);
    ctx.fillStyle = '#f4f2ea'; ctx.beginPath(); circlePath(ctx, px, ey, j > 0.4 ? 3.6 : 5.5); ctx.fill();
    if (cry > 0) {
      ctx.strokeStyle = `rgba(80,76,90,${0.7 * cry})`; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 4, ey + 12); ctx.quadraticCurveTo(x - 8, ey + 40, x - 4, ey + 70 + j * 40); ctx.stroke();
    }
  }
}

function drawSCP096(ctx, o = {}) {
  const pose = o.pose || 'stand', ph = o.phase || 0, t = o.t || 0;
  // pose targets in body space: hip at (0,-150)
  let hipY = -150, lean = 0.28, headRot = 0.08, hL, hR, fL, fR, headUp = 0;
  const br = Math.sin(t * 2.2) * 3;
  if (pose === 'stand') {
    hL = [-64, 236 + br]; hR = [70, 228 - br]; fL = [-28, 0]; fR = [30, 0];
  } else if (pose === 'shy') { // hands over the face, crying
    lean = 0.42; headRot = 0.32; hipY = -138;
    hL = 'face'; hR = 'face'; fL = [-36, 0]; fR = [34, 0];
  } else if (pose === 'scream') {
    lean = -0.08; headRot = -0.22; hipY = -152;
    const fl = Math.sin(t * 30) * 8;
    hL = [-210, -150 + fl]; hR = [220, -170 - fl]; fL = [-40, 0]; fR = [42, 0];
  } else if (pose === 'run') {
    lean = 0.5; headRot = -0.42; hipY = -146 - Math.abs(Math.cos(ph)) * 16;
    const s = Math.sin(ph), c = Math.cos(ph);
    fL = [s * 72, -Math.max(0, c) * 46]; fR = [-s * 72, -Math.max(0, -c) * 46];
    const A = [230, -110], B = [-10, 236];
    const k1 = 0.5 + 0.5 * s, k2 = 1 - k1;
    hL = [lerp(B[0], A[0], k1), lerp(B[1], A[1], k1) - 40 * Math.sin(ph * 2)]; hR = [lerp(B[0], A[0], k2) + 20, lerp(B[1], A[1], k2)];
  } else if (pose === 'leap') {
    lean = 1.25; headRot = -0.9; hipY = -150;
    hL = [250, -120]; hR = [270, -40]; fL = [-120, -30]; fR = [-90, 10];
  } else if (pose === 'flail') { // dangling upside down (scene rotates) / struggling
    lean = 0.05; headRot = 0.1;
    const a = Math.sin(t * 16), b = Math.cos(t * 13);
    hL = [-170 + a * 40, 40 + b * 60]; hR = [170 - b * 40, 30 + a * 60]; fL = [-50 + b * 20, -10 + a * 20]; fR = [50 + a * 20, -20 + b * 20];
  }
  if (o.lean !== undefined) lean = o.lean;
  if (o.headRot !== undefined) headRot = o.headRot;
  ctx.save();
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ellipsePath(ctx, 0, 2, 90, 14); ctx.fill(); }
  // legs
  const legL = ik(-16, hipY, fL[0] - 10, fL[1] - 8, 82, 80, -1);
  const legR = ik(16, hipY, fR[0] + 10, fR[1] - 8, 82, 80, -1);
  const foot = (p, s, col) => shape(ctx, c => ellipsePath(c, p[0] + 16, p[1] + 4, 26, 9), col, 4.5);
  bonyLimb(ctx, legL, 31, S96.sh, 5); foot(legL[2], -1, S96.sh);
  bonyLimb(ctx, legR, 31, S96.skin, 5, S96.sh); foot(legR[2], 1, S96.skin);
  // torso transform
  ctx.translate(0, hipY); ctx.rotate(lean);
  const shY = -116;
  const headC = [10, shY - 92];
  // arms: back arm (left) first
  const faceHand = (side) => [headC[0] + side * 22 + Math.sin(t * 40) * 1.5, headC[1] - 2];
  const tL = hL === 'face' ? faceHand(-1) : [hL[0], hL[1] + shY];
  const tR = hR === 'face' ? faceHand(1) : [hR[0], hR[1] + shY];
  const armL = hL === 'face' ? [[-38, shY + 10], [-96, shY + 118], tL] : ik(-38, shY + 10, tL[0], tL[1], 136, 134, 1);
  const armR = hR === 'face' ? [[40, shY + 10], [92, shY + 112], tR] : ik(40, shY + 10, tR[0], tR[1], 136, 134, -1);
  bonyLimb(ctx, armL, 25, S96.sh, 5);
  // neck
  bonyLimb(ctx, [[0, shY + 6], [6, shY - 40]], 24, S96.skin, 5);
  // torso (emaciated, ribs)
  const torso = c => { c.moveTo(-54, shY + 2); c.quadraticCurveTo(0, shY - 16, 56, shY + 2); c.quadraticCurveTo(62, shY + 40, 44, shY + 76); c.quadraticCurveTo(26, -44, 30, -16); c.quadraticCurveTo(38, 6, 26, 14); c.quadraticCurveTo(0, 24, -26, 14); c.quadraticCurveTo(-38, 6, -30, -16); c.quadraticCurveTo(-26, -44, -44, shY + 76); c.quadraticCurveTo(-62, shY + 40, -54, shY + 2); };
  shape(ctx, torso, S96.skin, 6);
  shadeIn(ctx, torso, c => c.rect(14, -200, 80, 260), S96.sh);
  ctx.strokeStyle = S96.deep; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(150,140,128,0.8)';
  for (let i = 0; i < 2; i++) {
    const y = shY + 36 + i * 18;
    ctx.beginPath(); ctx.moveTo(-8, y - 4); ctx.quadraticCurveTo(-30, y + 2, -38 + i * 3, y + 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, y - 4); ctx.quadraticCurveTo(32, y + 2, 40 - i * 3, y + 12); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-30, shY + 12); ctx.quadraticCurveTo(-10, shY + 18, -2, shY + 10); ctx.moveTo(30, shY + 12); ctx.quadraticCurveTo(12, shY + 18, 4, shY + 10); ctx.stroke();
  // head
  ctx.save(); ctx.translate(headC[0], headC[1]); ctx.rotate(headRot); ctx.scale(0.92, 0.92); head096(ctx, o); ctx.restore();
  // front arm + hands
  bonyLimb(ctx, armR, 25, S96.skin, 5, S96.sh);
  const angOf = (arm) => Math.atan2(arm[2][1] - arm[1][1], arm[2][0] - arm[1][0]);
  bonyHand(ctx, armL[2][0], armL[2][1], angOf(armL), 46, S96.sh, S96.tip, hL === 'face' ? 0.9 : 0.7, hL === 'face' ? 0.05 : 0.35);
  bonyHand(ctx, armR[2][0], armR[2][1], angOf(armR), 46, S96.skin, S96.tip, hR === 'face' ? 0.9 : 0.7, hR === 'face' ? 0.05 : 0.35);
  ctx.restore();
}

// ------------------------------------------------------------------ EL SILBÓN
const SIL = { skin: '#9aa394', skinSh: '#727c6b', shirt: '#5c7086', shirtSh: '#45556a', pants: '#6f4b2d', pantsSh: '#53361d',
  hat: '#251d17', hatHi: '#3f3127', band: '#6b241e', hair: '#d8d3c6', hairSh: '#a9a394', sack: '#a3804f', sackSh: '#7c5e35', rope: '#c4ab78', bone: '#efe6cf' };

function drawSack(ctx, x, y, s, o = {}) {
  // sack whose neck (tied) is at (x,y); body hangs toward (dir) — o.ang rotates
  const t = o.t || 0, bul = o.bulge || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.ang || 0); ctx.scale(s, s);
  const wob = (k) => bul * (Math.sin(t * 13 + k) * 14 + Math.sin(t * 7.3 + k * 2) * 10);
  const body = c => {
    c.moveTo(-26, 10);
    c.bezierCurveTo(-110 + wob(1), 40, -170 + wob(2), 160, -140 + wob(3), 280);
    c.bezierCurveTo(-110 + wob(4), 350, 110 + wob(5), 360, 140 + wob(6), 270);
    c.bezierCurveTo(170 + wob(7), 150, 110 + wob(8), 40, 26, 10);
    c.closePath();
  };
  // bones sticking out of the neck (behind the tie)
  if (!o.noBones) {
    drawBone(ctx, -6, 14, -40, -86, 18, SIL.bone);
    drawBone(ctx, 10, 14, 52, -60, 15, SIL.bone);
    drawSkull(ctx, 6, -24, 0.9, 0.25, SIL.bone);
  }
  shape(ctx, body, SIL.sack, 6);
  shadeIn(ctx, body, c => { c.rect(-300, -50, 600, 500); ellipsePath(c, -30, 150, 120, 150); }, SIL.sackSh);
  // burlap weave + patch + stitches
  ctx.save(); ctx.beginPath(); body(ctx); ctx.clip();
  ctx.strokeStyle = 'rgba(60,40,20,0.22)'; ctx.lineWidth = 2;
  for (let i = -200; i < 200; i += 14) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 60, 380); ctx.stroke(); }
  for (let j = 20; j < 380; j += 14) { ctx.beginPath(); ctx.moveTo(-200, j); ctx.lineTo(200, j - 30); ctx.stroke(); }
  ctx.restore();
  shape(ctx, c => { c.moveTo(30, 170); c.lineTo(92, 160); c.lineTo(98, 224); c.lineTo(36, 232); c.closePath(); }, '#8c6a3e', 4);
  ctx.strokeStyle = '#3a2614'; ctx.lineWidth = 3; ctx.setLineDash([7, 7]);
  ctx.beginPath(); ctx.moveTo(36, 176); ctx.lineTo(88, 168); ctx.lineTo(93, 218); ctx.lineTo(41, 225); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  // bulges / dark stains
  ctx.fillStyle = 'rgba(70,30,20,0.35)'; ctx.beginPath(); ellipsePath(ctx, -60, 250, 26, 14, 0.3); ctx.fill();
  if (o.handOut > 0) { // a pale long hand of SCP-096 poking from the sack while it struggles
    const k = o.handOut;
    bonyHand(ctx, -20 + Math.sin(t * 9) * 8, 30 - 70 * k, -Math.PI / 2 + Math.sin(t * 7) * 0.4, 46 * k, S96.skin, S96.tip, 0.9, 0.5);
  }
  // neck gather + rope tie
  shape(ctx, c => { c.moveTo(-34, 22); c.lineTo(-22, -6); c.lineTo(22, -6); c.lineTo(34, 22); c.quadraticCurveTo(0, 32, -34, 22); }, SIL.sack, 5);
  tube(ctx, [[-32, 14], [0, 20], [32, 14]], 9, SIL.rope, 4);
  tube(ctx, [[18, 18], [34, 46], [28, 74]], 6, SIL.rope, 3.5);
  ctx.restore();
}

function drawSackFront(ctx, x, y, s, o = {}) {
  const t = o.t || 0, tie = o.tie || 0, bul = o.bulge || 0;
  const open = 1 - ease(tie), mw = lerp(30, 100, open);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wob = k => bul * (Math.sin(t * 13 + k) * 14 + Math.sin(t * 7.3 + k * 2) * 10);
  const body = c => {
    c.moveTo(-mw, 0); c.bezierCurveTo(-mw - 80 + wob(1), 60, -170 + wob(2), 200, -140 + wob(3), 300);
    c.bezierCurveTo(-110 + wob(4), 370, 110 + wob(5), 380, 140 + wob(6), 290);
    c.bezierCurveTo(170 + wob(7), 190, mw + 80 + wob(8), 60, mw, 0); c.closePath();
  };
  if (o.part === 'back') {
    shape(ctx, body, SIL.sack, 6);
    shadeIn(ctx, body, c => { c.rect(-300, -50, 600, 500); ellipsePath(c, -30, 170, 120, 150); }, SIL.sackSh);
    ctx.save(); ctx.beginPath(); body(ctx); ctx.clip();
    ctx.strokeStyle = 'rgba(60,40,20,0.22)'; ctx.lineWidth = 2;
    for (let i = -200; i < 200; i += 14) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 60, 400); ctx.stroke(); }
    for (let j = 20; j < 400; j += 14) { ctx.beginPath(); ctx.moveTo(-200, j); ctx.lineTo(200, j - 30); ctx.stroke(); }
    ctx.restore();
    shape(ctx, c => { c.moveTo(30, 190); c.lineTo(92, 180); c.lineTo(98, 244); c.lineTo(36, 252); c.closePath(); }, '#8c6a3e', 4);
    if (open > 0.05) shape(ctx, c => ellipsePath(c, 0, 0, mw, 28 * open), '#140b06', 5);
  } else {
    if (open > 0.05) {
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(0, 0, mw, 28 * open, 0, 0.05, Math.PI - 0.05);
      ctx.strokeStyle = OL; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = SIL.sack; ctx.lineWidth = 12; ctx.stroke();
    } else {
      shape(ctx, c => { c.moveTo(-34, 14); c.lineTo(-22, -22); c.lineTo(22, -22); c.lineTo(34, 14); c.quadraticCurveTo(0, 26, -34, 14); }, SIL.sack, 5);
      tube(ctx, [[-32, 6], [0, 12], [32, 6]], 10, SIL.rope, 4);
      tube(ctx, [[18, 10], [40, 40], [30, 70]], 6, SIL.rope, 3.5);
    }
  }
  ctx.restore();
}

function silbonHead(ctx, o) {
  const t = o.t || 0, turn = o.turn ?? 0, mouth = o.mouth || 'neutral', glowA = o.eyeGlow ?? 1;
  // back hair (long stringy grey)
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const side = i < 5 ? -1 : 1, k = i % 5;
    const x0 = side * (58 + k * 9), sw = Math.sin(t * 1.6 + i) * 6;
    const pts = [[x0, -40], [x0 + side * 16 + sw, 50], [x0 + side * 6 - sw, 140 + k * 10]];
    tube(ctx, pts, 12, k % 2 ? SIL.hair : SIL.hairSh, 3.5);
  }
  // face (gaunt, long chin)
  const face = c => { c.moveTo(-84, -40); c.bezierCurveTo(-92, 40, -60, 108, 0 + turn * 10, 128); c.bezierCurveTo(60, 108, 92, 40, 84, -40); c.bezierCurveTo(70, -98, -70, -98, -84, -40); };
  shape(ctx, face, SIL.skin, 6);
  shadeIn(ctx, face, c => { c.rect(-200, -200, 400, 400); ellipsePath(c, -22 + turn * 20, 10, 80, 120); }, SIL.skinSh);
  // hollow cheeks + wrinkles
  const fx = turn * 22;
  ctx.strokeStyle = 'rgba(40,46,36,0.7)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-52 + fx, 26); ctx.quadraticCurveTo(-40 + fx, 62, -26 + fx, 82); ctx.moveTo(56 + fx, 26); ctx.quadraticCurveTo(44 + fx, 62, 30 + fx, 82); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20 + fx, 96); ctx.quadraticCurveTo(0 + fx, 104, 22 + fx, 96); ctx.stroke();
  // nose (long, thin)
  ctx.strokeStyle = OL; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(4 + fx, -10); ctx.quadraticCurveTo(14 + fx, 34, 4 + fx, 50); ctx.quadraticCurveTo(-4 + fx, 52, -8 + fx, 46); ctx.stroke();
  // mouth
  const mx = 2 + fx, my = 76;
  if (mouth === 'whistle') {
    shape(ctx, c => ellipsePath(c, mx, my, 15, 13), '#5b4a48', 4.5);
    shape(ctx, c => ellipsePath(c, mx, my, 6, 6), '#120a0a', 0);
  } else if (mouth === 'grin') {
    shape(ctx, c => { c.moveTo(mx - 52, my - 8); c.quadraticCurveTo(mx, my + 30, mx + 52, my - 8); c.quadraticCurveTo(mx, my + 8, mx - 52, my - 8); }, '#1a0c0c', 4.5);
    ctx.strokeStyle = '#d9cfae'; ctx.lineWidth = 4;
    for (let i = -4; i <= 4; i++) { const x = mx + i * 10; const y = my + 4 - Math.abs(i) * 1.2; ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 6); ctx.stroke(); }
  } else {
    ctx.strokeStyle = OL; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(mx - 26, my); ctx.quadraticCurveTo(mx, my + 6, mx + 26, my - 2); ctx.stroke();
  }
  // brim shadow over the upper face
  ctx.save(); ctx.beginPath(); face(ctx); ctx.clip();
  const g = ctx.createLinearGradient(0, -100, 0, 30);
  g.addColorStop(0, 'rgba(8,6,10,0.92)'); g.addColorStop(0.75, 'rgba(8,6,10,0.55)'); g.addColorStop(1, 'rgba(8,6,10,0)');
  ctx.fillStyle = g; ctx.fillRect(-120, -120, 240, 160);
  ctx.restore();
  // glowing eyes in the shadow
  if (glowA > 0) {
    for (const ex of [-34, 36]) {
      const x = ex + turn * 26, y = 8;
      ctx.save(); ctx.globalAlpha = glowA;
      glow(ctx, x, y, 46, 'rgba(255,236,150,A)', 0.6);
      ctx.shadowColor = '#ffe68a'; ctx.shadowBlur = 24; ctx.fillStyle = '#fffbe2';
      ctx.beginPath(); ctx.moveTo(x - 21, y - 2); ctx.quadraticCurveTo(x, y - 15, x + 21, y - 4); ctx.quadraticCurveTo(x, y + 11, x - 21, y - 2); ctx.fill();
      ctx.restore();
    }
  }
  // front hair strands
  for (let i = 0; i < 4; i++) {
    const side = i < 2 ? -1 : 1, k = i % 2;
    const x0 = side * (70 - k * 12), sw = Math.sin(t * 1.9 + i * 2) * 5;
    tube(ctx, [[x0, -50], [x0 + side * 10 + sw, 30], [x0 + side * 2, 110 + k * 26]], 10, k ? SIL.hairSh : SIL.hair, 3.5);
  }
  // hat: huge brim + crown
  ctx.save(); ctx.translate(0, -62); ctx.rotate(o.hatTilt ?? -0.06);
  const brim = c => {
    c.moveTo(-218, 6);
    for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; const r = (i % 3 === 1) ? 0.95 : 1; c.lineTo(Math.cos(a) * 218 * r, Math.sin(a) * 44 * r + 6); }
    for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; const r = (i % 4 === 2) ? 0.94 : 1; c.lineTo(Math.cos(a) * 218 * r, Math.sin(a) * 44 * r + 6); }
    c.closePath();
  };
  shape(ctx, brim, SIL.hat, 6);
  shadeIn(ctx, brim, c => ellipsePath(c, 0, -10, 200, 34), SIL.hatHi);
  const crown = c => { c.moveTo(-86, 2); c.bezierCurveTo(-92, -70, -80, -120, -40, -128); c.quadraticCurveTo(0, -112, 40, -128); c.bezierCurveTo(80, -120, 92, -70, 86, 2); c.quadraticCurveTo(0, 16, -86, 2); };
  shape(ctx, crown, SIL.hat, 6);
  shadeIn(ctx, crown, c => c.rect(30, -140, 80, 160), '#1a140f');
  shape(ctx, c => { c.moveTo(-88, -10); c.quadraticCurveTo(0, 6, 88, -10); c.lineTo(86, -34); c.quadraticCurveTo(0, -20, -86, -34); c.closePath(); }, SIL.band, 4.5);
  // little tear in the brim
  shape(ctx, c => { c.moveTo(150, 22); c.lineTo(168, 40); c.lineTo(178, 26); c.closePath(); }, '#0c0907', 0);
  ctx.restore();
}

function drawSilbon(ctx, o = {}) {
  const t = o.t || 0, ph = o.phase || 0;
  let hipY = -400, lean = o.lean ?? 0.04;
  let fL = o.fL || [-50, 0], fR = o.fR || [54, 0];
  if (o.walk) {
    const s = Math.sin(ph), c = Math.cos(ph);
    fL = [-30 + s * 70, -Math.max(0, c) * 40]; fR = [34 - s * 70, -Math.max(0, -c) * 40];
    hipY += -Math.abs(c) * 14;
  }
  hipY += o.crouch || 0;
  ctx.save();
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ellipsePath(ctx, 0, 2, 150, 20); ctx.fill(); }
  const leg = (hx, f, back) => {
    const L = ik(hx, hipY, f[0], f[1] - 12, 212, 200, -1);
    // shin (skin) + bare foot
    bonyLimb(ctx, [L[1], L[2]], 20, back ? SIL.skinSh : SIL.skin, 5);
    const fx = L[2][0], fy = L[2][1];
    shape(ctx, c => { c.moveTo(fx - 18, fy - 6); c.quadraticCurveTo(fx + 30, fy - 12, fx + 54, fy + 2); c.quadraticCurveTo(fx + 58, fy + 14, fx + 40, fy + 14); c.lineTo(fx - 20, fy + 12); c.closePath(); }, back ? SIL.skinSh : SIL.skin, 4.5);
    ctx.strokeStyle = OL; ctx.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(fx + 30 + k * 6, fy + 2); ctx.lineTo(fx + 32 + k * 6, fy + 13); ctx.stroke(); }
    // trouser leg, rolled & ragged at mid-shin
    const kx = L[1][0], ky = L[1][1];
    const ex = lerp(kx, fx, 0.45), ey = lerp(ky, fy, 0.45);
    tube(ctx, [L[0], [kx, ky], [ex, ey]], 42, back ? SIL.pantsSh : SIL.pants, 5);
    const a = Math.atan2(ey - ky, ex - kx), px = Math.cos(a + Math.PI / 2), py = Math.sin(a + Math.PI / 2);
    shape(ctx, c => { c.moveTo(ex + px * 24, ey + py * 24); for (let i = 0; i <= 6; i++) { const u = 24 - i * 48 / 6; const d = (i % 2) ? 16 : 4; c.lineTo(ex + px * u + Math.cos(a) * d, ey + py * u + Math.sin(a) * d); } c.lineTo(ex - px * 24 - Math.cos(a) * 14, ey - py * 24 - Math.sin(a) * 14); c.lineTo(ex + px * 24 - Math.cos(a) * 14, ey + py * 24 - Math.sin(a) * 14); c.closePath(); }, back ? SIL.pantsSh : SIL.pants, 4);
    // patch on the knee
    if (!back) shape(ctx, c => roundRectPath(c, kx - 14, ky - 30, 28, 26, 4), '#86603a', 3.5);
  };
  leg(-30, fL, true);
  leg(32, fR, false);
  ctx.translate(0, hipY); ctx.rotate(lean);
  const shY = -236;
  // sack on his back (over left shoulder) unless held elsewhere
  const sk = o.sack || { mode: 'shoulder' };
  const sackOnBack = sk.mode === 'shoulder';
  if (sackOnBack) drawSack(ctx, 118, shY - 20, 1.0, { t, bulge: sk.bulge || 0, ang: -0.42, handOut: sk.handOut || 0 });
  // arm targets (relative to shoulder)
  let hL = o.hL || [-40, 300], hR = o.hR || (sackOnBack ? [36, -28] : [60, 290]);
  const sway = Math.sin(t * 1.3) * 6;
  const shL = [-78, shY + 14], shR = [80, shY + 14];
  const armL = ik(shL[0], shL[1], shL[0] + hL[0] + sway, shL[1] + hL[1], o.armLen || 170, o.armLen || 170, 1);
  const armR = ik(shR[0], shR[1], shR[0] + hR[0], shR[1] + hR[1], 150, 150, o.bendR ?? 1);
  const arm = (A, back) => {
    const mx = lerp(A[1][0], A[2][0], 0.12), my = lerp(A[1][1], A[2][1], 0.12);
    bonyLimb(ctx, [A[1], A[2]], 19, back ? SIL.skinSh : SIL.skin, 5);
    tube(ctx, [A[0], A[1], [mx, my]], 42, back ? SIL.shirtSh : SIL.shirt, 5);
    shape(ctx, c => ellipsePath(c, mx, my, 24, 16, Math.atan2(A[2][1] - A[1][1], A[2][0] - A[1][0]) + Math.PI / 2), back ? SIL.shirtSh : '#6e8399', 4.5);
  };
  arm(armR, true);
  // neck
  bonyLimb(ctx, [[0, shY + 8], [2, shY - 56]], 34, SIL.skinSh, 5);
  // torso: torn peasant shirt with ragged hem, rope belt
  const torso = c => {
    c.moveTo(-82, shY + 6); c.quadraticCurveTo(0, shY - 18, 84, shY + 6);
    c.quadraticCurveTo(84, shY + 120, 72, 10);
    const n = 9; for (let i = 0; i <= n; i++) { const x = 72 - i * 144 / n; c.lineTo(x, 10 + ((i % 2) ? 30 : 6) + (i % 3) * 4); }
    c.quadraticCurveTo(-84, shY + 120, -82, shY + 6);
  };
  shape(ctx, torso, SIL.shirt, 6);
  shadeIn(ctx, torso, c => c.rect(30, -300, 100, 360), SIL.shirtSh);
  // collar V with skin
  shape(ctx, c => { c.moveTo(-34, shY - 4); c.lineTo(0, shY + 70); c.lineTo(34, shY - 4); c.closePath(); }, SIL.skinSh, 4.5);
  ctx.strokeStyle = 'rgba(40,46,36,0.8)'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10, shY + 14 + i * 14); ctx.quadraticCurveTo(0, shY + 18 + i * 14, 10, shY + 14 + i * 14); ctx.stroke(); }
  shape(ctx, c => { c.moveTo(-36, shY - 6); c.lineTo(-58, shY + 30); c.lineTo(-10, shY + 40); c.closePath(); }, '#6e8399', 4);
  shape(ctx, c => { c.moveTo(36, shY - 6); c.lineTo(58, shY + 30); c.lineTo(10, shY + 40); c.closePath(); }, '#6e8399', 4);
  for (let i = 0; i < 3; i++) shape(ctx, c => circlePath(c, 4, shY + 92 + i * 34, 5), '#d8d0bc', 3);
  // patch + tear holes
  shape(ctx, c => { c.moveTo(-66, shY + 130); c.lineTo(-24, shY + 124); c.lineTo(-22, shY + 168); c.lineTo(-64, shY + 172); c.closePath(); }, '#7d8f6a', 4);
  ctx.strokeStyle = '#2a2a20'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(-62, shY + 134); ctx.lineTo(-28, shY + 129); ctx.lineTo(-26, shY + 164); ctx.lineTo(-60, shY + 167); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  shape(ctx, c => { c.moveTo(44, shY + 150); c.lineTo(58, shY + 160); c.lineTo(48, shY + 176); c.lineTo(38, shY + 164); c.closePath(); }, '#2b2620', 3);
  // rope belt
  tube(ctx, [[-74, -24], [0, -16], [74, -24]], 12, SIL.rope, 4);
  tube(ctx, [[-20, -18], [-30, 14], [-22, 40]], 7, SIL.rope, 3.5);
  // head
  ctx.save(); ctx.translate(2, shY - 136); ctx.rotate(o.headRot || 0); ctx.scale(1.22, 1.22); silbonHead(ctx, o); ctx.restore();
  // front arm (left of screen = his right)
  arm(armL, false);
  const angOf = A => Math.atan2(A[2][1] - A[1][1], A[2][0] - A[1][0]);
  bonyHand(ctx, armR[2][0], armR[2][1], angOf(armR), 56, SIL.skinSh, null, o.gripR ? 0.4 : 0.7, o.gripR ? 1.4 : 0.4);
  bonyHand(ctx, armL[2][0], armL[2][1], angOf(armL), 58, SIL.skin, null, o.gripL ? 0.4 : 0.75, o.gripL ? 1.4 : 0.45);
  // sack in front (held open, something stuffed into it, then tied)
  if (sk.mode === 'front') {
    const sx = armR[2][0] + 70, sy = armR[2][1] - 10;
    drawSackFront(ctx, sx, sy, 0.95, { t, part: 'back', tie: sk.tie || 0, bulge: sk.bulge || 0 });
    if (o.inside) o.inside(ctx, { handL: armL[2], openY: sy });
    drawSackFront(ctx, sx, sy, 0.95, { t, part: 'front', tie: sk.tie || 0, bulge: sk.bulge || 0 });
    bonyHand(ctx, armR[2][0], armR[2][1], angOf(armR), 56, SIL.skinSh, null, 0.4, 1.4);
  }
  let handPt = ctx.getTransform().transformPoint(new DOMPoint(armL[2][0], armL[2][1]));
  ctx.restore();
  return { handL: handPt };
}
