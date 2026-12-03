import * as THREE from 'three';
import { W, H, VERT, CAMHOOK, clamp, seg, lerp, eio, eout, ein, smooth, shake, aim, V, noise1, TOTAL } from './core.js';
import { buildSpace } from './space.js';
import { llv } from './earth.js';
import * as SC from './scenes.js';

let S, ROOM, LAB, TILE, OCEAN, BASIN, CITY;
const cam = new THREE.PerspectiveCamera(35, W / H, 0.01, 400);
const D2R = Math.PI / 180;
const tmp = new THREE.Vector3();
export function project(v, c = cam) { c.updateMatrixWorld(); tmp.copy(v).project(c); if (tmp.z > 1) return null; return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; }
function worldOf(obj, local) { obj.updateMatrixWorld(true); return local.clone().applyMatrix4(obj.matrixWorld); }
function orbit(center, dist, az, el, roll = 0, fov = 35, targetOff = null) {
  const p = V(center.x + dist * Math.cos(el) * Math.sin(az), center.y + dist * Math.sin(el), center.z + dist * Math.cos(el) * Math.cos(az));
  aim(cam, p, targetOff ? center.clone().add(targetOff) : center, roll, fov);
}
function addShake(sx, sy) { cam.position.x += sx; cam.position.y += sy; }

// ─────────── космос ───────────
const FRZ13 = 9.3; // момент остановки в 1.3
const ROT = 0.33;  // рад/с «кинематографичное» вращение
const base13 = () => S.face(12);
const frozen13 = () => base13() + ROT * (FRZ13 - 7.2);

function sp() { S.reset(); return S; }

const space = {
  '1.1': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.E.spin.rotation.y = base13() - ROT * 4 + 0.12 * t; S.E.cloudSpin.rotation.y = S.E.spin.rotation.y + 0.03 * t;
    S.asteroids.visible = true;
    const k = eio(tl / 4.4); const p = V(lerp(0.9, 0.4, k), lerp(1.0, 0.6, k), lerp(17, 10.5, k));
    aim(cam, p, V(-1.9, 0.15, 0), 0.05 - 0.04 * k, 35);
    const pos = [[0.9, 0.55, 14.6, 0.32], [-1.2, -0.55, 13.2, 0.24], [0.5, -0.75, 12.0, 0.16], [-1.7, 0.9, 11.6, 0.34], [1.6, 0.1, 11.2, 0.2], [-0.4, 1.15, 13.8, 0.14], [0.2, -1.2, 15.6, 0.28]];
    S.asteroids.children.forEach((m, i) => { const [x, y, z, s] = pos[i]; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.set(t * 0.3 * (m.userData.rx + .2), t * 0.4 * (m.userData.ry + .2), 0); });
    return { scene: S.scene, cam };
  },
  '1.3': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t);
    const te = Math.min(t, FRZ13); S.E.spin.rotation.y = base13() + ROT * (te - 7.2); S.E.cloudSpin.rotation.y = S.E.spin.rotation.y + 0.06 * (te - 7.2);
    const fl = t > FRZ13 ? Math.exp(-(t - FRZ13) * 7) : 0;
    S.E.rim.material.uniforms.uStrength.value = 0.9 + 2.2 * fl; S.E.halo.material.uniforms.uStrength.value = 1.15 + 1.4 * fl;
    const k = eout(seg(t, 7.2, FRZ13)); const d = lerp(9.5, 4.3, k) - 0.05 * seg(t, FRZ13, 11.3);
    orbit(V(0, 0, 0), d, 0.0 + 0.05 * Math.sin(t * 0.4), 0.2, 0, 35);
    const [sx, sy] = shake(t, FRZ13, 0.35, 0.05); addShake(sx, sy);
    return { scene: S.scene, cam };
  },
  '1.4': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.E.spin.rotation.y = frozen13(); S.E.cloudSpin.rotation.y = frozen13() + 0.06 * (FRZ13 - 7.2);
    const punch = ein(seg(t, 15.3, 15.8)); const d = lerp(6.4, 6.1, seg(t, 11.3, 15.3)) - punch * 3.0;
    orbit(V(0, 0, 0), d, 0.02, 0.2, 0, 35);
    return { scene: S.scene, cam, post: { defocus: 0.85 * (1 - punch), darken: 0.25 * (1 - punch) } };
  },
  '2.1': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.axis.visible = true; S.poleArrow.visible = true;
    const th = S.face(15) + 0.45 * tl; S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th + 0.02 * tl; S.poleArrow.rotation.y = 0.45 * tl;
    S.arrMat.opacity = eout(seg(tl, 0, 0.5)); S.axisMat.opacity = 0.95 * eout(seg(tl, 0, 0.5));
    orbit(V(0, 0, 0), lerp(6.8, 6.2, eio(tl / 3)), lerp(-0.3, 0.12, eio(tl / 3)), 0.42, 0, 35);
    A.pole = project(worldOf(S.E.tilt, V(0, 1.42, 0)));
    return { scene: S.scene, cam };
  },
  '2.2': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.E.tilt.rotation.z = 0; S.equator.visible = true; S.streaks.visible = true;
    S.eqMat.opacity = 0.95 * eout(seg(tl, 0, 0.6));
    const th = S.face(5) + 0.5 * tl; S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th + 0.03 * tl;
    S.updateStreaks(tl, 1);
    const k = eio(seg(tl, 0, 3.0));
    const p = new THREE.Vector3().lerpVectors(V(0, 0.35, 5.4), V(-0.15, 0.62, 1.95), k), tg = new THREE.Vector3().lerpVectors(V(0, 0, 0), V(0.25, 0.05, 0.55), k);
    p.x += 0.12 * seg(tl, 3, 6.2); tg.x += 0.12 * seg(tl, 3, 6.2);
    aim(cam, p, tg, 0.09 * k, 35);
    A.equator = project(V(0.25, 0.0, 1.0).normalize().multiplyScalar(1.022));
    return { scene: S.scene, cam };
  },
  '2.3': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); const TS = 35.5;
    const te = Math.min(t, TS); S.E.spin.rotation.y = S.face(20) + 0.42 * (te - 32.6); S.E.cloudSpin.rotation.y = S.face(20) + 0.42 * (t - 32.6) + 0.25 * Math.max(0, t - TS);
    S.trails.visible = t > TS - 0.05; S.updateTrails(t, 1.3, 0.9 * eout(seg(t, TS, TS + 0.3)));
    const fl = t > TS ? Math.exp(-(t - TS) * 7) : 0; S.E.rim.material.uniforms.uStrength.value = 0.9 + 1.5 * fl;
    orbit(V(0, 0, 0), 5.6, -0.42 + 0.06 * tl / 3.4, 0.22, 0, 35);
    const [sx, sy] = shake(t, TS, 0.3, 0.04); addShake(sx, sy);
    const arcs = [];
    [[-0.95, 0.75], [-1.15, 0.2], [-1.05, -0.45]].forEach(([x, y]) => { const a = project(V(x - 0.1, y, 0.7)), b = project(V(x + 0.75, y + 0.06, 1.0)); if (a && b) arcs.push([a[0], a[1], b[0], b[1]]); });
    A.atmoArc = arcs;
    return { scene: S.scene, cam };
  },
  '3.2': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.E.tilt.rotation.z = -0.12; S.flow.visible = true;
    S.E.spin.rotation.y = S.face(-22); S.E.cloudSpin.rotation.y = S.face(-22) + 0.02 * tl; S.E.mat.color.set('#C9D8EE');
    S.updateFlow(t * 1.0, 1.6, 0.95 * eout(seg(tl, 0.1, 0.6)));
    orbit(V(0, 0.08, 0), lerp(3.15, 2.75, eio(tl / 3.9)), 0.0, 0.12, lerp(0.0, 0.05, tl / 3.9), 35);
    A.land = project(worldOf(S.E.spin, llv(14, 12, 1.02))); A.water = project(worldOf(S.E.spin, llv(4, -28, 1.0)));
    return { scene: S.scene, cam };
  },
  '4.1b': (tl, t, s, renderer, A) => { // верх атмосферы → изогнутый горизонт
    sp(); S.stars.userData.twinkle(t); S.E.spin.rotation.y = S.face(-30); S.E.cloudSpin.rotation.y = S.face(-30);
    const k = eio(seg(t, 66.6, 68.4)); aim(cam, V(0, lerp(1.12, 1.35, k), lerp(1.2, 2.1, k)), V(0, lerp(1.25, 1.0, k), lerp(-1, -0.3, k)), 0, 40);
    return { scene: S.scene, cam };
  },
  '4.2': (tl, t) => cutaway(t),
  '4.3': (tl, t) => cutaway(t),
  '4.4': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.E.spin.rotation.y = S.face(40); S.E.cloudSpin.rotation.y = S.face(40) + 0.18 * (t - 77) + 0.05 * (t - 77) * (t - 77);
    S.E.tilt.rotation.z = 0; S.trails.visible = true; S.updateTrails(t, 1.4 + 0.5 * (t - 77), 0.95);
    const k = eio(tl / 3.2); aim(cam, V(0.15, lerp(0.55, 0.6, k), lerp(2.75, 2.45, k)), V(0, 0.98, 0), lerp(0.02, 0.07, k), 35);
    return { scene: S.scene, cam };
  },
  '5.1': (tl, t) => countdown(t),
  '5.2': (tl, t) => countdown(t),
  '5.4': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.vortex.visible = true; S.flow.visible = true;
    const th = S.face(-35) + 0.22 * (t - 97.2); S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th;
    S.vortex.children.forEach((g, i) => g.userData.spin.rotation.z = -(t - 90) * (1.1 + (i % 3) * 0.3));
    S.updateFlow(t, 2.2, 0.85);
    orbit(V(0, 0, 0), 4.1, lerp(0.15, -0.1, eio((t - 97.2) / 3.2)), 0.25, 0, 35);
    A.ocean = project(worldOf(S.E.spin, llv(-20, -25, 1.02))); A.vortex = project(worldOf(S.E.spin, llv(28, -40, 1.06)));
    return { scene: S.scene, cam };
  },
  '5.5': (tl, t) => ringsShot(t),
  '5.6': (tl, t) => ringsShot(t),
  '6.3': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); S.poleArrow.visible = true; S.cityLights.visible = true;
    const th = S.face(60) + 0.14 * (t - 117.8); S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th + 0.01 * (t - 117.8); S.poleArrow.rotation.y = 0.14 * (t - 117.8);
    const la = 0.5 + 0.06 * (t - 117.8); S.key.position.set(Math.sin(la) * 6, 2, Math.cos(la) * 6 - 2); S.amb.intensity = 0.25;
    const glow = Math.exp(-Math.pow((t - 119.3) / 0.8, 2)); S.arrMat.emissiveIntensity = 0.5 + 1.6 * glow; S.arrMat.opacity = 0.75;
    S.updateCityLights(S.key.position.clone().normalize(), 1);
    orbit(V(0, 0, 0), 4.9, lerp(-0.25, 0.05, eio((t - 117.8) / 4.8)), 0.2, 0, 35);
    return { scene: S.scene, cam };
  },
  '6.4': (tl, t) => moonShot(t),
  '6.5': (tl, t) => moonShot(t),
  '6.6': (tl, t, s, renderer, A) => {
    sp(); S.stars.userData.twinkle(t); const th = S.face(10) + 0.2 * (t - 131.7); S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th;
    S.E.root.position.set(0, 1.45, 0); S.E.root.scale.setScalar(0.62);
    aim(cam, V(0, 0.15, 9.5), V(0, 0.15, 0), 0, 35);
    return { scene: S.scene, cam, post: { darken: 0.15 } };
  },
};
function cutaway(t) {
  sp(); S.stars.userData.twinkle(t); S.shells.visible = true;
  const TS = 76.4; const te = Math.min(t, TS);
  const th = -0.15 + 0.12 * (te - 68.4); S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th;
  S.shells.rotation.y = -0.15 + 0.12 * (t - 68.4) + 0.35 * Math.max(0, t - TS) * Math.max(0, t - TS);
  S.setCutaway(true);
  S.trails.visible = t > TS; S.updateTrails(t, 1.5, 0.85 * eout(seg(t, TS, TS + 0.3)));
  if (t > TS) S.E.mat.color.set('#D2E0F2');
  const az = lerp(0.35, -0.2, eio(seg(t, 68.4, 77.0))); orbit(V(0, 0, 0), lerp(5.2, 5.7, seg(t, 68.4, 77)), az, 0.32, 0, 35);
  const [sx, sy] = shake(t, TS, 0.25, 0.035); addShake(sx, sy);
  return { scene: S.scene, cam, after: A => { A.atmo = project(worldOf(S.E.tilt, V(-0.6, 0.85, 0.75).normalize().multiplyScalar(1.36))); A.atmo2 = project(worldOf(S.E.tilt, V(-0.95, -0.3, 0.6).normalize().multiplyScalar(1.24))); A.surface = project(worldOf(S.E.spin, V(0.0, 0.55, 0.8).normalize().multiplyScalar(1.0))); } };
}
function countdown(t) {
  sp(); S.stars.userData.twinkle(t); S.equator.visible = true; S.eqMat.opacity = 0;
  const T0 = 92.1; let th = S.face(18);
  if (t > T0) { const x = t - T0, ramp = 0.5; th += x < ramp ? 0.4 * x * x / (2 * ramp) : 0.4 * (ramp / 2 + (x - ramp)); }
  S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th * 1.02;
  if (t > T0) { const k = seg(t, T0, T0 + 1.0); S.equator.scale.setScalar(1 + 0.9 * eout(k)); S.eqMat.opacity = 0.9 * (1 - k); S.E.rim.material.uniforms.uStrength.value = 0.9 + 1.8 * Math.exp(-(t - T0) * 5); }
  else S.equator.scale.setScalar(1);
  const d = lerp(8.4, 5.0, eio(seg(t, 85.6, 93.2))) + 0.25 * eout(seg(t, T0, T0 + 0.6));
  aim(cam, V(lerp(1.15, 0.9, seg(t, 85.6, 93.2)), 0.45, d), V(lerp(1.15, 0.9, seg(t, 85.6, 93.2)), 0, 0), 0, 35);
  const [sx, sy] = shake(t, T0, 0.25, 0.05); addShake(sx, sy);
  return { scene: S.scene, cam };
}
function ringsShot(t) {
  sp(); S.stars.userData.twinkle(t); S.vortex.visible = true;
  const th = S.face(-35) + 0.22 * (t - 97.2); S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th;
  S.vortex.children.forEach((g, i) => g.userData.spin.rotation.z = -(t - 90) * (1.1 + (i % 3) * 0.3));
  const centers = [[25, -40], [-25, -18], [5, -150], [10, 70], [-35, 100], [40, -160]];
  S.rings.forEach((r, i) => {
    const c = centers[i % centers.length], ph = (i * 0.73) % 2.2; const k = ((t - 100.4 + ph) % 2.2) / 2.2;
    r.visible = t > 100.4; r.userData.set(llv(c[0], c[1]), 0.02 + 0.55 * k, 0.006, 1.024); r.material.opacity = (1 - k) * 0.95;
  });
  const wave = Math.exp(-Math.pow((t - 106.9) / 0.7, 2)); S.E.halo.material.uniforms.uStrength.value = 1.15 + 1.6 * wave; S.E.rim.material.uniforms.uStrength.value = 0.9 + 1.2 * wave;
  const k = eio(seg(t, 100.4, 109.6)); const d = t < 103.6 ? lerp(4.1, 5.0, eio(seg(t, 100.4, 103.6))) : lerp(5.0, 8.2, eout(seg(t, 103.6, 109.6)));
  orbit(V(0, 0, 0), d, -0.1 - 0.05 * k, lerp(0.25, 0.33, k), 0, 35);
  return { scene: S.scene, cam };
}
function moonShot(t) {
  sp(); S.stars.userData.twinkle(t); S.moon.visible = true;
  const th = S.face(30) + 0.12 * (t - 122.6); S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th;
  // Луна правее Земли (16:9) или над ней (9:16) — так, чтобы Земля её не заслоняла
  if (VERT) S.moon.position.set(1.7, 2.3, -2.6); else S.moon.position.set(4.0, 1.2, -2.5);
  S.moon.scale.setScalar(0.38); S.moon.rotation.y = 0.05 * t;
  // мерцание и распад Луны
  const dis = t > 128.3 ? (t < 129.3 ? eout(seg(t, 128.3, 129.3)) : 1 - eio(seg(t, 129.4, 130.4))) : 0;
  const flick = t > 127.2 && t < 127.6 ? (Math.sin(t * 60) > 0 ? 0.55 : 1) : 1;
  S.moon.material.opacity = (1 - dis) * flick; S.moon.material.transparent = true;
  S.moonShards.visible = dis > 0.001; S.moonShards.position.copy(S.moon.position);
  S.moonShards.children.forEach(s => { const u = s.userData; s.position.copy(u.d).multiplyScalar(0.25 + dis * u.sp * 0.9); s.rotation.set(dis * u.rot, dis * u.rot * 0.7, 0); s.material.opacity = dis * 0.95; });
  const k = eio(seg(t, 122.6, 127.6)); const az = lerp(0.12, -0.42, k);
  const off = VERT ? V(0.3, 0.75, 0) : V(0.85, 0, 0);
  orbit(V(0, 0, 0), lerp(5.2, 5.6, k), az, 0.16, 0, 35, off.clone().multiplyScalar(k));
  if (t > 127.6) orbit(V(0, 0, 0), lerp(5.6, 5.35, seg(t, 127.6, 131.7)), -0.42, 0.16, 0, 35, off);
  return { scene: S.scene, cam, post: { fade: seg(t, 130.7, 131.7) }, after: A => { A.moon = project(S.moon.position); } };
}

// ─────────── список кадров ───────────
// Вертикальная версия (9:16): кадры поставлены под 16:9, здесь они перекадрируются.
// k — какая доля исходной ширины кадра остаётся видимой; cx — какую точку исходного кадра (NDC по X, −1…1)
// поставить в центр; dy — сдвиг изображения вверх в долях половины высоты вертикального кадра.
export const VF = {
  '1.1': { cx: 0.23, k: 0.42 }, '1.4': { k: 0.5 }, '2.1': { k: 0.5 }, '2.3': { k: 0.5 }, '3.3': { k: 0.95, dy: -0.05 },
  '4.2': { k: 0.52 }, '4.3': { k: 0.52 }, '5.1': { cx: -0.27, k: 0.5, dy: -0.1 }, '5.2': { cx: -0.27, k: 0.5, dy: -0.1 },
  '5.3': { cx: -0.07, k: 0.85 }, '5.6': { k: 0.5 }, '6.6': { k: 0.45, dy: 0.22 },
};
function reframe(id, c, tl, t) {
  if (!VERT || !c || !c.isPerspectiveCamera) return;
  let o = VF[id] || {}; if (typeof o === 'function') o = o(tl, t);
  const k = o.k ?? 0.62, cx = o.cx ?? 0, dy = o.dy ?? 0;
  c.fov = 2 * Math.atan(Math.tan(c.fov * D2R / 2) * (16 / 9) ** 2 * k) / D2R; c.aspect = W / H; c.updateProjectionMatrix();
  c.projectionMatrix.elements[8] += cx / k; c.projectionMatrix.elements[9] -= dy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
}
function wrap(id, fn) {
  return (tl, t, s, renderer, A) => {
    if (VERT) CAMHOOK.fn = c => reframe(id, c, tl, t);
    const r = fn(tl, t, s, renderer, A); CAMHOOK.fn = null;
    if (r && r.after) r.after(A); return r;
  };
}
const PLACE = {};
export const SHOTS = [];
export const TRANS = [];
export function initShots(renderer) {
  S = buildSpace();
  const built = SC.buildAll(renderer, S, cam, project);
  const list = [
    ['1.1', 0.0, 4.0], ['1.2', 4.0, 7.2], ['1.3', 7.2, 11.3], ['1.4', 11.3, 15.8], ['1.5', 15.8, 19.8], ['1.6', 19.8, 23.4],
    ['2.1', 23.4, 26.4], ['2.2', 26.4, 32.6], ['2.3', 32.6, 36.0], ['2.4', 36.0, 40.4], ['2.5', 40.4, 44.0], ['2.6', 44.0, 49.6],
    ['3.1', 49.6, 53.6], ['3.2', 53.6, 57.5], ['3.3', 57.5, 61.0], ['3.4', 61.0, 65.2],
    ['4.1a', 65.2, 66.6], ['4.1b', 66.6, 68.4], ['4.2', 68.4, 73.8], ['4.3', 73.8, 77.0], ['4.4', 77.0, 80.2], ['4.5', 80.2, 85.6],
    ['5.1', 85.6, 88.6], ['5.2', 88.6, 93.2], ['5.3', 93.2, 97.2], ['5.4', 97.2, 100.4], ['5.5', 100.4, 103.6], ['5.6', 103.6, 109.6],
    ['6.1', 109.6, 113.2], ['6.2', 113.2, 117.8], ['6.3', 117.8, 122.6], ['6.4', 122.6, 127.6], ['6.5', 127.6, 131.7], ['6.6', 131.7, TOTAL + 0.1],
  ];
  for (const [id, a, b] of list) {
    const fn = space[id] || built[id] || ((tl, t) => SC.placeholder(id, cam));
    SHOTS.push({ id, a, b, render: wrap(id, fn) });
  }
  TRANS.push(
    { at: 7.2, type: 'dissolve', pre: 0.12, post: 0.2 },
    { at: 15.8, type: 'flash', pre: 0.08, post: 0.12 },
    { at: 23.4, type: 'whip', pre: 0.4, post: 0.25 },
    { at: 40.4, type: 'flash', pre: 0.1, post: 0.18 },
    { at: 49.6, type: 'water', pre: 0.45, post: 0.25 },
    { at: 61.0, type: 'flash', pre: 0.06, post: 0.1 },
    { at: 65.2, type: 'flash', pre: 0.15, post: 0.25 },
    { at: 66.6, type: 'dissolve', pre: 0.3, post: 0.3 },
    { at: 80.2, type: 'whip', pre: 0.25, post: 0.2 },
    { at: 109.6, type: 'dissolve', pre: 0.3, post: 0.3 },
    { at: 117.8, type: 'dissolve', pre: 0.4, post: 0.35 },
  );
}
