// 2D-графика поверх 3D: карточки, метки, титры, таймер. Все события — по мастер-таймкодам.
import { W, H, VERT, clamp, seg, eout, ein, eback, lerp } from './core.js';
import { SUBS } from './subs.js';

const LAT = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
const CYR = 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116';
export async function loadFonts() {
  const list = [];
  const add = (fam, file, w, range) => list.push(new FontFace(fam, `url(./node_modules/@fontsource/${file})`, { weight: String(w), unicodeRange: range }));
  for (const w of [700, 900]) { add('Unb', `unbounded/files/unbounded-latin-${w}-normal.woff2`, w, LAT); add('Unb', `unbounded/files/unbounded-cyrillic-${w}-normal.woff2`, w, CYR); }
  for (const w of [600, 700, 800]) { add('Man', `manrope/files/manrope-latin-${w}-normal.woff2`, w, LAT); add('Man', `manrope/files/manrope-cyrillic-${w}-normal.woff2`, w, CYR); }
  await Promise.all(list.map(f => f.load().then(ff => document.fonts.add(ff))));
}
const F = (w, px, fam = 'Unb') => `${w} ${px}px '${fam}', 'Inter', sans-serif`;
const ORANGE = '#FF8A3D', CYAN = '#5CE1FF', AMBER = '#FFC23D', CORAL = '#FF5A5F', PANEL = 'rgba(11,26,58,0.62)', TEXT = '#FFFFFF', TEXT2 = '#CFE3FF';

function rr(g, x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function glass(g, x, y, w, h, r, src, accent = false, stroke = 'rgba(127,231,255,0.55)') {
  g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 36; g.shadowOffsetY = 12; rr(g, x, y, w, h, r); g.fillStyle = 'rgba(11,26,58,0.35)'; g.fill(); g.restore();
  g.save(); rr(g, x, y, w, h, r); g.clip();
  if (src) { g.filter = 'blur(14px)'; g.drawImage(src, x - 20, y - 20, w + 40, h + 40, x - 20, y - 20, w + 40, h + 40); g.filter = 'none'; }
  g.fillStyle = PANEL; g.fillRect(x, y, w, h);
  const hl = g.createLinearGradient(0, y, 0, y + h * 0.6); hl.addColorStop(0, 'rgba(255,255,255,0.12)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.fillRect(x, y, w, h);
  if (accent) { g.fillStyle = ORANGE; g.fillRect(x, y, 7, h); }
  g.restore();
  g.save(); rr(g, x + 0.75, y + 0.75, w - 1.5, h - 1.5, r); g.lineWidth = 1.5; g.strokeStyle = stroke; g.stroke(); g.restore();
}
// анимация появления/исчезновения
function life(t, t0, t1, tin = 0.5, tout = 0.33) { if (t < t0 || t > t1) return 0; return eout(seg(t, t0, t0 + tin)) * (1 - ein(seg(t, t1 - tout, t1))); }
function withPop(g, a, cx, cy, fn, s0 = 0.94) {
  if (a <= 0.001) return; g.save(); g.globalAlpha *= clamp(a); const s = s0 + (1 - s0) * clamp(a);
  g.translate(cx, cy + (1 - clamp(a)) * 20); g.scale(s, s); g.translate(-cx, -cy); fn(); g.restore();
}
function text(g, s, x, y, font, color, align = 'left', base = 'alphabetic', track = 0) {
  g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = base;
  if ('letterSpacing' in g) g.letterSpacing = track + 'px'; g.fillText(s, x, y); if ('letterSpacing' in g) g.letterSpacing = '0px';
}
function measure(g, s, font, track = 0) { g.font = font; if ('letterSpacing' in g) g.letterSpacing = track + 'px'; const w = g.measureText(s).width; if ('letterSpacing' in g) g.letterSpacing = '0px'; return w; }

// ── иконки (векторные) ──
function icon(g, name, x, y, s, color) {
  g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round';
  const P = new Path2D();
  switch (name) {
    case 'pause': g.fillRect(6, 4, 4, 16); g.fillRect(14, 4, 4, 16); break;
    case 'rewind': g.beginPath(); g.moveTo(12, 5); g.lineTo(3, 12); g.lineTo(12, 19); g.closePath(); g.moveTo(21, 5); g.lineTo(12, 12); g.lineTo(21, 19); g.closePath(); g.fill(); break;
    case 'warn': g.beginPath(); g.moveTo(12, 3); g.lineTo(22, 20); g.lineTo(2, 20); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(12, 9); g.lineTo(12, 14); g.stroke(); g.beginPath(); g.arc(12, 17, 1.2, 0, 7); g.fill(); break;
    case 'rotate': g.beginPath(); g.arc(12, 12, 8, -0.9, 4.2); g.stroke(); g.beginPath(); g.moveTo(17.5, 1.8); g.lineTo(17.6, 6.6); g.lineTo(12.8, 6.4); g.stroke(); break;
    case 'wind': g.beginPath(); g.moveTo(3, 8); g.lineTo(15, 8); g.arc(15, 5.5, 2.5, Math.PI / 2, -Math.PI * 0.9, true); g.moveTo(3, 13); g.lineTo(19, 13); g.arc(19, 10.5, 2.5, Math.PI / 2, -Math.PI * 0.9, true); g.moveTo(3, 18); g.lineTo(13, 18); g.arc(13, 20.5, 2.5, -Math.PI / 2, Math.PI * 0.9); g.stroke(); break;
    case 'moon': g.beginPath(); g.arc(12, 12, 8, 0, 7); g.arc(15.5, 9.5, 6.5, 0, 7, true); g.fill('evenodd'); break;
    case 'flask': g.beginPath(); g.moveTo(9, 3); g.lineTo(15, 3); g.moveTo(10, 3); g.lineTo(10, 9); g.lineTo(4.5, 19); g.quadraticCurveTo(4, 21, 6, 21); g.lineTo(18, 21); g.quadraticCurveTo(20, 21, 19.5, 19); g.lineTo(14, 9); g.lineTo(14, 3); g.stroke(); g.beginPath(); g.moveTo(7, 15); g.lineTo(17, 15); g.stroke(); break;
    case 'speed': g.beginPath(); g.arc(12, 15, 9, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(12, 15); g.lineTo(18, 9); g.stroke(); g.beginPath(); g.arc(12, 15, 1.6, 0, 7); g.fill(); break;
    case 'cube': g.beginPath(); g.moveTo(4, 9); g.lineTo(11, 9); g.lineTo(11, 16); g.lineTo(4, 16); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(13, 12.5); g.lineTo(21, 12.5); g.moveTo(18, 9.5); g.lineTo(21, 12.5); g.lineTo(18, 15.5); g.stroke(); break;
    case 'q': g.font = "900 22px 'Unb'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 12, 13); break;
  }
  g.restore(); return P;
}

// ── элементы ──
// метка-пилюля (тип D) с выноской от точки-якоря
function pill(g, t, t0, t1, label, anchor, opt = {}) {
  const a = life(t, t0, t1, 0.4, 0.3); if (!a) return;
  const { color = CYAN, dx = 60, dy = -70, iconName = null, src = null, size = 28, dim = 1 } = opt;
  const px = anchor ? anchor[0] : opt.x, py = anchor ? anchor[1] : opt.y; if (px == null) return;
  const font = F(700, size, 'Man'); const tw = measure(g, label, font, 2); const ic = iconName ? size + 10 : 0;
  const h = size + 22, w = tw + 44 + ic; const bx = clamp(px + dx - (dx < 0 ? w : 0), 36, W - 36 - w), by = clamp(py + dy - h / 2, 90, H - 90 - h);
  g.save(); g.globalAlpha = a * dim;
  if (anchor && !opt.noLeader) {
    const k = eout(seg(t, t0, t0 + 0.35)); const ex = px > bx + w ? bx + w : px < bx ? bx : bx + w / 2, ey = py > by + h ? by + h : py < by ? by : by + h / 2;
    g.strokeStyle = color; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px, py); g.lineTo(lerp(px, ex, k), lerp(py, ey, k)); g.stroke();
    g.fillStyle = color; g.beginPath(); g.arc(px, py, 7, 0, 7); g.fill(); g.globalAlpha = a * 0.35 * dim; g.beginPath(); g.arc(px, py, 14 + 6 * Math.sin(t * 6), 0, 7); g.fill(); g.globalAlpha = a * dim;
  }
  withPop(g, 1, bx + w / 2, by + h / 2, () => {
    glass(g, bx, by, w, h, h / 2, src, false, color === ORANGE ? 'rgba(255,138,61,0.8)' : color === AMBER ? 'rgba(255,194,61,0.85)' : 'rgba(127,231,255,0.7)');
    if (iconName) icon(g, iconName, bx + 22, by + (h - size) / 2, size, color);
    text(g, label, bx + 22 + ic, by + h / 2 + 1, font, color === CYAN ? TEXT : color, 'left', 'middle', 2);
  });
  g.restore();
}
function strike(g, t, t0, x, y, w, color = ORANGE) {
  const k = eout(seg(t, t0, t0 + 0.25)); if (k <= 0) return;
  g.save(); g.strokeStyle = color; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + w * k, y - 6); g.stroke(); g.restore();
}
// 2D-стрелка с прорисовкой
function arrow2d(g, x1, y1, x2, y2, p, color = ORANGE, wdt = 9, alpha = 1) {
  p = clamp(p); if (p <= 0) return; const x = lerp(x1, x2, p), y = lerp(y1, y2, p); const ang = Math.atan2(y2 - y1, x2 - x1);
  g.save(); g.globalAlpha *= alpha; g.strokeStyle = color; g.fillStyle = color; g.lineWidth = wdt; g.lineCap = 'round';
  g.shadowColor = color; g.shadowBlur = 16;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x - Math.cos(ang) * wdt * 1.6, y - Math.sin(ang) * wdt * 1.6); g.stroke();
  const hs = wdt * 3.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(ang - 0.45) * hs, y - Math.sin(ang - 0.45) * hs); g.lineTo(x - Math.cos(ang + 0.45) * hs, y - Math.sin(ang + 0.45) * hs); g.closePath(); g.fill();
  g.restore();
}
function badge(g, t, t0, t1, label, x, y, iconName, src, align = 'left') {
  const a = life(t, t0, t1, 0.45, 0.35); if (!a) return;
  const font = F(700, 22, 'Man'); const tw = measure(g, label, font, 3); const ic = iconName ? 34 : 0; const w = tw + 40 + ic, h = 42;
  const bx = align === 'center' ? x - w / 2 : x, by = y;
  withPop(g, a, bx + w / 2, by + h / 2, () => {
    glass(g, bx, by, w, h, h / 2, src); if (iconName) icon(g, iconName, bx + 18, by + 9, 24, CYAN);
    text(g, label, bx + 20 + ic, by + h / 2 + 1, font, TEXT2, 'left', 'middle', 3);
  });
}
// подпись к схеме (тип C)
function caption(g, t, t0, t1, label, x, y, align = 'center', size = 66) {
  const a = life(t, t0, t1, 0.5, 0.35); if (!a) return;
  const lines = label.split('\n'), font = F(900, size), lh = size * 1.22;
  lines.forEach((ln, i) => {
    const tw = measure(g, ln, font, 1), bx = align === 'center' ? x - tw / 2 : x, yy = y + i * lh;
    const k = eout(seg(t, t0 + i * 0.12, t0 + 0.55 + i * 0.12));
    g.save(); g.globalAlpha = a; g.beginPath(); g.rect(bx - 20, yy - size * 1.36, (tw + 40) * k, size * 2.1); g.clip();
    g.shadowColor = 'rgba(0,10,40,0.7)'; g.shadowBlur = 24; text(g, ln, bx, yy, font, TEXT, 'left', 'alphabetic', 1); g.restore();
    if (i === lines.length - 1) { const u = eout(seg(t, t0 + 0.25, t0 + 0.8)); g.save(); g.globalAlpha = a; g.fillStyle = ORANGE; g.shadowColor = ORANGE; g.shadowBlur = 14; g.fillRect(bx, yy + 22, tw * u, 8); g.restore(); }
  });
}
// вшитые субтитры (только вертикальная версия)
function subtitles(g, t) {
  const s = SUBS.find(x => t >= x[0] && t < x[1] + 0.12); if (!s) return;
  const font = F(800, 50, 'Man'), maxW = 860; const words = s[2].split(' '); const lines = []; let cur = '';
  for (const w of words) { const c = cur ? cur + ' ' + w : w; if (cur && measure(g, c, font) > maxW) { lines.push(cur); cur = w; } else cur = c; }
  if (cur) lines.push(cur);
  const a = eout(seg(t, s[0], s[0] + 0.12)), y0 = 1395 - (lines.length - 1) * 33;
  g.save(); g.globalAlpha = a; g.lineJoin = 'round';
  lines.forEach((ln, i) => {
    const y = y0 + i * 66 + (1 - a) * 12; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 12; g.strokeStyle = 'rgba(6,14,40,0.85)'; g.strokeText(ln, W / 2, y);
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16; g.fillStyle = '#FFFFFF'; g.fillText(ln, W / 2, y); g.shadowBlur = 0;
  });
  g.restore();
}

// ── таймлайн карточек ──
export function drawOverlay(g, t, A, src) {
  // 1.4 — ЧАС / МИНУТА / 5 СЕКУНД
  if (t > 11.5 && t < 15.9) {
    const d1 = t < 14.1 ? (t > 12.55 ? 0.4 : 1) : 1 - seg(t, 14.1, 14.35), d2 = t < 14.1 ? (t > 13.45 ? 0.4 : 1) : 1 - seg(t, 14.1, 14.35);
    const lab = (s, x, y, t0, ts, dim) => {
      const a = life(t, t0, 14.4, 0.35, 0.3); if (!a) return; const font = F(900, 54); const tw = measure(g, s, font, 2); const w = tw + 70, h = 92;
      g.save(); g.globalAlpha = dim; withPop(g, a, x, y, () => { glass(g, x - w / 2, y - h / 2, w, h, h / 2, src); text(g, s, x, y + 2, font, TEXT, 'center', 'middle', 2); }); g.restore();
      g.save(); g.globalAlpha = a * Math.max(dim, 0.6); strike(g, t, ts, x - w / 2 + 18, y, w - 36); g.restore();
    };
    if (VERT) { lab('ЧАС', 540, 420, 11.8, 12.3, d1); lab('МИНУТА', 540, 560, 12.7, 13.2, d2); } else { lab('ЧАС', 430, 540, 11.8, 12.3, d1); lab('МИНУТА', 1490, 540, 12.7, 13.2, d2); }
    if (t >= 14.1) { // титр-удар
      const k = seg(t, 14.1, 14.45), fly = ein(seg(t, 15.3, 15.75)); const s = lerp(1.6, 1, eout(k)) * (1 + fly * 2.2); const a = clamp(k * 3) * (1 - fly);
      g.save(); g.globalAlpha = a; g.translate(W / 2, H / 2); g.scale(s, s);
      g.shadowColor = 'rgba(255,138,61,0.6)'; g.shadowBlur = 50;
      if (VERT) text(g, '5', 0, 60, F(900, 520), TEXT, 'center'); else text(g, '5', -300, 150, F(900, 400), TEXT, 'center');
      g.restore();
      const m = eout(seg(t, 14.25, 14.7)); g.save(); g.globalAlpha = a; g.translate(W / 2, H / 2); g.scale(s, s);
      const fs = VERT ? 124 : 132, sw = measure(g, 'СЕКУНД', F(900, fs)), ox = VERT ? -sw / 2 : -140, oy = VERT ? 250 : 52;
      g.beginPath(); g.rect(ox - 20, oy - 172, (sw + 80) * m, 240); g.clip(); g.shadowColor = 'rgba(0,10,40,0.8)'; g.shadowBlur = 30;
      text(g, 'СЕКУНД', ox, oy, F(900, fs), TEXT, 'left'); g.fillStyle = ORANGE; g.fillRect(ox + 4, oy + 30, sw * m, 12); g.restore();
    }
  }
  // 1.5 — «?» у героя
  if (A.charHead) { const a = life(t, 16.8, 18.3, 0.35, 0.3); if (a) withPop(g, a, A.charHead[0] + 120, A.charHead[1] - 110, () => { glass(g, A.charHead[0] + 80, A.charHead[1] - 150, 80, 80, 40, src); icon(g, 'q', A.charHead[0] + 92, A.charHead[1] - 138, 56, ORANGE); }, 0.6); }
  // 2.1 — ось
  pill(g, t, 24.2, 26.0, 'ОСЬ ВРАЩЕНИЯ', A.pole, { dx: 80, dy: -40, src });
  // 2.2 — экватор и карточка 1670
  pill(g, t, 26.5, 29.0, 'ЭКВАТОР', A.equator, { dx: -90, dy: -90, src });
  {
    const a = life(t, 29.2, 32.4, 0.5, 0.4), x = VERT ? 100 : 1090, y = VERT ? 250 : 110, w = VERT ? 880 : 730, h = 300;
    if (a) {
      const slide = ein(seg(t, 32.05, 32.4)) * 120;
      g.save(); g.translate(slide, 0); withPop(g, a, x + w / 2, y + h / 2, () => {
        glass(g, x, y, w, h, 26, src, true);
        text(g, 'СКОРОСТЬ НА ЭКВАТОРЕ', x + 46, y + 58, F(800, 24, 'Man'), CYAN, 'left', 'alphabetic', 4);
        const n = Math.round(1670 * eout(seg(t, 29.25, 30.0)));
        text(g, '≈', x + 44, y + 172, F(700, 84), ORANGE, 'left');
        text(g, String(n), x + 118, y + 176, F(900, 120), TEXT, 'left');
        text(g, 'КМ/Ч', x + 118 + measure(g, '1670', F(900, 120)) + 18, y + 174, F(900, 48), TEXT, 'left');
        text(g, 'Скорость вращения поверхности', x + 46, y + 228, F(600, 30, 'Man'), TEXT2, 'left');
        text(g, 'на экваторе', x + 46, y + 266, F(600, 30, 'Man'), TEXT2, 'left');
        icon(g, 'speed', x + w - 96, y + 26, 54, ORANGE);
      }); g.restore();
    }
  }
  // 2.3 — стрелки инерции вдоль атмосферы
  if (A.atmoArc && t >= 35.5 && t < 36.05) A.atmoArc.forEach(([x1, y1, x2, y2], i) => arrow2d(g, x1, y1, x2, y2, eout(seg(t, 35.5 + i * 0.06, 35.85 + i * 0.06)), ORANGE, 8));
  // 2.4 — объекты
  pill(g, t, 36.0, 40.25, 'ПРЕДМЕТЫ', A.crate, { dx: -40, dy: -110, color: ORANGE, src });
  pill(g, t, 37.2, 40.25, 'ЛЮДИ', A.fig, { dx: 40, dy: -150, color: ORANGE, src });
  pill(g, t, 37.8, 40.25, 'АТМОСФЕРА', A.cloud, { dx: 40, dy: -100, color: ORANGE, src });
  pill(g, t, 38.6, 40.25, 'ПОВЕРХНОСТЬ: СТОП', A.tile, { dx: -60, dy: 90, iconName: 'pause', src });
  // 2.5–2.6 — ИНЕРЦИЯ
  {
    const a = life(t, 41.4, 49.0, 0.5, 0.35);
    if (a) {
      const m = eout(seg(t, 44.3, 44.9)); // сворачивание в мини-формат
      const x = VERT ? lerp(100, 340, m) : lerp(1040, 1430, m), y = VERT ? lerp(250, 220, m) : lerp(330, 70, m), w = VERT ? lerp(880, 400, m) : lerp(760, 400, m), h = lerp(330, 96, m);
      withPop(g, a, x + w / 2, y + h / 2, () => {
        glass(g, x, y, w, h, lerp(28, 22, m), src, true);
        const tk = eout(seg(t, 41.45, 41.95)); g.save(); g.beginPath(); g.rect(x, y, 60 + (w - 60) * tk, h); g.clip();
        text(g, 'ИНЕРЦИЯ', x + lerp(48, 90, m), y + lerp(104, 64, m), F(900, lerp(78, 40, m)), TEXT, 'left', 'alphabetic', 2); g.restore();
        icon(g, 'cube', x + lerp(w - 104, 26, m), y + lerp(40, 24, m), lerp(60, 48, m), ORANGE);
        const ta = (1 - m); if (ta > 0.01) {
          g.save(); g.globalAlpha *= ta;
          const l1 = eout(seg(t, 41.75, 42.15)), l2 = eout(seg(t, 41.9, 42.3)), l3 = eout(seg(t, 42.05, 42.45));
          g.globalAlpha *= l1; text(g, 'Тело сохраняет своё движение,', x + 50, y + 180, F(700, 38, 'Man'), TEXT2); g.restore();
          g.save(); g.globalAlpha *= ta * l2; text(g, 'если внешняя сила', x + 50, y + 232, F(700, 38, 'Man'), TEXT2); g.restore();
          g.save(); g.globalAlpha *= ta * l3; text(g, 'его не изменила', x + 50, y + 284, F(700, 38, 'Man'), TEXT2); g.restore();
        }
      });
    }
  }
  if (A.cartTop && t >= 45.0 && t < 47.95) { const p = eout(seg(t, 45.0, 45.4)); const [x, y] = A.cartTop; arrow2d(g, x - 140, y - 120, x + 140, y - 120, p, ORANGE, 9); if (p > 0.7) text(g, 'v', x - 170, y - 108, F(900, 42), ORANGE, 'right'); }
  pill(g, t, 47.9, 49.05, 'ПЛАТФОРМА: СТОП', A.cart, { dx: -60, dy: -150, iconName: 'pause', src });
  if (A.cube && t >= 47.9 && t < 49.05) { const [x, y] = A.cube; const a = life(t, 47.9, 49.05, 0.2, 0.25); g.save(); g.globalAlpha = a; arrow2d(g, x + 40, y - 110, x + 300, y - 110, eout(seg(t, 47.9, 48.3)), ORANGE, 9); g.restore(); pill(g, t, 48.0, 49.05, 'КУБ ДВИЖЕТСЯ ДАЛЬШЕ', [x + 170, y - 110], { dx: -150, dy: -80, color: ORANGE, src, noLeader: true }); }
  // 3.2–4.5 — бейдж схематичности
  if (VERT) badge(g, t, 54.0, 84.5, 'СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ', W / 2, 168, null, src, 'center'); else badge(g, t, 54.0, 84.5, 'СХЕМАТИЧНАЯ ВИЗУАЛИЗАЦИЯ', 96, 960, null, src);
  pill(g, t, 55.1, 57.45, 'СУША: СТОП', A.land, { dx: 70, dy: -80, iconName: 'pause', src });
  pill(g, t, 55.4, 57.45, 'ВОДА →', A.water, { dx: -60, dy: 90, color: ORANGE, src });
  // 3.3
  if (VERT) caption(g, t, 59.1, 60.85, 'ВОДА ПРОДОЛЖАЕТ\nДВИЖЕНИЕ', W / 2, 360, 'center', 64); else caption(g, t, 59.1, 60.85, 'ВОДА ПРОДОЛЖАЕТ ДВИЖЕНИЕ', W / 2, 150);
  if (t > 59.1 && t < 60.9) { const a = life(t, 59.1, 60.85, 0.3, 0.3); [0, 1, 2].forEach(i => { g.save(); g.globalAlpha = a; const x0 = VERT ? 150 + i * 270 : 560 + i * 280, y0 = VERT ? 560 : 300; arrow2d(g, x0, y0, x0 + (VERT ? 190 : 200), y0, eout(seg(t, 59.25 + i * 0.17, 59.6 + i * 0.17)), ORANGE, 10); g.restore(); }); }
  // 3.4 — побережье
  if (A.coastline && t > 63.1 && t < 65.2) {
    const a = life(t, 63.1, 65.2, 0.3, 0.3), k = eout(seg(t, 63.1, 63.6)); const pts = A.coastline; const n = Math.max(2, Math.floor(pts.length * k));
    g.save(); g.globalAlpha = a; g.strokeStyle = AMBER; g.lineWidth = 6; g.setLineDash([22, 14]); g.lineDashOffset = -t * 60; g.shadowColor = AMBER; g.shadowBlur = 14;
    g.beginPath(); pts.slice(0, n).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
  }
  pill(g, t, 63.1, 65.2, 'ПРИБРЕЖНЫЕ ТЕРРИТОРИИ', A.coast, { dx: 60, dy: -120, color: AMBER, iconName: 'warn', src });
  // 4.2–4.4 — атмосфера
  pill(g, t, 70.0, 73.65, 'АТМОСФЕРА', A.atmo, { dx: -80, dy: -60, src });
  pill(g, t, 71.8, 73.65, 'ВМЕСТЕ С ПЛАНЕТОЙ', A.atmo2, { dx: 70, dy: 60, iconName: 'rotate', src });
  pill(g, t, 76.4, 77.05, 'ПОВЕРХНОСТЬ: СТОП', A.surface, { dx: -70, dy: 90, iconName: 'pause', src });
  if (VERT) caption(g, t, 78.7, 80.1, 'АТМОСФЕРА\nОБЛАДАЕТ ИНЕРЦИЕЙ', W / 2, 360, 'center', 60); else caption(g, t, 78.7, 80.1, 'АТМОСФЕРА ОБЛАДАЕТ ИНЕРЦИЕЙ', 120, 170, 'left');
  if (t > 78.75 && t < 80.1) { const a = life(t, 78.75, 80.1, 0.3, 0.3); [0, 1].forEach(i => { g.save(); g.globalAlpha = a; if (VERT) arrow2d(g, 160 + i * 400, 560 + i * 40, 480 + i * 400, 560 + i * 40, eout(seg(t, 78.9 + i * 0.2, 79.3 + i * 0.2)), ORANGE, 10); else arrow2d(g, 200 + i * 520, 330 + i * 40, 560 + i * 520, 330 + i * 40, eout(seg(t, 78.9 + i * 0.2, 79.3 + i * 0.2)), ORANGE, 10); g.restore(); }); }
  pill(g, t, 81.2, 83.25, 'ЭКСТРЕМАЛЬНЫЕ ВЕТРЫ', null, VERT ? { x: 540 + 260, y: 300, dx: -1, dy: 0, iconName: 'wind', src, size: 34 } : { x: 1825, y: 150, dx: -1, dy: 0, iconName: 'wind', src, size: 30 });
  // 5.1–5.2 — таймер
  if (t >= 87.1 && t < 92.5) {
    const a = eout(seg(t, 87.1, 87.5)), col = t >= 92.1 ? 1 - ein(seg(t, 92.1, 92.45)) : 1; const n = t >= 92.1 ? 0 : 5 - Math.floor(t - 87.1);
    const ph = (t - 87.1) % 1, cx = VERT ? 540 : 1460, cy = VERT ? 450 : 470, R = 150;
    g.save(); g.globalAlpha = a; g.translate(cx, cy); const sc = col * (1 + (t >= 92.1 ? 0.25 * seg(t, 92.1, 92.2) : 0.05 * Math.exp(-ph * 8))); g.scale(sc, sc);
    glass(g, -R - 20, -R - 20, 2 * R + 40, 2 * R + 40, R + 20, null);
    g.strokeStyle = 'rgba(127,231,255,0.25)'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, R - 8, 0, 7); g.stroke();
    g.strokeStyle = t >= 92.1 ? '#FFFFFF' : CYAN; g.shadowColor = CYAN; g.shadowBlur = 20; g.beginPath(); g.arc(0, 0, R - 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (n - (t < 92.1 ? ph : 0) + (t < 92.1 ? 1 : 0)) / 5 * 0.999); g.stroke();
    for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * Math.PI * 2 / 5; g.fillStyle = CYAN; g.beginPath(); g.arc(Math.cos(an) * (R + 12), Math.sin(an) * (R + 12), 4, 0, 7); g.fill(); }
    g.shadowBlur = 0; text(g, '00:0' + n, 0, 8, F(900, 74), t >= 92.1 ? CYAN : TEXT, 'center', 'middle');
    text(g, 'СЕКУНД', 0, 72, F(800, 22, 'Man'), TEXT2, 'center', 'middle', 4);
    g.restore();
  }
  // 5.3 — перемотка и ✕
  if (t > 93.5 && t < 95.85) { const a = life(t, 93.5, 95.85, 0.3, 0.2), ox = VERT ? -420 : 0, oy = VERT ? 200 : 0; g.save(); g.translate(ox, oy); withPop(g, a, 960, 150, () => { glass(g, 830, 100, 260, 100, 50, src); icon(g, 'rewind', 862, 122, 56, CYAN); icon(g, 'q', 990, 118, 64, ORANGE); }); g.restore(); }
  if (t >= 95.8 && t < 97.2) {
    const k = seg(t, 95.8, 95.95), a = 1 - seg(t, 96.95, 97.2), s = lerp(1.4, 1, eout(k)), cx = VERT ? 540 : 960, cy = VERT ? 700 : 470;
    g.save(); g.globalAlpha = a * clamp(k * 3); g.translate(cx + (t < 96.0 ? (Math.random() - .5) * 0 : 0), cy); g.scale(s, s); g.rotate(-0.12);
    g.strokeStyle = CORAL; g.lineCap = 'round'; g.lineWidth = 46; g.shadowColor = CORAL; g.shadowBlur = 40;
    g.beginPath(); g.moveTo(-150, -150); g.lineTo(150, 150); g.moveTo(150, -150); g.lineTo(-150, 150); g.stroke(); g.restore();
  }
  // 5.4 — вихри
  pill(g, t, 97.3, 100.25, 'ОКЕАНЫ', A.ocean, { dx: -70, dy: 90, iconName: 'rotate', src });
  pill(g, t, 98.1, 100.25, 'АТМОСФЕРА', A.vortex, { dx: 70, dy: -90, iconName: 'rotate', src });
  // 5.6 — эхо «5 СЕКУНД»
  { const a = life(t, 104.1, 106.0, 0.5, 0.8); if (a) { g.save(); g.globalAlpha = a * 0.75; text(g, '5 СЕКУНД', W / 2, VERT ? 330 : 1000, F(900, VERT ? 58 : 46), TEXT, 'center', 'alphabetic', 6); g.restore(); } }
  // 6.1 — мысленный эксперимент
  badge(g, t, 111.5, 113.0, 'МЫСЛЕННЫЙ ЭКСПЕРИМЕНТ', W / 2, VERT ? 230 : 90, 'flask', src, 'center');
  // 6.4 — Луна
  if (A.moon) {
    const a = life(t, 124.0, 127.2, 0.5, 0.35); const [mx, my] = A.moon; const w = 560, h = 140, x = clamp(mx - w / 2, 60, W - 60 - w), y = VERT ? clamp(my - 330, 220, H - 600) : clamp(my + 90, 60, H - 60 - h);
    if (a) withPop(g, a, x + w / 2, y + h / 2, () => {
      glass(g, x, y, w, h, 24, src, true); icon(g, 'moon', x + 34, y + 36, 64, '#D9D6FF');
      text(g, 'ЛУНА', x + 122, y + 70, F(900, 46), TEXT, 'left', 'alphabetic', 2);
      text(g, 'Следующий мысленный эксперимент', x + 122, y + 110, F(700, 24, 'Man'), TEXT2, 'left');
    });
  }
  // 6.5 — финальный вопрос
  if (t >= 127.6 && t < 131.8) {
    const a = eout(seg(t, 127.6, 128.1)); const m = eout(seg(t, 127.75, 128.4));
    g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(0,8,30,0.85)'; g.shadowBlur = 30;
    const fl = 0.85 + 0.15 * Math.sin(t * 23) * (t > 129 ? 1 : 0);
    if (VERT) {
      text(g, 'А ЧТО, ЕСЛИ', W / 2, 285, F(900, 56), TEXT2, 'center', 'alphabetic', 8);
      g.beginPath(); g.rect(0, 305, W * m, 330); g.clip(); g.globalAlpha = a * fl;
      text(g, 'ИСЧЕЗНЕТ', W / 2, 440, F(900, 116), TEXT, 'center', 'alphabetic', 3); text(g, 'ЛУНА?', W / 2, 580, F(900, 116), TEXT, 'center', 'alphabetic', 3);
    } else {
      text(g, 'А ЧТО, ЕСЛИ', W / 2, 205, F(900, 56), TEXT2, 'center', 'alphabetic', 8);
      g.beginPath(); g.rect(W / 2 - 800, 220, 1600 * m, 200); g.clip();
      g.globalAlpha = a * fl; text(g, 'ИСЧЕЗНЕТ ЛУНА?', W / 2, 345, F(900, 118), TEXT, 'center', 'alphabetic', 3);
    }
    g.restore();
  }
  // 6.6 — финальный титр
  if (t >= 131.7 && VERT) { // финал для Shorts/TikTok: без зон конечной заставки
    const a = eout(seg(t, 131.9, 132.5)) * (1 - seg(t, 138.73, 139.73)), z = eout(seg(t, 132.5, 133.1));
    g.save(); g.globalAlpha = a;
    text(g, 'ЧТО, ЕСЛИ…?', W / 2, 760, F(900, 96), TEXT, 'center', 'alphabetic', 4);
    g.fillStyle = ORANGE; g.fillRect(W / 2 - 180, 792, 360 * eout(seg(t, 132.1, 132.8)), 9);
    text(g, 'Мысленные эксперименты', W / 2, 865, F(700, 40, 'Man'), TEXT2, 'center'); text(g, 'о нашей планете', W / 2, 917, F(700, 40, 'Man'), TEXT2, 'center');
    g.globalAlpha = a * z; g.beginPath(); g.arc(W / 2, 1090, 96, 0, 7); g.fillStyle = 'rgba(255,90,95,0.92)'; g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W / 2 - 24, 1053); g.lineTo(W / 2 + 36, 1090); g.lineTo(W / 2 - 24, 1127); g.closePath(); g.fill();
    text(g, 'ПОДПИШИСЬ', W / 2, 1238, F(800, 32, 'Man'), TEXT, 'center', 'alphabetic', 5);
    g.globalAlpha = a * 0.75 * eout(seg(t, 132.5, 133.2));
    ['Гипотетический сценарий. Реальные последствия', 'зависят от того, как именно и насколько быстро', 'происходила бы остановка. Визуализация схематична.'].forEach((s, i) => text(g, s, W / 2, 1330 + i * 36, F(600, 25, 'Man'), TEXT2, 'center'));
    g.restore();
  }
  if (t >= 131.7 && !VERT) {
    const a = eout(seg(t, 131.9, 132.5)) * (1 - seg(t, 138.73, 139.73));
    g.save(); g.globalAlpha = a;
    text(g, 'ЧТО, ЕСЛИ…?', W / 2, 520, F(900, 84), TEXT, 'center', 'alphabetic', 4);
    g.fillStyle = ORANGE; g.fillRect(W / 2 - 160, 548, 320 * eout(seg(t, 132.1, 132.8)), 8);
    text(g, 'Мысленные эксперименты о нашей планете', W / 2, 610, F(700, 34, 'Man'), TEXT2, 'center');
    // зоны конечной заставки YouTube
    const z = eout(seg(t, 132.5, 133.1));
    [[230, 690], [1210, 690]].forEach(([x, y], i) => { g.save(); g.globalAlpha = a * z; rr(g, x, y, 480, 270, 22); g.strokeStyle = 'rgba(127,231,255,0.55)'; g.lineWidth = 2; g.setLineDash([12, 10]); g.stroke(); g.setLineDash([]);
      text(g, i ? 'СЛЕДУЮЩЕЕ ВИДЕО' : 'СМОТРИ ТАКЖЕ', x + 240, y + 145, F(800, 26, 'Man'), 'rgba(207,227,255,0.8)', 'center', 'middle', 4); g.restore(); });
    g.save(); g.globalAlpha = a * z; g.beginPath(); g.arc(W / 2, 825, 92, 0, 7); g.fillStyle = 'rgba(255,90,95,0.92)'; g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(W / 2 - 22, 790); g.lineTo(W / 2 + 34, 825); g.lineTo(W / 2 - 22, 860); g.closePath(); g.fill();
    text(g, 'ПОДПИШИСЬ', W / 2, 955, F(800, 28, 'Man'), TEXT, 'center', 'alphabetic', 5); g.restore();
    g.save(); g.globalAlpha = a * 0.7 * eout(seg(t, 132.5, 133.2));
    text(g, 'Гипотетический сценарий. Реальные последствия зависят от того, как именно и насколько быстро происходила бы остановка. Визуализация схематична.', W / 2, 1040, F(600, 22, 'Man'), TEXT2, 'center');
    g.restore(); g.restore();
  }
  if (VERT && t < 131.7) subtitles(g, t);
}
