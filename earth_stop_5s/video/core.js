import * as THREE from 'three';
// ?v в адресе страницы — вертикальная версия 9:16 (YouTube Shorts, TikTok), иначе 16:9
export const VERT = typeof location !== 'undefined' && new URLSearchParams(location.search).has('v');
export const W = VERT ? 1080 : 1920, H = VERT ? 1920 : 1080, FPS = 24, TOTAL = 139.73;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
export const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
export const ein = x => { x = clamp(x); return x * x * x; };
export const eback = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function noise1(t, seed = 0) {
  const i = Math.floor(t), f = t - i;
  const h = n => { const x = Math.sin((n + seed * 57.13) * 127.1) * 43758.5453; return x - Math.floor(x); };
  const u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1;
}
// затухающая тряска: [dx, dy] в единицах сцены
export function shake(t, t0, dur, amp) {
  if (t < t0 || t > t0 + dur) return [0, 0];
  const k = 1 - (t - t0) / dur, a = amp * k * k;
  return [noise1(t * 45, 1) * a, noise1(t * 45, 2) * a];
}
export const col = hex => new THREE.Color(hex);
export function flat(color, o = {}) { return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0, ...o }); }
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function gradTex(stops, horiz = false) {
  return canvasTex(horiz ? 512 : 4, horiz ? 4 : 512, (g, w, h) => {
    const gr = horiz ? g.createLinearGradient(0, 0, w, 0) : g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
export function radialTex(stops, size = 256) {
  return canvasTex(size, size, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
// камера: позиция, цель, крен
export const CAMHOOK = { fn: null }; // вертикальная версия: перекадрирование сразу при установке камеры
export function aim(cam, pos, target, roll = 0, fov = null) {
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(target);
  if (roll) cam.rotateZ(roll);
  if (CAMHOOK.fn) { cam.fov = fov || 35; CAMHOOK.fn(cam); }
  else if (fov && cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
}
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const vlerp = (a, b, t) => a.clone().lerp(b, t);
// разлёт треугольников: из меша делает «осколки», p=0 — разлетелись, p=1 — собраны
export function makeShards(geo, mat, seed = 1, spread = 1.5) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const base = g.attributes.position.array.slice();
  const n = base.length / 9, R = rng(seed), off = [];
  for (let i = 0; i < n; i++) off.push([(R() - .5) * spread, (R() * .8 + .2) * spread, (R() - .5) * spread, (R() - .5) * 6, R() * .6]);
  const mesh = new THREE.Mesh(g, mat);
  mesh.userData.set = (p) => {
    const a = g.attributes.position.array;
    for (let i = 0; i < n; i++) {
      const [ox, oy, oz, rot, delay] = off[i];
      const q = eout(clamp((p - delay * 0.5) / (1 - 0.3)));
      const k = 1 - q, cx = (base[i * 9] + base[i * 9 + 3] + base[i * 9 + 6]) / 3, cy = (base[i * 9 + 1] + base[i * 9 + 4] + base[i * 9 + 7]) / 3, cz = (base[i * 9 + 2] + base[i * 9 + 5] + base[i * 9 + 8]) / 3;
      const s = Math.max(0.001, q), ang = rot * k, cs = Math.cos(ang), sn = Math.sin(ang);
      for (let v = 0; v < 3; v++) {
        let x = (base[i * 9 + v * 3] - cx) * s, y = (base[i * 9 + v * 3 + 1] - cy) * s, z = (base[i * 9 + v * 3 + 2] - cz) * s;
        const x2 = x * cs - y * sn, y2 = x * sn + y * cs;
        a[i * 9 + v * 3] = cx + x2 + ox * k; a[i * 9 + v * 3 + 1] = cy + y2 + oy * k; a[i * 9 + v * 3 + 2] = cz + z + oz * k;
      }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  return mesh;
}
