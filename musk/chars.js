// ===== characters for "son of Elon" (original cartoon designs) =====
// Feet at (0,0), y up = negative. Body proportions depend on age.

const C = {
  skin: '#f6c9a2', skin2: '#dc9e77', skinE: '#f3c39a', skinE2: '#d69a70',
  heroHair: '#3d2416', heroHair2: '#26150b', heroShirt: '#24356e', heroShirt2: '#17224d', heroPants: '#5b7fc2', heroPants2: '#3e5d98',
  iris: '#2f9bff', elonHair: '#3b2a20', elonHair2: '#24180f', blazer: '#22232b', blazer2: '#121318', tee: '#2f3140', jeans: '#2e3b5c',
};

function mitt(x, y, r, col, ang = 0, thumb = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ell(r * 0.55 * thumb, -r * 0.55, r * 0.42, r * 0.32, -0.6 * thumb); fs(col, 7);
  ell(0, 0, r, r * 0.9); fs(col, 8);
  ctx.restore();
}
function thumbUp(x, y, r, col, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  rrect(-r * 0.32, -r * 1.75, r * 0.64, r * 1.2, r * 0.32); fs(col, 7);
  ell(0, 0, r, r * 0.85); fs(col, 8);
  ink(5); ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.1); ctx.lineTo(r * 0.5, -r * 0.1); ctx.moveTo(-r * 0.6, r * 0.3); ctx.lineTo(r * 0.5, r * 0.3); ctx.stroke();
  ctx.restore();
}
function star4(x, y, r, col) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2; const rr = i % 2 ? r * 0.28 : r; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function sweatDrop(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.bezierCurveTo(14, -10, 22, 4, 22, 14);
  ctx.arc(0, 14, 22, 0, Math.PI); ctx.bezierCurveTo(-22, 4, -14, -10, 0, -34); ctx.closePath();
  fs('#8fe3ff', 6); ell(-7, 10, 5, 8); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
function eye(x, y, rx, ry, open, px, py, pr, opt = {}) {
  const oy = Math.max(0.06, open);
  ell(x, y, rx, ry * oy); fs('#fff', opt.w || 8);
  if (oy > 0.2) {
    ctx.save(); ell(x, y, rx, ry * oy); ctx.clip();
    if (opt.iris) { ell(x + px, y + py, pr * 1.9, pr * 1.9); fs(opt.iris, 3); }
    ell(x + px, y + py, pr, pr); ctx.fillStyle = INK; ctx.fill();
    ell(x + px - pr * 0.55, y + py - pr * 0.6, pr * 0.5, pr * 0.5); ctx.fillStyle = '#fff'; ctx.fill();
    ell(x + px + pr * 0.6, y + py + pr * 0.5, pr * 0.22, pr * 0.22); ctx.fill();
    if (opt.lid) { ctx.fillStyle = opt.lidCol; ctx.fillRect(x - rx - 5, y - ry - 5, rx * 2 + 10, (ry * 2 + 10) * opt.lid);
      ink(6); ctx.beginPath(); ctx.moveTo(x - rx, y - ry - 5 + (ry * 2 + 10) * opt.lid); ctx.lineTo(x + rx, y - ry - 5 + (ry * 2 + 10) * opt.lid); ctx.stroke(); }
    ctx.restore();
    ell(x, y, rx, ry * oy); ink(opt.w || 8); ctx.stroke();
  } else { // closed / happy arc
    ink(8); ctx.beginPath();
    if (opt.happy) { ctx.moveTo(x - rx, y + ry * 0.2); ctx.quadraticCurveTo(x, y - ry * 0.7, x + rx, y + ry * 0.2); }
    else { ctx.moveTo(x - rx, y); ctx.quadraticCurveTo(x, y + ry * 0.3, x + rx, y); }
    ctx.stroke();
  }
}
function openMouth(x, y, w, h, opt = {}) {
  const path = () => {
    ctx.beginPath(); ctx.moveTo(x - w, y - h * 0.25);
    ctx.quadraticCurveTo(x, y - h * 0.45 - (opt.smile || 0) * h * 0.2, x + w, y - h * 0.25);
    ctx.bezierCurveTo(x + w * 1.05, y + h * 0.5, x + w * 0.5, y + h, x, y + h);
    ctx.bezierCurveTo(x - w * 0.5, y + h, x - w * 1.05, y + h * 0.5, x - w, y - h * 0.25); ctx.closePath();
  };
  path(); ctx.fillStyle = '#5a1020'; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ell(x, y + h * 0.95, w * 0.7, h * 0.45); ctx.fillStyle = '#ef6a86'; ctx.fill();
  if (opt.teeth !== false) { ctx.fillStyle = '#fff'; ctx.fillRect(x - w, y - h, w * 2, h * 0.7); }
  ctx.restore();
  path(); ink(opt.lw || 7); ctx.stroke();
}
function mouth(type, x, y, s, o = 0) { // s = size unit
  switch (type) {
    case 'smile': ink(8); ctx.beginPath(); ctx.moveTo(x - 34 * s, y - 6 * s); ctx.quadraticCurveTo(x, y + 26 * s, x + 34 * s, y - 6 * s); ctx.stroke(); break;
    case 'grin': {
      const p = () => { ctx.beginPath(); ctx.moveTo(x - 52 * s, y - 12 * s); ctx.quadraticCurveTo(x, y + 64 * s, x + 52 * s, y - 12 * s); ctx.quadraticCurveTo(x, y + 2 * s, x - 52 * s, y - 12 * s); ctx.closePath(); };
      p(); fs('#fff', 7);
      ctx.save(); p(); ctx.clip(); ell(x, y + 40 * s, 30 * s, 14 * s); ctx.fillStyle = '#ef6a86'; ctx.fill(); ctx.restore();
      ink(4); ctx.beginPath(); ctx.moveTo(x - 46 * s, y + 6 * s); ctx.quadraticCurveTo(x, y + 18 * s, x + 46 * s, y + 6 * s); ctx.stroke();
      p(); ink(7); ctx.stroke(); break;
    }
    case 'open': openMouth(x, y - 4 * s, (26 + 8 * o) * s, (16 + 34 * o) * s, { smile: 0.5 }); break;
    case 'shock': openMouth(x, y - 2 * s, 26 * s, (50 + 20 * o) * s, { teeth: false }); break;
    case 'scream': openMouth(x, y - 6 * s, 40 * s, (60 + 20 * o) * s, {}); break;
    case 'frown': ink(8); ctx.beginPath(); ctx.moveTo(x - 30 * s, y + 10 * s); ctx.quadraticCurveTo(x, y - 14 * s, x + 30 * s, y + 10 * s); ctx.stroke(); break;
    case 'smug': ink(8); ctx.beginPath(); ctx.moveTo(x - 30 * s, y + 2 * s); ctx.quadraticCurveTo(x + 4 * s, y + 14 * s, x + 36 * s, y - 12 * s); ctx.stroke(); break;
    case 'wavy': ink(7); ctx.beginPath(); for (let i = 0; i <= 10; i++) { const xx = x - 30 * s + i * 6 * s; const yy = y + Math.sin(i * 1.5) * 5 * s; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); break;
    case 'o': ell(x, y + 4 * s, 14 * s, 17 * s); fs('#5a1020', 7); break;
    case 'tongue': {
      ink(8); ctx.beginPath(); ctx.moveTo(x - 32 * s, y); ctx.quadraticCurveTo(x, y + 22 * s, x + 32 * s, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 2 * s, y + 10 * s); ctx.quadraticCurveTo(x + 6 * s, y + 40 * s, x + 20 * s, y + 34 * s); ctx.quadraticCurveTo(x + 26 * s, y + 18 * s, x + 22 * s, y + 8 * s); fs('#ef6a86', 6); break;
    }
    default: ink(8); ctx.beginPath(); ctx.moveTo(x - 26 * s, y); ctx.lineTo(x + 26 * s, y); ctx.stroke();
  }
}

// ---------------------------------------------------------------- body proportions
const BODY = {
  toddler: { headY: -372, rx: 124, ry: 128, shY: -238, shW: 66, waistY: -112, hipW: 40, legW: 44, armW: 36, torsoW: 80, handR: 21, shoe: [38, 19], eyeK: 0.86 },
  kid:     { headY: -548, rx: 118, ry: 124, shY: -416, shW: 78, waistY: -212, hipW: 44, legW: 48, armW: 38, torsoW: 92, handR: 22, shoe: [42, 20], eyeK: 0.86 },
  teen:    { headY: -784, rx: 112, ry: 124, shY: -648, shW: 104, waistY: -360, hipW: 50, legW: 54, armW: 44, torsoW: 116, handR: 25, shoe: [48, 23], eyeK: 0.82 },
  adult:   { headY: -975, rx: 138, ry: 158, shY: -800, shW: 136, waistY: -462, hipW: 62, legW: 64, armW: 54, torsoW: 152, handR: 29, shoe: [58, 26], eyeK: 0.7 },
  woman:   { headY: -890, rx: 106, ry: 120, shY: -752, shW: 108, waistY: -446, hipW: 52, legW: 46, armW: 42, torsoW: 122, handR: 24, shoe: [46, 22], eyeK: 0.72 },
};

const LOOK = {
  hero: { hair: 'hero', shirt: C.heroShirt, shirt2: C.heroShirt2, pants: C.heroPants, pants2: C.heroPants2, shoe: '#ffffff', shoeAcc: '#ff4d4d', iris: C.iris, logo: 'X', skin: C.skin, skin2: C.skin2 },
  elon: { hair: 'elon', shirt: C.tee, shirt2: '#1d1f2a', pants: C.jeans, pants2: '#1f2942', shoe: '#1a1a1f', iris: '#4a7a5a', jacket: C.blazer, jacket2: C.blazer2, skin: C.skinE, skin2: C.skinE2, jaw: true },
  mom: { hair: 'mom', shirt: '#9b6fd6', shirt2: '#7149ad', pants: '#3b4466', pants2: '#2a3150', shoe: '#5b3a2a', iris: '#5b8f3a', skin: '#f7cfae', skin2: '#e0a985', lashes: true },
  nurse: { hair: 'nurse', shirt: '#7fd3d9', shirt2: '#4fa9b0', pants: '#7fd3d9', pants2: '#4fa9b0', shoe: '#ffffff', iris: '#3a6fb0', skin: '#f2c49c', skin2: '#d89c74', lashes: true },
  teacher: { hair: 'teacher', shirt: '#b0384a', shirt2: '#842636', pants: '#3a3550', pants2: '#28243a', shoe: '#3a2a2a', iris: '#6a5a3a', skin: '#f3c8a4', skin2: '#d9a07d', glasses: true, lashes: true, skirt: '#4a4560' },
  kidA: { hair: 'bowl', shirt: '#ff8a3d', shirt2: '#d9661f', pants: '#3f6f4a', pants2: '#2c5236', shoe: '#ffffff', iris: '#3a8f5a', skin: '#f7d2b0', skin2: '#e0ab88' },
  kidB: { hair: 'pigtails', shirt: '#ff5fa2', shirt2: '#d93d80', pants: '#5a4ab8', pants2: '#40349a', shoe: '#ffffff', iris: '#7a4a2a', skin: '#e8b48c', skin2: '#c98d66', lashes: true },
  teenA: { hair: 'spiky', shirt: '#3cc46c', shirt2: '#279350', pants: '#34405e', pants2: '#252e46', shoe: '#ffffff', iris: '#5a7a3a', skin: '#f7d2b0', skin2: '#e0ab88' },
  teenB: { hair: 'long', shirt: '#ffcf3a', shirt2: '#d9a51a', pants: '#5a4ab8', pants2: '#40349a', shoe: '#ffffff', iris: '#4a3a8a', skin: '#efc29b', skin2: '#d39d75', lashes: true },
};

// ---------------------------------------------------------------- hair
function hairBack(style, B, t) {
  const { rx, ry } = B;
  if (style === 'mom' || style === 'long') {
    const col = style === 'mom' ? '#b0532a' : '#2a1d3a';
    spline([[-rx * 0.95, -ry * 0.5], [-rx * 1.12, ry * 0.4], [-rx * 1.18, ry * 1.45], [-rx * 0.7, ry * 1.55], [rx * 0.7, ry * 1.55], [rx * 1.18, ry * 1.45], [rx * 1.12, ry * 0.4], [rx * 0.95, -ry * 0.5], [0, -ry * 1.1]]);
    fs(col, 9);
  }
  if (style === 'teacher') { ell(0, -ry * 1.05, rx * 0.42, ry * 0.36); fs('#9a98aa', 8); }
  if (style === 'pigtails') { for (const s of [-1, 1]) { ell(s * rx * 1.12, ry * 0.1, rx * 0.3, ry * 0.42, s * 0.4); fs('#2a1d16', 8); } }
}
function hairFront(style, B, t, opt = {}) {
  const { rx, ry } = B; const tr = opt.turn || 0;
  switch (style) {
    case 'hero': {
      const col = C.heroHair;
      ctx.beginPath();
      ctx.moveTo(-rx * 1.02, ry * 0.05);
      ctx.bezierCurveTo(-rx * 1.12, -ry * 0.9, -rx * 0.5, -ry * 1.18, 0, -ry * 1.12);
      ctx.bezierCurveTo(rx * 0.6, -ry * 1.16, rx * 1.12, -ry * 0.85, rx * 1.02, ry * 0.05);
      // fringe zigzag back to the left
      const fy = -ry * 0.42;
      ctx.lineTo(rx * 0.9, fy + 10);
      const n = 6;
      for (let i = 0; i <= n; i++) { const x = lerp(rx * 0.8, -rx * 0.85, i / n) + tr * 20; ctx.lineTo(x, i % 2 ? fy - ry * 0.18 : fy + ry * 0.08 + (i === 3 ? ry * 0.1 : 0)); }
      ctx.lineTo(-rx * 0.96, -ry * 0.2);
      ctx.closePath(); fs(col, 9);
      // signature cowlick curl on top
      const sw = Math.sin(t * 3) * 0.08 + (opt.boing || 0);
      ctx.save(); ctx.translate(rx * 0.05, -ry * 1.08); ctx.rotate(sw);
      ctx.beginPath(); ctx.moveTo(-rx * 0.16, 6); ctx.bezierCurveTo(-rx * 0.2, -ry * 0.45, rx * 0.42, -ry * 0.62, rx * 0.36, -ry * 0.3);
      ctx.bezierCurveTo(rx * 0.32, -ry * 0.12, rx * 0.12, -ry * 0.16, rx * 0.16, -ry * 0.3);
      ctx.bezierCurveTo(rx * 0.2, -ry * 0.42, rx * 0.02, -ry * 0.36, rx * 0.06, 6); ctx.closePath(); fs(col, 8);
      ctx.restore();
      ink(6, C.heroHair2); ctx.beginPath(); ctx.moveTo(-rx * 0.5, -ry * 0.88); ctx.quadraticCurveTo(-rx * 0.1, -ry * 1.02, rx * 0.25, -ry * 0.92); ctx.stroke();
      break;
    }
    case 'elon': {
      ctx.beginPath();
      ctx.moveTo(-rx * 1.0, -ry * 0.12);
      ctx.bezierCurveTo(-rx * 1.08, -ry * 0.75, -rx * 0.75, -ry * 1.2, -rx * 0.1, -ry * 1.22);
      ctx.bezierCurveTo(rx * 0.6, -ry * 1.28, rx * 1.12, -ry * 0.9, rx * 1.0, -ry * 0.12);
      ctx.lineTo(rx * 0.92, -ry * 0.25);
      // receding M hairline with a front swoop
      ctx.bezierCurveTo(rx * 0.85, -ry * 0.55, rx * 0.6, -ry * 0.62, rx * 0.45, -ry * 0.72);
      ctx.bezierCurveTo(rx * 0.25, -ry * 0.62, rx * 0.0, -ry * 0.66, -rx * 0.2, -ry * 0.74);
      ctx.bezierCurveTo(-rx * 0.45, -ry * 0.64, -rx * 0.75, -ry * 0.6, -rx * 0.9, -ry * 0.28);
      ctx.closePath(); fs(C.elonHair, 9);
      ink(5, C.elonHair2); ctx.beginPath(); ctx.moveTo(-rx * 0.4, -ry * 0.95); ctx.quadraticCurveTo(rx * 0.1, -ry * 1.1, rx * 0.55, -ry * 0.95); ctx.moveTo(-rx * 0.2, -ry * 0.85); ctx.quadraticCurveTo(rx * 0.2, -ry * 0.98, rx * 0.5, -ry * 0.82); ctx.stroke();
      break;
    }
    case 'mom': case 'long': {
      const col = style === 'mom' ? '#c2602f' : '#3a2a4f';
      ctx.beginPath(); ctx.moveTo(-rx * 1.02, -ry * 0.15);
      ctx.bezierCurveTo(-rx * 1.12, -ry * 0.95, -rx * 0.4, -ry * 1.22, 0.1 * rx, -ry * 1.14);
      ctx.bezierCurveTo(rx * 0.7, -ry * 1.16, rx * 1.12, -ry * 0.85, rx * 1.02, -ry * 0.15);
      ctx.bezierCurveTo(rx * 0.85, -ry * 0.55, rx * 0.5, -ry * 0.72, rx * 0.25, -ry * 0.82);
      ctx.bezierCurveTo(-rx * 0.1, -ry * 0.5, -rx * 0.6, -ry * 0.42, -rx * 1.02, -ry * 0.15); ctx.closePath(); fs(col, 9);
      ink(5, 'rgba(0,0,0,0.25)'); ctx.beginPath(); ctx.moveTo(rx * 0.25, -ry * 0.82); ctx.quadraticCurveTo(-rx * 0.2, -ry * 1.0, -rx * 0.6, -ry * 0.85); ctx.stroke();
      break;
    }
    case 'nurse': {
      ctx.beginPath(); ctx.moveTo(-rx * 1.02, 0); ctx.bezierCurveTo(-rx * 1.1, -ry * 0.95, rx * 1.1, -ry * 0.95, rx * 1.02, 0);
      ctx.bezierCurveTo(rx * 0.7, -ry * 0.55, -rx * 0.7, -ry * 0.55, -rx * 1.02, 0); fs('#f2d16b', 9);
      poly([[-rx * 0.55, -ry * 0.78], [rx * 0.55, -ry * 0.78], [rx * 0.45, -ry * 1.12], [-rx * 0.45, -ry * 1.12]]); fs('#ffffff', 8);
      rrect(-rx * 0.1, -ry * 1.04, rx * 0.2, ry * 0.18, 3); ctx.fillStyle = '#ff4d4d'; ctx.fill();
      rrect(-rx * 0.04, -ry * 1.1, rx * 0.08, ry * 0.3, 3); ctx.fill();
      break;
    }
    case 'teacher': {
      ctx.beginPath(); ctx.moveTo(-rx * 1.02, -ry * 0.05); ctx.bezierCurveTo(-rx * 1.1, -ry * 1.05, rx * 1.1, -ry * 1.05, rx * 1.02, -ry * 0.05);
      ctx.bezierCurveTo(rx * 0.8, -ry * 0.6, -rx * 0.8, -ry * 0.6, -rx * 1.02, -ry * 0.05); fs('#a9a7b8', 9);
      ink(5, '#7c7a8c'); ctx.beginPath(); ctx.moveTo(0, -ry * 0.98); ctx.lineTo(0, -ry * 0.62); ctx.stroke();
      break;
    }
    case 'bowl': {
      ctx.beginPath(); ctx.moveTo(-rx * 1.06, ry * 0.0); ctx.bezierCurveTo(-rx * 1.15, -ry * 1.2, rx * 1.15, -ry * 1.2, rx * 1.06, ry * 0.0);
      ctx.lineTo(rx * 0.9, -ry * 0.35); ctx.lineTo(-rx * 0.9, -ry * 0.35); ctx.closePath(); fs('#f2c14e', 9);
      break;
    }
    case 'pigtails': {
      ctx.beginPath(); ctx.moveTo(-rx * 1.04, ry * 0.05); ctx.bezierCurveTo(-rx * 1.12, -ry * 1.1, rx * 1.12, -ry * 1.1, rx * 1.04, ry * 0.05);
      ctx.bezierCurveTo(rx * 0.8, -ry * 0.45, rx * 0.2, -ry * 0.5, 0, -ry * 0.62); ctx.bezierCurveTo(-rx * 0.2, -ry * 0.5, -rx * 0.8, -ry * 0.45, -rx * 1.04, ry * 0.05); fs('#2a1d16', 9);
      for (const s of [-1, 1]) { ell(s * rx * 0.95, -ry * 0.25, 14, 14); fs('#ff5fa2', 6); }
      break;
    }
    case 'spiky': {
      ctx.beginPath(); ctx.moveTo(-rx * 1.02, 0);
      const pts = 7;
      for (let i = 0; i <= pts; i++) { const a = lerp(-170, -10, i / pts) * Math.PI / 180; const r1 = i % 2 ? 1.0 : 1.32; ctx.lineTo(Math.cos(a) * rx * r1, Math.sin(a) * ry * r1); }
      ctx.lineTo(rx * 1.02, 0); ctx.bezierCurveTo(rx * 0.8, -ry * 0.5, -rx * 0.8, -ry * 0.5, -rx * 1.02, 0); fs('#e2742b', 9);
      break;
    }
  }
}

// ---------------------------------------------------------------- person
function armPose(pose, B, t, side) {
  const { shW, shY, waistY, headY, ry } = B; const s = side; // s = -1 left (screen), +1 right
  switch (pose) {
    case 'wave': return s > 0 ? [shW + 110, shY - 200 + Math.sin(t * 12) * 30, -50] : [-(shW + 30), waistY + 10, -25];
    case 'point': return s > 0 ? [shW + 200, shY - 110, -30] : [-(shW + 30), waistY + 10, -25];
    case 'present': return s > 0 ? [shW + 240, shY + 10, -20] : [-(shW + 30), waistY + 10, -25];
    case 'up': return [s * (shW + 80 + Math.sin(t * 9 + s) * 10), headY - ry - 50, s * -40];
    case 'hold': return [s * 46, shY + 130, s * 40];
    case 'beg': return [s * 16, shY + 110 + Math.sin(t * 10) * 6, s * 50];
    case 'shrug': return [s * (shW + 120), shY - 30, s * -60];
    case 'hips': return [s * (shW + 10), waistY - 10, s * 80];
    case 'phone': return s > 0 ? [52, shY + 120, 60] : [-(shW + 30), waistY + 10, -25];
    case 'phoneUp': return s > 0 ? [shW + 40, shY - 60, 40] : [-(shW + 30), waistY + 10, -25];
    case 'thumbs': return s > 0 ? [shW + 70, shY + 30, -40] : [-(shW + 30), waistY + 10, -25];
    case 'facepalm': return s > 0 ? [24, headY + 10, 70] : [-(shW + 30), waistY + 10, -25];
    case 'lift': return [s * 80, headY - ry - 150, s * -40];
    case 'read': return [s * 78, shY + 150, s * 50];
    case 'unroll': return [s * (shW + 110), shY + 110, s * -10];
    case 'cheer': return s > 0 ? [shW + 60, headY - ry - 60, -40] : [-(shW + 30), waistY + 10, -25];
    case 'cheek': return [s * 70, headY + 40, s * 70];
    case 'run': return [s * (shW + 50) + Math.sin(t * 20 + s) * 40 * s, shY + 140 + Math.cos(t * 20) * 20, s * 30];
    default: return [s * (shW + 28), waistY + 12, s * 25];
  }
}

function drawPerson(p) {
  p = Object.assign({ who: 'hero', age: 'kid', x: 0, y: 0, s: 1, sq: 1, rot: 0, t: 0, turn: 0, arms: 'down', armsL: null, armsR: null,
    eyes: 1, pup: [0, 0], pupR: 1, brow: 0, browR: null, mouth: 'smile', open: 0, blush: 0, sweat: 0, walk: null, jump: 0, flip: 1,
    hood: false, backpack: false, glassesShine: 0, sparkle: 0, holdR: null, holdL: null, headRot: 0, boing: 0, happyEyes: false, lid: 0, spacesuit: false }, p);
  const L = LOOK[p.who], B = BODY[p.age];
  ctx.save();
  ctx.translate(p.x, p.y - p.jump); ctx.rotate(p.rot);
  ctx.scale(p.s / Math.sqrt(p.sq) * p.flip, p.s * Math.sqrt(p.sq));
  autoLW();
  const t = p.t;
  const bob = p.walk != null ? -Math.abs(Math.sin(p.walk)) * B.rx * 0.12 : Math.sin(t * 2.2 + p.x) * 3;
  const skin = L.skin, skin2 = L.skin2;
  const suitCol = '#f2f4fa', suitCol2 = '#c4c9da';
  const shirt = p.spacesuit ? suitCol : L.shirt, shirt2 = p.spacesuit ? suitCol2 : L.shirt2;
  const pants = p.spacesuit ? suitCol : L.pants, pants2 = p.spacesuit ? suitCol2 : L.pants2;

  // legs
  const feet = [[-B.hipW * 1.1, -B.shoe[1]], [B.hipW * 1.1, -B.shoe[1]]];
  if (p.walk != null) for (let i = 0; i < 2; i++) { const q = p.walk + i * Math.PI; feet[i] = [feet[i][0] * 0.5 + Math.sin(q) * B.hipW * 1.6, -B.shoe[1] - Math.max(0, Math.cos(q)) * B.hipW * 0.7]; }
  const hipY = B.waistY + bob;
  for (let i = 0; i < 2; i++) limb([i ? B.hipW : -B.hipW, hipY], feet[i], i ? 6 : -6, B.legW, pants);
  for (let i = 0; i < 2; i++) {
    const [fx, fy] = feet[i];
    ell(fx + (i ? 8 : -8), fy + 4, B.shoe[0], B.shoe[1]); fs(p.spacesuit ? '#d0d4e2' : L.shoe, 8);
    if (L.shoeAcc && !p.spacesuit) { ctx.save(); ell(fx + (i ? 8 : -8), fy + 4, B.shoe[0], B.shoe[1]); ctx.clip(); ctx.fillStyle = L.shoeAcc; ctx.fillRect(fx - 60, fy + 10, 120, 30); ctx.restore(); ell(fx + (i ? 8 : -8), fy + 4, B.shoe[0], B.shoe[1]); ink(8); ctx.stroke(); }
  }
  // skirt (teacher)
  if (L.skirt && !p.spacesuit) { poly([[-B.torsoW * 0.95, hipY - 10], [B.torsoW * 0.95, hipY - 10], [B.torsoW * 1.25, hipY + (-hipY) * 0.62], [-B.torsoW * 1.25, hipY + (-hipY) * 0.62]]); fs(L.skirt, 9); }

  // backpack behind
  if (p.backpack) { rrect(-B.torsoW * 1.05, B.shY + 10 + bob, B.torsoW * 2.1, (B.waistY - B.shY) * 0.95, 30); fs('#ff5a4f', 9); }
  // torso
  const tw = B.torsoW, sy = B.shY + bob, wy = B.waistY + bob;
  const torso = () => spline([[-B.shW * 0.7, sy - 8], [B.shW * 0.7, sy - 8], [B.shW + 6, sy + 22], [tw * 1.02, (sy + wy) / 2], [tw * 0.98, wy - 6], [tw * 0.8, wy + 12], [0, wy + 16], [-tw * 0.8, wy + 12], [-tw * 0.98, wy - 6], [-tw * 1.02, (sy + wy) / 2], [-B.shW - 6, sy + 22]]);
  cel(torso, shirt, shirt2, -14, -4, 9);
  if (L.jacket && !p.spacesuit) { // blazer: open front showing tee
    ctx.save(); torso(); ctx.clip();
    ctx.fillStyle = L.jacket;
    ctx.beginPath(); ctx.moveTo(-tw * 1.3, sy - 20); ctx.lineTo(-tw * 0.22, sy - 10); ctx.lineTo(-tw * 0.28, wy + 30); ctx.lineTo(-tw * 1.3, wy + 30); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tw * 1.3, sy - 20); ctx.lineTo(tw * 0.22, sy - 10); ctx.lineTo(tw * 0.28, wy + 30); ctx.lineTo(tw * 1.3, wy + 30); ctx.closePath(); ctx.fill();
    ctx.restore();
    ink(6); ctx.beginPath(); ctx.moveTo(-tw * 0.22, sy - 8); ctx.lineTo(-tw * 0.4, sy + 90); ctx.lineTo(-tw * 0.28, wy + 14); ctx.moveTo(tw * 0.22, sy - 8); ctx.lineTo(tw * 0.4, sy + 90); ctx.lineTo(tw * 0.28, wy + 14); ctx.stroke();
    torso(); ink(9); ctx.stroke();
  }
  if (L.logo && !p.spacesuit) { // big white X
    const cx = 0, cy = (sy + wy) / 2 + 4, r = tw * 0.36;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.42;
    ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy + r); ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx - r, cy + r); ctx.stroke();
    ctx.restore();
    if (p.hood) { ink(6); ctx.beginPath(); ctx.moveTo(-tw * 0.7, wy - 40); ctx.quadraticCurveTo(0, wy - 70, tw * 0.7, wy - 40); ctx.stroke(); }
  }
  if (p.spacesuit) { rrect(-tw * 0.45, (sy + wy) / 2 - 30, tw * 0.9, 60, 10); fs('#5a6a8a', 6); for (const [cx, col] of [[-tw * 0.25, '#ff4d4d'], [0, '#ffd23a'], [tw * 0.25, '#3cc46c']]) { ell(cx, (sy + wy) / 2, 10, 10); fs(col, 4); } }
  if (p.backpack) { for (const s of [-1, 1]) { ink(14, INK); ctx.beginPath(); ctx.moveTo(s * B.shW * 0.6, sy); ctx.lineTo(s * tw * 0.75, wy - 10); ctx.stroke(); ink(8, '#c43a32'); ctx.stroke(); } }

  // arms
  const sh = [[-B.shW, sy + 22], [B.shW, sy + 22]];
  const poseL = p.armsL || p.arms, poseR = p.armsR || p.arms;
  const hands = [armPose(poseL, B, t, -1), armPose(poseR, B, t, 1)];
  for (const h of hands) h[1] += bob;
  const overHead = (pz) => ['facepalm', 'cheek'].includes(pz);
  const sleeve = L.jacket && !p.spacesuit ? L.jacket : shirt;
  const drawArm = (i) => {
    const h = hands[i];
    limb(sh[i], [h[0], h[1]], h[2], B.armW, sleeve);
    const pz = i ? poseR : poseL;
    if (pz === 'thumbs') thumbUp(h[0], h[1], B.handR, skin, i ? 1 : -1);
    else if (pz === 'point' && i === 1) { mitt(h[0], h[1], B.handR, skin, 0.3, 1); ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(-0.55); rrect(B.handR * 0.4, -B.handR * 0.3, B.handR * 1.7, B.handR * 0.6, B.handR * 0.3); fs(skin, 6); ctx.restore(); }
    else mitt(h[0], h[1], B.handR, p.spacesuit ? '#d0d4e2' : skin, i ? 0.4 : -0.4, i ? 1 : -1);
  };
  if (!overHead(poseL)) drawArm(0);
  if (!overHead(poseR)) drawArm(1);
  { const lw0 = LW; if (p.holdR) { ctx.save(); p.holdR(hands[1][0], hands[1][1]); ctx.restore(); } if (p.holdL) { ctx.save(); p.holdL(hands[0][0], hands[0][1]); ctx.restore(); } LW = lw0; }

  // head
  ctx.save(); ctx.translate(0, B.headY + bob); ctx.rotate(p.headRot);
  const { rx, ry } = B;
  rrect(-rx * 0.22, ry * 0.7, rx * 0.44, (B.shY - B.headY) - ry * 0.6, 8); fs(skin2, 7);
  if (p.spacesuit) { ell(0, 0, rx * 1.45, ry * 1.4); fs('rgba(190,230,255,0.35)', 0); }
  hairBack(L.hair, B, t);
  ell(-rx * 0.98 + p.turn * 10, ry * 0.1, rx * 0.2, ry * 0.26); fs(skin, 7);
  ell(rx * 0.98 + p.turn * 10, ry * 0.1, rx * 0.2, ry * 0.26); fs(skin, 7);
  const head = L.jaw
    ? () => spline([[0, -ry], [rx * 0.8, -ry * 0.85], [rx * 1.0, -ry * 0.2], [rx * 1.02, ry * 0.4], [rx * 0.8, ry * 0.85], [rx * 0.35, ry * 1.05], [0, ry * 1.08], [-rx * 0.35, ry * 1.05], [-rx * 0.8, ry * 0.85], [-rx * 1.02, ry * 0.4], [-rx * 1.0, -ry * 0.2], [-rx * 0.8, -ry * 0.85]])
    : () => spline([[0, -ry], [rx * 0.78, -ry * 0.82], [rx, -ry * 0.1], [rx * 0.86, ry * 0.6], [rx * 0.45, ry * 0.96], [0, ry * 1.02], [-rx * 0.45, ry * 0.96], [-rx * 0.86, ry * 0.6], [-rx, -ry * 0.1], [-rx * 0.78, -ry * 0.82]]);
  cel(head, skin, skin2, -14, -8, 9);
  if (L.jaw) { ink(5, skin2); ctx.beginPath(); ctx.moveTo(-6, ry * 0.96); ctx.quadraticCurveTo(0, ry * 0.9, 6, ry * 0.96); ctx.stroke(); }
  // face
  const fx = p.turn * rx * 0.28, k = B.eyeK;
  const ex = rx * 0.36, ey = ry * 0.06, erx = rx * 0.17 * k + rx * 0.025, ery = ry * 0.24 * k + ry * 0.025;
  const pr = erx * 0.42 * p.pupR;
  const lidOpt = p.lid ? { lid: p.lid, lidCol: skin } : {};
  eye(-ex + fx, ey, erx, ery, p.eyes, p.pup[0] * erx * 0.45, p.pup[1] * ery * 0.4, pr, Object.assign({ iris: L.iris, happy: p.happyEyes }, lidOpt));
  eye(ex + fx, ey, erx, ery, p.eyes, p.pup[0] * erx * 0.45, p.pup[1] * ery * 0.4, pr, Object.assign({ iris: L.iris, happy: p.happyEyes }, lidOpt));
  if (L.lashes && p.eyes > 0.2) { ink(6); for (const s of [-1, 1]) { const x0 = s * ex + fx + s * erx * 0.8, y0 = ey - ery * 0.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + s * 16, y0 - 14); ctx.stroke(); } }
  if (p.sparkle > 0) for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * ex + fx + erx * 0.2, ey - ery * 0.2); ctx.scale(p.sparkle, p.sparkle); star4(0, 0, erx * 0.5, '#fff'); ctx.restore(); }
  // brows
  const bw = L.jaw ? 13 : 11, by = ey - ery * 1.25;
  const bL = p.brow, bR = p.browR == null ? p.brow : p.browR;
  ink(bw, L.hair === 'hero' ? C.heroHair : (L.hair === 'elon' ? C.elonHair : INK));
  ctx.beginPath(); ctx.moveTo(-ex - erx * 0.9 + fx, by + 4 + bL * 4); ctx.quadraticCurveTo(-ex + fx, by - 10 - bL * 10, -ex + erx * 0.9 + fx, by - bL * 18 + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex + erx * 0.9 + fx, by + 4 + bR * 4); ctx.quadraticCurveTo(ex + fx, by - 10 - bR * 10, ex - erx * 0.9 + fx, by - bR * 18 + 2); ctx.stroke();
  if (L.glasses) { for (const s of [-1, 1]) { ell(s * ex + fx, ey, erx * 1.25, ery * 1.05); ink(7); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-ex + erx * 1.25 + fx, ey); ctx.lineTo(ex - erx * 1.25 + fx, ey); ctx.stroke();
    if (p.glassesShine) for (const s of [-1, 1]) { ctx.save(); ell(s * ex + fx, ey, erx * 1.2, ery); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(s * ex + fx - erx * 1.3, ey - ery * 1.2, erx * 2.6, ery * 2.4); ctx.restore(); } }
  // nose
  ink(6); ctx.beginPath(); ctx.moveTo(fx * 1.3 - 4, ry * 0.3); ctx.quadraticCurveTo(fx * 1.3 + rx * 0.12, ry * 0.42, fx * 1.3 - 2, ry * 0.5); ctx.stroke();
  if (p.blush) { ctx.fillStyle = `rgba(255,110,130,${0.45 * p.blush})`; ell(-ex * 1.25 + fx, ry * 0.42, erx * 0.7, ery * 0.35); ctx.fill(); ell(ex * 1.25 + fx, ry * 0.42, erx * 0.7, ery * 0.35); ctx.fill(); }
  mouth(p.mouth, fx * 1.2, ry * 0.68, (rx / 120) * (L.jaw ? 1.15 : 1), p.open);
  if (p.sweat) sweatDrop(rx * 0.95, -ry * 0.35, rx / 160 * p.sweat);
  hairFront(L.hair, B, t, { turn: p.turn, boing: p.boing });
  if (p.spacesuit) { ell(0, ry * 0.05, rx * 1.45, ry * 1.38); ink(10); ctx.stroke(); ctx.save(); ell(0, ry * 0.05, rx * 1.45, ry * 1.38); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-rx * 0.7, -ry * 0.6, rx * 0.25, ry * 0.5, 0.6, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.restore();
  if (overHead(poseL)) drawArm(0);
  if (overHead(poseR)) drawArm(1);
  ctx.restore();
}

// ---------------------------------------------------------------- baby (swaddled)
function drawBaby(p) {
  p = Object.assign({ x: 0, y: 0, s: 1, rot: 0, t: 0, hero: true, blanket: '#24356e', cap: null, eyes: 1, mouth: 'smile', open: 0, pup: [0, 0], happy: false, sq: 1, sparkle: 0, boing: 0, brow: 0 }, p);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.s / Math.sqrt(p.sq), p.s * Math.sqrt(p.sq)); autoLW();
  const t = p.t;
  // swaddle body
  const body = () => spline([[0, -150], [95, -120], [110, -20], [80, 60], [0, 80], [-80, 60], [-110, -20], [-95, -120]]);
  cel(body, p.blanket, shade(p.blanket), -12, -6, 9);
  ink(6); ctx.beginPath(); ctx.moveTo(-95, -95); ctx.quadraticCurveTo(0, -40, 95, -95); ctx.stroke();
  if (p.hero) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(-28, -30); ctx.lineTo(28, 26); ctx.moveTo(28, -30); ctx.lineTo(-28, 26); ctx.stroke(); ctx.restore(); }
  // head
  ctx.save(); ctx.translate(0, -215);
  ell(-92, 8, 18, 24); fs(C.skin, 7); ell(92, 8, 18, 24); fs(C.skin, 7);
  const head = () => spline([[0, -95], [80, -78], [96, -5], [80, 60], [0, 92], [-80, 60], [-96, -5], [-80, -78]]);
  cel(head, C.skin, C.skin2, -10, -6, 9);
  eye(-32, 6, 18, 24, p.eyes, p.pup[0] * 7, p.pup[1] * 8, 8, { iris: p.hero ? C.iris : '#6a4a2a', happy: p.happy });
  eye(32, 6, 18, 24, p.eyes, p.pup[0] * 7, p.pup[1] * 8, 8, { iris: p.hero ? C.iris : '#6a4a2a', happy: p.happy });
  if (p.sparkle) for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 32 + 4, 0); ctx.scale(p.sparkle, p.sparkle); star4(0, 0, 10, '#fff'); ctx.restore(); }
  ink(7, C.heroHair); ctx.beginPath(); ctx.moveTo(-55, -40 - p.brow * 8); ctx.lineTo(-20, -44 - p.brow * 14); ctx.moveTo(55, -40 - p.brow * 8); ctx.lineTo(20, -44 - p.brow * 14); ctx.stroke();
  ctx.fillStyle = 'rgba(255,110,130,0.45)'; ell(-58, 42, 16, 9); ctx.fill(); ell(58, 42, 16, 9); ctx.fill();
  mouth(p.mouth, 0, 58, 0.62, p.open);
  if (p.hero) { // single cowlick curl
    ctx.save(); ctx.translate(4, -92); ctx.rotate(Math.sin(t * 3) * 0.1 + p.boing);
    ctx.beginPath(); ctx.moveTo(-12, 4); ctx.bezierCurveTo(-16, -50, 40, -66, 36, -32); ctx.bezierCurveTo(34, -14, 14, -18, 16, -32); ctx.bezierCurveTo(18, -44, 4, -40, 6, 4); ctx.closePath(); fs(C.heroHair, 7);
    ctx.restore();
  } else if (p.cap) {
    ctx.beginPath(); ctx.moveTo(-90, -20); ctx.bezierCurveTo(-95, -120, 95, -120, 90, -20); ctx.quadraticCurveTo(0, -48, -90, -20); fs(p.cap, 8);
    ell(0, -100, 18, 18); fs(p.cap, 6);
  }
  ctx.restore();
  ctx.restore();
}
function shade(hex) { // darker shade of #rrggbb
  const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * 0.72, g = ((n >> 8) & 255) * 0.72, b = (n & 255) * 0.72;
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
