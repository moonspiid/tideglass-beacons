// Original landmarks: five great beacons, 23 secondary ruins, villages, flora and glowing route.
import * as THREE from '../vendor/three.module.min.js';
import { BEACONS, LANDMARKS, ROUTE, PALETTE, ISLANDS, CAUSEWAYS } from './config.js';
import { heightAt, slopeAt, distanceToCauseway } from './terrain.js';
import { mulberry32 } from './random.js';

const M = {
  stone: new THREE.MeshLambertMaterial({ color: PALETTE.stone }),
  dark: new THREE.MeshLambertMaterial({ color: PALETTE.darkStone }),
  wood: new THREE.MeshLambertMaterial({ color: PALETTE.wood }),
  red: new THREE.MeshLambertMaterial({ color: 0xc65b47 }),
  brass: new THREE.MeshPhongMaterial({ color: 0xd8a446, shininess: 80 }),
  leaf: new THREE.MeshLambertMaterial({ color: PALETTE.leaf }),
  sand: new THREE.MeshLambertMaterial({ color: PALETTE.sand }),
  cyan: new THREE.MeshBasicMaterial({ color: 0x7df6ff }),
  amber: new THREE.MeshBasicMaterial({ color: PALETTE.amber }),
  pool: new THREE.MeshPhongMaterial({ color: 0x4bd8d6, emissive: 0x1d8a9c, emissiveIntensity: 0.35, shininess: 90 }),
};

function addBox(group, w, h, d, x, y, z, mat, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.y = ry;
  group.add(m);
  return m;
}

function beaconPlinth(group, glow) {
  const base = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 11, 2.6, 10), M.stone);
  base.position.y = 1.3;
  group.add(base);
  const step = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 8.4, 2, 10), M.dark);
  step.position.y = 3.6;
  group.add(step);
  const seal = new THREE.Mesh(
    new THREE.RingGeometry(5.2, 6.6, 24),
    new THREE.MeshBasicMaterial({ color: glow, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  seal.rotation.x = -Math.PI / 2;
  seal.position.y = 4.7;
  group.add(seal);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    addBox(group, 2, 4.5, 2, Math.cos(a) * 8.2, 4.5, Math.sin(a) * 8.2, M.stone, -a);
  }
}

function buildLighthouse(group, glow) {
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 4.6, 30, 12), M.stone);
  tower.position.y = 19;
  group.add(tower);
  for (const y of [12, 22]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(3.6 - (y - 12) * 0.05, 3.9 - (y - 12) * 0.05, 3.2, 12), M.red);
    band.position.y = y;
    group.add(band);
  }
  const gallery = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.2, 12), M.dark);
  gallery.position.y = 34.4;
  group.add(gallery);
  const lampMat = new THREE.MeshPhongMaterial({ color: 0x2c5c68, emissive: glow, emissiveIntensity: 0.1 });
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 6, 10), lampMat);
  lamp.position.y = 38;
  group.add(lamp);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 5, 12), M.red);
  roof.position.y = 43.5;
  group.add(roof);
  return { lampMat, beamY: 38 };
}

function buildCrystalSpire(group, glow) {
  const crystalMat = new THREE.MeshPhongMaterial({ color: 0x3ba9c4, emissive: glow, emissiveIntensity: 0.12, shininess: 100, flatShading: true });
  const main = new THREE.Mesh(new THREE.ConeGeometry(4.2, 36, 6), crystalMat);
  main.position.y = 22;
  group.add(main);
  for (const [x, y, r, h, tilt] of [[-5.5, 14, 2.2, 20, 0.22], [5.8, 16, 2.4, 24, -0.18], [-3, 10, 1.8, 15, -0.3], [3.5, 11, 1.7, 14, 0.28]]) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), crystalMat);
    c.position.set(x, y, Math.abs(x) * 0.2);
    c.rotation.z = tilt;
    group.add(c);
  }
  return { lampMat: crystalMat, beamY: 32 };
}

function buildForge(group, glow) {
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 6.2, 28, 8), M.dark);
  tower.position.y = 18;
  group.add(tower);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    addBox(group, 1.2, 26, 1.2, Math.cos(a) * 5, 18, Math.sin(a) * 5, M.brass, -a);
  }
  const coreMat = new THREE.MeshPhongMaterial({ color: 0x5a2a1a, emissive: glow, emissiveIntensity: 0.15 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(3.6, 0), coreMat);
  core.position.y = 34;
  group.add(core);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.8, 8, 16), M.brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 33;
  group.add(rim);
  return { lampMat: coreMat, beamY: 35 };
}

function buildObservatory(group, glow) {
  for (const x of [-6, 6]) addBox(group, 2.6, 30, 2.6, x, 19, 0, M.stone);
  addBox(group, 15, 2.4, 3, 0, 34, 0, M.stone);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.75, 10, 28), M.brass);
  ring.position.y = 23;
  group.add(ring);
  const orbMat = new THREE.MeshPhongMaterial({ color: 0x6a5a36, emissive: glow, emissiveIntensity: 0.12, shininess: 90 });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(3, 14, 12), orbMat);
  orb.position.y = 23;
  group.add(orb);
  return { lampMat: orbMat, beamY: 28, spin: ring };
}

function buildTemple(group, glow) {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1, 17, 8), M.stone);
    col.position.set(Math.cos(a) * 6.5, 13, Math.sin(a) * 6.5);
    group.add(col);
  }
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 1.8, 8), M.dark);
  roof.position.y = 22;
  group.add(roof);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(6.5, 6, 8), M.stone);
  cap.position.y = 26;
  group.add(cap);
  const brazierMat = new THREE.MeshPhongMaterial({ color: 0x2c6a5c, emissive: glow, emissiveIntensity: 0.12 });
  const brazier = new THREE.Mesh(new THREE.OctahedronGeometry(2.8, 0), brazierMat);
  brazier.position.y = 13;
  group.add(brazier);
  return { lampMat: brazierMat, beamY: 16, spin: brazier };
}

export function buildLandmarks() {
  const group = new THREE.Group();
  group.name = 'Landmarks';
  const beacons = [];
  for (const def of BEACONS) {
    const g = new THREE.Group();
    g.position.set(def.x, Math.max(0.5, heightAt(def.x, def.z)), def.z);
    g.name = 'Beacon_' + def.id;
    beaconPlinth(g, def.glow);
    let built;
    if (def.kind === 'lighthouse') built = buildLighthouse(g, def.glow);
    else if (def.kind === 'spire') built = buildCrystalSpire(g, def.glow);
    else if (def.kind === 'forge') built = buildForge(g, def.glow);
    else if (def.kind === 'observatory') built = buildObservatory(g, def.glow);
    else built = buildTemple(g, def.glow);
    const beamMat = new THREE.MeshBasicMaterial({
      color: def.glow, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 5.5, 165, 12, 1, true), beamMat);
    beam.position.y = built.beamY + 82;
    g.add(beam);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(8, 0.45, 8, 28),
      new THREE.MeshBasicMaterial({ color: def.glow, transparent: true, opacity: 0.0 })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = built.beamY;
    g.add(halo);
    const light = new THREE.PointLight(def.glow, 0, 170, 1.6);
    light.position.y = built.beamY;
    g.add(light);
    group.add(g);
    beacons.push({ ...def, group: g, lampMat: built.lampMat, beamMat, halo, light, spin: built.spin ?? null, lit: false });
  }
  const animated = buildSecondaryLandmarks(group);
  buildVillages(group);
  buildVegetation(group);
  buildRouteCairns(group);
  buildRouteRibbon(group);
  buildShoreFoam(group);
  buildLandmarkLabels(group);
  return { group, beacons, animated };
}

function buildSecondaryLandmarks(group) {
  const animated = [];
  for (const lm of LANDMARKS) {
    const h = heightAt(lm.x, lm.z);
    if (h < 1.2) continue;
    const g = new THREE.Group();
    g.position.set(lm.x, h, lm.z);
    g.name = 'Landmark_' + lm.id;
    g.rotation.y = (lm.x * 0.013 + lm.z * 0.017) % (Math.PI * 2);
    const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), M.cyan);
    marker.position.y = 14;
    g.add(marker);
    animated.push(marker);

    if (lm.kind === 'arch') {
      addBox(g, 2.4, 13, 2.4, -5, 6.5, 0, M.stone);
      addBox(g, 2.4, 13, 2.4, 5, 6.5, 0, M.stone);
      addBox(g, 14, 2.2, 3, 0, 13.6, 0, M.stone);
      addBox(g, 2.2, 5, 0.4, 0, 10.6, 0.2, M.red);
    } else if (lm.kind === 'watchtower') {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 3.4, 17, 8), M.stone);
      t.position.y = 8.5;
      g.add(t);
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.9, 1.2, 8), M.dark);
      deck.position.y = 17;
      g.add(deck);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 4.5, 8), M.red);
      roof.position.y = 19.8;
      g.add(roof);
      const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), M.amber);
      lamp.position.set(0, 16, 3.5);
      g.add(lamp);
    } else if (lm.kind === 'windmill') {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.4, 18, 8), M.sand);
      t.position.y = 9;
      g.add(t);
      const rotor = new THREE.Group();
      rotor.position.set(0, 16, 3.2);
      for (let i = 0; i < 4; i++) {
        const blade = addBox(rotor, 1.1, 9, 0.35, 0, 4.5, 0, M.wood);
        blade.position.set(Math.sin((i * Math.PI) / 2) * 4.5, Math.cos((i * Math.PI) / 2) * 4.5, 0);
        blade.rotation.z = -(i * Math.PI) / 2;
      }
      g.add(rotor);
      animated.push({ rotor });
    } else if (lm.kind === 'stones') {
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        addBox(g, 1.5, 5 + (i % 3) * 2, 1.4, Math.cos(a) * 6.5, 3 + (i % 3), Math.sin(a) * 6.5, M.dark, -a);
      }
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.55, 12), M.cyan);
      disc.position.y = 0.5;
      g.add(disc);
    } else if (lm.kind === 'springs') {
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.6, 16), M.pool);
      pool.position.y = 0.3;
      g.add(pool);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(6.7, 0.7, 8, 18), M.stone);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.6;
      g.add(rim);
      const mist = new THREE.Mesh(new THREE.ConeGeometry(3.2, 9, 8), new THREE.MeshBasicMaterial({ color: 0xd8fbff, transparent: true, opacity: 0.28 }));
      mist.position.y = 5;
      g.add(mist);
      animated.push({ mist });
    } else if (lm.kind === 'wreck') {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(5, 3.4, 14), M.wood);
      hull.position.y = 1.6;
      hull.rotation.z = 0.28;
      g.add(hull);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 14, 6), M.wood);
      mast.position.set(0.5, 7, -1);
      mast.rotation.z = 0.35;
      g.add(mast);
      const flag = addBox(g, 4.5, 3.2, 0.2, 3, 11, -1, M.sand, 0.2);
      flag.rotation.z = 0.35;
    } else if (lm.kind === 'kiln') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(5.2, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.dark);
      dome.position.y = 0;
      g.add(dome);
      const chimney = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 13, 8), M.dark);
      chimney.position.set(3, 6.5, 0);
      g.add(chimney);
      const fire = new THREE.Mesh(new THREE.SphereGeometry(2, 8, 6), M.amber);
      fire.position.set(0, 2.4, 4.4);
      g.add(fire);
    }
    group.add(g);
  }
  return animated;
}

function buildVillages(group) {
  const villages = [
    { x: -45, z: 60, n: 7 },
    { x: -215, z: -140, n: 6 },
    { x: 215, z: 175, n: 6 },
    { x: -205, z: 205, n: 5 },
    { x: -35, z: -350, n: 4 },
  ];
  const roofs = [0xc65b47, 0x3d8aa0, 0xd7a34c, 0x8b4c73];
  const rand = mulberry32(4411);
  for (const v of villages) {
    for (let i = 0; i < v.n; i++) {
      const a = (i / v.n) * Math.PI * 2 + 0.4;
      const x = v.x + Math.cos(a) * (16 + rand() * 18);
      const z = v.z + Math.sin(a) * (16 + rand() * 18);
      const h = heightAt(x, z);
      if (h < 2) continue;
      const hut = new THREE.Group();
      hut.position.set(x, h, z);
      hut.rotation.y = rand() * Math.PI;
      const w = 7 + rand() * 3.5;
      addBox(hut, w, 6.5, w * 0.85, 0, 3.25, 0, M.sand);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.9, 6, 4), new THREE.MeshLambertMaterial({ color: roofs[i % roofs.length] }));
      roof.position.y = 9.5;
      roof.rotation.y = Math.PI / 4;
      hut.add(roof);
      addBox(hut, 1.6, 3.4, 0.4, 0, 1.7, w * 0.44, M.wood);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7, 5), M.wood);
      post.position.set(w * 0.7, 3.5, w * 0.6);
      hut.add(post);
      const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), M.amber);
      lantern.position.set(w * 0.7, 7.4, w * 0.6);
      hut.add(lantern);
      group.add(hut);
    }
  }
}

function distanceToRoute(x, z) {
  let best = 1e9;
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const a = ROUTE[i];
    const b = ROUTE[i + 1];
    const vx = b.x - a.x;
    const vz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / (vx * vx + vz * vz)));
    const d = Math.hypot(x - (a.x + vx * t), z - (a.z + vz * t));
    if (d < best) best = d;
  }
  return best;
}

const WORLD_SEED_VEG = 918273 + 31;
const PHOTO_VANTAGES = [[92, 115], [-250, -152], [108, -78]];
const LANDMARK_POINTS = [...BEACONS, ...LANDMARKS];

function buildVegetation(group) {
  const rand = mulberry32(WORLD_SEED_VEG);
  const trunks = [];
  const crowns = [];
  const broadCrowns = [];
  const rocks = [];
  for (let i = 0; i < 3200; i++) {
    const x = (rand() - 0.5) * 1120;
    const z = (rand() - 0.5) * 1120;
    const h = heightAt(x, z);
    const s = slopeAt(x, z);
    if (h < 3 || h > 48 || s > 0.58) continue;
    if (LANDMARK_POINTS.some((b) => Math.hypot(b.x - x, b.z - z) < 22)) continue;
    if (PHOTO_VANTAGES.some(([vx, vz]) => Math.hypot(x - vx, z - vz) < 52)) continue;
    if (distanceToRoute(x, z) < 18 || distanceToCauseway(x, z) < 16) continue;
    if (rand() < 0.62) {
      trunks.push({ x, y: h, z, scale: 0.8 + rand() * 0.9 });
      if (h < 12 && rand() < 0.35) broadCrowns.push({ x, y: h, z, scale: 0.8 + rand() * 0.9 });
      else crowns.push({ x, y: h, z, scale: 0.8 + rand() * 0.9 });
    } else rocks.push({ x, y: h, z, scale: 1.2 + rand() * 2.8, rot: rand() * 6 });
  }
  const dummy = new THREE.Object3D();
  const trunkMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.55, 0.9, 6, 6), M.wood, trunks.length);
  const crownMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(3.6, 9, 7), M.leaf, crowns.length);
  const broadMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(4.0, 0), new THREE.MeshLambertMaterial({ color: 0x5c9a63, flatShading: true }), broadCrowns.length);
  const rockMesh = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(2.2, 0), M.dark, rocks.length);
  trunks.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 3 * t.scale, t.z);
    dummy.scale.setScalar(t.scale);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);
  });
  crowns.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 9.5 * t.scale, t.z);
    dummy.scale.setScalar(t.scale);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.updateMatrix();
    crownMesh.setMatrixAt(i, dummy.matrix);
  });
  broadCrowns.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 8 * t.scale, t.z);
    dummy.scale.set(t.scale, t.scale * 0.85, t.scale);
    dummy.rotation.set(0, i * 0.5, 0);
    dummy.updateMatrix();
    broadMesh.setMatrixAt(i, dummy.matrix);
  });
  rocks.forEach((r, i) => {
    dummy.position.set(r.x, r.y + r.scale * 0.4, r.z);
    dummy.scale.set(r.scale, r.scale * 0.65, r.scale);
    dummy.rotation.set(0.2, r.rot, 0.1);
    dummy.updateMatrix();
    rockMesh.setMatrixAt(i, dummy.matrix);
  });
  group.add(trunkMesh, crownMesh, broadMesh, rockMesh);
}

function buildRouteCairns(group) {
  const glowMat = M.amber;
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const a = ROUTE[i];
    const b = ROUTE[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const count = Math.max(1, Math.floor(len / 48));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      const x = a.x + (b.x - a.x) * t;
      const z = a.z + (b.z - a.z) * t;
      const h = heightAt(x, z);
      if (h < 0.4) continue;
      const cairn = new THREE.Group();
      cairn.position.set(x, h, z);
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.7, 1.8, 6), M.stone);
      s1.position.y = 0.9;
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.2, 1.5, 6), M.stone);
      s2.position.y = 2.5;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), glowMat);
      gem.position.y = 4.2;
      cairn.add(s1, s2, gem);
      group.add(cairn);
    }
  }
}

// A continuous amber thread through the world so the route reads from any vantage point.
function buildRouteRibbon(group) {
  const ribbonMat = new THREE.MeshBasicMaterial({ color: PALETTE.amber, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const a = ROUTE[i];
    const b = ROUTE[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(4, Math.floor(len / 6));
    const verts = [];
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps;
      const t1 = (k + 1) / steps;
      const x0 = a.x + (b.x - a.x) * t0;
      const z0 = a.z + (b.z - a.z) * t0;
      const x1 = a.x + (b.x - a.x) * t1;
      const z1 = a.z + (b.z - a.z) * t1;
      const y0 = Math.max(0.7, heightAt(x0, z0)) + 0.45;
      const y1 = Math.max(0.7, heightAt(x1, z1)) + 0.45;
      const nx = -(z1 - z0) / len * 1.1;
      const nz = (x1 - x0) / len * 1.1;
      verts.push(x0 + nx, y0, z0 + nz, x0 - nx, y0, z0 - nz, x1 + nx, y1, z1 + nz);
      verts.push(x1 + nx, y1, z1 + nz, x0 - nx, y0, z0 - nz, x1 - nx, y1, z1 - nz);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    group.add(new THREE.Mesh(geo, ribbonMat));
  }
}

// Pale surf rings where island shores and causeways meet the sea.
function buildShoreFoam(group) {
  const foam = new THREE.MeshBasicMaterial({ color: 0xc4f5f2, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  for (const isl of ISLANDS) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(Math.min(isl.rx, isl.rz) * 0.82, Math.min(isl.rx, isl.rz) * 0.95, 40), foam);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(isl.x, 0.28, isl.z);
    ring.scale.set(isl.rx / Math.min(isl.rx, isl.rz), 1, isl.rz / Math.min(isl.rx, isl.rz));
    group.add(ring);
  }
  const byId = Object.fromEntries(ISLANDS.map((i) => [i.id, i]));
  for (const [a, b] of CAUSEWAYS) {
    const p = byId[a];
    const q = byId[b];
    const len = Math.hypot(q.x - p.x, q.z - p.z);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(23, len), foam);
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.z = -Math.atan2(q.x - p.x, q.z - p.z);
    strip.position.set((p.x + q.x) / 2, 0.25, (p.z + q.z) / 2);
    group.add(strip);
  }
}

export function updateLandmarks(beacons, animated, t) {
  for (const b of beacons) {
    if (b.spin) b.spin.rotation.y = t * 0.6;
    if (b.lit) {
      b.lampMat.emissiveIntensity = 1.5 + Math.sin(t * 2.1) * 0.25;
      b.beamMat.opacity = 0.24 + Math.sin(t * 1.7) * 0.04;
      b.halo.material.opacity = 0.65;
      b.light.intensity = 2.6;
    }
  }
  for (const a of animated) {
    if (a.rotor) a.rotor.rotation.z = t * 0.75;
    else if (a.mist) a.mist.scale.setScalar(1 + Math.sin(t * 1.5) * 0.12);
    else {
      a.rotation.y = t * 1.4;
      a.position.y = 14 + Math.sin(t * 2) * 0.7;
    }
  }
}

function makeLabelSprite(text, major, lit) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(8, 30, 43, 0.82)';
  ctx.fillRect(4, 8, 376, 64);
  ctx.strokeStyle = major ? '#ffd166' : '#7df6ff';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 8, 376, 64);
  ctx.font = `bold ${major ? 34 : 30}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = major ? (lit ? '#7df6ff' : '#ffe4a3') : '#e8fbff';
  ctx.fillText(text, 192, 41);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(major ? 30 : 17, major ? 6.2 : 3.6, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function buildLandmarkLabels(group) {
  for (const b of BEACONS) {
    const label = makeLabelSprite(b.label, true, false);
    label.position.set(0, b.kind === 'spire' ? 42 : 48, 0);
    label.userData.beaconId = b.id;
    group.getObjectByName('Beacon_' + b.id)?.add(label);
  }
  for (const lm of LANDMARKS) {
    const h = heightAt(lm.x, lm.z);
    if (h < 1.2) continue;
    const label = makeLabelSprite(lm.name.toUpperCase(), false, false);
    label.position.set(lm.x, h + 21, lm.z);
    group.add(label);
  }
}
