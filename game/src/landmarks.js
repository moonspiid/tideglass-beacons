// Original landmarks: five Tide Beacons, coastal villages, wind-pines, boulders and route cairns.
import * as THREE from '../vendor/three.module.min.js';
import { BEACONS, ROUTE, PALETTE } from './config.js';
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
    new THREE.MeshBasicMaterial({ color: glow, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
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
  const lampMat = new THREE.MeshPhongMaterial({ color: 0x2c5c68, emissive: glow, emissiveIntensity: 0.08 });
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 6, 10), lampMat);
  lamp.position.y = 38;
  group.add(lamp);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 5, 12), M.red);
  roof.position.y = 43.5;
  group.add(roof);
  return { lampMat, beamY: 38 };
}

function buildCrystalSpire(group, glow) {
  const crystalMat = new THREE.MeshPhongMaterial({ color: 0x3ba9c4, emissive: glow, emissiveIntensity: 0.08, shininess: 100, flatShading: true });
  const main = new THREE.Mesh(new THREE.ConeGeometry(4.2, 36, 6), crystalMat);
  main.position.y = 22;
  group.add(main);
  const shards = [
    [-5.5, 14, 2.2, 20, 0.22],
    [5.8, 16, 2.4, 24, -0.18],
    [-3, 10, 1.8, 15, -0.3],
    [3.5, 11, 1.7, 14, 0.28],
  ];
  for (const [x, y, r, h, tilt] of shards) {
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
  const coreMat = new THREE.MeshPhongMaterial({ color: 0x5a2a1a, emissive: glow, emissiveIntensity: 0.1 });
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
  const orbMat = new THREE.MeshPhongMaterial({ color: 0x6a5a36, emissive: glow, emissiveIntensity: 0.08, shininess: 90 });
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
  const brazierMat = new THREE.MeshPhongMaterial({ color: 0x2c6a5c, emissive: glow, emissiveIntensity: 0.08 });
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
      color: def.glow,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 5.5, 165, 12, 1, true), beamMat);
    beam.position.y = built.beamY + 82;
    g.add(beam);
    const light = new THREE.PointLight(def.glow, 0, 170, 1.6);
    light.position.y = built.beamY;
    g.add(light);
    group.add(g);
    beacons.push({ ...def, group: g, lampMat: built.lampMat, beamMat, light, spin: built.spin ?? null, lit: false });
  }
  buildVillages(group);
  buildVegetation(group);
  buildRouteCairns(group);
  return { group, beacons };
}

function buildVillages(group) {
  const villages = [
    { x: -45, z: 60, n: 5 },
    { x: -215, z: -140, n: 4 },
    { x: 215, z: 175, n: 4 },
    { x: -205, z: 205, n: 3 },
  ];
  const roofs = [0xc65b47, 0x3d8aa0, 0xd7a34c];
  const rand = mulberry32(4411);
  for (const v of villages) {
    for (let i = 0; i < v.n; i++) {
      const a = (i / v.n) * Math.PI * 2 + 0.4;
      const x = v.x + Math.cos(a) * (16 + rand() * 14);
      const z = v.z + Math.sin(a) * (16 + rand() * 14);
      const h = heightAt(x, z);
      if (h < 2) continue;
      const hut = new THREE.Group();
      hut.position.set(x, h, z);
      hut.rotation.y = rand() * Math.PI;
      const w = 7 + rand() * 3;
      addBox(hut, w, 6, w * 0.85, 0, 3, 0, M.sand);
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(w * 0.85, 5.5, 4),
        new THREE.MeshLambertMaterial({ color: roofs[i % roofs.length] })
      );
      roof.position.y = 8.7;
      roof.rotation.y = Math.PI / 4;
      hut.add(roof);
      addBox(hut, 1.6, 3.2, 0.4, 0, 1.6, w * 0.44, M.wood);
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

function buildVegetation(group) {
  const rand = mulberry32(WORLD_SEED_VEG);
  const trunks = [];
  const crowns = [];
  const rocks = [];
  for (let i = 0; i < 2200; i++) {
    const x = (rand() - 0.5) * 1120;
    const z = (rand() - 0.5) * 1120;
    const h = heightAt(x, z);
    const s = slopeAt(x, z);
    if (h < 3 || h > 46 || s > 0.55) continue;
    const nearBeacon = BEACONS.some((b) => Math.hypot(b.x - x, b.z - z) < 38);
    const nearVantage = PHOTO_VANTAGES.some(([vx, vz]) => Math.hypot(x - vx, z - vz) < 52);
    if (nearBeacon || nearVantage || distanceToRoute(x, z) < 24 || distanceToCauseway(x, z) < 20) continue;
    if (rand() < 0.55) trunks.push({ x, y: h, z, scale: 0.8 + rand() * 0.8 });
    else rocks.push({ x, y: h, z, scale: 1.2 + rand() * 2.6, rot: rand() * 6 });
  }
  const trunkGeo = new THREE.CylinderGeometry(0.55, 0.9, 6, 6);
  const crownGeo = new THREE.ConeGeometry(3.6, 9, 7);
  const rockGeo = new THREE.DodecahedronGeometry(2.2, 0);
  const trunkMesh = new THREE.InstancedMesh(trunkGeo, M.wood, trunks.length);
  const crownMesh = new THREE.InstancedMesh(crownGeo, M.leaf, trunks.length);
  const rockMesh = new THREE.InstancedMesh(rockGeo, M.dark, rocks.length);
  const dummy = new THREE.Object3D();
  trunks.forEach((t, i) => {
    dummy.position.set(t.x, t.y + 3 * t.scale, t.z);
    dummy.scale.setScalar(t.scale);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);
    dummy.position.y = t.y + 9.5 * t.scale;
    dummy.updateMatrix();
    crownMesh.setMatrixAt(i, dummy.matrix);
  });
  rocks.forEach((r, i) => {
    dummy.position.set(r.x, r.y + r.scale * 0.4, r.z);
    dummy.scale.set(r.scale, r.scale * 0.65, r.scale);
    dummy.rotation.set(0.2, r.rot, 0.1);
    dummy.updateMatrix();
    rockMesh.setMatrixAt(i, dummy.matrix);
  });
  group.add(trunkMesh, crownMesh, rockMesh);
}
const WORLD_SEED_VEG = 918273 + 31;
const PHOTO_VANTAGES = [[78, 44], [-262, -162], [108, -78]];

function buildRouteCairns(group) {
  const stoneMat = M.stone;
  const glowMat = new THREE.MeshBasicMaterial({ color: PALETTE.amber });
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const a = ROUTE[i];
    const b = ROUTE[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const count = Math.max(1, Math.floor(len / 55));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      const x = a.x + (b.x - a.x) * t;
      const z = a.z + (b.z - a.z) * t;
      const h = heightAt(x, z);
      if (h < 0.4) continue;
      const cairn = new THREE.Group();
      cairn.position.set(x, h, z);
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 1.6, 6), stoneMat);
      s1.position.y = 0.8;
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 1.4, 6), stoneMat);
      s2.position.y = 2.3;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), glowMat);
      gem.position.y = 3.8;
      cairn.add(s1, s2, gem);
      group.add(cairn);
    }
  }
}

export function updateLandmarks(beacons, t) {
  for (const b of beacons) {
    if (b.spin) b.spin.rotation.y = t * 0.6;
    if (b.lit) {
      b.lampMat.emissiveIntensity = 1.5 + Math.sin(t * 2.1) * 0.25;
      b.beamMat.opacity = 0.22 + Math.sin(t * 1.7) * 0.04;
      b.light.intensity = 2.6;
    }
  }
}
