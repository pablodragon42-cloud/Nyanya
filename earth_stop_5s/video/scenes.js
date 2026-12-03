import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { W, H, clamp, seg, lerp, eio, eout, ein, eback, smooth, shake, aim, V, noise1, rng, col, flat, gradTex, radialTex, canvasTex } from './core.js';
import { earthGeo, cloudPuffs } from './earth.js';

const ph = new THREE.Scene(); ph.background = new THREE.Color('#203050');
export function placeholder(id, cam) { cam.position.set(0, 0, 5); cam.lookAt(0, 0, 0); return { scene: ph, cam }; }
const box = (w, h, d, c, o) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(c, o));
const cyl = (rt, rb, h, seg, c, o) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), flat(c, o));
const ico = (r, d, c, o) => new THREE.Mesh(new THREE.IcosahedronGeometry(r, d), flat(c, o));
function shadowAll(o, cast = true, recv = true) { o.traverse(m => { if (m.isMesh) { m.castShadow = cast; m.receiveShadow = recv; } }); }
function keyLight(color, inten, pos, size = 6, mapSize = 1024) {
  const l = new THREE.DirectionalLight(color, inten); l.position.copy(pos); l.castShadow = true;
  l.shadow.mapSize.set(mapSize, mapSize); const c = l.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 60; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.02;
  return l;
}

// ───────────────────────── ПЕРСОНАЖ ─────────────────────────
function makeCharacter() {
  const SK = '#E8B48A', HO = '#FFA62B', PA = '#1FA4A9', HA = '#4A2E1F';
  const root = new THREE.Group(), hips = new THREE.Group(); root.add(hips); hips.position.y = 0.5;
  const torso = new THREE.Group(); hips.add(torso);
  const body = cyl(0.165, 0.205, 0.44, 7, HO); body.position.y = 0.22; torso.add(body);
  const pocket = box(0.2, 0.08, 0.04, '#F0921C'); pocket.position.set(0, 0.12, 0.18); torso.add(pocket);
  const hood = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 5, 9), flat('#F0921C')); hood.position.set(0, 0.43, -0.05); hood.rotation.x = Math.PI / 2 + 0.3; torso.add(hood);
  const neck = new THREE.Group(); neck.position.y = 0.44; torso.add(neck);
  const head = new THREE.Group(); neck.add(head);
  const skinMat = flat(SK, { emissive: col('#E8A070'), emissiveIntensity: 0.22 });
  const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), skinMat); skull.position.y = 0.17; head.add(skull);
  const hair = ico(0.178, 1, HA); hair.scale.set(1.05, 0.62, 1.06); hair.position.set(0, 0.245, -0.02); head.add(hair);
  const fringe = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 4), flat(HA)); fringe.position.set(0.03, 0.29, 0.13); fringe.rotation.set(1.2, 0, -0.5); head.add(fringe);
  const eyes = [], brows = [];
  [-1, 1].forEach(s => {
    const e = ico(0.024, 1, '#1C1433'); e.position.set(0.062 * s, 0.18, 0.152); head.add(e); eyes.push(e);
    const hl = ico(0.007, 0, '#FFFFFF', { emissive: col('#FFFFFF'), emissiveIntensity: 0.6 }); hl.position.set(0.008, 0.009, 0.02); e.add(hl);
    const b = box(0.058, 0.013, 0.012, '#3A2418'); b.position.set(0.062 * s, 0.243, 0.156); head.add(b); brows.push(b);
  });
  const mouth = box(0.05, 0.013, 0.012, '#8C3B2E'); mouth.position.set(0, 0.098, 0.163); head.add(mouth);
  const arms = [], hands = [];
  [-1, 1].forEach(s => {
    const sh = new THREE.Group(); sh.position.set(0.195 * s, 0.39, 0); torso.add(sh);
    const ua = cyl(0.052, 0.046, 0.24, 6, HO); ua.position.y = -0.12; sh.add(ua);
    const el = new THREE.Group(); el.position.y = -0.24; sh.add(el);
    const fa = cyl(0.046, 0.04, 0.21, 6, HO); fa.position.y = -0.105; el.add(fa);
    const hd = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), skinMat); hd.position.y = -0.235; el.add(hd);
    arms.push({ sh, el }); hands.push(hd);
  });
  const legs = [];
  [-1, 1].forEach(s => {
    const th = new THREE.Group(); th.position.set(0.095 * s, 0, 0.02); hips.add(th);
    const tm = cyl(0.078, 0.07, 0.36, 6, PA); tm.position.y = -0.18; th.add(tm);
    const kn = new THREE.Group(); kn.position.y = -0.36; th.add(kn);
    const sm = cyl(0.066, 0.06, 0.34, 6, PA); sm.position.y = -0.17; kn.add(sm);
    const shoe = box(0.11, 0.075, 0.21, '#FFFFFF'); shoe.position.set(0, -0.37, 0.045); kn.add(shoe);
    const sole = box(0.115, 0.025, 0.215, '#B8C2D6'); sole.position.set(0, -0.41, 0.045); kn.add(sole);
    legs.push({ th, kn });
  });
  shadowAll(root);
  const C = { root, hips, torso, neck, head, hair, eyes, brows, mouth, arms, hands, legs };
  C.pose = (p = {}) => {
    const sit = p.stand ? 0 : 1;
    hips.position.y = p.stand ? 0.84 : 0.5;
    legs.forEach((l, i) => { l.th.rotation.set(-Math.PI / 2 * sit + (p.legSwing && i ? p.legSwing * 0.2 : 0), 0, 0); l.kn.rotation.set(Math.PI / 2 * sit + (i ? (p.footSwing || 0) : 0), 0, 0); });
    torso.rotation.set(p.lean || 0, 0, p.torsoZ || 0);
    head.rotation.set(p.headX || 0, p.headY || 0, p.headZ || 0);
    const [L, R] = arms; // L = левая (x<0), R = правая
    const a = p.arms || {};
    L.sh.rotation.set(a.lx || 0.05, 0, a.lz != null ? a.lz : -0.12); L.el.rotation.set(a.lex || -0.2, 0, 0);
    R.sh.rotation.set(a.rx || 0.05, 0, a.rz != null ? a.rz : 0.12); R.el.rotation.set(a.rex || -0.2, 0, 0);
    L.sh.position.y = R.sh.position.y = 0.39 + (p.shrug || 0) * 0.05;
    const es = p.eyes || 1, blink = p.blink ? 0.12 : 1;
    eyes.forEach(e => e.scale.set(es, es * blink, es));
    brows.forEach((b, i) => { b.position.y = 0.243 + (p.brows || 0) * 0.025; b.rotation.z = (i ? -1 : 1) * (p.browTilt || 0); });
    mouth.scale.set(p.mouthW || 1, p.mouthO || 1, 1);
    hair.position.x = (p.wind || 0) * 0.035; hair.rotation.z = -(p.wind || 0) * 0.18;
  };
  C.pose();
  return C;
}

// ───────────────────────── КОМНАТА ─────────────────────────
function buildRoom(renderer, S) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2A2050');
  const R = rng(31);
  // пол, стены
  const floor = box(7, 0.1, 5, '#B9824F'); floor.position.set(0, -0.05, 0.9); scene.add(floor);
  for (let i = -3; i <= 3; i++) { const pl = box(0.02, 0.005, 5, '#A06E40'); pl.position.set(i * 0.9 + 0.2, 0.001, 0.9); scene.add(pl); }
  const WALL = '#4D3F7E', WALL2 = '#43376F';
  const wl = box(3.6, 3.2, 0.12, WALL); wl.position.set(-1.6, 1.6, -1.25);
  const wr = box(1.0, 3.2, 0.12, WALL); wr.position.set(3.0, 1.6, -1.25);
  const wb = box(2.2, 0.7, 0.12, WALL); wb.position.set(1.4, 0.35, -1.25);
  const wt = box(2.2, 0.9, 0.12, WALL); wt.position.set(1.4, 2.75, -1.25);
  const wLeft = box(0.12, 3.2, 5, WALL2); wLeft.position.set(-3.4, 1.6, 0.9);
  const wFront = box(7, 3.2, 0.12, WALL2); wFront.position.set(0, 1.6, 3.4);
  const wRight = box(0.12, 3.2, 5, WALL2); wRight.position.set(3.5, 1.6, 0.9);
  scene.add(wl, wr, wb, wt, wLeft, wFront, wRight);
  // картина и полка на передней стене (видны в 1.2)
  const frame = box(1.1, 0.75, 0.04, '#F4F1EA'); frame.position.set(-0.6, 1.75, 3.33); scene.add(frame);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.62), new THREE.MeshBasicMaterial({ map: gradTex([[0, '#FFB45C'], [0.5, '#FF7A6B'], [1, '#6B4FD8']]) })); art.position.set(-0.6, 1.75, 3.305); art.rotation.y = Math.PI; scene.add(art);
  const shelf = box(1.4, 0.05, 0.25, '#C98B55'); shelf.position.set(1.3, 1.3, 3.25); scene.add(shelf);
  [[0.8, '#FF8A3D', 0.22], [1.05, '#2BB3A8', 0.3], [1.25, '#F4F1EA', 0.18]].forEach(([x, c, h]) => { const b = box(0.12, h, 0.18, c); b.position.set(x, 1.33 + h / 2, 3.25); scene.add(b); });
  // окно
  const WF = '#F4F1EA';
  [[1.4, 0.72, 2.2, 0.06], [1.4, 2.28, 2.2, 0.06], [0.33, 1.5, 0.06, 1.62], [2.47, 1.5, 0.06, 1.62], [1.4, 1.5, 0.04, 1.6], [1.4, 1.5, 2.1, 0.04]].forEach(([x, y, w, h]) => { const f = box(w, h, 0.1, WF); f.position.set(x, y, -1.22); scene.add(f); });
  const sill = box(2.4, 0.05, 0.25, WF); sill.position.set(1.4, 0.7, -1.1); scene.add(sill);
  // снаружи: небо-купол, закат, силуэты города
  const sky = new THREE.Mesh(new THREE.SphereGeometry(40, 24, 16), new THREE.MeshBasicMaterial({ map: gradTex([[0, '#0E0B33'], [0.3, '#2B1E66'], [0.43, '#7A3FA0'], [0.5, '#FF8A5C'], [0.53, '#FFC27A'], [1, '#2B1E66']]), side: THREE.BackSide, fog: false }));
  sky.position.set(1.4, 0, -1.25); scene.add(sky);
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex([[0, 'rgba(255,240,200,1)'], [0.25, 'rgba(255,190,110,0.9)'], [1, 'rgba(255,140,80,0)']]), transparent: true, depthWrite: false }));
  sun.position.set(2.6, 1.0, -16); sun.scale.set(7, 7, 1); scene.add(sun);
  const city = new THREE.Group(); const winMat = new THREE.MeshBasicMaterial({ color: '#FFD08A' });
  for (let i = 0; i < 26; i++) {
    const w = 0.8 + R() * 1.4, h = 1.5 + R() * 5.5, x = -6 + i * 0.75 + R() * 0.4, z = -5 - R() * 6;
    const b = box(w, h, 1.0, i % 3 ? '#2A1F55' : '#33266A'); b.position.set(x, h / 2 - 1.2, z); city.add(b);
    for (let k = 0; k < 6; k++) { if (R() < 0.45) continue; const wq = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.14), winMat); wq.position.set(x + (R() - .5) * w * 0.7, -1.2 + 0.4 + R() * (h - 0.6), z + 0.51); city.add(wq); }
  }
  scene.add(city);
  // диван
  const SOFA = '#2BB3A8', SOFA2 = '#37C4B8';
  const sofa = new THREE.Group(); sofa.position.set(-0.85, 0, -0.62);
  const sb = box(2.1, 0.32, 0.9, SOFA); sb.position.y = 0.2; const sback = box(2.1, 0.62, 0.24, SOFA); sback.position.set(0, 0.6, -0.36);
  const arm1 = box(0.22, 0.5, 0.9, SOFA); arm1.position.set(-1.0, 0.3, 0); const arm2 = arm1.clone(); arm2.position.x = 1.0;
  const c1 = box(0.92, 0.12, 0.7, SOFA2); c1.position.set(-0.45, 0.42, 0.06); const c2 = c1.clone(); c2.position.x = 0.45;
  sofa.add(sb, sback, arm1, arm2, c1, c2);
  const pillows = [];
  [[-0.78, 0.62, -0.18, '#FF8A3D'], [0.7, 0.62, -0.18, '#FFC23D']].forEach(([x, y, z, c]) => { const p = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.32, 0.13, 2, 0.05), flat(c)); p.position.set(x, y, z); p.rotation.set(-0.25, 0, 0.18); sofa.add(p); pillows.push(p); });
  scene.add(sofa);
  // столик, попкорн, кружка, бумаги
  const table = new THREE.Group(); table.position.set(-0.75, 0, 0.6);
  const top = box(1.15, 0.06, 0.62, '#C98B55'); top.position.y = 0.42; table.add(top);
  [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]].forEach(([x, z]) => { const l = box(0.05, 0.4, 0.05, '#9C6A3E'); l.position.set(x, 0.2, z); table.add(l); });
  const bowl = cyl(0.15, 0.09, 0.1, 9, '#FF5A5F'); bowl.position.set(-0.25, 0.5, 0.0); table.add(bowl);
  const popcorn = [];
  for (let i = 0; i < 26; i++) { const p = ico(0.026, 0, i % 4 ? '#FFF1C2' : '#FFD873', { emissive: col('#FFE9B0'), emissiveIntensity: 0.55 }); const a = R() * 6.28, r = R() * 0.1; p.userData.base = V(-0.25 + Math.cos(a) * r, 0.55 + R() * 0.05, Math.sin(a) * r); p.position.copy(p.userData.base); p.userData.v = V(0.25 + R() * 0.35, 0.05 + R() * 0.12, (R() - .5) * 0.15); p.userData.r = R() * 4; table.add(p); popcorn.push(p); }
  const papers = [];
  for (let i = 0; i < 3; i++) { const p = box(0.21, 0.004, 0.29, '#FFFFFF'); p.userData.base = V(0.2 + i * 0.05, 0.453 + i * 0.005, -0.05 + i * 0.03); p.userData.rot = (R() - .5) * 0.6; p.position.copy(p.userData.base); p.rotation.y = p.userData.rot; table.add(p); papers.push(p); }
  const mkMug = () => { const g = new THREE.Group(); const b = cyl(0.045, 0.042, 0.1, 9, '#F2EDE4'); g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 4, 8, Math.PI), flat('#F2EDE4')); h.position.set(0.048, 0, 0); h.rotation.z = -Math.PI / 2; g.add(h); const tea = new THREE.Mesh(new THREE.CircleGeometry(0.039, 9), flat('#8B5A2B')); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.035; g.add(tea); g.userData.tea = tea; return g; };
  const tableMug = mkMug(); tableMug.position.set(0.15, 0.5, 0.15); table.add(tableMug);
  scene.add(table);
  const handMug = mkMug(); scene.add(handMug);
  const drops = []; for (let i = 0; i < 9; i++) { const d = ico(0.016, 0, '#A86B35'); scene.add(d); drops.push(d); }
  // кепка на подлокотнике
  const cap = new THREE.Group(); const cd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 4, 0, Math.PI * 2, 0, Math.PI / 2), flat('#5CE1FF')); const brim = box(0.12, 0.012, 0.1, '#3FB6D8'); brim.position.set(0, 0.0, 0.1); cap.add(cd, brim);
  cap.userData.base = V(0.32, 0.56, -0.55); cap.position.copy(cap.userData.base); scene.add(cap);
  // ноутбук
  const laptop = new THREE.Group(); const lb = box(0.34, 0.016, 0.24, '#3A3F55'); laptop.add(lb);
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.008, -0.12); laptop.add(lidPivot);
  const lid = box(0.34, 0.22, 0.012, '#3A3F55'); lid.position.y = 0.11; lidPivot.add(lid);
  const rt = new THREE.WebGLRenderTarget(640, 400); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), new THREE.MeshBasicMaterial({ map: rt.texture })); screen.position.set(0, 0.11, 0.0065); lidPivot.add(screen);
  lidPivot.rotation.x = -0.32; scene.add(laptop);
  const screenGlow = new THREE.PointLight('#7FD8FF', 0.6, 1.5); screen.add(screenGlow);
  // торшер, растение, ковёр
  const lamp = new THREE.Group(); lamp.position.set(-2.55, 0, -0.75);
  const pole = cyl(0.02, 0.02, 1.55, 6, '#2B2F45'); pole.position.y = 0.78; const baseL = cyl(0.18, 0.2, 0.04, 8, '#2B2F45'); baseL.position.y = 0.02;
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.32, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#FFE2B0', emissive: '#FFB65C', emissiveIntensity: 1.2, flatShading: true, side: THREE.DoubleSide }));
  shade.position.y = 1.6; lamp.add(pole, baseL, shade); scene.add(lamp);
  const lampLight = new THREE.PointLight('#FFC78A', 5, 7, 1.6); lampLight.position.set(-2.55, 1.5, -0.6); scene.add(lampLight);
  const plant = new THREE.Group(); plant.position.set(3.0, 0, -0.7); const pot = cyl(0.2, 0.15, 0.36, 8, '#D9773A'); pot.position.y = 0.18; plant.add(pot);
  for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.7, 4), flat(i % 2 ? '#2FA84F' : '#7DCB4A')); lf.position.set(Math.cos(i) * 0.08, 0.65, Math.sin(i) * 0.08); lf.rotation.set(Math.sin(i * 2) * 0.5, 0, Math.cos(i * 2) * 0.5); plant.add(lf); }
  scene.add(plant);
  const rug = cyl(1.5, 1.5, 0.02, 10, '#5B3C8C'); rug.position.set(-0.7, 0.01, 0.55); scene.add(rug);
  // шторы
  const mkCurtain = (x, c) => { const g = new THREE.PlaneGeometry(0.5, 1.9, 6, 10); const m = new THREE.Mesh(g, flat(c, { side: THREE.DoubleSide })); m.position.set(x, 1.55, -1.12); m.userData.base = g.attributes.position.array.slice(); scene.add(m); return m; };
  const curtains = [mkCurtain(0.1, '#FF8A3D'), mkCurtain(2.7, '#FF8A3D')];
  // мысленное облачко
  const bubble = new THREE.Group(); scene.add(bubble);
  [[0.0, 0.0, 0.03], [0.09, 0.1, 0.045]].forEach(([x, y, r]) => { const s = ico(r, 1, '#FFFFFF', { emissive: col('#FFFFFF'), emissiveIntensity: 0.25 }); s.position.set(x, y, 0); bubble.add(s); });
  const bc = new THREE.Group(); bc.position.set(0.27, 0.3, 0); bubble.add(bc);
  for (let i = 0; i < 7; i++) { const s = ico(0.1 + (i % 3) * 0.03, 1, '#FFFFFF', { emissive: col('#FFFFFF'), emissiveIntensity: 0.25, transparent: true, opacity: 0.92 }); const a = i / 7 * 6.28; s.position.set(Math.cos(a) * 0.17, Math.sin(a) * 0.1, -0.04); bc.add(s); }
  const miniEarth = new THREE.Mesh(earthGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 })); miniEarth.scale.setScalar(0.11); miniEarth.position.z = 0.1; bc.add(miniEarth);
  const burst = new THREE.Group(); scene.add(burst);
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.TetrahedronGeometry(0.025), new THREE.MeshBasicMaterial({ color: i % 3 ? '#FFFFFF' : '#7FF7FF', transparent: true })); b.userData.d = V(R() - .5, R() - .5, R() - .5).normalize(); b.userData.sp = 0.3 + R() * 0.5; burst.add(b); }
  // персонаж
  const C = makeCharacter(); C.root.position.set(-0.75, 0, -0.5); scene.add(C.root);
  // свет
  scene.add(new THREE.HemisphereLight('#B4BEFF', '#6A4A38', 1.0));
  const sunL = keyLight('#FF9F60', 2.4, V(3.5, 3.2, -6), 5); sunL.target.position.set(-0.5, 0.5, 0.5); scene.add(sunL, sunL.target);
  const fill = new THREE.DirectionalLight('#FFD9C0', 1.7); fill.position.set(0.5, 2.2, 4); scene.add(fill);
  const fill2 = new THREE.DirectionalLight('#9FD8FF', 0.6); fill2.position.set(-3, 1.5, 2); scene.add(fill2);
  shadowAll(sofa); shadowAll(table); floor.receiveShadow = true; rug.receiveShadow = true; [wl, wr, wb, wt, wLeft].forEach(w => w.receiveShadow = true);
  const screenCam = new THREE.PerspectiveCamera(35, 640 / 400, 0.1, 200);
  const room = { scene, C, sofa, table, popcorn, papers, tableMug, handMug, drops, cap, laptop, lidPivot, screen, rt, curtains, bubble, bc, miniEarth, burst, pillows, sky };
  room.reset = () => {
    C.root.position.set(-0.75, 0, -0.5); C.root.rotation.set(0, 0, 0); C.pose();
    popcorn.forEach(p => { p.position.copy(p.userData.base); p.rotation.set(0, 0, 0); }); papers.forEach(p => { p.position.copy(p.userData.base); p.rotation.set(0, p.userData.rot, 0); });
    cap.position.copy(cap.userData.base); cap.rotation.set(0, 0.4, 0); handMug.visible = false; tableMug.visible = true; tableMug.userData.tea.rotation.set(-Math.PI / 2, 0, 0);
    drops.forEach(d => d.visible = false); bubble.visible = false; burst.visible = false; pillows[1].position.set(0.7, 0.62, -0.18);
    curtains.forEach(c => { c.geometry.attributes.position.array.set(c.userData.base); c.geometry.attributes.position.needsUpdate = true; c.geometry.computeVertexNormals(); });
    laptop.visible = true; screen.material.color.set('#FFFFFF');
  };
  room.renderScreen = (t) => { // экран ноутбука: та же Земля
    S.reset(); const th = S.face(12) + 0.33 * (t - 7.2); S.E.spin.rotation.y = th; S.E.cloudSpin.rotation.y = th;
    screenCam.position.set(0, 0.8, 9.5); screenCam.lookAt(0, 0, 0); renderer.setRenderTarget(rt); renderer.render(S.scene, screenCam); renderer.setRenderTarget(null);
  };
  room.attachMug = (hand) => { handMug.visible = true; tableMug.visible = false; hand.updateMatrixWorld(true); const p = V(0, -0.02, 0.06).applyMatrix4(hand.matrixWorld); handMug.position.copy(p); handMug.rotation.set(0, 0, 0); };
  room.curtainWind = (k) => {
    curtains.forEach(c => { const a = c.geometry.attributes.position.array, b = c.userData.base; for (let i = 0; i < a.length; i += 3) { const yN = (b[i + 1] + 0.95) / 1.9; const low = 1 - yN; a[i] = b[i] + k * low * 0.45 + k * 0.05 * Math.sin(b[i + 1] * 6); a[i + 2] = b[i + 2] + k * low * 0.25 * (0.5 + 0.5 * Math.sin(b[i] * 9 + b[i + 1] * 4)); } c.geometry.attributes.position.needsUpdate = true; c.geometry.computeVertexNormals(); });
  };
  return room;
}

// ───────────────────────── ЛАБОРАТОРИЯ ─────────────────────────
function buildLab() {
  const scene = new THREE.Scene(); scene.background = gradTex([[0, '#0E1F45'], [0.6, '#11406A'], [1, '#14707A']]);
  scene.fog = new THREE.Fog('#123C62', 9, 22);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), flat('#173252', { roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const grid = new THREE.GridHelper(60, 120, '#5CE1FF', '#2E7FA8'); grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.y = 0.002; scene.add(grid);
  const railsG = new THREE.Group(); scene.add(railsG);
  [-0.2, 0.2].forEach(z => { const r = box(9, 0.04, 0.05, '#A9BDD9', { metalness: 0.3, roughness: 0.5 }); r.position.set(-2.4, 0.03, z); railsG.add(r); });
  for (let i = 0; i < 22; i++) { const s = box(0.08, 0.02, 0.55, '#3C5B80'); s.position.set(-6.8 + i * 0.4, 0.01, 0); railsG.add(s); }
  shadowAll(railsG, false, true);
  const cart = new THREE.Group(); scene.add(cart);
  const body = box(0.9, 0.2, 0.56, '#1F4FD1'); body.position.y = 0.21; const trim = box(0.94, 0.04, 0.6, '#22C3C9'); trim.position.y = 0.32;
  cart.add(body, trim);
  const wheels = [];
  [[-0.3, 0.24], [0.3, 0.24], [-0.3, -0.24], [0.3, -0.24]].forEach(([x, z]) => { const w = cyl(0.085, 0.085, 0.05, 8, '#22263A'); w.rotation.x = Math.PI / 2; w.position.set(x, 0.085, z); cart.add(w); wheels.push(w); });
  shadowAll(cart);
  const cube = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.34, 0.34, 1, 0.035), flat('#FF8A3D', { emissive: col('#FF6A1A'), emissiveIntensity: 0.12 })); cube.castShadow = true; scene.add(cube);
  const STOPX = 1.12;
  const stopper = box(0.14, 0.2, 0.7, '#2B2F45'); stopper.position.set(STOPX, 0.1, 0); stopper.castShadow = true; scene.add(stopper);
  const stripe = box(0.145, 0.04, 0.71, '#FFC23D'); stripe.position.set(STOPX, 0.15, 0); scene.add(stripe);
  const pad = box(1.1, 0.14, 0.8, '#8C93B8'); pad.position.set(STOPX + 0.7, 0.07, 0); pad.receiveShadow = true; scene.add(pad);
  scene.add(new THREE.HemisphereLight('#9FD8FF', '#1A2A40', 0.75));
  const key = keyLight('#FFE3B8', 2.6, V(3, 5, 4), 7); scene.add(key, key.target);
  const rimL = new THREE.DirectionalLight('#5CE1FF', 1.2); rimL.position.set(-4, 2, -5); scene.add(rimL);
  // осколки для сборки
  const shards = new THREE.Group(); scene.add(shards);
  const mkS = (mesh, seed) => { const s = makeShardsLocal(mesh, seed); shards.add(s); return s; };
  const sBody = mkS(body, 1), sTrim = mkS(trim, 2), sCube = mkS(cube, 3);
  const L = { scene, cart, cube, stopper, pad, railsG, shards, sBody, sTrim, sCube, wheels, STOPX };
  // кинематика 2.6: тележка 1.6 ед/с, стоп на 47.9
  const V0 = 1.6, TSTOP = 47.9, XS = STOPX - 0.07 - 0.47;
  L.cartX = t => t < TSTOP ? XS - V0 * (TSTOP - t) : XS;
  L.cubePos = t => {
    const top = 0.34 + 0.17;
    if (t < TSTOP) return [L.cartX(t), top, 0];
    const a = 0.7, tau = t - TSTOP; const edge = 0.45 + 0.02;
    const tEdge = (V0 - Math.sqrt(V0 * V0 - 2 * a * edge)) / a;
    if (tau < tEdge) return [XS + V0 * tau - 0.5 * a * tau * tau, top, 0];
    const vE = V0 - a * tEdge, x0 = XS + edge, tt = tau - tEdge; const yLand = 0.14 + 0.17, g = 9.8;
    const tFall = Math.sqrt(2 * (top - yLand) / g);
    if (tt < tFall) return [x0 + vE * tt, top - 0.5 * g * tt * tt, 0, tt * 2.5];
    const t2 = tt - tFall, xL = x0 + vE * tFall, dec = 4.0, v2 = vE * 0.75; const tS = v2 / dec;
    const bounce = Math.max(0, Math.sin(Math.min(t2, 0.3) / 0.3 * Math.PI)) * 0.05 * (t2 < 0.3 ? 1 : 0);
    const x = t2 < tS ? xL + v2 * t2 - 0.5 * dec * t2 * t2 : xL + v2 * tS / 2;
    return [x, yLand + bounce, 0, tFall * 2.5];
  };
  return L;
}
function makeShardsLocal(mesh, seed) {
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  const base = g.attributes.position.array.slice(); const n = base.length / 9, R = rng(seed), off = [];
  for (let i = 0; i < n; i++) off.push([(R() - .5) * 2.4, R() * 1.6 + 0.3, (R() - .5) * 2.4, (R() - .5) * 8, R()]);
  const m = new THREE.Mesh(g, mesh.material); m.userData.mesh = mesh;
  m.userData.set = p => {
    const a = g.attributes.position.array;
    for (let i = 0; i < n; i++) {
      const [ox, oy, oz, rot, d] = off[i]; const q = eout(clamp((p - d * 0.35) / 0.65)); const k = 1 - q; const ang = rot * k, cs = Math.cos(ang), sn = Math.sin(ang);
      const cx = (base[i * 9] + base[i * 9 + 3] + base[i * 9 + 6]) / 3, cy = (base[i * 9 + 1] + base[i * 9 + 4] + base[i * 9 + 7]) / 3, cz = (base[i * 9 + 2] + base[i * 9 + 5] + base[i * 9 + 8]) / 3;
      for (let v = 0; v < 3; v++) { const x = base[i * 9 + v * 3] - cx, y = base[i * 9 + v * 3 + 1] - cy, z = base[i * 9 + v * 3 + 2] - cz; a[i * 9 + v * 3] = cx + x * cs - y * sn + ox * k; a[i * 9 + v * 3 + 1] = cy + x * sn + y * cs + oy * k; a[i * 9 + v * 3 + 2] = cz + z + oz * k; }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  return m;
}

// ───────────────────────── ДИОРАМА-ПЛИТКА ─────────────────────────
function buildTile() {
  const scene = new THREE.Scene(); scene.background = gradTex([[0, '#0B1235'], [0.7, '#1A1650'], [1, '#2A1B5E']]);
  const R = rng(41); const tile = new THREE.Group(); scene.add(tile);
  const dirt = box(3.0, 0.4, 1.7, '#8A5A3C'); dirt.position.y = -0.2; tile.add(dirt);
  const dirt2 = box(2.9, 0.25, 1.6, '#6E4630'); dirt2.position.y = -0.5; tile.add(dirt2);
  const tg = new THREE.PlaneGeometry(3.0, 1.7, 12, 7); const p = tg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (R() - .5) * 0.03); tg.computeVertexNormals();
  const grass = new THREE.Mesh(tg, flat('#4FB548')); grass.rotation.x = -Math.PI / 2; grass.position.y = 0.012; tile.add(grass);
  const road = box(3.0, 0.02, 0.32, '#4A4F66'); road.position.set(0, 0.025, 0.45); tile.add(road);
  for (let i = 0; i < 7; i++) { const d = box(0.2, 0.005, 0.03, '#F4F1EA'); d.position.set(-1.3 + i * 0.43, 0.037, 0.45); tile.add(d); }
  for (let i = 0; i < 9; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 5), flat('#2FA84F')); tr.position.set(-1.4 + R() * 2.8, 0.09, -0.75 + R() * 0.15); tile.add(tr); }
  shadowAll(tile, true, true);
  const crate = new THREE.Group(); const cb = box(0.34, 0.34, 0.34, '#C98B55'); crate.add(cb);
  [[0, 0.16, 0.172, 0.34, 0.04, 0.01], [0, -0.16, 0.172, 0.34, 0.04, 0.01], [0.155, 0, 0.172, 0.04, 0.34, 0.01], [-0.155, 0, 0.172, 0.04, 0.34, 0.01]].forEach(([x, y, z, w, h, d]) => { const s = box(w, h, d, '#9C6A3E'); s.position.set(x, y, z); crate.add(s); });
  const fig = new THREE.Group(); const fm = new THREE.MeshStandardMaterial({ color: '#22C3C9', emissive: '#22C3C9', emissiveIntensity: 0.9, flatShading: true });
  const fh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 1), fm); fh.position.y = 0.42; const fb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.3, 6), fm); fb.position.y = 0.2; fig.add(fh, fb);
  const cloud = cloudPuffs(4, 77, 0.6, 0.9); cloud.scale.setScalar(0.17);
  [crate, fig, cloud].forEach(o => { shadowAll(o); scene.add(o); });
  // шлейфы
  const trailTex = canvasTex(256, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,138,61,0)'); gr.addColorStop(1, 'rgba(255,138,61,0.85)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const trails = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1), new THREE.MeshBasicMaterial({ map: trailTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); scene.add(m); return m; });
  // гнёзда (5.3)
  const sockMat = new THREE.MeshBasicMaterial({ color: '#7FF7FF', transparent: true, opacity: 0.9 });
  const sockets = [-0.85, 0.0, 0.85].map((x, i) => { const r = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.235, i === 1 ? 16 : 4), sockMat); r.rotation.x = -Math.PI / 2; if (i !== 1) r.rotation.z = Math.PI / 4; r.position.set(x, 0.04, -0.1); scene.add(r); return r; });
  scene.add(new THREE.HemisphereLight('#AFC4FF', '#2A1B3E', 0.8));
  const key = keyLight('#FFE3B8', 2.4, V(-2, 4, 3), 3); scene.add(key, key.target);
  const rimL = new THREE.DirectionalLight('#5CE1FF', 1.0); rimL.position.set(3, 1, -3); scene.add(rimL);
  const T = { scene, tile, crate, fig, cloud, trails, sockets, sockMat };
  T.place = (xs) => { // xs: смещения объектов вправо
    const bx = [-0.85, 0.0, 0.85];
    crate.position.set(bx[0] + xs[0], 0.2 + 0.01, -0.1); fig.position.set(bx[1] + xs[1], 0.02, -0.1); cloud.position.set(bx[2] + xs[2], 0.62, -0.1);
    [crate, fig, cloud].forEach((o, i) => { const tr = trails[i]; const len = Math.max(0.001, Math.min(1.4, xs[3 + i] || 0)); tr.scale.set(len, i === 2 ? 1.6 : 2.2, 1); tr.position.set(o.position.x - len / 2 - 0.18, o.position.y + (i === 1 ? 0.22 : 0), o.position.z); tr.visible = len > 0.02; });
  };
  return T;
}

// ───────────────────────── ОКЕАН И ПОБЕРЕЖЬЕ ─────────────────────────
function buildOcean() {
  const scene = new THREE.Scene(); scene.background = gradTex([[0, '#2E6FD8'], [0.55, '#6FB7F2'], [1, '#BFE6FF']]);
  scene.fog = new THREE.Fog('#A8D8FA', 30, 85);
  const N = 72, SZ = 110;
  let g = new THREE.PlaneGeometry(SZ, SZ, N, N); g.rotateX(-Math.PI / 2); g = g.toNonIndexed();
  const base = g.attributes.position.array.slice(); const cols = new Float32Array(base.length); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const water = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.35, metalness: 0.05 })); water.position.z = -20; scene.add(water);
  const cDeep = col('#1F4FD1'), cMid = col('#2A7FE0'), cSh = col('#22C3C9'), cFoam = col('#F2FBFF');
  const O = { scene, water };
  O.swell = { A: 0, zc: 0, w: 4 }; O.amp = 1;
  O.update = (t) => {
    const a = g.attributes.position.array, sw = O.swell;
    for (let i = 0; i < a.length; i += 3) {
      const x = base[i], z = base[i + 2] - 20;
      let h = O.amp * (0.32 * Math.sin(x * 0.35 + t * 1.6) + 0.26 * Math.sin(z * 0.42 - t * 1.9 + x * 0.1) + 0.14 * Math.sin((x + z) * 0.9 + t * 2.7));
      if (sw.A > 0) { const d = (z - sw.zc) / sw.w; h += sw.A * Math.exp(-d * d) * (0.85 + 0.15 * Math.sin(x * 0.5)); }
      if (base[i + 2] - 20 < -38) h *= 0.2;
      a[i + 1] = h;
    }
    for (let f = 0; f < a.length; f += 9) {
      const h = (a[f + 1] + a[f + 4] + a[f + 7]) / 3; const k = clamp((h + 0.5) / 1.1); let c = cDeep.clone().lerp(cMid, k);
      if (h > 0.25) c.lerp(cSh, clamp((h - 0.25) / 0.4)); if (h > 0.62 && sw.A < 0.5) c = cFoam.clone(); if (sw.A >= 0.5 && h > sw.A * 0.88 + 0.15) c = cFoam.clone();
      for (let v = 0; v < 3; v++) cols.set([c.r, c.g, c.b], f + v * 3);
    }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  };
  // побережье
  const coast = new THREE.Group(); coast.position.z = -38; scene.add(coast); const R = rng(51);
  const sand = box(70, 1.2, 9, '#F7D58B'); sand.position.set(0, -0.2, -2.5); coast.add(sand);
  const land = box(70, 2.0, 30, '#7DCB4A'); land.position.set(0, 0.2, -20); coast.add(land);
  for (let i = 0; i < 16; i++) {
    const x = -24 + i * 3.1 + R() * 0.8, z = -6.5 - R() * 3; const hgt = 1.1 + R() * 0.6;
    const hb = box(1.6, hgt, 1.4, '#F4F1EA'); hb.position.set(x, 0.4 + hgt / 2, z); coast.add(hb);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.8, 4), flat('#FF8A3D')); roof.position.set(x, 0.4 + hgt + 0.4, z); roof.rotation.y = Math.PI / 4; coast.add(roof);
  }
  const lh = new THREE.Group(); lh.position.set(9, 0.4, -3.5);
  for (let i = 0; i < 5; i++) { const s = cyl(0.55 - i * 0.06, 0.6 - i * 0.06, 1.0, 8, i % 2 ? '#FF5A5F' : '#F4F1EA'); s.position.y = 0.5 + i; lh.add(s); }
  const lamp = cyl(0.35, 0.35, 0.6, 8, '#FFE3A0', { emissive: col('#FFD070'), emissiveIntensity: 1 }); lamp.position.y = 5.3; lh.add(lamp); const lt = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.5, 8), flat('#2B2F45')); lt.position.y = 5.85; lh.add(lt);
  coast.add(lh);
  for (let i = 0; i < 12; i++) {
    const palm = new THREE.Group(); palm.position.set(-26 + i * 4.6 + R() * 1.5, 0.4, -2 - R() * 2);
    const tr = cyl(0.1, 0.16, 2.6, 5, '#9C6A3E'); tr.position.y = 1.3; tr.rotation.z = (R() - .5) * 0.3; palm.add(tr);
    for (let k = 0; k < 6; k++) { const lf = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.6, 3), flat(k % 2 ? '#2FA84F' : '#4FB548')); lf.position.set(Math.cos(k) * 0.55, 2.55, Math.sin(k) * 0.55); lf.rotation.set(Math.sin(k) * 1.3, 0, -Math.cos(k) * 1.3); palm.add(lf); }
    palm.userData.sway = R() * 6; coast.add(palm);
  }
  const pier = box(1.6, 0.25, 9, '#C98B55'); pier.position.set(-6, 0.5, 3.5); coast.add(pier);
  // облака
  const clouds = new THREE.Group(); scene.add(clouds);
  const ocm = flat('#FFFFFF', { roughness: 1, emissive: col('#EAF4FF'), emissiveIntensity: 0.62 });
  for (let i = 0; i < 40; i++) { const c = cloudPuffs(4 + Math.floor(R() * 4), 500 + i, 0.8, 1.3, 1, ocm); c.scale.setScalar(2.2 + R() * 2.0); c.position.set(-50 + R() * 100, 13 + R() * 6, -80 + R() * 100); clouds.add(c); }
  scene.add(new THREE.HemisphereLight('#CFE8FF', '#2A5A8A', 1.0));
  const sunL = new THREE.DirectionalLight('#FFE6B8', 2.6); sunL.position.set(-30, 25, 10); scene.add(sunL);
  O.coast = coast; O.clouds = clouds;
  return O;
}

// ───────────────────────── РАЗРЕЗ БАССЕЙНА ─────────────────────────
function buildBasin() {
  const scene = new THREE.Scene(); scene.background = gradTex([[0, '#0B1A3A'], [1, '#14284F']]);
  const grp = new THREE.Group(); scene.add(grp);
  const layer = (w, h, x, y, c) => { const b = box(w, h, 1.3, c); b.position.set(x, y, 0); grp.add(b); return b; };
  layer(5.2, 0.35, 0, 0.0, '#8A5A3C'); layer(5.2, 0.25, 0, 0.3, '#B5653A'); layer(5.2, 0.12, 0, 0.485, '#D9773A');
  [-1, 1].forEach(s => { layer(0.6, 2.0, s * 2.3, 1.5, '#8A5A3C'); layer(0.6, 0.5, s * 2.3, 2.75, '#B5653A'); const g = box(0.62, 0.12, 1.32, '#4FB548'); g.position.set(s * 2.3, 3.04, 0); grp.add(g); });
  shadowAll(grp);
  const NX = 30, X0 = -1.98, X1 = 1.98, Y0 = 0.55, Z = 0.62;
  const wg = new THREE.BufferGeometry(); const wpos = new Float32Array((NX - 1) * 4 * 3 * 3); wg.setAttribute('position', new THREE.BufferAttribute(wpos, 3));
  const wcol = new Float32Array(wpos.length); wg.setAttribute('color', new THREE.BufferAttribute(wcol, 3));
  const water = new THREE.Mesh(wg, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.9, roughness: 0.3, side: THREE.DoubleSide }));
  grp.add(water);
  const cTop = col('#5FE4EA'), cMid = col('#22C3C9'), cBot = col('#1F4FD1');
  const B = { scene, grp, water };
  B.setWater = (hf) => {
    let o = 0; const put = (x, y, z, c) => { wpos[o] = x; wpos[o + 1] = y; wpos[o + 2] = z; wcol[o] = c.r; wcol[o + 1] = c.g; wcol[o + 2] = c.b; o += 3; };
    for (let i = 0; i < NX - 1; i++) {
      const xa = lerp(X0, X1, i / (NX - 1)), xb = lerp(X0, X1, (i + 1) / (NX - 1)); const ya = hf(xa), yb = hf(xb);
      put(xa, Y0, Z, cBot); put(xb, Y0, Z, cBot); put(xb, yb, Z, cMid); put(xa, Y0, Z, cBot); put(xb, yb, Z, cMid); put(xa, ya, Z, cMid);
      put(xa, ya, Z, cTop); put(xb, yb, Z, cTop); put(xb, yb, -Z, cTop); put(xa, ya, Z, cTop); put(xb, yb, -Z, cTop); put(xa, ya, -Z, cTop);
    }
    wg.attributes.position.needsUpdate = true; wg.attributes.color.needsUpdate = true; wg.computeVertexNormals();
  };
  scene.add(new THREE.HemisphereLight('#AFC4FF', '#1A2A40', 0.8));
  const key = keyLight('#FFE3B8', 2.2, V(2, 5, 6), 5); scene.add(key, key.target);
  const rimL = new THREE.DirectionalLight('#5CE1FF', 1.0); rimL.position.set(-3, 2, -4); scene.add(rimL);
  return B;
}

// ───────────────────────── ГОРОД ─────────────────────────
function buildCity() {
  const scene = new THREE.Scene(); scene.background = gradTex([[0, '#3E86E8'], [0.6, '#8FCBF7'], [1, '#D6F0FF']]);
  scene.fog = new THREE.Fog('#BFE3FA', 18, 55);
  const R = rng(61);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 80), flat('#6BAF5A')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const road = box(200, 0.02, 2.6, '#4A4F66'); road.position.y = 0.01; road.receiveShadow = true; scene.add(road);
  for (let i = 0; i < 60; i++) { const d = box(1.0, 0.005, 0.1, '#F4F1EA'); d.position.set(-40 + i * 2.2, 0.025, 0); scene.add(d); }
  const PAL = ['#F4F1EA', '#2BB3A8', '#FF8A3D', '#FFD08A', '#7FD3E0', '#E9E4FF'];
  const trees = [], flags = [], tiles = [];
  for (let side of [-1, 1]) for (let i = 0; i < 26; i++) {
    const x = -30 + i * 2.6 + R() * 0.6; const w = 1.6 + R() * 0.8, d = 1.6 + R() * 0.8, h = 1.6 + R() * 5.5; const z = side * (2.4 + d / 2 + R() * 0.6);
    const b = box(w, h, d, PAL[Math.floor(R() * PAL.length)]); b.position.set(x, h / 2, z); scene.add(b);
    const rf = box(w * 0.4, 0.3, d * 0.4, '#C7CEDF'); rf.position.set(x + (R() - .5) * w * 0.3, h + 0.15, z); scene.add(rf);
    if (R() < 0.35) for (let k = 0; k < 3; k++) { const tl = box(0.3, 0.06, 0.3, '#FF5A5F'); tl.position.set(x - 0.3 + k * 0.3, h + 0.33, z + 0.2); tl.userData.base = tl.position.clone(); scene.add(tl); tiles.push(tl); }
    for (let k = 0; k < Math.floor(h / 0.9); k++) { const wq = box(w * 0.7, 0.1, 0.02, '#6E8FB8'); wq.position.set(x, 0.6 + k * 0.9, z - side * (d / 2 + 0.005)); scene.add(wq); }
    if (R() < 0.6) { const tr = new THREE.Group(); tr.position.set(x + 1.3, 0, side * 1.75); const tk = cyl(0.07, 0.09, 0.5, 5, '#9C6A3E'); tk.position.y = 0.25; const cn = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.1, 6), flat(R() < .5 ? '#2FA84F' : '#4FB548')); cn.position.y = 0.95; tr.add(tk, cn); tr.userData.ph = R() * 6; scene.add(tr); trees.push(tr); }
    if (R() < 0.2) { const pole = cyl(0.03, 0.03, 2.4, 5, '#D0D6E6'); pole.position.set(x - 1.0, 1.2, side * 1.6); scene.add(pole); const fg = new THREE.PlaneGeometry(0.8, 0.45, 6, 1); const f = new THREE.Mesh(fg, flat(R() < .5 ? '#FF5A5F' : '#FFC23D', { side: THREE.DoubleSide })); f.position.set(x - 1.0 + 0.4, 2.15, side * 1.6); f.userData.base = fg.attributes.position.array.slice(); scene.add(f); flags.push(f); }
  }
  const turbines = [];
  for (let i = 0; i < 5; i++) { const tg = new THREE.Group(); tg.position.set(-10 + i * 9, 0, -28 - R() * 6); const p = cyl(0.12, 0.2, 8, 6, '#F4F1EA'); p.position.y = 4; tg.add(p); const hub = new THREE.Group(); hub.position.set(0, 8, 0.3); tg.add(hub); for (let k = 0; k < 3; k++) { const bl = box(0.25, 3.5, 0.08, '#F4F1EA'); bl.position.y = 1.75; const hold = new THREE.Group(); hold.rotation.z = k * 2.094; hold.add(bl); hub.add(hold); } scene.add(tg); turbines.push(hub); }
  // ленты ветра
  const ribTex = canvasTex(256, 4, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const ribbons = [];
  for (let i = 0; i < 40; i++) { const rg = new THREE.PlaneGeometry(4 + R() * 3, 0.07 + R() * 0.07, 16, 1); const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: ribTex, color: i % 3 ? '#FFFFFF' : '#9FEFFF', transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.85 })); m.userData = { base: rg.attributes.position.array.slice(), x0: R() * 40, y: 0.4 + R() * 5.5, z: (R() - .5) * 6, sp: 9 + R() * 7, ph: R() * 6 }; scene.add(m); ribbons.push(m); }
  const leaves = []; for (let i = 0; i < 90; i++) { const l = new THREE.Mesh(new THREE.TetrahedronGeometry(0.06), flat(i % 2 ? '#4FB548' : '#7DCB4A')); l.userData = { x0: R() * 30, y: 0.3 + R() * 3.5, z: (R() - .5) * 4, sp: 6 + R() * 5, ph: R() * 6 }; scene.add(l); leaves.push(l); }
  const clouds = new THREE.Group(); scene.add(clouds);
  const ccm = flat('#FFFFFF', { roughness: 1, emissive: col('#EAF4FF'), emissiveIntensity: 0.55 });
  for (let i = 0; i < 18; i++) { const c = cloudPuffs(5, 700 + i, 0.8, 1.2, 1, ccm); c.scale.set(3.2, 1.6, 2.2); c.position.set(-40 + R() * 80, 14 + R() * 5, -25 + R() * 30); c.userData.x0 = c.position.x; clouds.add(c); }
  scene.add(new THREE.HemisphereLight('#D6EEFF', '#4A6A3A', 0.9));
  const sunL = keyLight('#FFE6B8', 2.6, V(-8, 14, 8), 16, 2048); scene.add(sunL, sunL.target);
  scene.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry') { o.castShadow = true; o.receiveShadow = true; } });
  const Ci = { scene, trees, flags, tiles, turbines, ribbons, leaves, clouds, sunL };
  Ci.update = (t, camX) => {
    trees.forEach(tr => { tr.rotation.z = -(0.32 + 0.12 * Math.sin(t * 9 + tr.userData.ph)); });
    flags.forEach(f => { const a = f.geometry.attributes.position.array, b = f.userData.base; for (let i = 0; i < a.length; i += 3) { const u = (b[i] + 0.4) / 0.8; a[i + 2] = b[i + 2] + u * 0.12 * Math.sin(t * 22 - b[i] * 9); } f.geometry.attributes.position.needsUpdate = true; f.geometry.computeVertexNormals(); });
    tiles.forEach((tl, i) => { tl.position.y = tl.userData.base.y + Math.abs(Math.sin(t * 25 + i)) * 0.06; tl.rotation.z = Math.sin(t * 20 + i) * 0.15; });
    turbines.forEach((h, i) => h.rotation.z = -t * (6 + i));
    ribbons.forEach(r => { const u = r.userData; const span = 44; const x = camX - 12 + ((u.x0 + t * u.sp) % span); r.position.set(x, u.y + Math.sin(t * 2 + u.ph) * 0.2, u.z); const a = r.geometry.attributes.position.array, b = u.base; for (let i = 0; i < a.length; i += 3) a[i + 1] = b[i + 1] + 0.15 * Math.sin(b[i] * 1.3 + t * 6 + u.ph); r.geometry.attributes.position.needsUpdate = true; });
    leaves.forEach(l => { const u = l.userData; const x = camX - 8 + ((u.x0 + t * u.sp) % 30); l.position.set(x, u.y + Math.sin(t * 5 + u.ph) * 0.3, u.z + Math.sin(t * 3 + u.ph) * 0.4); l.rotation.set(t * 7 + u.ph, t * 5, 0); });
    clouds.children.forEach(c => { c.position.x = c.userData.x0 + t * 3; });
    sunL.position.set(camX - 8, 14, 8); sunL.target.position.set(camX + 4, 0, 0); sunL.target.updateMatrixWorld();
  };
  return Ci;
}

// ───────────────────────── КАДРЫ ─────────────────────────
export function buildAll(renderer, S, cam, project) {
  const room = buildRoom(renderer, S), lab = buildLab(), tile = buildTile(), ocean = buildOcean(), basin = buildBasin(), city = buildCity();
  const P = project;
  const shots = {};
  const C = room.C;
  const sitArmsLaptop = { lx: -0.95, lz: -0.2, lex: -0.55, rx: -0.95, rz: 0.2, rex: -0.55 };
  shots['1.2'] = (tl, t) => {
    room.reset(); room.renderScreen(t);
    room.laptop.position.set(-0.75, 0.66, -0.12); room.laptop.rotation.set(0, Math.PI, 0); room.lidPivot.rotation.x = -0.35;
    const chew = Math.sin(t * 9) * 0.5 + 0.5; const eat = Math.max(0, Math.sin((t - 4.3) * 2.2));
    C.pose({ footSwing: 0.22 * Math.sin(t * 3.6), headX: 0.22 + 0.03 * chew, mouthO: 1 + chew * 0.8, arms: { ...sitArmsLaptop, rx: -0.95 - 0.9 * eat, rex: -0.55 - 1.1 * eat } });
    const u = eio(seg(t, 4.0, 7.35)), P0 = V(0.08, 1.42, -1.25), P1 = V(-0.62, 1.64, -0.2), P2 = V(-0.75, 0.93, -0.15);
    const p = P0.clone().multiplyScalar((1 - u) * (1 - u)).add(P1.clone().multiplyScalar(2 * u * (1 - u))).add(P2.clone().multiplyScalar(u * u));
    const tg = new THREE.Vector3().lerpVectors(V(-0.75, 0.72, 0.25), V(-0.75, 0.78, 0.03), u);
    aim(cam, p, tg, 0, lerp(42, 30, u));
    return { scene: room.scene, cam };
  };
  shots['1.5'] = (tl, t) => {
    room.reset(); room.laptop.position.set(-0.05, 0.5, -0.55); room.laptop.rotation.set(0, Math.PI + 0.4, 0); room.lidPivot.rotation.x = -0.4; room.renderScreen(9.3);
    const sh = Math.sin(clamp(seg(t, 16.3, 17.6)) * Math.PI); const sip = eio(seg(t, 17.7, 18.2)) * (1 - eio(seg(t, 18.6, 19.0)));
    C.pose({ shrug: sh, headZ: 0.14 * sh, headX: 0.12 - 0.25 * sip, brows: 0.6 * sh, browTilt: 0.15 * sh, mouthW: 1.3,
      arms: { lx: -0.4 - 0.5 * sh, lz: -0.25 - 0.55 * sh, lex: -1.1 - 0.4 * sh, rx: -0.75 - 0.75 * sip - 0.3 * sh, rz: 0.15 + 0.4 * sh, rex: -1.4 - 0.55 * sip } });
    room.attachMug(C.hands[1]);
    const tilt = clamp((t - 19.0) * 1.6) * 0.45; room.handMug.userData.tea.rotation.set(-Math.PI / 2, -tilt, 0);
    const cz = ein(seg(t, 19.0, 19.3)); const mp = room.handMug.position.clone();
    const p = new THREE.Vector3().lerpVectors(V(-0.15, 1.08, 1.55), mp.clone().add(V(0.18, 0.12, 0.32)), cz); const tg = new THREE.Vector3().lerpVectors(V(-0.72, 0.88, -0.45), mp, cz);
    aim(cam, p, tg, 0, lerp(34, 30, cz));
    return { scene: room.scene, cam, after: A => { A.charHead = P(C.head.localToWorld(V(0, 0.2, 0))); } };
  };
  shots['1.6'] = (tl, t) => {
    room.reset(); room.laptop.position.set(-0.05, 0.5, -0.55); room.laptop.rotation.set(0, Math.PI + 0.4, 0); room.lidPivot.rotation.x = -0.4; room.renderScreen(9.3);
    const k = seg(t, 19.8, 23.4), w = eout(seg(t, 19.8, 20.6));
    C.pose({ eyes: 1 + 0.45 * w, brows: 1.0 * w, mouthO: 1 + 2.2 * w, mouthW: 1 - 0.3 * w, wind: w, headX: 0.05, lean: -0.05 * w, torsoZ: -0.05 * w,
      arms: { lx: 0.1, lz: -0.55 * w, lex: -0.3, rx: -0.75, rz: 0.15, rex: -1.4 } });
    room.attachMug(C.hands[1]); room.handMug.userData.tea.rotation.set(-Math.PI / 2, -0.45, 0);
    const tt = t - 19.8, sm = 0.5; // замедленное время
    room.popcorn.forEach((p, i) => { const u = p.userData; p.position.copy(u.base).add(V(u.v.x * tt * sm * 1.6, u.v.y * tt * sm * 1.4 + 0.05 * tt, u.v.z * tt * sm)); p.rotation.set(u.r * tt, u.r * tt * 0.7, 0); });
    room.papers.forEach((p, i) => { p.position.copy(p.userData.base).add(V(0.25 * tt * (0.6 + i * 0.2), 0.08 * tt * (1 + i * 0.3), 0.02 * i * tt)); p.rotation.set(0.4 * tt * (i + 1) * 0.5, p.userData.rot + 0.3 * tt, 0.25 * tt * (i % 2 ? 1 : -1)); });
    room.cap.position.copy(room.cap.userData.base).add(V(0.22 * tt, 0.07 * tt, 0.05 * tt)); room.cap.rotation.set(0.3 * tt, 0.4 + 0.5 * tt, 0.2 * tt);
    room.pillows[1].position.set(0.7 + 0.12 * tt, 0.62 + 0.03 * tt, -0.18);
    const mp = room.handMug.position; room.drops.forEach((d, i) => { const s = (tt * 0.35 - i * 0.05); d.visible = s > 0; const ss = Math.max(0, s); d.position.set(mp.x + 0.02 + ss * 0.9, mp.y + 0.06 + ss * 0.5 - ss * ss * 0.8, mp.z + 0.02); });
    room.curtainWind(eout(k) * 0.9);
    const az = lerp(0.0, 0.25, eio(seg(t, 19.8, 22.9))); const whip = ein(seg(t, 22.85, 23.4));
    const p = V(-0.5 + Math.sin(az) * 2.6, 1.3, 0.0 + Math.cos(az) * 2.6); aim(cam, p, V(-0.45 + whip * 2.5, 0.8, -0.3), 0, 36);
    return { scene: room.scene, cam };
  };
  shots['6.1'] = (tl, t) => {
    room.reset(); room.laptop.position.set(-0.95, 0.49, 0.62); room.laptop.rotation.set(0, Math.PI, 0); room.lidPivot.rotation.x = -0.25; room.renderScreen(t);
    const relax = eio(seg(t, 110.6, 111.6)); const blink = (t > 109.95 && t < 110.1) || (t > 112.3 && t < 112.42);
    C.pose({ lean: -0.22 * relax, headX: 0.05 - 0.12 * relax, mouthW: 1.4 + 0.3 * relax, brows: 0.2, blink,
      arms: { lx: -0.05 - 0.3 * relax, lz: -0.6 - 0.5 * relax, lex: -0.4, rx: -0.05 - 0.3 * relax, rz: 0.6 + 0.5 * relax, rex: -0.4 } });
    const pop = 110.5; room.bubble.visible = t < pop; C.head.updateMatrixWorld(true);
    const hp = C.head.localToWorld(V(0.14, 0.36, 0.02)); room.bubble.position.copy(hp); room.miniEarth.rotation.y = t * 0.8;
    const bs = eback(seg(t, 109.4, 109.9)); room.bubble.scale.setScalar(Math.max(0.001, bs));
    room.burst.visible = t >= pop && t < pop + 0.9; room.burst.position.copy(hp).add(V(0.27, 0.3, 0));
    room.burst.children.forEach(b => { const k = seg(t, pop, pop + 0.9); b.position.copy(b.userData.d).multiplyScalar(eout(k) * b.userData.sp); b.material.opacity = 1 - k; b.rotation.set(k * 6, k * 4, 0); });
    const k = eio(seg(t, 109.6, 113.2)); aim(cam, V(lerp(0.15, -0.1, k), lerp(1.3, 1.15, k), lerp(2.5, 2.0, k)), V(-0.55, lerp(1.25, 1.0, k), -0.45), 0, 36);
    return { scene: room.scene, cam };
  };
  shots['6.2'] = (tl, t) => {
    room.reset(); room.laptop.position.set(-0.95, 0.49, 0.62); room.laptop.rotation.set(0, Math.PI, 0); room.renderScreen(t);
    C.root.position.set(1.25, 0, -0.78); C.root.rotation.y = Math.PI; C.pose({ stand: true, headX: -0.15, arms: { lx: 0.05, lz: -0.1, rx: -0.4, rz: 0.1, rex: -0.9 } });
    const k1 = eio(seg(t, 113.2, 116.4)), k2 = ein(seg(t, 116.0, 117.9));
    const p = new THREE.Vector3().lerpVectors(V(0.45, 1.65, 1.5), V(1.94, 1.89, -0.95), k1); p.add(V(0, 6 * k2, -9 * k2));
    const tg = new THREE.Vector3().lerpVectors(V(1.45, 1.55, -1.3), V(1.94, 1.95, -5), k1); tg.add(V(0, 22 * k2, -6 * k2));
    aim(cam, p, tg, 0, 38);
    return { scene: room.scene, cam };
  };
  // лаборатория
  shots['2.5'] = (tl, t) => {
    const k = seg(t, 40.4, 41.5); const X = lab.cartX(44.0);
    lab.cart.position.set(X, 0, 0); const [cx, cy, cz] = lab.cubePos(44.0); lab.cube.position.set(cx, cy, cz); lab.cube.rotation.set(0, 0, 0);
    const build = k < 1; lab.cart.visible = !build; lab.cube.visible = !build; lab.shards.visible = build;
    if (build) { lab.shards.position.set(0, 0, 0); [lab.sBody, lab.sTrim].forEach(s => { s.position.copy(s.userData.mesh.position).add(V(X, 0, 0)); s.userData.set(k); }); lab.sCube.position.set(cx, cy, cz); lab.sCube.userData.set(clamp(k * 1.15 - 0.15)); }
    lab.railsG.scale.x = 1; lab.railsG.position.x = 0;
    const kk = eio(seg(t, 40.4, 44.2)); aim(cam, V(X + lerp(2.6, 2.1, kk), lerp(1.2, 1.55, kk), lerp(3.4, 2.8, kk)), V(X + 0.7, 0.35, 0), 0, 36);
    return { scene: lab.scene, cam };
  };
  shots['2.6'] = (tl, t) => {
    lab.shards.visible = false; lab.cart.visible = true; lab.cube.visible = true;
    const X = lab.cartX(t); lab.cart.position.set(X, 0, 0); lab.wheels.forEach(w => w.rotation.y = -X / 0.085);
    const [cx, cy, cz, rz] = lab.cubePos(t); lab.cube.position.set(cx, cy, cz); lab.cube.rotation.set(0, 0, -(rz || 0));
    // камера: следит за тележкой, на стопе — overshoot, затем за кубом
    const TS = 47.9; let fx = X + 0.25;
    if (t > TS) { const o = t - TS; fx = X + 0.25 + 0.35 * Math.sin(Math.min(o, 0.6) / 0.6 * Math.PI) * Math.exp(-o * 2) + 0.45 * eio(seg(t, 48.0, 48.9)); }
    const whip = ein(seg(t, 49.0, 49.6));
    aim(cam, V(fx, 0.62, 3.9), V(fx + whip * 3, 0.38, 0), 0, 36);
    const [sx, sy] = shake(t, TS, 0.25, 0.03); cam.position.x += sx; cam.position.y += sy;
    return { scene: lab.scene, cam, post: { smear: whip * 200 }, after: A => { A.cartTop = P(V(X, 0.85, 0)); A.cart = P(V(X - 0.1, 0.34, 0.2)); A.cube = P(V(cx, cy, cz)); } };
  };
  // плитка
  shots['2.4'] = (tl, t) => {
    tile.sockets.forEach(s => s.visible = false);
    const go = (t0) => { const x = t - t0; return x <= 0 ? 0 : 0.5 * x * x / (x < 0.6 ? 1 : 1) * (x < 0.6 ? 1 : 0) + (x >= 0.6 ? 0.18 + (x - 0.6) * 0.6 : 0); };
    const s0 = go(36.3), s1 = go(37.35), s2 = go(37.9);
    tile.place([s0, s1, s2, s0, s1, s2]); tile.cloud.rotation.y = t * 0.2;
    const k = eio(seg(t, 36.0, 40.4)); aim(cam, V(lerp(-0.4, 0.8, k), 1.25, 3.6), V(lerp(-0.3, 0.9, k), 0.25, -0.1), 0, 38);
    return { scene: tile.scene, cam, after: A => { A.crate = P(tile.crate.position.clone().add(V(0, 0.2, 0))); A.fig = P(tile.fig.position.clone().add(V(0, 0.5, 0))); A.cloud = P(tile.cloud.position.clone().add(V(0, 0.12, 0))); A.tile = P(V(-0.9, 0.0, 0.85)); } };
  };
  shots['5.3'] = (tl, t) => {
    tile.sockets.forEach(s => s.visible = true); tile.sockMat.opacity = 0.6 + 0.35 * Math.sin(t * 6);
    const back = eout(seg(t, 93.4, 95.5)); const off = [1.5, 1.8, 1.6].map((o, i) => o - (o - (0.32 + i * 0.05)) * back);
    const gl = (Math.sin(t * 37) > 0.93 || (t > 94.4 && t < 94.5)) ? 0.06 : 0;
    tile.place([off[0] + gl, off[1] - gl, off[2] + gl, 0, 0, 0]); tile.cloud.rotation.y = -t * 0.3;
    const punch = eout(seg(t, 95.8, 95.95)); aim(cam, V(0.55, 1.35, 3.5 - punch * 0.4), V(0.45, 0.25, -0.1), 0, 38);
    return { scene: tile.scene, cam, post: { glitch: (t > 93.5 && t < 95.6) ? (gl ? 1 : 0.25) : 0 } };
  };
  // океан
  shots['3.1'] = (tl, t) => {
    ocean.swell.A = 0; ocean.amp = 1.7; ocean.update(t); ocean.amp = 1; ocean.coast.visible = false;
    const k = seg(t, 49.6, 53.6); const z = lerp(22, 4, k); const tilt = eio(seg(t, 51.8, 53.6));
    aim(cam, V(0.5 * Math.sin(t * 0.7), lerp(7.5, 3.4, eio(k)), z), V(0, lerp(-1, 1.5, tilt), z - lerp(14, 32, tilt)), 0.05 * Math.sin(t * 0.9), 48);
    return { scene: ocean.scene, cam };
  };
  shots['3.4'] = (tl, t) => {
    ocean.coast.visible = true; const k = seg(t, 61.0, 65.2);
    ocean.swell.A = 1.5 * eio(seg(t, 61.2, 63.6)); ocean.swell.zc = lerp(-14, -31, eio(seg(t, 61.0, 65.2))); ocean.swell.w = 3.5; ocean.update(t);
    ocean.coast.children.forEach(o => { if (o.userData.sway != null) o.rotation.z = 0.08 * Math.sin(t * 3 + o.userData.sway); });
    const rise = ein(seg(t, 64.3, 65.2)); const z = lerp(8, -12, eio(k));
    aim(cam, V(-2, lerp(4.2, 3.6, k) + rise * 16, z), V(1, 0.9 + rise * 30, z - 25), -0.04, 42);
    const [sx, sy] = shake(t, 62.5, 2.7, 0.06); cam.position.x += sx * 0.6; cam.position.y += sy * 0.6;
    return { scene: ocean.scene, cam, after: A => { const pts = []; for (let x = -16; x <= 16; x += 2) { const q = P(V(x, 0.8, -38 + 2.0)); if (q) pts.push(q); } A.coastline = pts; A.coast = P(V(9, 4, -41)); } };
  };
  shots['4.1a'] = (tl, t) => {
    ocean.coast.visible = false; ocean.swell.A = 0; ocean.update(t);
    const k = ein(seg(t, 65.2, 66.7)); aim(cam, V(0, lerp(6, 22, k), 0), V(0, lerp(30, 60, k), -12), 0, 50);
    return { scene: ocean.scene, cam, post: { white: seg(t, 66.2, 66.6) * 0.6 } };
  };
  // разрез бассейна
  shots['3.3'] = (tl, t) => {
    const TS = 57.7; const x = t < TS ? -1.2 * (1 - eout(seg(t, 57.5, TS))) : 0; basin.grp.position.x = x;
    const tau = Math.max(0, t - TS);
    const A = t < TS ? 0 : 0.85 * Math.sin(Math.min(tau, 0.9) / 0.9 * Math.PI / 2) * (tau < 0.9 ? 1 : Math.cos((tau - 0.9) * 2.2) * Math.exp(-(tau - 0.9) * 0.8));
    const crest = t < TS ? -10 : lerp(-1.5, 2.2, eout(seg(tau, 0, 1.0))) - Math.max(0, tau - 1.6) * 1.2;
    basin.setWater(xx => { let y = 1.45 + A * xx * 0.42 + 0.05 * Math.sin(xx * 4 + t * 5); const d = (xx - crest) / 0.55; y += 0.55 * Math.exp(-d * d) * (t > TS ? 1 : 0) * clamp(1 - Math.max(0, tau - 1.2)); return Math.min(y, 2.95); });
    aim(cam, V(0, 1.65, lerp(6.4, 6.0, seg(t, 57.5, 61))), V(0, 1.45, 0), 0, 38);
    const [sx, sy] = shake(t, TS, 0.3, 0.05); cam.position.x += sx; cam.position.y += sy;
    return { scene: basin.scene, cam };
  };
  // город
  shots['4.5'] = (tl, t) => {
    const x = -12 + 4.2 * (t - 80.2); city.update(t, x);
    const up = ein(seg(t, 84.5, 85.6)); const z = 0.6 * Math.sin((t - 80.2) * 0.9);
    const p = V(x, 1.5 + 0.25 * Math.sin(t * 1.7) + up * 14, z); const tg = V(x + 6, 1.4 + up * 40, z * 0.3 + 0.4 * Math.sin((t - 80.2) * 0.9 + 0.6));
    aim(cam, p, tg, 0.12 * Math.sin((t - 80.2) * 0.9), 50);
    const [sx, sy] = shake(t, 80.2, 5.4, 0.035); cam.position.x += sx; cam.position.y += sy;
    return { scene: city.scene, cam };
  };
  return shots;
}
