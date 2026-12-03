import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAND } from './landmask.js';
import { rng, col, flat, clamp, gradTex, radialTex, V } from './core.js';

const D2R = Math.PI / 180;
export function isLand(lat, lon) {
  let i = Math.floor(90 - lat); i = i < 0 ? 0 : i > 179 ? 179 : i;
  let j = Math.floor(((lon + 180) % 360 + 360) % 360); if (j > 359) j = 359;
  return LAND[i].charCodeAt(j) === 49;
}
function landFrac(lat, lon, r) {
  let n = 0, s = 0; const k = 1 / Math.max(0.25, Math.cos(lat * D2R));
  for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { n++; if (isLand(lat + a, lon + b * k)) s++; }
  return s / n;
}
export function ll(v) { const r = v.length(); return [Math.asin(v.y / r) / D2R, Math.atan2(v.x, v.z) / D2R]; }
export function llv(lat, lon, r = 1) {
  const la = lat * D2R, lo = lon * D2R;
  return V(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo));
}
// базис касательной плоскости: восток, север, нормаль
export function enu(lat, lon) {
  const la = lat * D2R, lo = lon * D2R;
  return [V(Math.cos(lo), 0, -Math.sin(lo)), V(-Math.sin(la) * Math.sin(lo), Math.cos(la), -Math.sin(la) * Math.cos(lo)), llv(lat, lon)];
}
function biome(lat, lon) {
  const a = Math.abs(lat);
  if (lat < -60) return 'ice';
  if (lat > 60 && lon > -73 && lon < -12) return 'ice';
  if (a > 67) return 'tundra';
  const desert = (lat > 14 && lat < 33 && lon > -17 && lon < 60) || (lat > -30 && lat < -19 && lon > 117 && lon < 142) ||
    (lat > 25 && lat < 39 && lon > 48 && lon < 70) || (lat > 37 && lat < 47 && lon > 55 && lon < 105) ||
    (lat > -28 && lat < -17 && lon > 12 && lon < 24) || (lat > 27 && lat < 38 && lon > -117 && lon < -103);
  if (desert) return 'desert';
  if (a < 12) return 'jungle';
  if (a > 52) return 'boreal';
  return 'green';
}
const C = {
  deep: col('#1F4FD1'), deep2: col('#2A5CE3'), shallow: col('#22C3C9'), jungle: col('#23944A'), green: col('#4FB548'),
  green2: col('#7DCB4A'), boreal: col('#3A925A'), tundra: col('#9DB8A2'), desert: col('#F29E4C'), desert2: col('#EDB561'),
  ice: col('#F2F8FF'), seaice: col('#DCEEFF')
};
let EARTH_GEO = null;
export function earthGeo() {
  if (EARTH_GEO) return EARTH_GEO;
  let g = new THREE.IcosahedronGeometry(1, 13);
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const [la, lo] = ll(v); const f = landFrac(la, lo, 1);
    let h = 0.02 * clamp((f - 0.15) / 0.6); if (biome(la, lo) === 'ice' && f > 0.5) h += 0.008;
    v.setLength(1 + h); p.setXYZ(i, v.x, v.y, v.z);
  }
  g = g.toNonIndexed();
  const pos = g.attributes.position, cols = new Float32Array(pos.count * 3), R = rng(7);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const landFlag = new Uint8Array(pos.count / 3);
  for (let f = 0; f < pos.count; f += 3) {
    a.fromBufferAttribute(pos, f); b.fromBufferAttribute(pos, f + 1); c.fromBufferAttribute(pos, f + 2);
    const m = a.clone().add(b).add(c).divideScalar(3); const [la, lo] = ll(m);
    const land = landFrac(la, lo, 1) >= 0.45; landFlag[f / 3] = land ? 1 : 0; let cc;
    if (land) { const bi = biome(la, lo); cc = bi === 'desert' ? (R() < .5 ? C.desert : C.desert2) : bi === 'green' ? (R() < .5 ? C.green : C.green2) : C[bi]; }
    else if (Math.abs(la) > 77) cc = C.seaice;
    else { const near = landFrac(la, lo, 3); cc = near > 0 ? C.shallow.clone().lerp(C.deep, 0.35 + R() * 0.25 - near * 0.3) : (R() < .5 ? C.deep : C.deep2); }
    cc = cc.clone().multiplyScalar(1 + (R() - .5) * 0.12);
    for (let k = 0; k < 3; k++) { cols[(f + k) * 3] = cc.r; cols[(f + k) * 3 + 1] = cc.g; cols[(f + k) * 3 + 2] = cc.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  g.userData.landFlag = landFlag;
  EARTH_GEO = g; return g;
}

function atmoMat(side, power, strength, color = '#6FE3FF') {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: col(color) }, uStrength: { value: strength }, uPower: { value: power } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: side === THREE.BackSide
      ? `uniform vec3 uColor; uniform float uStrength; uniform float uPower; varying vec3 vN; varying vec3 vV; void main(){ float i = pow(clamp(0.62 + dot(vN, vV), 0.0, 1.0), uPower) * uStrength; gl_FragColor = vec4(uColor*i, i); }`
      : `uniform vec3 uColor; uniform float uStrength; uniform float uPower; varying vec3 vN; varying vec3 vV; void main(){ float i = pow(1.0 - clamp(dot(vN, vV), 0.0, 1.0), uPower) * uStrength; gl_FragColor = vec4(uColor*i, i); }`,
    side, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
  });
}

export function cloudPuffs(n, seed, sizeMin = 0.6, sizeMax = 1.0, detail = 0, mat0 = null) {
  // кластер «пухлых» облаков в локальных координатах (плоскость XZ, Y — вверх)
  const g = new THREE.Group(), R = rng(seed);
  const mat = mat0 || flat('#FFFFFF', { roughness: 1, emissive: col('#DCE8FF'), emissiveIntensity: 0.32 });
  for (let i = 0; i < n; i++) {
    const s = sizeMin + R() * (sizeMax - sizeMin);
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, detail), mat);
    m.position.set((i - (n - 1) / 2) * 0.9 + (R() - .5) * .5, (R() - .2) * 0.35 + (1 - Math.abs(i - (n - 1) / 2) / n) * 0.3, (R() - .5) * 0.9);
    m.rotation.set(R() * 6, R() * 6, R() * 6); m.scale.set(1.25, 0.5, 1.05); g.add(m);
  }
  return g;
}

export function makeEarth() {
  const root = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group(), cloudSpin = new THREE.Group();
  tilt.rotation.z = -0.32; root.add(tilt); tilt.add(spin); tilt.add(cloudSpin);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 });
  const mesh = new THREE.Mesh(earthGeo(), mat); spin.add(mesh);
  // облака: кластеры, прижатые к сфере
  const R = rng(11); const cloudMat = [];
  for (let i = 0; i < 34; i++) {
    const lat = (R() * 2 - 1) * 70, lon = R() * 360 - 180;
    const cl = cloudPuffs(3 + Math.floor(R() * 4), 100 + i);
    cl.traverse(o => { if (o.material) cloudMat.push(o.material); });
    const [e, nN, up] = enu(lat, lon); const s = 0.03 + R() * 0.026;
    cl.scale.set(s, s * 0.7, s); cl.position.copy(up.clone().multiplyScalar(1.042));
    const m = new THREE.Matrix4().makeBasis(e, up, nN.clone().negate()); cl.quaternion.setFromRotationMatrix(m);
    cl.rotateY(R() * Math.PI); cloudSpin.add(cl);
  }
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.16, 48, 32), atmoMat(THREE.BackSide, 3.0, 1.15)); tilt.add(halo);
  const rim = new THREE.Mesh(new THREE.SphereGeometry(1.03, 48, 32), atmoMat(THREE.FrontSide, 2.6, 0.9)); tilt.add(rim);
  return { root, tilt, spin, cloudSpin, mesh, mat, halo, rim, cloudMats: [...new Set(cloudMat)] };
}

export function makeMoon() {
  let g = new THREE.IcosahedronGeometry(1, 4); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g);
  const R = rng(5), craters = [];
  for (let i = 0; i < 11; i++) craters.push([new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize(), 0.18 + R() * 0.25]);
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); let d = 0;
    for (const [c, r] of craters) { const a = v.angleTo(c); if (a < r) d -= 0.07 * Math.cos(a / r * Math.PI / 2); }
    v.setLength(1 + d + (R() - .5) * 0.025); p.setXYZ(i, v.x, v.y, v.z);
  }
  g = g.toNonIndexed(); const pos = g.attributes.position, cols = new Float32Array(pos.count * 3);
  const A = col('#A9A7C7'), B = col('#857FB0'), m = new THREE.Vector3();
  for (let f = 0; f < pos.count; f += 3) {
    m.set(0, 0, 0); for (let k = 0; k < 3; k++) m.add(v.fromBufferAttribute(pos, f + k)); m.divideScalar(3);
    const cc = (m.length() < 0.975 ? B : A).clone().multiplyScalar(1 + (R() - .5) * .14);
    for (let k = 0; k < 3; k++) cols.set([cc.r, cc.g, cc.b], (f + k) * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, transparent: true });
  const mesh = new THREE.Mesh(g, mat); mesh.scale.setScalar(0.27);
  return mesh;
}

export function makeStars(seed = 3) {
  const grp = new THREE.Group(), R = rng(seed), mats = [];
  [[900, 1.6, 0.75], [260, 2.6, 0.9], [70, 4.0, 1.0]].forEach(([n, size, op]) => {
    const pos = new Float32Array(n * 3), cl = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).normalize().multiplyScalar(90);
      pos.set([v.x, v.y, v.z], i * 3); const c = col(R() < .25 ? '#9FD8FF' : R() < .15 ? '#FFE3B0' : '#FFFFFF'); cl.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
    const m = new THREE.PointsMaterial({ size, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: op, depthWrite: false });
    mats.push(m); grp.add(new THREE.Points(g, m));
  });
  grp.userData.twinkle = t => mats.forEach((m, i) => m.opacity = [0.7, 0.85, 1][i] * (0.82 + 0.18 * Math.sin(t * (1.3 + i * 0.7) + i)));
  return grp;
}

export function spaceBackground() {
  return gradTex([[0, '#06091F'], [0.45, '#0A1030'], [0.8, '#17123F'], [1, '#1B1446']]);
}
export function nebula() {
  const g = new THREE.Group();
  [[V(-38, 14, -70), 70, 'rgba(31,181,176,0.16)'], [V(40, -18, -75), 80, 'rgba(124,92,255,0.14)'], [V(10, 30, -80), 60, 'rgba(92,225,255,0.08)']].forEach(([p, s, c]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, c], [1, 'rgba(0,0,0,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    sp.position.copy(p); sp.scale.set(s, s, 1); g.add(sp);
  });
  return g;
}

// дуга вокруг оси Y (широтная), для следов атмосферы и потоков
export function latArc(radius, lat, arc, tube, color, opacity = 0.8) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const r = radius * Math.cos(lat * D2R);
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 4, 48, arc), m);
  mesh.rotation.x = Math.PI / 2; mesh.position.y = radius * Math.sin(lat * D2R);
  const holder = new THREE.Group(); holder.add(mesh); holder.userData.mat = m; return holder;
}

// плоская стрелка (в плоскости XY, остриём по +X)
export function arrowGeo(len = 1, w = 0.32) {
  const s = new THREE.Shape(); const hw = w / 2, sh = w * 0.18;
  s.moveTo(-len / 2, -sh); s.lineTo(len / 2 - w * 0.9, -sh); s.lineTo(len / 2 - w * 0.9, -hw); s.lineTo(len / 2, 0);
  s.lineTo(len / 2 - w * 0.9, hw); s.lineTo(len / 2 - w * 0.9, sh); s.lineTo(-len / 2, sh); s.closePath();
  return new THREE.ShapeGeometry(s);
}

// кольцо на поверхности сферы вокруг точки (полоска), перестраивается каждый кадр
export function surfaceRing(color) {
  const n = 72, g = new THREE.BufferGeometry(); const pos = new Float32Array((n + 1) * 2 * 3); const idx = [];
  for (let i = 0; i < n; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const mesh = new THREE.Mesh(g, m);
  mesh.userData.set = (center, ang, width, r = 1.025) => {
    const c = center.clone().normalize(); const t1 = new THREE.Vector3(0, 1, 0).cross(c); if (t1.length() < 1e-3) t1.set(1, 0, 0); t1.normalize(); const t2 = c.clone().cross(t1);
    for (let i = 0; i <= n; i++) {
      const phi = i / n * Math.PI * 2;
      [ang - width, ang + width].forEach((a, k) => {
        const aa = Math.max(0.001, a); const dir = t1.clone().multiplyScalar(Math.cos(phi)).add(t2.clone().multiplyScalar(Math.sin(phi)));
        const v = c.clone().multiplyScalar(Math.cos(aa)).add(dir.multiplyScalar(Math.sin(aa))).multiplyScalar(r);
        pos.set([v.x, v.y, v.z], (i * 2 + k) * 3);
      });
    }
    g.attributes.position.needsUpdate = true;
  };
  return mesh;
}
