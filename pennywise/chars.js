// ===== characters: Sanya, Dima, Pennywise (original cartoon designs) =====
// Every character is drawn in local units with the feet at (0,0), y up = negative.

const PAL = {
  skinS: '#f7cba3', skinS2: '#dd9f78',
  skinD: '#f0bb8a', skinD2: '#cf9262',
  hairS: '#6d4021', hairS2: '#47280f',
  hoodie: '#2f8be6', hoodie2: '#1c5fb3',
  jeans: '#334680', shoe: '#ffffff', shoeRed: '#e8343c',
  track: '#8150dc', track2: '#5a31a8', cap: '#33c25c', cap2: '#1f8a3e',
  clownFace: '#f8f5ec', clownFace2: '#c6c9df', clownRed: '#e3162d', clownHair: '#ff6b1d', clownHair2: '#cf420d',
  suit: '#ecc94f', suit2: '#b48f2a', pom: '#ff7a1c', ruff: '#fbfbff', ruff2: '#c9cbe0', glove: '#fafafa',
  balloon: '#e3122b', balloon2: '#9c0718'
};

function mitt(x, y, r, col, ang = 0, thumb = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ell(r * 0.55 * thumb, -r * 0.55, r * 0.42, r * 0.32, -0.6); fs(col, 7);
  ell(0, 0, r, r * 0.9); fs(col, 8);
  ctx.restore();
}

function sweatDrop(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.bezierCurveTo(14, -10, 22, 4, 22, 14);
  ctx.arc(0, 14, 22, 0, Math.PI); ctx.bezierCurveTo(-22, 4, -14, -10, 0, -34); ctx.closePath();
  fs('#8fe3ff', 6);
  ell(-7, 10, 5, 8); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}

// generic eye: white, pupil, highlight. open 0..1 squashes vertically.
function eye(x, y, rx, ry, open, px, py, pr, opt = {}) {
  const oy = Math.max(0.06, open);
  ctx.save();
  ell(x, y, rx, ry * oy); fs(opt.white || '#fff', opt.w || 8);
  if (oy > 0.15) {
    ctx.save(); ell(x, y, rx, ry * oy); ctx.clip();
    if (opt.iris) { ell(x + px, y + py, pr * 2.1, pr * 2.1); fs(opt.iris, 5); }
    ell(x + px, y + py, pr, pr * (opt.slit ? 1.6 : 1)); ctx.fillStyle = opt.pupil || INK; ctx.fill();
    ell(x + px - pr * 0.45, y + py - pr * 0.5, pr * 0.38, pr * 0.38); ctx.fillStyle = '#fff'; ctx.fill();
    if (opt.lid) { // heavy upper lid
      ctx.fillStyle = opt.lidCol; ctx.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, (ry * 2 + 10) * opt.lid);
      ink(7); ctx.beginPath(); ctx.moveTo(x - rx, y - ry - 5 + (ry * 2 + 10) * opt.lid); ctx.lineTo(x + rx, y - ry - 5 + (ry * 2 + 10) * opt.lid); ctx.stroke();
    }
    ctx.restore();
    ell(x, y, rx, ry * oy); ink(opt.w || 8); ctx.stroke();
  } else {
    ink(8); ctx.beginPath(); ctx.moveTo(x - rx, y); ctx.quadraticCurveTo(x, y + ry * 0.25, x + rx, y); ctx.stroke();
  }
  ctx.restore();
}

// open mouth shape (talk / scream)
function openMouth(x, y, w, h, opt = {}) {
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(x - w, y - h * 0.25);
    ctx.quadraticCurveTo(x, y - h * 0.45 - (opt.smile || 0) * h * 0.2, x + w, y - h * 0.25);
    ctx.bezierCurveTo(x + w * 1.05, y + h * 0.5, x + w * 0.5, y + h, x, y + h);
    ctx.bezierCurveTo(x - w * 0.5, y + h, x - w * 1.05, y + h * 0.5, x - w, y - h * 0.25);
    ctx.closePath();
  };
  path(); ctx.fillStyle = opt.inside || '#4a0b18'; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ell(x, y + h * 0.95, w * 0.7, h * 0.45); ctx.fillStyle = opt.tongue || '#ef6a86'; ctx.fill();
  if (opt.teeth !== false) {
    ctx.fillStyle = '#fff';
    if (opt.sharp) {
      const n = opt.sharp;
      for (let i = 0; i < n; i++) {
        const tx = x - w + (i + 0.5) * (2 * w / n);
        ctx.beginPath(); ctx.moveTo(tx - w / n, y - h * 0.5); ctx.lineTo(tx, y + h * 0.18); ctx.lineTo(tx + w / n, y - h * 0.5); ctx.fill(); ink(4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx - w / n, y + h * 1.1); ctx.lineTo(tx + w / n * 0.2, y + h * 0.62); ctx.lineTo(tx + w / n, y + h * 1.1); ctx.fill(); ink(4); ctx.stroke();
      }
    } else {
      ctx.fillRect(x - w, y - h, w * 2, h * 0.68 + h * 0.02);
      ink(4); ctx.beginPath(); ctx.moveTo(x - w, y - h * 0.32); ctx.lineTo(x + w, y - h * 0.32); ctx.stroke();
    }
  }
  ctx.restore();
  path(); ink(opt.lw || 8); ctx.stroke();
}

function synthMouth(t, speed = 13) { // fake lip flap for unvoiced bubble lines
  return clamp(0.2 + 0.8 * Math.abs(Math.sin(t * speed + Math.sin(t * 5.3) * 1.3)) * (0.7 + 0.3 * noise1(t * 9)));
}

// ---------------------------------------------------------------- SANYA
function drawSanya(p) {
  p = Object.assign({ x: 0, y: 0, s: 1, sq: 1, rot: 0, turn: 0, walk: null, eyes: 1, pup: [0, 0], pupR: 0.8, brow: 0.7,
    mouth: 'worry', open: 0, sweat: 0, arms: 'down', hairUp: 0, pale: 0, shiver: 0, t: 0, dir: 1, run: null, jump: 0, flip: 1 }, p);
  ctx.save();
  ctx.translate(p.x, p.y - p.jump); ctx.rotate(p.rot);
  ctx.scale(p.s / Math.sqrt(p.sq) * p.flip, p.s * Math.sqrt(p.sq));
  if (p.shiver) ctx.translate(Math.sin(p.t * 95) * p.shiver * 7, Math.cos(p.t * 83) * p.shiver * 3);
  autoLW();
  const ph = p.walk, tr = p.turn;
  const bob = ph != null ? -Math.abs(Math.sin(ph)) * 16 : (p.run != null ? -Math.abs(Math.sin(p.run)) * 22 : 0);

  // ---- legs
  const hipY = -300 + bob;
  const feet = [[-52, -22], [52, -22]];
  if (ph != null) {
    for (let i = 0; i < 2; i++) { const q = ph + i * Math.PI; feet[i] = [feet[i][0] * 0.6 + Math.sin(q) * 70 * p.dir, -22 - Math.max(0, Math.cos(q)) * 34]; }
  }
  if (p.run != null) { // cartoon wheel-legs
    for (let i = 0; i < 2; i++) { const q = p.run + i * Math.PI; feet[i] = [Math.cos(q) * 110 * p.dir, -90 + Math.sin(q) * 70]; }
  }
  for (let i = 0; i < 2; i++) {
    const hx = i ? 42 : -42;
    limb([hx, hipY], feet[i], i ? 10 : -10, 60, PAL.jeans);
  }
  for (let i = 0; i < 2; i++) {
    const [fx, fy] = feet[i];
    ell(fx + 14 * p.dir, fy + 4, 52, 27); fs(PAL.shoe, 9);
    ctx.save(); ell(fx + 14 * p.dir, fy + 4, 52, 27); ctx.clip(); ctx.fillStyle = PAL.shoeRed; ctx.fillRect(fx - 60, fy + 12, 140, 30); ctx.restore();
    ell(fx + 14 * p.dir, fy + 4, 52, 27); ink(9); ctx.stroke();
  }

  // ---- arms (behind torso parts drawn first for some poses)
  const sh = [[-100, -505 + bob], [100, -505 + bob]];
  let hands, bends, over = false;
  const tt = p.t;
  switch (p.arms) {
    case 'walk': {
      const s = Math.sin(ph || 0) * 55 * p.dir;
      hands = [[-135 - s * 0.3, -300 + bob], [135 + s * 0.3, -300 + bob]]; hands[0][0] += s; hands[1][0] -= s; bends = [-25, 25]; break;
    }
    case 'panic': over = true; hands = [[-118, -650 + bob], [118, -650 + bob]]; bends = [-70, 70]; break;
    case 'flail': {
      const w1 = Math.sin(tt * 22) * 40, w2 = Math.cos(tt * 19) * 40;
      hands = [[-240 + w1, -780 + bob + w2], [240 - w2, -790 + bob + w1]]; bends = [40, -40]; over = true; break;
    }
    case 'pull': hands = [[210, -460 + bob], [250, -420 + bob]]; bends = [-30, 30]; break;
    case 'grab': {
      const g = Math.sin(tt * 40) * 18;
      hands = [[215 + g, -500 + bob], [260 + g, -470 + bob]]; bends = [-35, 25]; break;
    }
    case 'point': hands = [[-140, -300 + bob], [270, -640 + bob]]; bends = [-20, -10]; break;
    default: hands = [[-140, -305 + bob], [140, -305 + bob]]; bends = [-22, 22];
  }

  // hood behind neck
  ell(0, -548 + bob, 118, 48); fs(PAL.hoodie2, 9);
  // torso
  const torso = () => spline(T([[-70, -548], [70, -548], [118, -512], [126, -420], [110, -300], [100, -266], [0, -260], [-100, -266], [-110, -300], [-126, -420], [-118, -512]], 0, bob));
  cel(torso, PAL.hoodie, PAL.hoodie2, -18, -6, 10);
  // pocket + strings + zipper seam
  poly(T([[-78, -292], [-60, -372], [60, -372], [78, -292]], 0, bob), false); ink(7); ctx.stroke();
  ink(5); ctx.beginPath(); ctx.moveTo(-60, -372 + bob); ctx.lineTo(-74, -300 + bob); ctx.stroke();
  ink(6); ctx.beginPath(); ctx.moveTo(-22, -540 + bob); ctx.lineTo(-34, -490 + bob); ctx.moveTo(22, -540 + bob); ctx.lineTo(30, -480 + bob); ctx.stroke();

  const drawArms = () => {
    for (let i = 0; i < 2; i++) {
      limb(sh[i], hands[i], bends[i], 46, PAL.hoodie);
      mitt(hands[i][0], hands[i][1], 27, PAL.skinS, i ? 0.4 : -0.4, i ? 1 : -1);
    }
    if (p.arms === 'point') { // index finger
      ctx.save(); ctx.translate(hands[1][0], hands[1][1]); ctx.rotate(-0.5);
      rrect(10, -9, 46, 18, 9); fs(PAL.skinS, 6); ctx.restore();
    }
  };
  if (!over) drawArms();

  // ---- head
  const hx = 0, hy = -700 + bob;
  ctx.save(); ctx.translate(hx, hy);
  // neck
  rrect(-28, 110, 56, 60, 10); fs(PAL.skinS2, 8);
  // ears
  ell(-148 + tr * 25, 10, 26, 36); fs(PAL.skinS, 8);
  ell(148 + tr * 25, 10, 26, 36); fs(PAL.skinS, 8);
  const headP = () => spline([[0, -168], [105, -140], [152, -50], [146, 60], [100, 140], [0, 172], [-100, 140], [-146, 60], [-152, -50], [-105, -140]]);
  cel(headP, PAL.skinS, PAL.skinS2, -16, -10, 10);
  if (p.pale) { ctx.save(); headP(); ctx.clip(); ctx.fillStyle = `rgba(150,215,255,${0.45 * p.pale})`; ctx.fillRect(-200, -200, 400, 120 + 260 * p.pale); ctx.restore(); headP(); ink(10); ctx.stroke(); }

  // hair
  const up = p.hairUp;
  ctx.beginPath();
  ctx.moveTo(-150, -10);
  const N = 7;
  for (let i = 0; i <= N; i++) {
    const a = lerp(-172, -8, i / N) * Math.PI / 180;
    const ta = lerp(a, -Math.PI / 2, up * 0.75);
    const len = 1.32 + hash(i * 3.1) * 0.14 + up * (0.55 + hash(i) * 0.3);
    const tip = [Math.cos(ta) * 152 * len + tr * 18, Math.sin(ta) * 168 * len];
    const bA = a + 0.17, base = [Math.cos(bA) * 150 * 1.02 + tr * 18, Math.sin(bA) * 166 * 1.02];
    const wob = Math.sin(p.t * 30 + i) * up * 8;
    ctx.quadraticCurveTo(tip[0] * 0.8 - 20 + wob, tip[1] * 0.8 + 6, tip[0] + wob, tip[1]);
    ctx.quadraticCurveTo(base[0] * 1.02, base[1] * 0.95, base[0], base[1]);
  }
  ctx.lineTo(150, -10);
  // bangs back across forehead
  const bx = tr * 30;
  ctx.lineTo(132 + bx, -70);
  for (let i = 0; i <= 6; i++) { const x = lerp(120, -120, i / 6) + bx; ctx.lineTo(x - 20, i % 2 ? -52 : -86); }
  ctx.lineTo(-146 + bx, -50);
  ctx.closePath();
  ctx.fillStyle = PAL.hairS; ctx.fill(); ink(10); ctx.stroke();
  // hair shine
  ink(6, PAL.hairS2); ctx.beginPath(); ctx.moveTo(-60 + bx, -150); ctx.quadraticCurveTo(0 + bx, -175, 60 + bx, -150); ctx.stroke();

  // face
  const fx = tr * 38;
  const er = 46, eyR = 58;
  eye(-58 + fx, -2, er, eyR, p.eyes, p.pup[0] * 22, p.pup[1] * 28, 14 * p.pupR);
  eye(58 + fx, -2, er, eyR, p.eyes, p.pup[0] * 22, p.pup[1] * 28, 14 * p.pupR);
  // brows (worried = inner ends raised)
  ink(13);
  ctx.beginPath(); ctx.moveTo(-100 + fx, -74 + p.brow * 4); ctx.lineTo(-22 + fx, -82 - p.brow * 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(100 + fx, -74 + p.brow * 4); ctx.lineTo(22 + fx, -82 - p.brow * 26); ctx.stroke();
  // nose
  ink(7); ctx.beginPath(); ctx.moveTo(fx * 1.25 - 6, 30); ctx.quadraticCurveTo(fx * 1.25 + 14, 48, fx * 1.25 - 4, 58); ctx.stroke();
  // mouth
  const mx = fx * 1.15, my = 98;
  drawMouthGeneric(p.mouth, mx, my, p.open, p.t, 1);
  if (p.sweat > 0) { sweatDrop(-150, -60, 0.9 * p.sweat); sweatDrop(155, -100 + (p.t * 120) % 60, 0.7 * p.sweat); }
  ctx.restore();

  if (over) drawArms();
  ctx.restore();
}

function drawMouthGeneric(type, mx, my, o, t, k) {
  switch (type) {
    case 'worry': {
      ink(8); ctx.beginPath();
      for (let i = 0; i <= 12; i++) { const x = -42 + i * 7; const y = Math.sin(i * 1.4 + t * 18) * 6; i ? ctx.lineTo(mx + x, my + y) : ctx.moveTo(mx + x, my + y); }
      ctx.stroke(); break;
    }
    case 'scream': openMouth(mx, my - 6, 38 + 24 * o, 30 + 80 * o, {}); break;
    case 'talk': if (o < 0.08) { ink(8); ctx.beginPath(); ctx.moveTo(mx - 30, my); ctx.quadraticCurveTo(mx, my + 8, mx + 30, my); ctx.stroke(); } else openMouth(mx, my - 4, 30 + 10 * o, 12 + 46 * o, {}); break;
    case 'smile': ink(8); ctx.beginPath(); ctx.moveTo(mx - 40, my - 6); ctx.quadraticCurveTo(mx, my + 30, mx + 40, my - 6); ctx.stroke(); break;
    case 'gasp': ell(mx, my + 4, 18 + 8 * o, 22 + 14 * o); fs('#4a0b18', 8); break;
    default: ink(8); ctx.beginPath(); ctx.moveTo(mx - 30, my); ctx.lineTo(mx + 30, my); ctx.stroke();
  }
}

// ---------------------------------------------------------------- DIMA
function drawDima(p) {
  p = Object.assign({ x: 0, y: 0, s: 1, sq: 1, rot: 0, turn: 0, walk: null, lid: 0.45, pup: [0, 0], browL: 0.8, browR: -0.1,
    mouth: 'smug', open: 0, arms: 'down', phone: false, phoneGlow: 0, t: 0, dir: 1, eyesWide: 0, headRot: 0, sparkle: 0, flip: 1 }, p);
  ctx.save();
  ctx.translate(p.x, p.y); ctx.rotate(p.rot);
  ctx.scale(p.s / Math.sqrt(p.sq) * p.flip, p.s * Math.sqrt(p.sq));
  autoLW();
  const ph = p.walk, tr = p.turn;
  const bob = ph != null ? -Math.abs(Math.sin(ph)) * 14 : 0;

  // legs
  const hipY = -280 + bob;
  const feet = [[-62, -22], [62, -22]];
  if (ph != null) for (let i = 0; i < 2; i++) { const q = ph + i * Math.PI; feet[i] = [feet[i][0] * 0.6 + Math.sin(q) * 66 * p.dir, -22 - Math.max(0, Math.cos(q)) * 30]; }
  for (let i = 0; i < 2; i++) {
    const hx = i ? 55 : -55;
    limb([hx, hipY], feet[i], i ? 8 : -8, 70, PAL.track);
    // side stripe
    ctx.save(); ink(5, '#fff'); const pth = tubePath([hx + (i ? 30 : -30), hipY + 10], [feet[i][0] + (i ? 28 : -28), feet[i][1] - 30], i ? 8 : -8); pth(); ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  }
  for (let i = 0; i < 2; i++) {
    const [fx, fy] = feet[i];
    ell(fx + 14 * p.dir, fy + 4, 56, 28); fs('#f2f2f2', 9);
    ink(5); ctx.beginPath(); ctx.moveTo(fx - 20, fy - 6); ctx.lineTo(fx + 30, fy - 10); ctx.stroke();
  }

  // arms setup
  const sh = [[-112, -500 + bob], [112, -500 + bob]];
  let hands, bends, over = false, crossed = false;
  switch (p.arms) {
    case 'walk': { const s = Math.sin(ph || 0) * 45 * p.dir; hands = [[-160 + s, -300 + bob], [160 - s, -300 + bob]]; bends = [-25, 25]; break; }
    case 'phone': hands = [[-160, -300 + bob], [70, -385 + bob]]; bends = [-25, -50]; break;
    case 'phoneUp': hands = [[-160, -300 + bob], [215, -470 + bob]]; bends = [-25, -50]; break;
    case 'shrug': hands = [[-250, -560 + bob], [250, -560 + bob]]; bends = [60, -60]; break;
    case 'flex': hands = [[-160, -300 + bob], [215, -690 + bob]]; bends = [-25, -95]; break;
    case 'doc': hands = [[-160, -300 + bob], [185, -640 + bob]]; bends = [-25, -50]; break;
    case 'cross': crossed = true; hands = [[75, -420 + bob], [-75, -410 + bob]]; bends = [40, -40]; break;
    case 'point': hands = [[-160, -300 + bob], [190, -660 + bob]]; bends = [-25, -40]; break;
    default: hands = [[-160, -305 + bob], [160, -305 + bob]]; bends = [-24, 24];
  }

  // torso
  const torso = () => spline(T([[-90, -528], [90, -528], [140, -488], [162, -385], [152, -292], [110, -252], [0, -244], [-110, -252], [-152, -292], [-162, -385], [-140, -488]], 0, bob));
  cel(torso, PAL.track, PAL.track2, -20, -6, 10);
  ink(6); ctx.beginPath(); ctx.moveTo(0, -520 + bob); ctx.lineTo(0, -250 + bob); ctx.stroke();
  // collar
  poly(T([[-70, -530], [0, -470], [70, -530], [40, -545], [0, -505], [-40, -545]], 0, bob)); fs('#ffffff', 7);
  ell(0, -475 + bob, 10, 14); fs('#d9d9d9', 5); // zipper pull

  const drawArms = () => {
    for (let i = 0; i < 2; i++) {
      limb(sh[i], hands[i], bends[i], 54, PAL.track);
      ctx.save(); const pth = tubePath(sh[i], hands[i], bends[i]); pth(); ctx.lineCap = 'butt'; ctx.setLineDash([]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
      ctx.translate(i ? 14 : -14, 0); pth(); ctx.stroke(); ctx.restore();
      mitt(hands[i][0], hands[i][1], 30, PAL.skinD, i ? 0.4 : -0.4, i ? 1 : -1);
    }
  };
  if (!over) drawArms();
  if (p.arms === 'point') { ctx.save(); ctx.translate(hands[1][0], hands[1][1] - 20); rrect(-9, -52, 18, 50, 9); fs(PAL.skinD, 6); ctx.restore(); }
  if (p.arms === 'flex') { // bicep bump + sparkle
    const bx = (sh[1][0] + hands[1][0]) / 2 + 40, by = (sh[1][1] + hands[1][1]) / 2 + 20;
    ell(bx, by - 20, 48, 40, -0.6); fs(PAL.track, 9);
  }
  if (p.arms === 'doc') { // red booklet
    ctx.save(); ctx.translate(hands[1][0] + 10, hands[1][1] - 75); ctx.rotate(0.12);
    rrect(-62, -84, 124, 168, 10); fs('#b3122a', 9);
    ell(0, -22, 30, 30); fs('#f5c542', 6);
    ell(0, -22, 14, 14); ink(5); ctx.stroke();
    rrect(-38, 30, 76, 10, 5); ctx.fillStyle = '#f5c542'; ctx.fill(); rrect(-28, 50, 56, 8, 4); ctx.fill();
    ctx.restore();
    mitt(hands[1][0], hands[1][1], 30, PAL.skinD, 0.4, 1);
  }

  // head
  ctx.save(); ctx.translate(0, -650 + bob); ctx.rotate(p.headRot);
  rrect(-34, 105, 68, 60, 12); fs(PAL.skinD2, 8);
  ell(-168 + tr * 25, 15, 26, 38); fs(PAL.skinD, 8);
  ell(168 + tr * 25, 15, 26, 38); fs(PAL.skinD, 8);
  // cap bill sticking out behind (backwards cap)
  ctx.save(); ctx.rotate(-0.12); ell(60 - tr * 40, -150, 130, 30); fs(PAL.cap2, 9); ctx.restore();
  const headP = () => spline([[0, -150], [118, -132], [168, -55], [175, 35], [150, 110], [82, 160], [0, 172], [-82, 160], [-150, 110], [-175, 35], [-168, -55], [-118, -132]]);
  cel(headP, PAL.skinD, PAL.skinD2, -16, -10, 10);
  // cap dome
  const capP = () => { ctx.beginPath(); ctx.moveTo(-172, -48); ctx.bezierCurveTo(-170, -200, 170, -200, 172, -48); ctx.quadraticCurveTo(0, -78, -172, -48); ctx.closePath(); };
  cel(capP, PAL.cap, PAL.cap2, -14, -4, 10);
  // strap opening at the front
  const fx = tr * 40;
  ctx.save(); capP(); ctx.clip();
  ctx.beginPath(); ctx.arc(fx, -62, 46, Math.PI, 0); ctx.closePath(); fs(PAL.hairS2, 7);
  ink(6); ctx.beginPath(); ctx.moveTo(fx - 46, -82); ctx.lineTo(fx + 46, -82); ctx.stroke();
  ctx.restore();
  ink(7); ctx.beginPath(); ctx.moveTo(-172, -48); ctx.quadraticCurveTo(0, -78, 172, -48); ctx.stroke();
  // eyes: sleepy, slightly unfocused
  const wide = p.eyesWide;
  const lidCol = PAL.skinD;
  const lid = p.lid * (1 - wide);
  const ery = 44 + 14 * wide, erx = 40 + 8 * wide;
  eye(-56 + fx, 2, erx, ery, 1, (p.pup[0] - 0.15) * 16, p.pup[1] * 18 + 6, 12 + 2 * wide, { lid, lidCol });
  eye(56 + fx, 2, erx, ery, 1, (p.pup[0] + 0.2) * 16, p.pup[1] * 18 + 6, 12 + 2 * wide, { lid, lidCol });
  if (p.sparkle > 0) {
    for (const ex of [-56 + fx, 56 + fx]) { ctx.save(); ctx.translate(ex + 10, -8); ctx.scale(p.sparkle, p.sparkle); star4(0, 0, 18, '#fff'); ctx.restore(); }
  }
  // brows
  ink(14);
  ctx.beginPath(); ctx.moveTo(-100 + fx, -52 - p.browL * 10); ctx.quadraticCurveTo(-60 + fx, -80 - p.browL * 30, -22 + fx, -62 - p.browL * 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(100 + fx, -52 - p.browR * 10); ctx.quadraticCurveTo(60 + fx, -80 - p.browR * 30, 22 + fx, -62 - p.browR * 12); ctx.stroke();
  // nose
  ell(fx * 1.2, 52, 30, 23); fs(PAL.skinD2, 7);
  // freckles
  ctx.fillStyle = '#c4794e';
  for (const [a, b] of [[-90, 60], [-74, 74], [-104, 78], [90, 60], [74, 74], [104, 78]]) { ell(a + fx, b, 4, 4); ctx.fill(); }
  // mouth
  const mx = fx * 1.15, my = 112;
  switch (p.mouth) {
    case 'smug':
      ink(9); ctx.beginPath(); ctx.moveTo(mx - 52, my - 2); ctx.quadraticCurveTo(mx, my + 22, mx + 58, my - 20); ctx.stroke();
      rrect(mx - 6, my + 6, 20, 20, 3); fs('#fff', 5); break;
    case 'grin': {
      const pth = () => { ctx.beginPath(); ctx.moveTo(mx - 70, my - 14); ctx.quadraticCurveTo(mx, my + 70, mx + 70, my - 14); ctx.quadraticCurveTo(mx, my + 8, mx - 70, my - 14); ctx.closePath(); };
      pth(); fs('#fff', 8); ink(5); ctx.beginPath(); ctx.moveTo(mx, my + 2); ctx.lineTo(mx, my + 34); ctx.stroke(); break;
    }
    case 'talk': {
      const o = p.open;
      if (o < 0.08) { ink(9); ctx.beginPath(); ctx.moveTo(mx - 45, my); ctx.quadraticCurveTo(mx, my + 16, mx + 50, my - 10); ctx.stroke(); }
      else {
        openMouth(mx, my - 4, 40 + 10 * o, 12 + 50 * o, { teeth: false, smile: 0.4 });
        rrect(mx - 22, my - 6 - 12 * o, 20, 22, 3); fs('#fff', 5); rrect(mx + 2, my - 6 - 12 * o, 20, 22, 3); fs('#fff', 5);
      }
      break;
    }
    case 'o': ell(mx, my + 6, 20, 24); fs('#4a0b18', 8); break;
    default: ink(9); ctx.beginPath(); ctx.moveTo(mx - 40, my); ctx.lineTo(mx + 40, my); ctx.stroke();
  }
  ctx.restore();
  if (p.phone && (p.arms === 'phone' || p.arms === 'phoneUp')) {
    const [qx, qy] = hands[1];
    ctx.save(); ctx.translate(qx + 4, qy - 48); ctx.rotate(-0.15);
    rrect(-32, -58, 64, 110, 11); fs('#1b1b22', 8);
    rrect(-23, -47, 46, 86, 5); ctx.fillStyle = `rgb(${120 + 100 * p.phoneGlow},225,255)`; ctx.fill();
    ctx.restore();
    mitt(qx, qy, 30, PAL.skinD, 0.4, 1);
  }
  if (crossed) { // crossed arms drawn on top of torso
    limb([-112, -500 + bob], [90, -405 + bob], 30, 54, PAL.track);
    limb([112, -500 + bob], [-90, -395 + bob], -30, 54, PAL.track);
    mitt(95, -405 + bob, 28, PAL.skinD, 0.3); mitt(-95, -395 + bob, 28, PAL.skinD, -0.3, -1);
  }
  ctx.restore();
}

function star4(x, y, r, col) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2; const rr = i % 2 ? r * 0.28 : r; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}

// ---------------------------------------------------------------- PENNYWISE
function fuzzBall(x, y, r, col, seed = 1) {
  ctx.beginPath();
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2; const rr = r * (i % 2 ? 0.82 : 1.05);
    i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); fs(col, 6);
}

function balloon(x, y, r, def = 0, t = 0) { // def 0..1 deflation
  const rr = r * (1 - 0.55 * def), sq = 1 + 0.35 * def;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.7) * 0.06 + def * 0.5);
  const pth = () => { ctx.beginPath(); ctx.moveTo(0, rr * 1.15 * sq); ctx.bezierCurveTo(-rr * 1.25, rr * 0.6 * sq, -rr * 1.05, -rr * 1.1, 0, -rr * 1.1); ctx.bezierCurveTo(rr * 1.05, -rr * 1.1, rr * 1.25, rr * 0.6 * sq, 0, rr * 1.15 * sq); ctx.closePath(); };
  cel(pth, PAL.balloon, PAL.balloon2, -rr * 0.18, -rr * 0.12, 9);
  ell(-rr * 0.38, -rr * 0.45, rr * 0.16, rr * 0.3, 0.5); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  poly([[0, rr * 1.12 * sq], [-12, rr * 1.12 * sq + 18], [12, rr * 1.12 * sq + 18]]); fs(PAL.balloon2, 6);
  ctx.restore();
  return [x, y + rr * 1.15 * sq + 16];
}

function drawPenny(p) {
  p = Object.assign({ x: 0, y: 0, s: 1, sq: 1, rot: 0, turn: 0, grin: 0.3, mouth: 'grin', open: 0, eyes: 1, eyeGlow: 0,
    pup: [0, 0], pupR: 1, browUp: 0, sad: 0, arms: 'balloon', balloon: true, deflate: 0, t: 0, headTilt: 0, tear: -1,
    confused: 0, phone: false, headScale: 1, flip: 1, lean: 0 }, p);
  ctx.save();
  ctx.translate(p.x, p.y); ctx.rotate(p.rot);
  ctx.scale(p.s / Math.sqrt(p.sq) * p.flip, p.s * Math.sqrt(p.sq));
  autoLW();
  const t = p.t, sway = Math.sin(t * 1.6) * 6;

  // legs (puffy)
  for (let i = 0; i < 2; i++) {
    const hx = i ? 62 : -62;
    limb([hx, -400], [hx * 1.25, -70], i ? 14 : -14, 96, PAL.suit);
    ink(5); ctx.beginPath(); ctx.moveTo(hx - 30, -250); ctx.quadraticCurveTo(hx, -230, hx + 30, -255); ctx.stroke();
    // ruffle cuff + shoe
    ell(hx * 1.25, -78, 64, 22); fs(PAL.ruff, 7);
    ell(hx * 1.25 + (i ? 18 : -18), -30, 66, 32); fs('#3a2a4a', 9);
    fuzzBall(hx * 1.25 + (i ? 30 : -30), -52, 22, PAL.pom);
  }

  // arms
  const sh = [[-150, -720], [150, -720]];
  let hands, bends, overHead = false;
  switch (p.arms) {
    case 'claws': { const w = Math.sin(t * 9) * 16; hands = [[-300, -950 + w], [300, -950 - w]]; bends = [60, -60]; break; }
    case 'phone': hands = [[-210, -430], [150, -1010]]; bends = [-30, 60]; overHead = true; break;
    case 'phoneLook': hands = [[-210, -430], [60, -800]]; bends = [-30, 70]; break;
    case 'sad': hands = [[-120, -440], [120, -440]]; bends = [-30, 30]; break;
    case 'shrug': hands = [[-280, -820], [280, -820]]; bends = [70, -70]; break;
    case 'down': hands = [[-215, -420], [215, -420]]; bends = [-30, 30]; break;
    default: hands = [[-215, -420], [250, -760]]; bends = [-30, 50]; // balloon
  }
  // balloon string & balloon (behind body if held up high)
  let bpos = null;
  if (p.balloon) {
    const hb = p.arms === 'balloon' ? hands[1] : (p.arms === 'sad' ? hands[1] : hands[0]);
    const bx = hb[0] + 90 + sway * 2 + p.deflate * 40, by = hb[1] - 420 + p.deflate * 330;
    bpos = [bx, by, hb];
  }
  const drawBalloon = () => {
    if (!bpos) return;
    const [bx, by, hb] = bpos;
    const knot = [bx, by + 110 * (1 - 0.55 * p.deflate) * (1 + 0.35 * p.deflate) + 16];
    ink(4); ctx.beginPath(); ctx.moveTo(hb[0], hb[1] - 10);
    ctx.bezierCurveTo(hb[0] + 40, hb[1] - 120, knot[0] - 40 + Math.sin(t * 2) * 20, knot[1] + 80, knot[0], knot[1]); ctx.stroke();
    balloon(bx, by, 110, p.deflate, t);
  };
  drawBalloon();

  // body
  const body = () => spline([[-120, -775], [120, -775], [188, -722], [205, -600], [188, -455], [150, -372], [0, -345], [-150, -372], [-188, -455], [-205, -600], [-188, -722]]);
  cel(body, PAL.suit, PAL.suit2, -22, -6, 10);
  ink(6); // folds
  ctx.beginPath(); ctx.moveTo(-120, -520); ctx.quadraticCurveTo(-90, -470, -110, -420); ctx.moveTo(120, -560); ctx.quadraticCurveTo(95, -500, 118, -440); ctx.moveTo(-60, -400); ctx.quadraticCurveTo(-40, -380, -10, -395); ctx.stroke();
  for (let i = 0; i < 3; i++) fuzzBall(0, -690 + i * 95, 26, PAL.pom);

  const drawArms = () => {
    for (let i = 0; i < 2; i++) {
      limb(sh[i], hands[i], bends[i], 74, PAL.suit);
      // ruffled cuff
      const ang = Math.atan2(hands[i][1] - sh[i][1], hands[i][0] - sh[i][0]);
      ctx.save(); ctx.translate(hands[i][0] - Math.cos(ang) * 30, hands[i][1] - Math.sin(ang) * 30); ctx.rotate(ang + Math.PI / 2);
      ell(0, 0, 50, 18); fs(PAL.ruff, 6); ctx.restore();
      if (p.arms === 'claws') { // spread gloved fingers
        ctx.save(); ctx.translate(hands[i][0], hands[i][1]); ctx.rotate(i ? 0.3 : -0.3);
        for (let f = 0; f < 4; f++) { const a = -Math.PI / 2 + (f - 1.5) * 0.42; ctx.save(); ctx.rotate(a + Math.PI / 2); rrect(-11, -75, 22, 66, 11); fs(PAL.glove, 6); ctx.restore(); }
        ell(0, 0, 36, 32); fs(PAL.glove, 8); ctx.restore();
      } else mitt(hands[i][0], hands[i][1], 34, PAL.glove, i ? 0.3 : -0.3, i ? 1 : -1);
    }
    if (p.phone) {
      const [qx, qy] = hands[1];
      ctx.save(); ctx.translate(qx - 10, qy - 30); ctx.rotate(p.arms === 'phone' ? 0.35 : -0.2);
      rrect(-34, -62, 68, 118, 12); fs('#1b1b22', 8);
      rrect(-25, -50, 50, 92, 6); ctx.fillStyle = '#9fe6ff'; ctx.fill();
      ctx.restore();
      mitt(qx, qy, 34, PAL.glove, 0.3, 1);
    }
  };
  if (!overHead) drawArms();

  // ruff collar (two layers)
  const ruff = (rx, ry, y, col, n) => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2; const a2 = (i + 0.5) / n * Math.PI * 2;
      const x1 = Math.cos(a) * rx, y1 = y + Math.sin(a) * ry;
      const xm = Math.cos(a2) * rx * 1.12, ym = y + Math.sin(a2) * ry * 1.25;
      const x2 = Math.cos(a + Math.PI * 2 / n) * rx, y2 = y + Math.sin(a + Math.PI * 2 / n) * ry;
      if (!i) ctx.moveTo(x1, y1);
      if (i < n) ctx.quadraticCurveTo(xm, ym, x2, y2);
    }
    ctx.closePath(); fs(col, 8);
  };
  ruff(250, 66, -790, PAL.ruff2, 18);
  ruff(212, 54, -800, PAL.ruff, 16);

  // head
  ctx.save(); ctx.translate(0, -1010); ctx.rotate(p.headTilt); ctx.scale(p.headScale, p.headScale);
  const fx = p.turn * 30;
  // hair tufts
  const tuft = (side) => {
    ctx.save(); ctx.scale(side, 1);
    ctx.beginPath(); ctx.moveTo(150, -150);
    const spikes = [[300, -230], [235, -150], [340, -120], [250, -70], [330, -10], [230, 0], [280, 60], [190, 40]];
    let prev = [150, -150];
    for (let i = 0; i < spikes.length; i++) {
      const s = spikes[i]; const wob = Math.sin(t * 3 + i * 1.7) * 8;
      ctx.quadraticCurveTo((prev[0] + s[0]) / 2 + 20, (prev[1] + s[1]) / 2 - 22, s[0] + wob, s[1] + wob * 0.5); prev = s;
    }
    ctx.quadraticCurveTo(170, 40, 150, 30); ctx.closePath();
    ctx.fillStyle = PAL.clownHair; ctx.fill(); ink(9); ctx.stroke();
    ink(5, PAL.clownHair2); ctx.beginPath(); ctx.moveTo(190, -110); ctx.quadraticCurveTo(250, -100, 280, -60); ctx.moveTo(185, -30); ctx.quadraticCurveTo(230, -10, 250, 20); ctx.stroke();
    ctx.restore();
  };
  tuft(-1); tuft(1);
  const headP = () => spline([[0, -258], [125, -230], [198, -140], [212, -30], [188, 72], [130, 152], [60, 192], [0, 200], [-60, 192], [-130, 152], [-188, 72], [-212, -30], [-198, -140], [-125, -230]]);
  cel(headP, PAL.clownFace, PAL.clownFace2, -18, -10, 10);
  // forehead wrinkles
  ink(5, 'rgba(120,110,150,0.7)');
  ctx.beginPath(); ctx.moveTo(-80 + fx, -175); ctx.quadraticCurveTo(fx, -190, 80 + fx, -175); ctx.moveTo(-60 + fx, -150); ctx.quadraticCurveTo(fx, -162, 60 + fx, -150); ctx.stroke();
  // eye sockets
  ctx.fillStyle = 'rgba(160,150,190,0.45)';
  ell(-76 + fx, -28, 72, 64); ctx.fill(); ell(76 + fx, -28, 72, 64); ctx.fill();
  // red make-up stripes from mouth corners up through the eyes
  const grinW = 1 + p.grin * 0.45;
  const sadK = p.sad;
  ctx.fillStyle = PAL.clownRed;
  for (const s of [-1, 1]) {
    const mx = s * 98 * grinW, my = 108 + sadK * 40;
    ctx.beginPath(); ctx.moveTo(mx - s * 14, my + 4);
    ctx.quadraticCurveTo(s * 100 + fx, 20, s * 92 + fx, -60);
    ctx.quadraticCurveTo(s * 88 + fx, -130, s * 70 + fx, -168);
    ctx.quadraticCurveTo(s * 66 + fx, -110, s * 62 + fx, -60);
    ctx.quadraticCurveTo(s * 62 + fx, 30, mx + s * 12, my + 4);
    ctx.closePath(); ctx.fill();
  }
  // painted brows high up
  ink(7, PAL.clownRed);
  for (const s of [-1, 1]) {
    const lift = p.browUp * 20 + (s === -1 ? p.confused * 30 : -p.confused * 6);
    ctx.beginPath();
    if (sadK > 0.2) { ctx.moveTo(s * 130 + fx, -95 + sadK * 10 - lift); ctx.quadraticCurveTo(s * 80 + fx, -120 - lift, s * 30 + fx, -138 - sadK * 20 - lift); }
    else { ctx.moveTo(s * 135 + fx, -100 - lift); ctx.quadraticCurveTo(s * 80 + fx, -150 - lift, s * 28 + fx, -112 - lift); }
    ctx.stroke();
  }
  // eyes (yellow irises, one lazy)
  const eo = p.eyes;
  for (const s of [-1, 1]) {
    const ex = s * 76 + fx, ey = -28;
    const lazy = s === -1 ? [-0.25, 0.1] : [0, 0];
    if (p.eyeGlow > 0) glow(ex, ey, 120, 'rgba(255,220,0,A)', 0.6 * p.eyeGlow);
    const sz = 1 + p.confused * (s === -1 ? 0.25 : -0.1);
    eye(ex, ey, 54 * sz, 46 * sz, eo, (p.pup[0] + lazy[0]) * 20, (p.pup[1] + lazy[1]) * 16, 12 * p.pupR,
      { iris: p.eyeGlow > 0.5 ? '#fff36a' : '#ffcc00', w: 8, white: sadK > 0.5 ? '#eaf6ff' : '#fff' });
    if (sadK < 0.3 && p.confused < 0.3 && eo > 0.3) { // menacing lid line angled toward the nose
      ctx.save(); ell(ex, ey, 54 * sz, 46 * sz * eo); ctx.clip();
      ctx.fillStyle = 'rgba(150,140,185,0.9)';
      ctx.beginPath(); ctx.moveTo(ex - 70, ey - 70); ctx.lineTo(ex + 70, ey - 70);
      ctx.lineTo(ex + 70, ey - 46 - s * 24 * (1 - p.browUp)); ctx.lineTo(ex - 70, ey - 46 + s * 24 * (1 - p.browUp)); ctx.closePath(); ctx.fill();
      ink(7); ctx.beginPath(); ctx.moveTo(ex + 70, ey - 46 - s * 24 * (1 - p.browUp)); ctx.lineTo(ex - 70, ey - 46 + s * 24 * (1 - p.browUp)); ctx.stroke();
      ctx.restore();
    }
    if (sadK > 0.3) { // droopy upper lids
      ctx.save(); ell(ex, ey, 54 * sz, 46 * sz * Math.max(0.06, eo)); ctx.clip();
      ctx.fillStyle = PAL.clownFace2; ctx.beginPath(); ctx.moveTo(ex - 60, ey - 60); ctx.lineTo(ex + 60, ey - 60);
      ctx.lineTo(ex + s * -60, ey - 50 + 30 * sadK); ctx.lineTo(ex + s * 60, ey - 50 + 50 * sadK * 0.2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  // nose
  ell(fx * 1.1, 48, 24, 20); fs(PAL.clownRed, 7);
  ell(fx * 1.1 - 7, 42, 6, 5); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
  // mouth
  const mx = fx, my = 118;
  if (p.mouth === 'grin') {
    const w = 100 * grinW, o = p.open;
    const lips = () => { ctx.beginPath(); ctx.moveTo(mx - w, my - 22); ctx.bezierCurveTo(mx - w * 0.4, my + 70 + o * 40, mx + w * 0.4, my + 70 + o * 40, mx + w, my - 22);
      ctx.bezierCurveTo(mx + w * 0.5, my + 20 + o * 6, mx - w * 0.5, my + 20 + o * 6, mx - w, my - 22); ctx.closePath(); };
    const inner = () => { ctx.beginPath(); ctx.moveTo(mx - w * 0.82, my - 6); ctx.bezierCurveTo(mx - w * 0.35, my + 48 + o * 45, mx + w * 0.35, my + 48 + o * 45, mx + w * 0.82, my - 6);
      ctx.bezierCurveTo(mx + w * 0.4, my + 24, mx - w * 0.4, my + 24, mx - w * 0.82, my - 6); ctx.closePath(); };
    lips(); fs(PAL.clownRed, 8);
    inner(); ctx.fillStyle = '#3b0710'; ctx.fill();
    ctx.save(); inner(); ctx.clip();
    ctx.fillStyle = '#fffbe6';
    const n = 9;
    for (let i = 0; i < n; i++) { const tx = mx - w * 0.82 + (i + 0.5) * (w * 1.64 / n);
      ctx.beginPath(); ctx.moveTo(tx - w * 0.09, my + 6); ctx.lineTo(tx, my + 38 + (i % 2) * 6); ctx.lineTo(tx + w * 0.09, my + 6); ctx.closePath(); ctx.fill(); ink(3); ctx.stroke(); }
    ctx.restore();
    inner(); ink(6); ctx.stroke();
  } else if (p.mouth === 'roar') {
    const o = p.open;
    ctx.fillStyle = PAL.clownRed; ell(mx, my + 40 + 40 * o, 120, 70 + 85 * o); ctx.fill(); ink(9); ctx.stroke();
    openMouth(mx, my + 20, 92, 40 + 110 * o, { sharp: 7, inside: '#2a040b', tongue: '#a3203a', lw: 7 });
  } else if (p.mouth === 'o') {
    ell(mx, my + 10, 46, 34); fs(PAL.clownRed, 8); ell(mx, my + 12, 24, 18); ctx.fillStyle = '#3b0710'; ctx.fill();
  } else if (p.mouth === 'talk') {
    const o = p.open;
    ell(mx, my + 12 + o * 20, 70, 30 + o * 36); fs(PAL.clownRed, 8);
    openMouth(mx, my + 12, 46, 6 + 40 * o, { inside: '#3b0710', tongue: '#c23656', lw: 6 });
  } else if (p.mouth === 'flat') {
    rrect(mx - 85, my, 170, 26, 13); fs(PAL.clownRed, 8);
  } else if (p.mouth === 'frown') {
    const o = p.open;
    ctx.beginPath(); ctx.moveTo(mx - 90, my + 60); ctx.bezierCurveTo(mx - 40, my - 10, mx + 40, my - 10, mx + 90, my + 60);
    ctx.bezierCurveTo(mx + 40, my + 20 + o * 30, mx - 40, my + 20 + o * 30, mx - 90, my + 60); ctx.closePath(); fs(PAL.clownRed, 8);
    if (o > 0.1) { ell(mx, my + 34, 30, 6 + 18 * o); ctx.fillStyle = '#3b0710'; ctx.fill(); }
    // wobbly chin
    ink(5); ctx.beginPath(); ctx.moveTo(mx - 20, my + 92); ctx.quadraticCurveTo(mx, my + 82 + Math.sin(t * 30) * 4, mx + 20, my + 92); ctx.stroke();
  }
  // tear
  if (p.tear >= 0) {
    const ty = -10 + p.tear * 200, tx = 60 + fx + p.tear * 20;
    ctx.save(); ctx.translate(tx, ty); ctx.scale(0.9 + p.tear * 0.3, 0.9 + p.tear * 0.3);
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(12, -8, 20, 4, 20, 14); ctx.arc(0, 14, 20, 0, Math.PI); ctx.bezierCurveTo(-20, 4, -12, -8, 0, -30); ctx.closePath(); fs('#8fe3ff', 6);
    ctx.restore();
  }
  ctx.restore(); // head
  if (overHead) drawArms();
  ctx.restore();
}
