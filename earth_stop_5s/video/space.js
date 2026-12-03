import * as THREE from 'three';
import { rng, col, flat, clamp, V, radialTex } from './core.js';
import { makeEarth, makeMoon, makeStars, spaceBackground, nebula, latArc, arrowGeo, surfaceRing, llv, enu, isLand, cloudPuffs } from './earth.js';

const D2R = Math.PI / 180;

export function buildSpace() {
  const scene = new THREE.Scene();
  scene.background = spaceBackground();
  const stars = makeStars(); scene.add(stars); scene.add(nebula());
  const amb = new THREE.AmbientLight('#5866A8', 0.55); scene.add(amb);
  const key = new THREE.DirectionalLight('#FFE6BC', 3.0); key.position.set(-5, 3.5, 4.5); scene.add(key);
  const rimL = new THREE.DirectionalLight('#6FE3FF', 1.1); rimL.position.set(5, 1, -4); scene.add(rimL);

  const E = makeEarth(); scene.add(E.root);

  // ось и стрелка вращения
  const axisMat = new THREE.MeshBasicMaterial({ color: '#5CE1FF', transparent: true, opacity: 0.95 });
  const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 3.0, 6), axisMat); E.tilt.add(axis);
  const poleArrow = new THREE.Group();
  const arrMat = new THREE.MeshStandardMaterial({ color: '#FF8A3D', emissive: '#FF6A1A', emissiveIntensity: 0.55, flatShading: true, roughness: 0.4, transparent: true });
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 6, 40, Math.PI * 1.55), arrMat); arc.rotation.x = -Math.PI / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.17, 6), arrMat);
  // конец дуги в точке угла 1.55π, остриё по касательной (против часовой стрелки, если смотреть сверху)
  const ea = Math.PI * 1.55; head.position.set(0.42 * Math.cos(ea), 0, -0.42 * Math.sin(ea));
  head.rotation.set(0, 0, 0); head.lookAt(new THREE.Vector3(0.42 * Math.cos(ea + 0.3), 0, -0.42 * Math.sin(ea + 0.3))); head.rotateX(Math.PI / 2);
  poleArrow.add(arc, head); poleArrow.position.y = 1.26; E.tilt.add(poleArrow);
  // экватор
  const eqMat = new THREE.MeshBasicMaterial({ color: '#5CE1FF', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false });
  const equator = new THREE.Mesh(new THREE.TorusGeometry(1.022, 0.0045, 4, 160), eqMat); equator.rotation.x = Math.PI / 2; E.tilt.add(equator);
  // световые штрихи скорости у экватора (в системе spin)
  const streaks = new THREE.Group(); const R = rng(21);
  const stMat = new THREE.MeshBasicMaterial({ color: '#BFF6FF', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 70; i++) {
    const lat = (R() - .5) * 26, lon0 = R() * 360, len = 0.08 + R() * 0.16;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.0035, 0.0035), stMat);
    m.userData = { lat, lon0, sp: 40 + R() * 50, r: 1.03 + R() * 0.03 }; streaks.add(m);
  }
  E.tilt.add(streaks);

  // следы-дуги атмосферы (инерция воздуха)
  const trails = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const a = latArc(1.07 + (i % 4) * 0.025, -60 + (i * 8.5) % 120, 0.5 + (i % 3) * 0.25, 0.0045, i % 2 ? '#FFFFFF' : '#9FEFFF', 0.85);
    a.userData.off = i * 0.7; trails.add(a);
  }
  E.tilt.add(trails);

  // стрелки течений на океане (дети spin — движутся по поверхности на восток)
  const flowGeo = arrowGeo(0.09, 0.05);
  const flowMat = new THREE.MeshBasicMaterial({ color: '#7FF7FF', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  const FLOWN = 260; const flow = new THREE.InstancedMesh(flowGeo, flowMat, FLOWN); flow.userData.items = [];
  for (let i = 0; i < FLOWN; i++) flow.userData.items.push({ lat: (R() * 2 - 1) * 62, lon0: R() * 360 - 180, sp: 8 + R() * 6, ph: R() });
  E.spin.add(flow);

  // вихри (океан + облака) и кольца-эхо
  const vortex = new THREE.Group();
  const vortexCenters = [[28, -40], [-20, -25], [35, 160], [-30, 75], [10, -150], [45, -20], [-40, -10], [20, 60]];
  vortexCenters.forEach(([lat, lon], k) => {
    const [e, n, up] = enu(lat, lon); const g = new THREE.Group();
    g.position.copy(up.clone().multiplyScalar(1.055)); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, n, up));
    const spinG = new THREE.Group(); g.add(spinG);
    for (let arm = 0; arm < 3; arm++) for (let j = 0; j < 6; j++) {
      const a = arm * 2.094 + j * 0.45, r = 0.03 + j * 0.022;
      const c = cloudPuffs(1, 300 + k * 20 + arm * 6 + j, 0.5, 0.7); c.scale.setScalar(0.03 + j * 0.004);
      c.position.set(Math.cos(a) * r, Math.sin(a) * r, 0); c.rotation.x = Math.PI / 2; spinG.add(c);
    }
    const ringArr = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.006, 3, 40, Math.PI * 1.6), flowMat); ringArr.position.z = -0.03; spinG.add(ringArr);
    g.userData.spin = spinG; vortex.add(g);
  });
  E.spin.add(vortex);
  const rings = []; for (let i = 0; i < 9; i++) { const r = surfaceRing('#7FF7FF'); E.spin.add(r); rings.push(r); }

  // огни городов (ночная сторона)
  const lightsPos = []; const lg = new THREE.Vector3();
  for (let i = 0; i < 1400 && lightsPos.length < 520; i++) {
    const lat = (R() * 2 - 1) * 62, lon = R() * 360 - 180; if (!isLand(lat, lon)) continue;
    lg.copy(llv(lat, lon, 1.024)); lightsPos.push(lg.x, lg.y, lg.z);
  }
  const lgGeo = new THREE.BufferGeometry(); lgGeo.setAttribute('position', new THREE.Float32BufferAttribute(lightsPos, 3));
  lgGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(lightsPos.length), 3));
  const cityLights = new THREE.Points(lgGeo, new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  E.spin.add(cityLights);

  // разрез: крышки и слои атмосферы
  const capGroup = new THREE.Group(); E.spin.add(capGroup);
  const bands = [[0, 0.44, '#FFD54A'], [0.44, 0.48, '#FFB03C'], [0.48, 0.9, '#FF7A2F'], [0.9, 0.95, '#E0602E'], [0.95, 1.0, '#9C5A36']];
  const mkCap = () => {
    const g = new THREE.Group(); const segs = 14;
    bands.forEach(([r0, r1, c], bi) => {
      const pos = [];
      for (let i = 0; i < segs; i++) {
        const a0 = -Math.PI / 2 + i / segs * Math.PI, a1 = -Math.PI / 2 + (i + 1) / segs * Math.PI;
        const p = (r, a) => [Math.cos(a) * r, Math.sin(a) * r, 0];
        if (r0 === 0) pos.push(...p(0, 0), ...p(r1, a0), ...p(r1, a1));
        else pos.push(...p(r0, a0), ...p(r1, a0), ...p(r1, a1), ...p(r0, a0), ...p(r1, a1), ...p(r0, a1));
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
      const m = bi === 0 ? new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }) : flat(c, { side: THREE.DoubleSide, emissive: col(c), emissiveIntensity: bi === 1 ? 0.5 : 0.18 });
      g.add(new THREE.Mesh(geo, m));
    });
    return g;
  };
  // крышка A: плоскость x=0, полудиск в области z>=0 (локальные u=z, v=y)
  const capA = mkCap(); capA.rotation.y = -Math.PI / 2; capGroup.add(capA);
  // крышка B: плоскость z=0, полудиск в области x>=0
  const capB = mkCap(); capGroup.add(capB);
  capGroup.visible = false;
  const clipA = new THREE.Plane(), clipB = new THREE.Plane();
  const shells = new THREE.Group();
  [1.13, 1.24, 1.36].forEach((r, i) => {
    const m = new THREE.MeshStandardMaterial({ color: '#8FE6FF', transparent: true, opacity: 0.16 - i * 0.03, flatShading: true, depthWrite: false, side: THREE.DoubleSide, emissive: col('#4FC8FF'), emissiveIntensity: 0.35 });
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), m); s.userData.base = r; shells.add(s);
    const w = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(r, 3)), new THREE.LineBasicMaterial({ color: '#BDF4FF', transparent: true, opacity: 0.22 - i * 0.05, depthWrite: false }));
    shells.add(w);
  });
  E.tilt.add(shells);

  const moon = makeMoon(); scene.add(moon);
  // осколки Луны (6.5)
  const moonShards = new THREE.Group();
  const shardMat = new THREE.MeshBasicMaterial({ color: '#D9D6FF', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.03 + R() * 0.03), shardMat); s.userData = { d: V(R() - .5, R() - .5, R() - .5).normalize(), sp: 0.4 + R() * 0.8, rot: R() * 5 }; moonShards.add(s); }
  scene.add(moonShards);

  // астероиды для 1.1
  const asteroids = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    let g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const v = V(p.getX(k), p.getY(k), p.getZ(k)); v.multiplyScalar(0.75 + R() * 0.5); p.setXYZ(k, v.x, v.y, v.z); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, flat(i % 2 ? '#6E6280' : '#8A7A6E')); m.userData = { rx: R(), ry: R() }; asteroids.add(m);
  }
  scene.add(asteroids);

  const S = { scene, stars, E, axis, axisMat, poleArrow, arrMat, equator, eqMat, streaks, trails, flow, flowMat, vortex, rings, cityLights, capGroup, clipA, clipB, shells, moon, moonShards, asteroids, key, amb, rimL };

  S.reset = () => {
    E.root.position.set(0, 0, 0); E.root.scale.setScalar(1); E.tilt.rotation.set(0, 0, -0.32);
    E.spin.rotation.set(0, 0, 0); E.cloudSpin.rotation.set(0, 0, 0);
    E.mat.color.set('#FFFFFF'); E.mat.clippingPlanes = null; E.cloudMats.forEach(m => m.clippingPlanes = null);
    E.halo.material.uniforms.uStrength.value = 1.15; E.rim.material.uniforms.uStrength.value = 0.9;
    E.halo.material.uniforms.uColor.value.set('#6FE3FF'); E.rim.material.uniforms.uColor.value.set('#6FE3FF');
    E.cloudSpin.visible = true; E.halo.visible = true; E.rim.visible = true;
    [axis, poleArrow, equator, streaks, trails, flow, vortex, cityLights, capGroup, shells, moon, moonShards, asteroids].forEach(o => o.visible = false);
    rings.forEach(r => r.visible = false);
    key.position.set(-5, 3.5, 4.5); key.intensity = 3.0; amb.intensity = 0.55; rimL.intensity = 1.1;
    moon.material.opacity = 1; moon.scale.setScalar(0.27);
  };
  // поворот так, чтобы долгота lon смотрела в камеру (+Z) при spin=0
  S.face = lon => -lon * D2R;
  S.updateStreaks = (t, speedMul = 1) => {
    streaks.children.forEach(m => {
      const u = m.userData, lon = u.lon0 + t * u.sp * speedMul; const [e, n, up] = enu(u.lat, lon);
      m.position.copy(up.multiplyScalar(u.r)); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, n, e.clone().cross(n)));
    });
  };
  S.updateTrails = (t, speed = 1, opacity = 0.85) => {
    trails.children.forEach((a, i) => { a.rotation.y = t * speed * (0.9 + (i % 5) * 0.12) + a.userData.off; a.userData.mat.opacity = opacity; });
  };
  const dummy = new THREE.Object3D();
  S.updateFlow = (t, drift = 1, opacity = 0.95, onlyRange = null) => {
    flowMat.opacity = opacity; const items = flow.userData.items;
    for (let i = 0; i < items.length; i++) {
      const it = items[i]; const lon = ((it.lon0 + t * it.sp * drift + 540) % 360) - 180;
      let vis = !isLand(it.lat, lon) && !isLand(it.lat, lon + 3);
      if (onlyRange && (lon < onlyRange[0] || lon > onlyRange[1])) vis = false;
      const [e, n, up] = enu(it.lat, lon);
      dummy.position.copy(up.clone().multiplyScalar(1.016)); dummy.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(e, n, up));
      const pulse = 0.75 + 0.25 * Math.sin(t * 6 + it.ph * 6); dummy.scale.setScalar(vis ? pulse : 0.0001); dummy.updateMatrix(); flow.setMatrixAt(i, dummy.matrix);
    }
    flow.instanceMatrix.needsUpdate = true;
  };
  S.updateCityLights = (sunDirWorld, strength = 1) => {
    const p = cityLights.geometry.attributes.position, c = cityLights.geometry.attributes.color; const v = new THREE.Vector3();
    cityLights.updateMatrixWorld(true); const m = cityLights.matrixWorld;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(m).sub(E.root.position).normalize();
      const night = clamp((-v.dot(sunDirWorld) - 0.02) / 0.25) * strength; const tw = 0.75 + 0.25 * Math.sin(i * 12.9 + performance.now() * 0);
      c.setXYZ(i, 1.0 * night * tw, 0.78 * night * tw, 0.42 * night * tw);
    }
    c.needsUpdate = true;
  };
  S.setCutaway = (on) => {
    capGroup.visible = on;
    if (!on) { E.mat.clippingPlanes = null; E.cloudMats.forEach(m => m.clippingPlanes = null); return; }
    E.spin.updateMatrixWorld(true);
    const o = new THREE.Vector3().setFromMatrixPosition(E.spin.matrixWorld);
    const nA = new THREE.Vector3(-1, 0, 0).transformDirection(E.spin.matrixWorld), nB = new THREE.Vector3(0, 0, -1).transformDirection(E.spin.matrixWorld);
    clipA.setFromNormalAndCoplanarPoint(nA, o); clipB.setFromNormalAndCoplanarPoint(nB, o);
    E.mat.clippingPlanes = [clipA, clipB]; E.mat.clipIntersection = true;
    E.cloudMats.forEach(m => { m.clippingPlanes = [clipA, clipB]; m.clipIntersection = true; });
  };
  S.reset();
  return S;
}
