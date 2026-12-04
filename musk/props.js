// ===== props & UI pieces =====
function rocket(x, y, s, opt = {}) { // y = bottom of fins; nose up
  ctx.save(); ctx.translate(x, y); ctx.rotate(opt.rot || 0); ctx.scale(s, s); autoLW();
  const t = opt.t || 0;
  if (opt.flame) {
    const f = opt.flame * (1 + 0.15 * Math.sin(t * 40));
    ctx.beginPath(); ctx.moveTo(-50, -10); ctx.quadraticCurveTo(-40, 160 * f, 0, 260 * f); ctx.quadraticCurveTo(40, 160 * f, 50, -10); ctx.closePath(); fs('#ffb12e', 8);
    ctx.beginPath(); ctx.moveTo(-28, -10); ctx.quadraticCurveTo(-20, 90 * f, 0, 150 * f); ctx.quadraticCurveTo(20, 90 * f, 28, -10); ctx.closePath(); ctx.fillStyle = '#fff36a'; ctx.fill();
  }
  // fins
  for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sgn * 70, -180); ctx.quadraticCurveTo(sgn * 150, -90, sgn * 140, 0); ctx.lineTo(sgn * 60, -40); ctx.closePath(); fs(opt.fin || '#ff4d4d', 9); }
  rrect(-48, -40, 96, 40, 8); fs('#5a6a8a', 8);
  // body
  const body = () => { ctx.beginPath(); ctx.moveTo(-75, -40); ctx.bezierCurveTo(-90, -260, -60, -420, 0, -520); ctx.bezierCurveTo(60, -420, 90, -260, 75, -40); ctx.closePath(); };
  cel(body, '#f4f6fb', '#c3c9da', -14, 0, 10);
  ctx.save(); body(); ctx.clip(); ctx.fillStyle = opt.fin || '#ff4d4d'; ctx.beginPath(); ctx.moveTo(-100, -420); ctx.lineTo(100, -420); ctx.lineTo(100, -600); ctx.lineTo(-100, -600); ctx.fill(); ctx.restore();
  body(); ink(10); ctx.stroke();
  ink(8); ctx.beginPath(); ctx.moveTo(-62, -420); ctx.lineTo(62, -420); ctx.stroke();
  ell(0, -290, 44, 44); fs('#9fdcff', 9);
  if (opt.pilot) { ctx.save(); ell(0, -290, 40, 40); ctx.clip(); opt.pilot(); ctx.restore(); ell(0, -290, 44, 44); ink(9); ctx.stroke(); }
  else { ell(-14, -304, 12, 10); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); }
  if (opt.label) { setFont(34, FONT_B, 900); ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(opt.label, 0, -160); }
  ctx.restore();
}

function toyCar(x, y, s, col = '#e8343c', t = 0, opt = {}) { // y = ground
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (opt.flip || 1), s); autoLW();
  const body = () => { ctx.beginPath(); ctx.moveTo(-170, -40); ctx.bezierCurveTo(-175, -80, -150, -95, -100, -100); ctx.bezierCurveTo(-60, -150, 40, -155, 80, -110); ctx.bezierCurveTo(140, -105, 175, -90, 178, -50); ctx.lineTo(175, -30); ctx.lineTo(-168, -30); ctx.closePath(); };
  cel(body, col, shade(col.length === 7 ? col : '#e8343c'), -10, -6, 9);
  ctx.beginPath(); ctx.moveTo(-85, -102); ctx.bezierCurveTo(-50, -138, 30, -140, 66, -108); ctx.closePath(); fs('#9fdcff', 7);
  ink(6); ctx.beginPath(); ctx.moveTo(-10, -138); ctx.lineTo(-14, -102); ctx.stroke();
  // lightning bolt decal
  poly([[-10, -88], [-38, -50], [-14, -54], [-26, -26], [14, -66], [-8, -62], [6, -88]]); fs('#ffe14a', 4);
  ell(160, -62, 14, 9); fs('#fff7c0', 5);
  for (const wx of [-105, 105]) { ctx.save(); ctx.translate(wx, -28); ctx.rotate(t * 12); ell(0, 0, 36, 36); fs('#23232b', 8); ell(0, 0, 15, 15); fs('#b9bfd0', 5); ink(4, '#666'); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}

function robotHead(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW();
  ink(8); ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(0, -140); ctx.stroke(); ell(0, -148, 16, 16); fs('#ff4d4d', 6);
  rrect(-100, -95, 200, 170, 36); fs('#9fb3cf', 9);
  rrect(-78, -70, 156, 100, 24); fs('#1d2a44', 7);
  const bl = Math.sin(t * 3) > 0.95 ? 0.15 : 1;
  for (const sx of [-36, 36]) { ell(sx, -22, 20, 20 * bl); ctx.fillStyle = '#5ce1ff'; ctx.fill(); }
  ink(6, '#5ce1ff'); ctx.beginPath(); ctx.moveTo(-26, 12); ctx.quadraticCurveTo(0, 26, 26, 12); ctx.stroke();
  for (const sx of [-1, 1]) { rrect(sx * 100 - (sx > 0 ? 0 : 22), -40, 22, 60, 8); fs('#7f93b0', 7); }
  ctx.restore();
}

function mars(x, y, r, t = 0, opt = {}) {
  ctx.save(); ctx.translate(x, y); LW = Math.max(0.6, r / 200);
  glow(0, 0, r * 1.5, 'rgba(255,120,60,A)', 0.35);
  ell(0, 0, r, r); ctx.fillStyle = '#e8613a'; ctx.fill();
  ctx.save(); ell(0, 0, r, r); ctx.clip();
  ctx.fillStyle = '#c4452a'; ell(-r * 0.3 + Math.sin(t * 0.3) * 4, -r * 0.2, r * 0.35, r * 0.18, 0.3); ctx.fill(); ell(r * 0.35, r * 0.35, r * 0.28, r * 0.14, -0.4); ctx.fill(); ell(r * 0.1, -r * 0.6, r * 0.2, r * 0.08); ctx.fill();
  ctx.fillStyle = '#f08a5a'; ell(-r * 0.45, r * 0.45, r * 0.12, r * 0.12); ctx.fill(); ell(r * 0.5, -r * 0.3, r * 0.09, r * 0.09); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ell(r * 0.35, r * 0.25, r * 1.0, r * 1.05); ctx.fill();
  ctx.restore();
  ell(0, 0, r, r); ink(opt.w || 10); ctx.stroke();
  ctx.restore();
}

function phone(x, y, s, rot = 0, screen = '#7fe0ff', opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); autoLW();
  rrect(-55, -100, 110, 200, 18); fs('#1b1b22', 8);
  rrect(-45, -85, 90, 165, 8); ctx.fillStyle = screen; ctx.fill();
  if (opt.crack) { ink(4, '#fff'); ctx.beginPath(); ctx.moveTo(-40, -70); ctx.lineTo(0, -20); ctx.lineTo(-10, 20); ctx.lineTo(30, 60); ctx.moveTo(0, -20); ctx.lineTo(35, -40); ctx.stroke(); }
  ctx.restore();
}

function moneyStack(x, y, s, n = 3) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW();
  for (let i = 0; i < n; i++) {
    const yy = -i * 26;
    rrect(-110, yy - 26, 220, 34, 6); fs('#5fc46a', 7);
    rrect(-24, yy - 26, 48, 34, 4); fs('#f5d24a', 5);
  }
  setFont(40, FONT_B, 900); ctx.fillStyle = '#1d5a2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 70, -n * 26 + 14);
  ctx.restore();
}

function book(x, y, s, title, rot = 0, opt = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); autoLW();
  rrect(-150, -110, 300, 220, 12); fs(opt.col || '#c43a32', 9);
  ink(6); ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(0, 110); ctx.stroke();
  ctx.fillStyle = '#ffe14a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = title.split('\n'); setFont(30, FONT_B, 900);
  lines.forEach((ln, i) => ctx.fillText(ln, 75, -30 + i * 36));
  if (opt.icon) opt.icon();
  ctx.restore();
}

function nameTag(x, y, s, text, col = '#ffffff', rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); autoLW();
  setFont(46, FONT_B, 900); const w = ctx.measureText(text).width + 50;
  ink(5); ctx.beginPath(); ctx.moveTo(-30, -60); ctx.lineTo(0, -36); ctx.lineTo(30, -60); ctx.stroke();
  rrect(-w / 2, -36, w, 72, 14); fs(col, 8);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2);
  ctx.restore();
}

// UI window (popup) in screen coords
function uiWindow(cx, cy, w, h, title, sc, body, opt = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.rotate(opt.rot || 0); LW = 1;
  rrect(-w / 2 + 12, -h / 2 + 14, w, h, 20); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  rrect(-w / 2, -h / 2, w, h, 20); fs(opt.bg || '#ffffff', 9);
  ctx.save(); rrect(-w / 2, -h / 2, w, h, 20); ctx.clip();
  ctx.fillStyle = opt.bar || '#4a7bff'; ctx.fillRect(-w / 2, -h / 2, w, 70); ctx.restore();
  ink(8); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 70); ctx.lineTo(w / 2, -h / 2 + 70); ctx.stroke();
  for (let i = 0; i < 3; i++) { ell(w / 2 - 40 - i * 46, -h / 2 + 35, 14, 14); fs(['#ff5f57', '#ffbd2e', '#28c840'][i], 5); }
  setFont(36, FONT_B, 900); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(title, -w / 2 + 28, -h / 2 + 37);
  ctx.translate(0, 35); body();
  ctx.restore();
}

function arrow(x0, y0, x1, y1, prog, col = '#ff3d3d', w = 26) {
  if (prog <= 0) return;
  const x = lerp(x0, x1, prog), y = lerp(y0, y1, prog);
  const a = Math.atan2(y1 - y0, x1 - x0);
  ctx.save(); LW = 1; ctx.lineCap = 'round';
  const mx = (x0 + x) / 2 + Math.sin(a) * 40, my = (y0 + y) / 2 - Math.cos(a) * 40;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = w + 16; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  const ha = Math.atan2(y - my, x - mx);
  ctx.translate(x, y); ctx.rotate(ha);
  poly([[w * 1.6, 0], [-w * 0.9, -w * 1.5], [-w * 0.4, 0], [-w * 0.9, w * 1.5]]); fs(col, 8);
  ctx.restore();
}

function badge(cx, cy, text, sc, col = '#ff3d6e', rot = -0.08, size = 74) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); LW = 1;
  setFont(size, FONT_MONO, 400); const w = ctx.measureText(text).width + 70, h = size * 1.6;
  rrect(-w / 2 + 10, -h / 2 + 12, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  rrect(-w / 2, -h / 2, w, h, 18); fs(col, 9);
  outlinedText(text, 0, 4, size, '#fff', { fam: FONT_MONO, weight: 400, stroke: 8 });
  ctx.restore();
}

function stamp(cx, cy, text, sc, col = '#e8203a', rot = -0.2, size = 80) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc); LW = 1;
  setFont(size, FONT_MONO, 400); const w = ctx.measureText(text).width + 60, h = size * 1.5;
  ctx.globalAlpha = 0.92;
  rrect(-w / 2, -h / 2, w, h, 16); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.stroke();
  rrect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 10); ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  ctx.restore();
}

function skateboard(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); autoLW();
  rrect(-150, -30, 300, 30, 15); fs('#ff8a3d', 8);
  for (const wx of [-95, 95]) { ell(wx, 12, 20, 20); fs('#ffe14a', 6); }
  ctx.restore();
}

function blueprint(x, y, w, h, t, prog = 1) { // spaceship drawing on a board
  ctx.save(); ctx.translate(x, y); autoLW();
  rrect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40, 14); fs('#e9e2d0', 9);
  rrect(-w / 2, -h / 2, w, h, 6); fs('#1f5fb8', 6);
  ctx.save(); rrect(-w / 2, -h / 2, w, h, 6); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2;
  for (let gx = -w / 2; gx < w / 2; gx += 40) { ctx.beginPath(); ctx.moveTo(gx, -h / 2); ctx.lineTo(gx, h / 2); ctx.stroke(); }
  for (let gy = -h / 2; gy < h / 2; gy += 40) { ctx.beginPath(); ctx.moveTo(-w / 2, gy); ctx.lineTo(w / 2, gy); ctx.stroke(); }
  // ship outline drawn progressively
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.setLineDash([2400 * prog, 4000]);
  ctx.beginPath(); ctx.moveTo(-w * 0.36, h * 0.12); ctx.lineTo(w * 0.22, h * 0.12); ctx.quadraticCurveTo(w * 0.42, 0, w * 0.22, -h * 0.12); ctx.lineTo(-w * 0.36, -h * 0.12); ctx.closePath();
  ctx.moveTo(-w * 0.2, -h * 0.12); ctx.lineTo(-w * 0.34, -h * 0.34); ctx.lineTo(-w * 0.06, -h * 0.12);
  ctx.moveTo(-w * 0.2, h * 0.12); ctx.lineTo(-w * 0.34, h * 0.34); ctx.lineTo(-w * 0.06, h * 0.12);
  ctx.moveTo(-w * 0.36, -h * 0.07); ctx.lineTo(-w * 0.44, -h * 0.07); ctx.moveTo(-w * 0.36, h * 0.07); ctx.lineTo(-w * 0.44, h * 0.07);
  ctx.stroke(); ctx.setLineDash([]);
  if (prog > 0.6) { for (const cx of [w * 0.05, w * 0.14]) { ell(cx, 0, 18, 18); ctx.stroke(); } setFont(26, FONT_B, 700); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('ДВИГАТЕЛЬ ×9', -w * 0.44, h * 0.42); ctx.fillText('МАРС → 7 мес.', w * 0.08, -h * 0.38); }
  ctx.restore();
  ctx.restore();
}
