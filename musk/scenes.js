// ===== backgrounds, shots, subtitles =====
const DUR = 65.5;

// camera around screen centre: zoom z, pan (ox, oy) in screen px
function cam(z, ox = 0, oy = 0, rot = 0) { ctx.translate(W / 2 + ox, H / 2 + oy); ctx.rotate(rot); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); }
function snapIn(lt, d = 0.16, k = 2) { return eback(clamp(lt / d), k); }

// ---------------------------------------------------------------- backgrounds (screen space, oversized)
function wallFloor(wallTop, wallBot, floorY, floorA, floorB) {
  const g = ctx.createLinearGradient(0, -400, 0, floorY); g.addColorStop(0, wallTop); g.addColorStop(1, wallBot);
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, floorY + 600);
  const f = ctx.createLinearGradient(0, floorY, 0, H + 400); f.addColorStop(0, floorA); f.addColorStop(1, floorB);
  ctx.fillStyle = f; ctx.fillRect(-600, floorY, W + 1200, H + 1000);
  LW = 1; ink(8); ctx.beginPath(); ctx.moveTo(-600, floorY); ctx.lineTo(W + 600, floorY); ctx.stroke();
}
function windowSky(x, y, w, h, t, opt = {}) {
  LW = 1;
  rrect(x - 16, y - 16, w + 32, h + 32, 14); fs(opt.frame || '#ffffff', 8);
  ctx.save(); rrect(x, y, w, h, 6); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, opt.night ? '#0d1440' : '#5cc2ff'); g.addColorStop(1, opt.night ? '#2a2f7a' : '#c4ecff');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (opt.night) { const r = rng(4); for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,255,220,${0.5 + 0.5 * Math.sin(t * 2 + i)})`; ctx.fillRect(x + r() * w, y + r() * h, 3, 3); } ell(x + w * 0.7, y + h * 0.3, 40, 40); ctx.fillStyle = '#fff3c4'; ctx.fill(); }
  else for (let i = 0; i < 3; i++) { const cx = x + ((i * 170 + t * 30) % (w + 200)) - 100, cy = y + 60 + i * 90; ctx.fillStyle = '#fff'; ell(cx, cy, 60, 26); ctx.fill(); ell(cx + 40, cy - 14, 40, 26); ctx.fill(); }
  if (opt.inside) opt.inside();
  ctx.restore();
  ink(8); ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.strokeStyle = opt.frame || '#fff'; ctx.lineWidth = 14; ctx.stroke();
  ink(6); ctx.strokeRect(x, y, w, h);
}
function hospitalBG(t) {
  wallFloor('#d4f5ec', '#a8e4d6', 1250, '#e8eef6', '#c9d3e3');
  LW = 1; ctx.fillStyle = '#86d0bf'; ctx.fillRect(-600, 1080, W + 1200, 40);
  ink(4, 'rgba(0,0,0,0.12)'); for (let x = -600; x < W + 600; x += 160) { ctx.beginPath(); ctx.moveTo(x, 1250); ctx.lineTo(x - 120, H + 400); ctx.stroke(); }
  windowSky(640, 230, 330, 380, t);
  // heart monitor
  rrect(60, 380, 230, 170, 18); fs('#3a4a66', 8); rrect(78, 398, 194, 120, 8); fs('#0c2a1c', 6);
  ctx.save(); rrect(78, 398, 194, 120, 8); ctx.clip(); ctx.strokeStyle = '#4dff8a'; ctx.lineWidth = 5; ctx.beginPath();
  for (let i = 0; i <= 60; i++) { const x = 78 + i * 3.3; const ph = (i / 60 * 2 + t * 1.2) % 1; const y = 460 - (ph > 0.45 && ph < 0.5 ? 40 : ph > 0.5 && ph < 0.55 ? -25 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
  limb([175, 550], [175, 1240], 0, 14, '#9aa6bb', 5);
  // clock
  ell(470, 240, 62, 62); fs('#fff', 8); ink(7); ctx.beginPath(); ctx.moveTo(470, 240); ctx.lineTo(470 + Math.cos(t - 1.6) * 40, 240 + Math.sin(t - 1.6) * 40); ctx.moveTo(470, 240); ctx.lineTo(500, 252); ctx.stroke();
}
function rocketCrib(x, y, s, t, shakeAmt = 0) {
  ctx.save(); ctx.translate(x + Math.sin(t * 60) * shakeAmt * 6, y); ctx.scale(s, s); autoLW();
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * 190, -60); ctx.quadraticCurveTo(sg * 280, 0, sg * 260, 90); ctx.lineTo(sg * 170, 50); ctx.closePath(); fs('#ff4d4d', 9); }
  rrect(-220, -120, 440, 190, 90); fs('#f4f6fb', 10);
  ctx.save(); rrect(-220, -120, 440, 190, 90); ctx.clip(); ctx.fillStyle = '#ff4d4d'; ctx.fillRect(160, -140, 100, 240); ctx.restore();
  rrect(-220, -120, 440, 190, 90); ink(10); ctx.stroke();
  ell(-120, -20, 26, 26); fs('#9fdcff', 7); ell(0, -20, 26, 26); fs('#9fdcff', 7); ell(120, -20, 26, 26); fs('#9fdcff', 7);
  for (const lx of [-150, 150]) { limb([lx, 60], [lx, 170], 0, 16, '#9aa6bb', 6); ell(lx, 178, 20, 10); fs('#555', 5); }
  ctx.restore();
}
function nurseryBG(t) {
  wallFloor('#fff4cf', '#ffe3a1', 1300, '#f2cf96', '#d9ae6c');
  LW = 1; ink(4, '#a8774a'); ctx.beginPath(); ctx.moveTo(-600, 180); ctx.quadraticCurveTo(W / 2, 330, W + 600, 180); ctx.stroke();
  const cols = ['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c'];
  for (let i = 0; i < 12; i++) { const x = -200 + i * 130, y = 180 + Math.sin((x + 600) / (W + 1200) * Math.PI) * 112; poly([[x, y], [x + 70, y + 5], [x + 35, y + 85]]); fs(cols[i % 4], 5); }
}
function bassinet(x, y, s, col = '#cfe8ff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW();
  ctx.beginPath(); ctx.moveTo(-170, -60); ctx.lineTo(170, -60); ctx.lineTo(140, 90); ctx.lineTo(-140, 90); ctx.closePath(); fs(col, 9);
  for (const lx of [-120, 120]) { limb([lx, 90], [lx * 1.1, 260], 0, 14, '#c9b49a', 6); }
  ctx.restore();
}
function kidsRoomBG(t, rocketFly = true) {
  wallFloor('#9fdcff', '#6fc3f5', 1300, '#e0a467', '#b97a42');
  LW = 1; const r = rng(8);
  for (let i = 0; i < 26; i++) { const x = -400 + r() * (W + 800), y = -300 + r() * 1500; star4(x, y, 14 + r() * 10, 'rgba(255,255,255,0.55)'); }
  ink(4, 'rgba(0,0,0,0.15)'); for (let y = 1360; y < H + 400; y += 90) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(W + 600, y); ctx.stroke(); }
  windowSky(620, 220, 360, 420, t, { frame: '#ffe14a', inside: () => { if (rocketFly) { const ph = (t * 0.25) % 1; rocket(640 + ph * 420, 700 - ph * 700, 0.28, { t, flame: 1, rot: 0.5 }); } } });
  // shelf with planets
  rrect(40, 560, 340, 24, 6); fs('#c98a4a', 6);
  mars(110, 510, 44, t, { w: 6 }); ell(230, 515, 40, 40); fs('#4dabf7', 6); ell(330, 520, 34, 34); fs('#ffd43b', 6);
}
function bedroomBG(t) {
  wallFloor('#1c2560', '#2e3a86', 1350, '#3a2d6a', '#241b48');
  LW = 1; const r = rng(3);
  for (let i = 0; i < 18; i++) { const x = r() * W, y = 100 + r() * 900; star4(x, y, 16 + r() * 10, `rgba(255,240,120,${0.4 + 0.4 * Math.sin(t * 2 + i)})`); }
  windowSky(80, 220, 300, 360, t, { night: true, frame: '#8a7ad6' });
}
function schoolBG(t, pan = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 1200); g.addColorStop(0, '#4fb4ff'); g.addColorStop(1, '#c8efff');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, 2000);
  LW = 1; ell(880 - pan * 0.1, 260, 90, 90); ctx.fillStyle = '#ffe14a'; ctx.fill(); glow(880 - pan * 0.1, 260, 200, 'rgba(255,230,80,A)', 0.5);
  for (let i = 0; i < 4; i++) { const cx = ((i * 380 + t * 25 - pan * 0.2) % 1700) - 300, cy = 160 + (i % 2) * 120; ctx.fillStyle = '#fff'; ell(cx, cy, 90, 38); ctx.fill(); ell(cx + 60, cy - 22, 60, 40); ctx.fill(); ell(cx - 50, cy - 10, 50, 30); ctx.fill(); }
  ctx.save(); ctx.translate(-pan * 0.5, 0);
  // school building
  const bx = 160, by = 560, bw = 760, bh = 620;
  poly([[bx - 30, by], [bx + bw / 2, by - 170], [bx + bw + 30, by]]); fs('#e8553e', 9);
  rrect(bx, by, bw, bh, 8); fs('#ffb347', 9);
  rrect(bx + bw / 2 - 170, by - 120, 340, 90, 14); fs('#fff', 8);
  setFont(66, FONT_B, 900); ctx.fillStyle = '#e8553e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ШКОЛА', bx + bw / 2, by - 72);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { if (j === 1 && (i === 1 || i === 2)) continue; rrect(bx + 50 + i * 180, by + 70 + j * 230, 120, 140, 8); fs('#9fdcff', 7); }
  rrect(bx + bw / 2 - 90, by + bh - 250, 180, 250, 10); fs('#a0522d', 8); ell(bx + bw / 2 + 55, by + bh - 120, 10, 10); fs('#ffe14a', 4);
  for (const tx of [-60, 1110]) { limb([tx, 1250], [tx, 980], 0, 40, '#8b5a2b', 7); for (const [dx, dy, rr] of [[0, -120, 130], [-80, -40, 100], [80, -40, 100]]) { ell(tx + dx, 980 + dy, rr, rr * 0.9); fs('#4cc35a', 8); } }
  ctx.restore();
  ctx.fillStyle = '#7ed957'; ctx.fillRect(-600, 1180, W + 1200, 1200); ink(8); ctx.beginPath(); ctx.moveTo(-600, 1180); ctx.lineTo(W + 600, 1180); ctx.stroke();
  ctx.fillStyle = '#e9d7b0'; poly([[440 - pan * 0.5, 1180], [640 - pan * 0.5, 1180], [900, H + 400], [180, H + 400]]); fs('#e9d7b0', 7);
}
function classroomBG(t) {
  wallFloor('#ffe9bd', '#ffd894', 1250, '#c98f55', '#a26c38');
  LW = 1; rrect(70, 200, 940, 470, 12); fs('#a0522d', 9); rrect(95, 225, 890, 420, 6); fs('#2f6b4f', 6);
  setFont(54, FONT_B, 700); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('1 сентября', 140, 300); ctx.fillText('Классная работа', 140, 380);
  ink(5, 'rgba(255,255,255,0.7)'); ctx.beginPath(); ctx.moveTo(640, 520); ctx.lineTo(900, 520); ctx.moveTo(660, 560); ctx.lineTo(860, 560); ctx.stroke();
}
function teacherDesk(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW(); rrect(-260, -40, 520, 60, 10); fs('#b8743a', 9); rrect(-240, 20, 480, 240, 6); fs('#9a5f2c', 9); ctx.restore(); }
function pupilDesk(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW(); rrect(-170, -30, 340, 40, 8); fs('#d9a066', 8); limb([-140, 10], [-140, 190], 0, 16, '#666', 6); limb([140, 10], [140, 190], 0, 16, '#666', 6); ctx.restore(); }
function teenRoomBG(t) {
  wallFloor('#7a5cd6', '#5a3fb0', 1350, '#3b2d6b', '#2a1f4f');
  LW = 1; rrect(60, 240, 220, 300, 10); fs('#ffe14a', 8); rocket(170, 500, 0.42, { t });
  rrect(800, 260, 220, 280, 10); fs('#1c2560', 8); mars(910, 400, 70, t, { w: 6 });
}
function hallBG(t, doorOpen = 1, inside) {
  wallFloor('#ffdba8', '#f4c27e', 1350, '#c98f55', '#a26c38');
  LW = 1;
  const dx = 270, dy = 300, dw = 540, dh = 1050;
  rrect(dx - 34, dy - 34, dw + 68, dh + 34, 10); fs('#fff6e8', 9);
  ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
  const g = ctx.createLinearGradient(0, dy, 0, dy + dh); g.addColorStop(0, '#4fb4ff'); g.addColorStop(0.6, '#c8efff'); g.addColorStop(0.6, '#7ed957'); g.addColorStop(1, '#5cbf45');
  ctx.fillStyle = g; ctx.fillRect(dx, dy, dw, dh);
  ell(dx + dw * 0.8, dy + 140, 60, 60); ctx.fillStyle = '#ffe14a'; ctx.fill();
  if (inside) inside();
  ctx.restore();
  ink(8); ctx.strokeRect(dx, dy, dw, dh);
  // open door leaf (perspective)
  const ow = dw * (1 - doorOpen * 0.82);
  poly([[dx, dy], [dx + ow, dy + 40 * doorOpen], [dx + ow, dy + dh - 40 * doorOpen], [dx, dy + dh]]); fs('#b5652e', 9);
  ell(dx + ow - 30, dy + dh / 2, 12, 12); fs('#ffe14a', 5);
}
function launchBG(t, rise = 0) {
  const g = ctx.createLinearGradient(0, -400, 0, 1500); g.addColorStop(0, '#2b2e7a'); g.addColorStop(0.55, '#ff7a59'); g.addColorStop(1, '#ffd27a');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, 2200);
  ell(200, 1100, 160, 160); ctx.fillStyle = 'rgba(255,240,180,0.9)'; ctx.fill();
  ctx.fillStyle = '#d98c4a'; ctx.fillRect(-600, 1350, W + 1200, 1200); LW = 1; ink(8); ctx.beginPath(); ctx.moveTo(-600, 1350); ctx.lineTo(W + 600, 1350); ctx.stroke();
  ctx.fillStyle = '#b8703a'; for (const [x, w] of [[-100, 300], [700, 500]]) { ell(x + w / 2, 1352, w / 2, 40); ctx.fill(); }
}
function spaceBG(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0b2a'); g.addColorStop(1, '#2a1650');
  ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  const r = rng(12); for (let i = 0; i < 140; i++) { const x = -300 + r() * (W + 600), y = -300 + r() * (H + 600), s = 1 + r() * 3; ctx.fillStyle = `rgba(255,255,240,${0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + r() * 2) + i))})`; ctx.fillRect(x, y, s, s); }
}
function radial(cx, cy, a, b, t, n = 22) { radialBG(cx, cy, a, b, n, t * 0.4, { glow: 'rgba(255,255,255,0.4)', edge: 'rgba(0,0,0,0.35)' }); }

// teddy bear & ball for the "instead of toys" gag
function teddy(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW();
  for (const sx of [-1, 1]) { ell(sx * 62, -170, 30, 30); fs('#c98a4a', 8); }
  ell(0, -60, 80, 90); fs('#c98a4a', 9); ell(0, -140, 70, 62); fs('#c98a4a', 9);
  ell(0, -125, 28, 20); fs('#f0c896', 6); ell(-24, -152, 7, 9); ctx.fillStyle = INK; ctx.fill(); ell(24, -152, 7, 9); ctx.fill(); ell(0, -132, 9, 6); ctx.fill();
  ctx.restore();
}
function ball(x, y, r) { LW = 1; ell(x, y, r, r); fs('#ff6b6b', 8); ctx.save(); ell(x, y, r, r); ctx.clip(); ctx.fillStyle = '#ffe14a'; ctx.fillRect(x - r, y - r * 0.25, r * 2, r * 0.5); ctx.restore(); ell(x, y, r, r); ink(8); ctx.stroke(); }
function warnSign(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); LW = 1;
  poly([[0, -190], [200, 150], [-200, 150]]); ctx.lineJoin = 'round'; fs('#ffd43b', 14);
  outlinedText('!', 0, 30, 230, INK, { stroke: 0 });
  ctx.restore();
}
function ageBadge(lt, text, x = 540, y = 330) { badge(x, y, text, popScale(lt, 0.02, 99, 0.2, 0.1), '#ff3d6e', -0.06, 92); }

// ---------------------------------------------------------------- subtitles
const SUBCOL = { y: '#ffe14a', c: '#5ce1ff', o: '#ff9a3d', m: '#ff6ad5', r: '#ff4d4d', g: '#6dff7a' };
let SUB_Y = 1420;
function drawSubs(t) {
  const ch = (window.SUBS || []).find(c => t >= c.a && t < c.b);
  if (!ch) return;
  const size0 = 80; let size = size0;
  setFont(size, FONT_B, 900);
  const words = ch.w.map(w => w[0]);
  let sp = size * 0.55;
  let widths = words.map(w => ctx.measureText(w).width);
  let total = widths.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const maxW = 920;
  let lines = [[0, words.length]];
  if (total > maxW) {
    if (words.length > 1) { // split into two balanced lines
      let best = 1, bestD = 1e9;
      for (let k = 1; k < words.length; k++) { const a = widths.slice(0, k).reduce((x, y) => x + y, 0), b = widths.slice(k).reduce((x, y) => x + y, 0); const d = Math.max(a, b); if (d < bestD) { bestD = d; best = k; } }
      lines = [[0, best], [best, words.length]];
      const wmax = Math.max(...lines.map(([i, j]) => widths.slice(i, j).reduce((x, y) => x + y, 0) + sp * (j - i - 1)));
      if (wmax > maxW) size = size0 * maxW / wmax;
    } else size = size0 * maxW / total;
  }
  setFont(size, FONT_B, 900); widths = words.map(w => ctx.measureText(w).width);
  sp = size * 0.55;
  const pop = eback(clamp((t - ch.a) / 0.12), 2.2);
  ctx.save(); ctx.translate(W / 2, SUB_Y); ctx.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const lh = size * 1.12;
  lines.forEach(([i0, i1], li) => {
    const lw = widths.slice(i0, i1).reduce((x, y) => x + y, 0) + sp * (i1 - i0 - 1);
    let x = -lw / 2; const y = (li - (lines.length - 1) / 2) * lh;
    for (let i = i0; i < i1; i++) {
      const [w, a, b, key] = ch.w[i];
      const active = t >= a - 0.02 && t < b + 0.05;
      const sc = active ? 1.06 : 1;
      const said = t >= a - 0.02;
      ctx.save(); ctx.translate(x + widths[i] / 2, y); ctx.scale(sc, sc);
      ctx.strokeStyle = INK; ctx.lineWidth = size * 0.22; ctx.strokeText(w, -widths[i] / 2, 0);
      ctx.fillStyle = key ? SUBCOL[key] : '#ffffff';
      if (!said) ctx.globalAlpha = 0.92;
      ctx.fillText(w, -widths[i] / 2, 0);
      ctx.restore();
      x += widths[i] + sp;
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------- shots
const SHOTS = [];
function shot(a, b, fn, opt = {}) { SHOTS.push({ a, b, fn, subY: 1420, tr: 'cut', ...opt }); }

// ===== SCENE 1: BIRTH =====
// A1 0–1.55: hook — baby pops out of the rocket crib
shot(0, 1.55, (t, lt) => {
  const z = lerp(1.25, 1.45, lt / 1.55) + 0.15 * (1 - snapIn(lt, 0.25));
  ctx.save(); cam(z, 0, 120);
  hospitalBG(t);
  rocketCrib(540, 1200, 1.15, t, lt < 0.4 ? 1 : 0.2);
  const pop = eback(clamp((lt - 0.08) / 0.3), 3);
  drawBaby({ x: 540, y: 1150 - 60 * pop, s: 1.05, sq: 1 + 0.25 * Math.sin(clamp(lt / 0.35) * Math.PI), t, eyes: lt > 0.5 ? 1 : 0.1, happy: lt < 0.5, mouth: lt > 0.5 ? 'open' : 'smile', open: 0.4, sparkle: lt > 0.6 ? 1 : 0, boing: Math.sin(lt * 20) * 0.3 * Math.exp(-lt * 3) });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = clamp(1 - lt / 0.6); speedLines(540, 800, t, { n: 60, r0: 420 }); ctx.restore();
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + t, r = 330 + 30 * Math.sin(t * 5 + i); star4(540 + Math.cos(a) * r, 780 + Math.sin(a) * r * 0.8, 26 * popScale(lt, 0.2 + i * 0.05, 9), '#fff36a'); }
  flash(0.8 * (1 - seg(lt, 0, 0.12)));
}, { subY: 1520 });

// A2 1.55–3.45: Elon leans in, thumbs up; pixel sunglasses drop on the baby
shot(1.55, 3.45, (t, lt) => {
  const slide = eout(clamp(lt / 0.3));
  ctx.save(); cam(1.12, 0, 60);
  hospitalBG(t);
  rocketCrib(330, 1290, 0.95, t);
  drawBaby({ x: 330, y: 1240, s: 0.95, t, mouth: 'smile', pup: [0.8, -0.2] });
  // pixel sunglasses meme
  const g = clamp((lt - 1.0) / 0.4);
  if (lt > 1.0) { ctx.save(); ctx.translate(330, lerp(400, 1035, eout(g))); const px = 13; ctx.fillStyle = INK;
    const rows = ['XXXXXXXXXXXXXXXX', ' XXXXX XXXXX ', ' XXXX   XXXX ']; rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'X') ctx.fillRect((i - 8) * px, j * px, px, px); });
    ctx.fillStyle = '#fff'; ctx.fillRect(-5 * px, px, px, px); ctx.fillRect(2 * px, px, px, px); ctx.restore(); }
  drawPerson({ who: 'elon', age: 'adult', x: lerp(1400, 790, slide), y: 1700, s: 1.05, t, arms: 'thumbs', armsL: 'thumbs', mouth: 'grin', pup: [-0.6, 0.2], rot: -0.08 * slide, brow: 0.4, sparkle: lt > 0.4 ? 1 : 0 });
  ctx.restore();
  if (lt < 0.3) { ctx.save(); ctx.globalAlpha = 0.7; for (let i = 0; i < 12; i++) { const y = 200 + i * 140; ctx.fillStyle = '#fff'; ctx.fillRect(lerp(1200, 500, slide) + (i % 3) * 60, y, 380, 10); } ctx.restore(); }
  for (let i = 0; i < 4; i++) star4(860 + Math.cos(t * 3 + i * 1.6) * 260, 640 + Math.sin(t * 3 + i * 1.6) * 160, 22, '#fff');
});

// A3 3.45–6.0: wide room — mom in bed surprised, nurse, crib "launches"
shot(3.45, 6.0, (t, lt) => {
  ctx.save(); cam(lerp(1.0, 1.08, lt / 2.55), lerp(40, -40, ease(lt / 2.55)), 0);
  hospitalBG(t);
  // hospital bed with mom
  ctx.save(); LW = 1; rrect(40, 1080, 420, 70, 16); fs('#ffffff', 8); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-600, -600, 1200, 1800); ctx.clip();
  drawPerson({ who: 'mom', age: 'woman', x: 230, y: 1560, s: 0.9, t, arms: 'cheek', mouth: lt > 1.4 ? 'shock' : 'smile', pup: [1, 0.2], brow: lt > 1.4 ? 0.8 : 0.2, blush: 0.5 });
  ctx.restore();
  LW = 1; ctx.beginPath(); ctx.moveTo(-40, 1180); ctx.quadraticCurveTo(230, 1120, 500, 1180); ctx.lineTo(500, 1420); ctx.lineTo(-40, 1420); ctx.closePath(); fs('#cfe3ff', 9);
  ink(5, '#9fbbe6'); ctx.beginPath(); ctx.moveTo(60, 1230); ctx.quadraticCurveTo(200, 1260, 420, 1220); ctx.stroke();
  rrect(-40, 1400, 560, 60, 10); fs('#9aa6bb', 8); for (const lx of [20, 440]) { limb([lx, 1460], [lx, 1600], 0, 16, '#9aa6bb', 6); }
  const shakeAmt = lt > 1.4 ? 1 : 0;
  rocketCrib(760, 1300, 0.85, t, shakeAmt);
  drawBaby({ x: 760 + Math.sin(t * 60) * shakeAmt * 5, y: 1250, s: 0.8, t, mouth: lt > 1.4 ? 'grin' : 'smile', happy: lt > 1.4 });
  if (lt > 1.4) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < 5; i++) { const ph = (t * 2 + i / 5) % 1; ell(760 + (i - 2) * 60, 1480 + ph * 120, 50 + ph * 60, 40 + ph * 40); ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - ph)})`; ctx.fill(); } ctx.restore(); }
  drawPerson({ who: 'nurse', age: 'woman', x: 1010, y: 1640, s: 0.82, t, arms: 'hold', mouth: lt > 1.4 ? 'o' : 'smile', pup: [-1, 0.3], holdR: (x, y) => { LW = 1; rrect(x - 70, y - 90, 120, 160, 8); fs('#d9a066', 7); rrect(x - 58, y - 70, 96, 128, 4); ctx.fillStyle = '#fff'; ctx.fill(); } });
  ctx.restore();
  uiWindow(560, 440, 760, 230, 'КРОВАТКА-РАКЕТА v2.0', popScale(lt, 0.3, 2.5, 0.2, 0.12), () => {
    setFont(44, FONT_B, 900); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const n = Math.max(0, 3 - Math.floor((lt - 0.5) / 0.35)); ctx.fillText(n > 0 ? `ЗАПУСК ЧЕРЕЗ ${n}…` : 'ПОЕХАЛИ!', 0, 20);
  }, { bar: '#ff4d4d' });
}, { tr: 'whip' });

// A4 6.0–10.0: other babies get normal names
shot(6.0, 10.0, (t, lt) => {
  ctx.save(); cam(lerp(1.22, 1.3, lt / 4), lerp(50, -50, ease(lt / 4)), 60);
  nurseryBG(t);
  const babies = [[230, '#9fd0ff', '#4dabf7', 'АРТЁМ', 2.06], [540, null, null, null, 0], [850, '#ffc9de', '#ff8ab8', 'МАКСИМ', 3.0]];
  babies.forEach(([x, bl, cap, name, at], i) => {
    bassinet(x, 1150, 1.0, i === 1 ? '#e2e8ff' : '#fff3f8');
    if (i === 1) drawBaby({ x, y: 1110, s: 0.95, t, mouth: lt > 3.4 ? 'o' : 'smile', pup: [Math.sin(t * 2) * 0.8, 0], brow: lt > 3.4 ? 0.8 : 0 });
    else drawBaby({ x, y: 1110, s: 0.92, t, hero: false, blanket: bl, cap, mouth: 'smile', happy: lt > at, pup: [0, 0] });
    if (name) nameTag(x, 700 + Math.sin(t * 3 + i) * 6, popScale(lt, at, 9, 0.2) * 0.95, name, i ? '#ffd6e7' : '#d6ecff', (i - 1) * 0.08);
  });
  if (lt > 3.4) nameTag(540, 700, popScale(lt, 3.4, 9, 0.2) * 0.95, '???', '#fff36a', 0.05);
  ctx.restore();
}, { tr: 'whip' });

// A5 10.0–12.1: Elon lifts the baby (spotlight, drum roll)
shot(10.0, 12.1, (t, lt) => {
  radial(540, 620, '#ff9a3d', '#ffc94d', t, 24);
  ctx.save(); cam(lerp(1.0, 1.1, ease(lt / 2.1)), 0, 40);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(540, 420, 520, 'rgba(255,255,220,A)', 0.8); ctx.restore();
  const lift = eout(clamp(lt / 0.5));
  drawPerson({ who: 'elon', age: 'adult', x: 540, y: 2020, s: 1.1, t, arms: 'lift', mouth: 'grin', pup: [0, -1], brow: 0.5 });
  drawBaby({ x: 540, y: lerp(1150, 610, lift), s: 0.95, t, mouth: 'o', pup: [0, 1], brow: 0.6 });
  ctx.restore();
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + t * 1.5; star4(540 + Math.cos(a) * 330, 600 + Math.sin(a) * 140, 30, '#fff'); }
}, { subY: 1500, tr: 'flash' });

// A6 12.1–14.3: X Æ A-Xii slams in, shocked mom & fainting nurse
shot(12.1, 14.3, (t, lt) => {
  radial(540, 700, '#c2185b', '#ff4fa0', t, 20);
  const parts = [['X', 0.03, 250], ['Æ', 0.45, 470], ['A-Xii', 0.8, 700]];
  let shk = 0; parts.forEach(([, a]) => { if (lt > a) shk = Math.max(shk, 30 * Math.exp(-(lt - a) * 7)); });
  const sh = shakeV(t, shk);
  ctx.save(); ctx.translate(sh[0], sh[1]);
  parts.forEach(([txt, a, dx]) => {
    if (lt < a) return; const k = eback(clamp((lt - a) / 0.18), 2.4), sc = lerp(3, 1, clamp((lt - a) / 0.12));
    ctx.save(); ctx.translate(540, dx); ctx.scale(sc * (0.6 + 0.4 * k), sc * (0.6 + 0.4 * k)); ctx.rotate((txt.length % 2 ? -1 : 1) * 0.05);
    outlinedText(txt, 0, 0, txt.length > 2 ? 170 : 200, '#ffffff', { fam: FONT_MONO, weight: 400, stroke: 16, shadow: '#5a0030' });
    ctx.restore();
  });
  ctx.restore();
  // reactions
  drawPerson({ who: 'mom', age: 'woman', x: 290, y: 2330, s: 1.15, t, arms: 'cheek', mouth: 'shock', open: 0.8, eyes: 1, pupR: 0.7, brow: 1, sweat: 1, pup: [0.6, -0.6] });
  const faint = eout(seg(lt, 1.2, 1.7));
  drawPerson({ who: 'nurse', age: 'woman', x: 770, y: 2330 + faint * 60, s: 1.05, rot: faint * 0.2, t, arms: 'up', mouth: 'shock', open: 0.5, eyes: faint > 0.5 ? 0.05 : 1, brow: 1, pup: [-0.6, -0.6] });
  flash(0.7 * (1 - seg(lt, 0, 0.1)));
}, { subY: 950 });

// A7 14.3–16.82: "not a password to a secret base"
shot(14.3, 16.82, (t, lt) => {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16202e'); g.addColorStop(1, '#2c3e55'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // vault door
  ctx.save(); ctx.translate(540, 1020); ctx.rotate(t * 0.15); LW = 1.2;
  ell(0, 0, 430, 430); fs('#7d8aa0', 12); ell(0, 0, 360, 360); fs('#97a4ba', 10);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ell(Math.cos(a) * 395, Math.sin(a) * 395, 18, 18); fs('#5a6680', 6); }
  ink(26, '#5a6680'); ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(200, 0); ctx.moveTo(0, -200); ctx.lineTo(0, 200); ctx.stroke();
  ell(0, 0, 80, 80); fs('#5a6680', 10);
  ctx.restore();
  setFont(46, FONT_MONO, 400); outlinedText('СЕКРЕТНАЯ БАЗА', 540, 480, 56, '#ffe14a', { fam: FONT_MONO, weight: 400, stroke: 9 });
  const typed = 'X Æ A-Xii'.slice(0, Math.floor(clamp((lt - 0.25) / 0.6) * 9));
  const wrong = lt > 0.95;
  const sh = wrong && lt < 1.4 ? shakeV(t, 18) : [0, 0];
  uiWindow(540 + sh[0], 1020, 820, 330, 'ВХОД', popScale(lt, 0.05, 9, 0.2), () => {
    setFont(40, FONT_B, 700); ctx.fillStyle = '#56607a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('Пароль:', -360, -40);
    rrect(-200, -80, 560, 80, 12); fs(wrong ? '#ffe0e0' : '#f2f5ff', 6);
    setFont(52, FONT_B, 900); ctx.fillStyle = INK; ctx.fillText(typed + (Math.floor(t * 4) % 2 && !wrong ? '|' : ''), -180, -38);
    if (wrong) { setFont(40, FONT_B, 900); ctx.fillStyle = '#e8203a'; ctx.textAlign = 'center'; ctx.fillText('Это не пароль. Это имя.', 0, 60); }
  }, { bar: '#3a4a66' });
  stamp(540, 1380, 'НЕ ПАРОЛЬ', popScale(lt, 0.95, 9, 0.15) * 1.0, '#ff3d3d', -0.12, 74);
}, { subY: 1560, tr: 'whip' });

// A8 16.82–19.07: birth certificate + OFFICIAL stamp
shot(16.82, 19.07, (t, lt) => {
  radial(540, 900, '#2f9e5b', '#5fd38d', t, 20);
  const k = snapIn(lt, 0.2, 1.8);
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.04 + Math.sin(t * 1.5) * 0.01); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); LW = 1.2;
  rrect(-390, -520, 780, 1040, 18); fs('#fff8e6', 10);
  rrect(-350, -480, 700, 960, 10); ink(5, '#c9a45a'); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  setFont(44, FONT_B, 900); ctx.fillStyle = '#8a5a1a'; ctx.fillText('СВИДЕТЕЛЬСТВО', 0, -400); ctx.fillText('О РОЖДЕНИИ', 0, -345);
  setFont(36, FONT_B, 700); ctx.fillStyle = '#56607a'; ctx.textAlign = 'left';
  ctx.fillText('Имя:', -300, -230); ctx.fillText('Отец:', -300, -60); ctx.fillText('Рост:', -300, 60);
  setFont(76, FONT_MONO, 400); ctx.fillStyle = INK; ctx.fillText('X Æ A-Xii', -300, -150);
  setFont(46, FONT_B, 900); ctx.fillText('Илон', -160, -60); ctx.fillText('как ракета', -160, 60);
  ink(4, '#c9a45a'); for (const yy of [-110, -30, 90]) { ctx.beginPath(); ctx.moveTo(-300, yy); ctx.lineTo(300, yy); ctx.stroke(); }
  ctx.restore();
  stamp(560, 1150, 'ОФИЦИАЛЬНО', popScale(lt, 1.38, 9, 0.14), '#e8203a', -0.18, 78);
  // baby peeking
  drawBaby({ x: 900, y: 2000 - 240 * eout(seg(lt, 0.3, 0.7)), s: 0.9, t, mouth: lt > 1.4 ? 'o' : 'smile', pup: [-0.8, -0.6], brow: 0.7 });
  if (lt > 1.6) outlinedText('?', 1000, 1470 - Math.sin(t * 6) * 10, 110, '#ffe14a', { stroke: 10 });
  flash(0.5 * (1 - seg(lt, 0, 0.1)));
}, { subY: 1420 });

// ===== SCENE 2: CHILDHOOD =====
// B1 19.07–20.5: "3 ГОДА"
shot(19.07, 20.5, (t, lt) => {
  ctx.save(); cam(lerp(1.3, 1.05, eout(lt / 0.5)), 0, 0);
  kidsRoomBG(t);
  LW = 1; rrect(380, 1210, 320, 150, 14); fs('#ff6b6b', 9); setFont(70, FONT_MONO, 400); outlinedText('ABC', 540, 1285, 64, '#ffe14a', { fam: FONT_MONO, weight: 400, stroke: 7 });
  drawPerson({ who: 'hero', age: 'toddler', x: 540, y: 1215, s: 1.7, t, arms: 'hips', mouth: 'smug', brow: -0.1, browR: 0.6, pup: [0.3, 0], jump: Math.max(0, Math.sin(clamp(lt / 0.4) * Math.PI)) * 80 });
  ctx.restore();
  ageBadge(lt, '3 ГОДА', 540, 300);
}, { tr: 'flash' });

// B2 20.5–24.62: rockets, AI, electric cars
shot(20.5, 24.62, (t, lt) => {
  ctx.save(); cam(1.0 + 0.04 * Math.sin(lt * 1.2), Math.sin(lt * 0.8) * 20, 0);
  kidsRoomBG(t);
  // small chalkboard
  LW = 1; rrect(80, 760, 430, 330, 12); fs('#a0522d', 8); rrect(100, 780, 390, 290, 6); fs('#2f6b4f', 6);
  ink(5, 'rgba(255,255,255,0.85)'); ctx.beginPath(); ctx.moveTo(140, 1000); ctx.lineTo(300, 830); ctx.lineTo(450, 1000); ctx.stroke();
  setFont(40, FONT_B, 700); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('E = mc²', 130, 1040); ctx.fillText('v = ?', 340, 900);
  limb([180, 1090], [160, 1300], 0, 14, '#a0522d', 5); limb([420, 1090], [440, 1300], 0, 14, '#a0522d', 5);
  drawPerson({ who: 'hero', age: 'toddler', x: 720, y: 1480, s: 1.4, t, arms: 'point', mouth: 'open', open: 0.3 + 0.3 * Math.abs(Math.sin(t * 8)), brow: 0.3, pup: [-0.6, -0.2], flip: -1 });
  ctx.restore();
  const items = [[0.62, 220, 330, (sc) => rocket(0, 120, 0.36 * sc, { t, flame: 1 })], [1.42, 540, 250, (sc) => robotHead(0, 0, 0.9 * sc, t)], [2.76, 860, 360, (sc) => toyCar(0, 60, 0.75 * sc, '#e8343c', t)]];
  items.forEach(([at, x, y, fn], i) => {
    const sc = popScale(lt, at, 99, 0.2);
    if (sc <= 0) return;
    ctx.save(); ctx.translate(x, y + Math.sin(t * 3 + i) * 10); LW = 1; ell(0, 0, 150 * sc, 150 * sc); fs('rgba(255,255,255,0.85)', 8); fn(sc); ctx.restore();
    arrow(720, 760, x + (x < 500 ? 70 : x > 600 ? -40 : 0), y + 165, clamp((lt - at) / 0.25), ['#ff4d4d', '#5ce1ff', '#ffe14a'][i], 18);
  });
}, { subY: 1580 });

// B3 24.62–27.86: no regular toys — mini electric cars
shot(24.62, 27.86, (t, lt) => {
  ctx.save(); cam(1.05, 0, 0);
  kidsRoomBG(t);
  const out = seg(lt, 0.95, 1.25);
  teddy(260 - out * 600, 1320, 1.5); ball(470 - out * 700, 1400, 70);
  if (lt > 0.8 && lt < 1.3) { stamp(360, 1180, 'СКУЧНО', popScale(lt, 0.8, 1.3, 0.1, 0.1), '#e8203a', -0.15, 70); }
  drawPerson({ who: 'hero', age: 'toddler', x: 620, y: 1420, s: 1.45, t, arms: 'cheer', mouth: lt > 1.5 ? 'open' : 'smile', open: 0.5, happyEyes: lt > 1.5, brow: 0,
    holdR: (x, y) => rocket(x + 10, y + 40, 0.22, { t, rot: 0.2 }) });
  // cars zooming around
  const cars = [['#e8343c', 1.2, 1.0], ['#f4f6fb', 1.55, -1], ['#3a3a44', 1.9, 1]];
  cars.forEach(([col, at, dir], i) => {
    if (lt < at) return; const u = (lt - at) * 0.9;
    const x = dir > 0 ? lerp(-300, 1400, u) : lerp(1400, -300, u);
    toyCar(x, 1560 + i * 110, 1.0, col, t, { flip: dir });
    LW = 1; ink(6, 'rgba(255,255,255,0.7)'); for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x - dir * (190 + k * 40), 1480 + i * 110 + k * 14); ctx.lineTo(x - dir * (300 + k * 60), 1480 + i * 110 + k * 14); ctx.stroke(); }
  });
  ctx.restore();
}, { subY: 330, tr: 'whip' });

// B4 27.86–32.46: bedtime story = colonising Mars
shot(27.86, 32.46, (t, lt) => {
  ctx.save(); cam(lerp(1.0, 1.1, ease(lt / 4.6)), 0, lerp(0, -60, ease(lt / 4.6)));
  bedroomBG(t);
  // projection on the wall
  const pj = seg(lt, 1.6, 2.1);
  if (pj > 0) {
    ctx.save(); ctx.globalAlpha = pj; LW = 1;
    rrect(440, 200, 580, 420, 14); ctx.fillStyle = 'rgba(160,200,255,0.18)'; ctx.fill();
    ell(530, 520, 60, 60); fs('#4dabf7', 7); ctx.fillStyle = '#69db7c'; ell(515, 505, 26, 18); ctx.fill();
    mars(900, 320, 80, t, { w: 7 });
    ctx.setLineDash([14, 14]); ink(6, '#fff'); ctx.beginPath(); ctx.moveTo(580, 480); ctx.quadraticCurveTo(700, 220, 830, 330); ctx.stroke(); ctx.setLineDash([]);
    const u = clamp((lt - 2.2) / 1.8); const qx = (1 - u) * (1 - u) * 580 + 2 * (1 - u) * u * 700 + u * u * 830, qy = (1 - u) * (1 - u) * 480 + 2 * (1 - u) * u * 220 + u * u * 330;
    rocket(qx, qy, 0.12, { t, rot: 0.6 + u * 0.8, flame: 1 });
    ctx.restore();
  }
  // bed + kid
  LW = 1; rrect(80, 1180, 600, 160, 30); fs('#8a6ad6', 9);
  drawPerson({ who: 'hero', age: 'toddler', x: 300, y: 1330, s: 1.2, t, arms: 'down', mouth: lt > 2.5 ? 'o' : 'smile', eyes: lt < 1.2 ? 0.5 : 1, pup: [0.8, -0.5], brow: lt > 2.5 ? 0.7 : 0 });
  rrect(60, 1250, 640, 260, 40); fs('#ffcf5a', 9); ink(5, '#d9a51a'); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(100 + i * 150, 1280); ctx.lineTo(160 + i * 150, 1480); ctx.stroke(); }
  // night lamp glow
  ctx.save(); ctx.globalCompositeOperation = 'screen'; glow(560, 1100, 420, 'rgba(255,200,120,A)', 0.35); ctx.restore();
  // Elon with the Mars book, fairy-tale book thrown away
  drawPerson({ who: 'elon', age: 'adult', x: 820, y: 1900, s: 1.0, t, arms: 'read', mouth: 'open', open: 0.3 + 0.4 * Math.abs(Math.sin(t * 7)), pup: [-0.5, 0.4], brow: 0.5,
    holdR: (x, y) => book(x - 78, y - 40, 0.75, 'КОЛОНИЗАЦИЯ\nМАРСА\nТом 1 из 47', 0, { col: '#c43a32' }) });
  if (lt < 1.2) { const u = seg(lt, 0.4, 1.2); book(lerp(820, 1300, u), lerp(1200, 600, u) + u * u * 400, 0.6, 'СКАЗКИ', u * 8, { col: '#3cc46c' }); }
  ctx.restore();
  stamp(330, 380, 'СКАЗКИ', popScale(lt, 0.35, 1.3, 0.1, 0.1), '#e8203a', -0.15, 64);
}, { subY: 1560, tr: 'flash' });

// ===== SCENE 3: SCHOOL =====
// C1 32.46–34.47: walking to school
shot(32.46, 34.47, (t, lt) => {
  const pan = lt * 120;
  ctx.save(); cam(1.0, 0, 0);
  schoolBG(t, pan);
  drawPerson({ who: 'hero', age: 'kid', x: 540, y: 1700, s: 1.35, t, walk: t * 9, arms: 'down', backpack: true, mouth: 'grin', pup: [0, -0.2], brow: 0.3 });
  ctx.restore();
  ageBadge(lt, '7 ЛЕТ', 540, 300);
}, { subY: 1480, tr: 'whip' });

// C2 34.47–36.71: teacher asks the name
shot(34.47, 36.71, (t, lt) => {
  ctx.save(); cam(lerp(1.0, 1.12, ease(lt / 2.2)), 0, -40);
  classroomBG(t);
  drawPerson({ who: 'teacher', age: 'woman', x: 540, y: 1500, s: 0.95, t, arms: 'hold', mouth: 'open', open: 0.3 + 0.3 * Math.abs(Math.sin(t * 7)), pup: [0, 0.3], brow: 0.2, glassesShine: Math.sin(t * 3) > 0.7 ? 1 : 0,
    holdR: (x, y) => { LW = 1; rrect(x - 90, y - 70, 140, 110, 8); fs('#3a6fb0', 7); } });
  teacherDesk(540, 1380, 1.0);
  ctx.restore();
  const q = popScale(lt, 0.3, 9, 0.2);
  if (q) { ctx.save(); ctx.translate(800, 560); ctx.scale(q, q); LW = 1; ell(0, 0, 180, 110); fs('#fff', 9); poly([[-60, 80], [-130, 170], [-10, 100]]); fs('#fff', 9); ell(0, 0, 176, 106); ctx.fillStyle = '#fff'; ctx.fill(); setFont(46, FONT_B, 900); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Как тебя', 0, -22); ctx.fillText('зовут?', 0, 30); ctx.restore(); }
}, { subY: 1560, tr: 'flash' });

// C3 36.71–38.03: hero answers, class reacts
shot(36.71, 38.03, (t, lt) => {
  ctx.save(); cam(1.0, 0, 0);
  classroomBG(t);
  pupilDesk(250, 1480, 1.0); pupilDesk(830, 1480, 1.0);
  drawPerson({ who: 'kidA', age: 'kid', x: 190, y: 1640, s: 1.05, t, mouth: 'o', pup: [lt > 0.6 ? 1 : 0.5, 0], brow: 0.8 });
  drawPerson({ who: 'kidB', age: 'kid', x: 900, y: 1640, s: 1.05, t, mouth: 'o', pup: [lt > 0.6 ? -1 : -0.5, 0], brow: 0.8 });
  drawPerson({ who: 'hero', age: 'kid', x: 540, y: 1560, s: 1.2, t, arms: 'hips', mouth: 'open', open: 0.6, brow: 0.2, browR: 0.7, pup: [0, -0.3], jump: Math.max(0, Math.sin(clamp(lt / 0.3) * Math.PI)) * 40 });
  ctx.restore();
  const q = popScale(lt, 0.05, 9, 0.18);
  if (q) { ctx.save(); ctx.translate(480, 420); ctx.scale(q, q); ctx.rotate(-0.03); LW = 1; ell(0, 0, 390, 150); fs('#fff', 10); poly([[-10, 120], [40, 260], [90, 125]]); fs('#fff', 10); ell(0, 0, 385, 145); ctx.fillStyle = '#fff'; ctx.fill(); outlinedText('X Æ A-Xii!', 0, 6, 80, '#ff3d6e', { fam: FONT_MONO, weight: 400, stroke: 9 }); ctx.restore(); }
  // teacher glasses crack insert
  const ins = popScale(lt, 0.55, 9, 0.18);
  if (ins) { ctx.save(); ctx.translate(870, 760); ctx.scale(ins * 0.9, ins * 0.9); LW = 1; ell(0, 0, 170, 170); fs('#ffe9bd', 9); ctx.save(); ell(0, 0, 165, 165); ctx.clip();
    drawPerson({ who: 'teacher', age: 'woman', x: 0, y: 900, s: 1.0, t, mouth: 'wavy', sweat: 1, eyes: 0.15, brow: 1 }); ink(4, '#fff'); ctx.beginPath(); ctx.moveTo(-60, -50); ctx.lineTo(-40, -20); ctx.lineTo(-62, 0); ctx.stroke(); ctx.restore(); ell(0, 0, 170, 170); ink(10); ctx.stroke(); ctx.restore(); }
}, { subY: 1560, tr: 'cut' });

// C4 38.03–39.75: the long name doesn't fit
shot(38.03, 39.75, (t, lt) => {
  radial(540, 900, '#2f6b4f', '#3f8a66', t, 20);
  journal(t, lt, false);
  drawPerson({ who: 'teacher', age: 'woman', x: 820, y: 2280, s: 1.15, t, arms: 'facepalm', mouth: 'wavy', sweat: 1, brow: 1, pup: [-0.5, 0.5] });
}, { subY: 1560, tr: 'flash' });
// C5 39.75–41.09: writes "Икс"
shot(39.75, 41.09, (t, lt) => {
  radial(540, 900, '#2f6b4f', '#3f8a66', t, 20);
  journal(t, lt, true);
  stamp(800, 1260, 'ГОТОВО', popScale(lt, 0.75, 9, 0.12), '#2f9e5b', 0.15, 60);
}, { subY: 1560 });
function journal(t, lt, writeX) {
  ctx.save(); ctx.translate(540, 860); ctx.rotate(-0.05); LW = 1.2;
  rrect(-430, -480, 860, 960, 14); fs('#fbfbf7', 10);
  ctx.strokeStyle = '#9fc3ff'; ctx.lineWidth = 3; for (let y = -360; y < 460; y += 100) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(400, y); ctx.stroke(); }
  ctx.strokeStyle = '#ff9a9a'; ctx.beginPath(); ctx.moveTo(-300, -460); ctx.lineTo(-300, 460); ctx.stroke();
  setFont(44, FONT_B, 900); ctx.fillStyle = '#3a4a8a'; ctx.textAlign = 'center'; ctx.fillText('ЖУРНАЛ · 1 «А»', 0, -410);
  const names = ['Алексеев Артём', 'Белова Маша', 'Волков Максим', 'Гусева Аня'];
  setFont(50, FONT_B, 700); ctx.textAlign = 'left'; ctx.fillStyle = '#2a3a6a';
  names.forEach((n, i) => { ctx.fillText(`${i + 1}.`, -380, -305 + i * 100); ctx.fillText(n, -270, -305 + i * 100); });
  ctx.fillText('5.', -380, 95);
  if (!writeX) { // overflowing attempt, crossed out
    setFont(64, FONT_MONO, 400); ctx.fillStyle = '#2a3a6a'; ctx.save(); ctx.beginPath(); ctx.rect(-430, 40, 1400, 120); ctx.clip();
    ctx.fillText('X Æ A-Xii X Æ', -270 - lt * 120, 100); ctx.restore();
    if (lt > 0.9) { ctx.strokeStyle = '#e8203a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-280, 70); ctx.lineTo(380, 120); ctx.stroke(); }
  } else {
    const p = clamp((lt - 0.1) / 0.55);
    setFont(96, FONT_B, 900); ctx.fillStyle = '#1a3a9a';
    ctx.save(); ctx.beginPath(); ctx.rect(-270, 20, 250 * p, 140); ctx.clip(); ctx.fillText('Икс', -270, 100); ctx.restore();
    if (p > 0 && p < 1) { ctx.save(); ctx.translate(-270 + 250 * p, 70); ctx.rotate(0.6); rrect(-10, -150, 20, 160, 6); fs('#ffcf3a', 6); poly([[-10, 10], [10, 10], [0, 36]]); fs('#333', 4); ctx.restore(); }
  }
  ctx.restore();
}

// ===== SCENE 4: TEEN =====
// D1 41.09–45.38: classmates beg for a new phone
shot(41.09, 45.38, (t, lt) => {
  ctx.save(); cam(1.0, lerp(60, -60, ease(lt / 4.3)), 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffd1e8'); g.addColorStop(1, '#ff9ccf'); ctx.fillStyle = g; ctx.fillRect(-600, -600, W + 1200, H + 1200);
  radialBG(540, 900, 'rgba(0,0,0,0)', 'rgba(255,255,255,0.25)', 20, t * 0.3, { dots: false, glow: 'rgba(255,255,255,0.2)', edge: 'rgba(0,0,0,0.1)' });
  drawPerson({ who: 'teenA', age: 'teen', x: 290, y: 1780, s: 1.15, t, arms: 'beg', mouth: 'wavy', brow: 1, pup: [0.2, -0.5], blush: 0.6, holdR: (x, y) => phone(x - 10, y - 40, 0.55, 0.1, '#6a6a7a', { crack: true }) });
  drawPerson({ who: 'teenB', age: 'teen', x: 790, y: 1780, s: 1.15, t, arms: 'beg', mouth: 'wavy', brow: 1, pup: [-0.2, -0.5], blush: 0.6, holdR: (x, y) => phone(x - 10, y - 40, 0.55, -0.1, '#6a6a7a', { crack: true }) });
  ctx.restore();
  ageBadge(lt, '15 ЛЕТ', 540, 290);
  const pz = popScale(lt, 1.7, 9, 0.2);
  if (pz) { ctx.save(); ctx.translate(540, 640); ctx.scale(pz, pz); ctx.rotate(0.05); phone(0, 0, 1.1, 0, '#7fe0ff'); LW = 1; rrect(70, -60, 240, 100, 20); fs('#ffe14a', 8); setFont(56, FONT_B, 900); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('999 $', 190, -8); ctx.restore(); }
}, { subY: 1500, tr: 'whip' });

// D2 45.38–50.19: hero asks dad for a billion for a space startup
shot(45.38, 50.19, (t, lt) => {
  const pz = popScale(lt, 1.15, 9, 0.2);
  ctx.save(); cam(lerp(1.05, 1.0, ease(lt / 4.8)), 0, 0);
  teenRoomBG(t);
  blueprint(540, 760, 760, 420, t, clamp((lt - 2.9) / 1.4));
  // money rain behind the characters
  if (pz) for (let i = 0; i < 7; i++) { const ph = (t * 0.7 + i / 7) % 1; moneyStack(80 + i * 155, -150 + ph * 2300, 0.45, 2); }
  drawPerson({ who: 'hero', age: 'teen', x: 300, y: 1880, s: 1.05, t, arms: 'present', hood: true, mouth: 'open', open: 0.3 + 0.4 * Math.abs(Math.sin(t * 7)), pup: [0.7, 0], brow: 0.4 });
  const wow = lt > 1.5;
  drawPerson({ who: 'elon', age: 'adult', x: 820, y: 2000, s: 0.98, t, arms: wow ? 'thumbs' : 'hold', mouth: wow ? 'grin' : 'flat', pup: [-0.7, 0], brow: wow ? 0.8 : 0.1, sparkle: wow ? 1 : 0,
    holdR: wow ? null : (x, y) => { LW = 1; rrect(x - 40, y - 70, 80, 90, 12); fs('#fff', 7); } });
  ctx.restore();
  // billion counter, top of the frame
  const c = clamp((lt - 1.2) / 1.0);
  const val = Math.floor(ease(c) * 1e9);
  if (pz) {
    ctx.save(); ctx.translate(540, 300); ctx.scale(pz, pz); ctx.rotate(-0.03); LW = 1;
    rrect(-480, -80, 960, 160, 30); fs('#1d3a1f', 10);
    outlinedText('$' + val.toLocaleString('ru-RU').replace(/\s/g, ' '), 0, 6, 66, '#6dff7a', { fam: FONT_MONO, weight: 400, stroke: 7 });
    ctx.restore();
    if (c >= 1) badge(800, 430, 'НА СТАРТАП', popScale(lt, 2.3, 9, 0.18), '#ff9a3d', 0.06, 40);
  }
}, { subY: 1450, tr: 'flash' });

// ===== SCENE 5: FINAL =====
// E1 50.19–52.01: "one problem" — freeze + alarm
shot(50.19, 52.01, (t, lt) => {
  const red = Math.floor(t * 6) % 2;
  radial(540, 900, red ? '#a3001c' : '#3a0008', red ? '#ff3b3b' : '#a3001c', t, 18);
  const sh = shakeV(t, 10);
  ctx.save(); ctx.translate(sh[0], sh[1]);
  warnSign(540, 800, 1.6 * snapIn(lt, 0.2, 2.5), t);
  ctx.restore();
  for (const sx of [180, 900]) { ctx.save(); ctx.translate(sx, 300); LW = 1; ell(0, 40, 90, 30); fs('#444', 8); ctx.beginPath(); ctx.arc(0, 20, 70, Math.PI, 0); fs(red ? '#ff4d4d' : '#a3001c', 8); if (red) glow(0, 0, 260, 'rgba(255,60,60,A)', 0.6); ctx.restore(); }
  badge(540, 1250, 'ПРОБЛЕМА', popScale(lt, 0.5, 9, 0.18), '#e8203a', 0.04, 84);
  flash(0.6 * (1 - seg(lt, 0, 0.1)));
}, { subY: 1520, tr: 'cut' });

// E2 52.01–54.2: just wants to hang out with friends
shot(52.01, 54.2, (t, lt) => {
  ctx.save(); cam(1.0, 0, 0);
  hallBG(t, 1, () => {
    drawPerson({ who: 'teenA', age: 'teen', x: 430, y: 1300, s: 0.55, t, arms: 'wave', mouth: 'grin', pup: [0, 0] });
    drawPerson({ who: 'teenB', age: 'teen', x: 680, y: 1300, s: 0.55, t, arms: 'wave', mouth: 'grin', pup: [0, 0] });
  });
  skateboard(300, 1730, 1.0, t);
  drawPerson({ who: 'hero', age: 'teen', x: 540, y: 1880, s: 1.08, t, arms: 'wave', hood: true, mouth: 'grin', happyEyes: true, eyes: 0.1, brow: 0.3, walk: lt < 0.8 ? t * 8 : null });
  ctx.restore();
  for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.25; star4(540 + Math.cos(a) * 380, 900 + Math.sin(a) * 200, 20, '#fff36a'); }
}, { subY: 1560, tr: 'whip' });

// E3 54.2–57.55: dad blocks the door with a Mars flight plan
shot(54.2, 57.55, (t, lt) => {
  const inn = eout(clamp(lt / 0.3));
  const ex = lerp(1500, 760, inn);
  ctx.save(); cam(lerp(1.0, 1.06, ease(lt / 3.3)), 0, 0);
  hallBG(t, 1, () => {});
  drawPerson({ who: 'hero', age: 'teen', x: 270, y: 1900, s: 1.0, t, arms: lt > 1.0 ? 'cheek' : 'wave', hood: true, mouth: lt > 1.0 ? 'shock' : 'grin', open: 0.6, brow: lt > 1.0 ? 1 : 0.3, pup: [1, 0], sweat: lt > 1.4 ? 1 : 0 });
  drawPerson({ who: 'elon', age: 'adult', x: ex, y: 2000, s: 1.0, t, arms: 'unroll', mouth: 'grin', pup: [-0.4, 0], brow: 0.6 });
  // flight-plan scroll held below his face
  const un = eout(seg(lt, 0.35, 0.9));
  if (un > 0) {
    ctx.save(); ctx.translate(ex - 40, 1470); LW = 1;
    const w = 620 * un;
    rrect(-w / 2, -230, w, 460, 10); fs('#fff3d6', 9);
    ctx.save(); rrect(-w / 2, -230, w, 460, 10); ctx.clip();
    setFont(44, FONT_B, 900); ctx.fillStyle = '#8a3a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ПЛАН ПОЛЁТА', 0, -175);
    ell(-200, 110, 55, 55); fs('#4dabf7', 7); mars(200, -20, 75, t, { w: 7 });
    const pr = clamp((lt - 0.9) / 1.2);
    ctx.setLineDash([16, 14]); ink(7, '#e8203a'); ctx.beginPath(); ctx.moveTo(-150, 70); ctx.quadraticCurveTo(0, -130, 130, -40); ctx.stroke(); ctx.setLineDash([]);
    const qx = (1 - pr) * (1 - pr) * -150 + 2 * (1 - pr) * pr * 0 + pr * pr * 130, qy = (1 - pr) * (1 - pr) * 70 + 2 * (1 - pr) * pr * -130 + pr * pr * -40;
    rocket(qx, qy, 0.09, { t, rot: 0.9, flame: 1 });
    ctx.restore();
    for (const sx of [-1, 1]) { rrect(sx * w / 2 - 22, -255, 44, 510, 22); fs('#c98a4a', 8); }
    ctx.restore();
  }
  ctx.restore();
  stamp(560, 640, 'МИССИЯ: МАРС', popScale(lt, 2.45, 9, 0.14), '#e8203a', -0.1, 70);
  if (lt > 2.45 && lt < 2.7) flash(0.35 * (1 - (lt - 2.45) / 0.25));
}, { subY: 330, tr: 'whip' });

// E4 57.55–59.9: launch — hero in the porthole
shot(57.55, 59.9, (t, lt) => {
  const rise = ein(clamp((lt - 0.6) / 1.75));
  const sh = shakeV(t, 6 + 14 * (lt > 0.5 ? 1 : 0));
  ctx.save(); ctx.translate(sh[0], sh[1]); cam(lerp(1.0, 0.92, lt / 2.35), 0, 0);
  launchBG(t, rise);
  // tower
  LW = 1; for (const x of [250]) { ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.strokeRect(x - 60, 300, 120, 1050); ink(6); for (let y = 300; y < 1350; y += 80) { ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.lineTo(x + 60, y + 80); ctx.stroke(); } }
  rocket(620, 1340 - rise * 1700, 1.25, { t, flame: lt > 0.4 ? 1.2 : 0.3 });
  // smoke
  for (let i = 0; i < 10; i++) { const ph = (t * 1.5 + i / 10) % 1; ell(620 + (i - 5) * 90 * (0.5 + ph), 1360 - ph * 40, 90 + ph * 110, 60 + ph * 60); ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - ph) * clamp(lt / 0.4)})`; ctx.fill(); }
  drawPerson({ who: 'elon', age: 'adult', x: 930, y: 1820, s: 0.55, t, arms: 'wave', mouth: 'grin', pup: [-0.5, -1], brow: 0.5 });
  ctx.restore();
  // comic inset: the hero inside the capsule
  const ins = popScale(lt, 0.25, 99, 0.2);
  if (ins) {
    ctx.save(); ctx.translate(800, 420); ctx.scale(ins, ins); ctx.rotate(0.05); LW = 1;
    ell(0, 0, 200, 200); fs('#9fdcff', 12);
    ctx.save(); ell(0, 0, 192, 192); ctx.clip();
    ctx.fillStyle = '#c3d6ee'; ctx.fillRect(-200, -200, 400, 400);
    const j = shakeV(t, 8);
    drawPerson({ who: 'hero', age: 'teen', x: j[0], y: 760 + j[1], s: 0.85, t, spacesuit: true, mouth: 'wavy', brow: 1, sweat: 1, pup: [0, -0.3] });
    ctx.restore();
    ell(0, 0, 200, 200); ink(12); ctx.stroke(); ell(0, 0, 176, 176); ink(5, 'rgba(255,255,255,0.7)'); ctx.stroke();
    ctx.restore();
  }
}, { subY: 1560, tr: 'flash' });

// E5 59.9–61.35: Elon close-up — "Илон Маск"
shot(59.9, 61.35, (t, lt) => {
  radial(540, 900, '#1c2560', '#2e4aa8', t, 22);
  const r = rng(77); for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * 1000, sz = 6 + r() * 8; star4(x, y, sz * (0.7 + 0.3 * Math.sin(t * 4 + i)), 'rgba(255,255,255,0.8)'); }
  const k = snapIn(lt, 0.18, 2);
  drawPerson({ who: 'elon', age: 'adult', x: 540, y: 2350, s: lerp(1.5, 1.75, k), t, arms: 'thumbs', armsL: 'wave', mouth: 'grin', pup: [0, 0], brow: 0.6, sparkle: 1 });
  rocket(880 + lt * 60, 520 - lt * 220, 0.3, { t, flame: 1, rot: 0.3 });
  flash(0.5 * (1 - seg(lt, 0, 0.1)));
}, { subY: 1560 });

// E6 61.35–65.5: final question to the viewer
shot(61.35, DUR, (t, lt) => {
  spaceBG(t);
  mars(860, 1500, 300, t);
  const fl = Math.sin(t * 1.5) * 20;
  drawPerson({ who: 'hero', age: 'teen', x: 420, y: 1640 + fl, s: 0.9, rot: Math.sin(t * 0.8) * 0.06, t, spacesuit: true, arms: 'shrug', mouth: 'smug', brow: 0.2, browR: 0.8, pup: [0.3, 0] });
  const q = popScale(lt, 0.1, 99, 0.25);
  if (q) { ctx.save(); ctx.translate(540, 310); ctx.scale(q, q); ctx.rotate(-0.04);
    outlinedText('А ТЫ БЫ', 0, -70, 110, '#ffffff', { fam: FONT_MONO, weight: 400, stroke: 12, shadow: '#3a0060' });
    outlinedText('ХОТЕЛ?', 0, 70, 150, '#ffe14a', { fam: FONT_MONO, weight: 400, stroke: 14, shadow: '#3a0060' }); ctx.restore(); }
  const b1 = popScale(lt, 0.9, 99, 0.2), b2 = popScale(lt, 1.15, 99, 0.2);
  const btn = (x, txt, col, sc) => { if (!sc) return; ctx.save(); ctx.translate(x, 600); ctx.scale(sc * (1 + 0.04 * Math.sin(t * 6 + x)), sc * (1 + 0.04 * Math.sin(t * 6 + x))); LW = 1; rrect(-170, -70, 340, 140, 40); fs(col, 10); outlinedText(txt, 0, 4, 76, '#fff', { fam: FONT_MONO, weight: 400, stroke: 8 }); ctx.restore(); };
  btn(330, 'ДА', '#2fbf5a', b1); btn(750, 'НЕТ', '#ff4d4d', b2);
  // after the voice ends: call to comment, arrow towards the comments button
  const c = popScale(lt, 2.35, 99, 0.2);
  if (c) { ctx.save(); ctx.translate(500, 1200); ctx.scale(c, c); ctx.rotate(-0.03); outlinedText('ПИШИ', 0, -45, 80, '#ffe14a', { fam: FONT_MONO, weight: 400, stroke: 9 }); outlinedText('В КОММЕНТАРИЯХ!', 0, 45, 62, '#ffffff', { stroke: 9 }); ctx.restore();
    const wob = Math.sin(t * 8) * 12; arrow(820, 1170, 950 + wob, 1330 + wob, clamp((lt - 2.5) / 0.3), '#ffe14a', 20); }
  flash(0.6 * (1 - seg(lt, 0, 0.1)));
}, { subY: 1190, tr: 'cut' });

// ---------------------------------------------------------------- render
window.render = function (t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const s = SHOTS.find(s => t >= s.a && t < s.b) || SHOTS[SHOTS.length - 1];
  const lt = t - s.a;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (s.tr === 'whip' && lt < 0.16) { const u = eout(lt / 0.16); ctx.translate((1 - u) * W * 0.9, 0); }
  s.fn(t, lt);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (s.tr === 'whip' && lt < 0.16) { ctx.save(); ctx.globalAlpha = 0.8 * (1 - lt / 0.16); const r = rng(Math.floor(t * 30)); ctx.fillStyle = '#fff'; for (let i = 0; i < 26; i++) ctx.fillRect(r() * W - 200, r() * H, 300 + r() * 600, 6 + r() * 10); ctx.restore(); }
  if (s.tr === 'flash' && lt < 0.1) flash(0.7 * (1 - lt / 0.1));
  SUB_Y = s.subY;
  drawSubs(t);
};
window.DUR = DUR;
