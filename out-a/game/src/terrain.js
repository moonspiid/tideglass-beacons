// Analytic island heightfield, stone causeways, terrain mesh and animated sea for Tideglass.
import * as THREE from '../vendor/three.module.min.js';
import { WORLD, ISLANDS, CAUSEWAYS, PALETTE } from './config.js';
import { fbm, mulberry32 } from './random.js';

const byId = Object.fromEntries(ISLANDS.map((i) => [i.id, i]));
const SEGMENTS = CAUSEWAYS.map(([a, b]) => {
  const p = byId[a];
  const q = byId[b];
  const vx = q.x - p.x;
  const vz = q.z - p.z;
  return { ax: p.x, az: p.z, bx: q.x, bz: q.z, len2: vx * vx + vz * vz };
});

export function distanceToCauseway(x, z) {
  let best = 1e9;
  for (const s of SEGMENTS) {
    const t = Math.max(0, Math.min(1, ((x - s.ax) * (s.bx - s.ax) + (z - s.az) * (s.bz - s.az)) / s.len2));
    const dx = x - (s.ax + (s.bx - s.ax) * t);
    const dz = z - (s.az + (s.bz - s.az) * t);
    const d = Math.hypot(dx, dz);
    if (d < best) best = d;
  }
  return best;
}

export function islandElevation(x, z) {
  let h = -10;
  for (const isl of ISLANDS) {
    const dx = (x - isl.x) / isl.rx;
    const dz = (z - isl.z) / isl.rz;
    const d2 = dx * dx + dz * dz;
    if (d2 < 1.7) {
      const t = Math.max(0, 1 - d2 * 0.85);
      h = Math.max(h, isl.peak * Math.pow(t, 1.25) - 5.5);
    }
  }
  return h;
}

// Exact ground height used by physics, props, roads and the drawn map.
export function heightAt(x, z) {
  let h = islandElevation(x, z);
  const noise = fbm(x * 0.011, z * 0.011, WORLD.seed) - 0.5;
  if (h > -5) h += noise * Math.min(12, Math.max(0, h + 5) * 0.28);
  const d = distanceToCauseway(x, z);
  if (d < 22) {
    const t = Math.max(0, Math.min(1, (22 - d) / 10));
    const road = 2.4 + 1.4 * t + noise * 0.5;
    h = Math.max(h, -10 + 14.2 * Math.max(0, Math.min(1, (22 - d) / 8)), road * t + (-4) * (1 - t));
  }
  return h;
}

export function isWalkable(x, z) {
  return heightAt(x, z) > 0.4;
}

export function slopeAt(x, z) {
  const e = 3;
  return Math.hypot(heightAt(x + e, z) - heightAt(x - e, z), heightAt(x, z + e) - heightAt(x, z - e)) / (2 * e);
}

function colorForHeight(h, slope, x, z) {
  const n = fbm(x * 0.035, z * 0.035, WORLD.seed + 99);
  const c = new THREE.Color();
  if (h < 0.6) c.setHex(PALETTE.sand);
  else if (slope > 0.62) c.setHex(h > 28 ? PALETTE.ash : PALETTE.cliff);
  else if (h < 9) c.setHex(PALETTE.sand).lerp(new THREE.Color(PALETTE.grass), Math.min(1, h / 9));
  else if (h < 30) c.setHex(PALETTE.grass).lerp(new THREE.Color(PALETTE.highland), (h - 9) / 22);
  else c.setHex(PALETTE.highland).lerp(new THREE.Color(PALETTE.ash), Math.min(1, (h - 30) / 35));
  c.offsetHSL(0, 0, (n - 0.5) * 0.08);
  return c;
}

function makeGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);
  const rand = mulberry32(WORLD.seed + 512);
  for (let i = 0; i < 2200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 5;
    ctx.fillStyle = rand() < 0.5 ? 'rgba(70,55,40,0.08)' : 'rgba(255,248,225,0.10)';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.6, r * 0.5, rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(38, 38);
  return tex;
}

export function buildTerrain() {
  const N = WORLD.grid;
  const step = WORLD.size / N;
  const geo = new THREE.PlaneGeometry(WORLD.size, WORLD.size, N, N);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const h = heightAt(x, z);
    pos.setY(i, h);
    const c = colorForHeight(h, slopeAt(x, z), x, z);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, map: makeGroundTexture() });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'IslandTerrain';
  return mesh;
}

function makeWaterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#146e88';
  ctx.fillRect(0, 0, 256, 256);
  const rand = mulberry32(WORLD.seed + 7);
  for (let i = 0; i < 64; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const w = 18 + rand() * 40;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(120,238,240,0.20)' : 'rgba(80,205,220,0.12)';
    ctx.beginPath();
    ctx.ellipse(x, y, w, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(26, 26);
  return tex;
}

export function buildWater() {
  const tex = makeWaterTexture();
  const geo = new THREE.PlaneGeometry(WORLD.size * 2.2, WORLD.size * 2.2, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshPhongMaterial({
    color: PALETTE.waterDeep,
    map: tex,
    specular: 0x8de6ef,
    shininess: 70,
    transparent: true,
    opacity: 0.92,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0;
  mesh.name = 'TideglassSea';
  return { mesh, texture: tex };
}

// Raised stone paving and side curbs along every causeway, conforming to heightAt.
export function buildCausewayRoads() {
  const group = new THREE.Group();
  group.name = 'CausewayRoads';
  const pavingMat = new THREE.MeshLambertMaterial({ color: 0xd9cfb7 });
  const curbMat = new THREE.MeshLambertMaterial({ color: 0xb4a68c });
  for (const [a, b] of CAUSEWAYS) {
    const p = byId[a];
    const q = byId[b];
    const len = Math.hypot(q.x - p.x, q.z - p.z);
    const steps = Math.ceil(len / 8);
    const dx = (q.x - p.x) / steps;
    const dz = (q.z - p.z) / steps;
    const nx = -(q.z - p.z) / len;
    const nz = (q.x - p.x) / len;
    for (let i = 0; i < steps; i++) {
      const cx = p.x + dx * (i + 0.5);
      const cz = p.z + dz * (i + 0.5);
      const h = Math.max(0.8, heightAt(cx, cz));
      const slab = new THREE.Mesh(new THREE.BoxGeometry(11, 0.7, Math.hypot(dx, dz) + 0.6), pavingMat);
      slab.position.set(cx, h + 0.35, cz);
      slab.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
      group.add(slab);
      for (const side of [-1, 1]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.5, Math.hypot(dx, dz) + 0.5), curbMat);
        curb.position.set(cx + nx * side * 6, h + 0.5, cz + nz * side * 6);
        curb.rotation.y = slab.rotation.y;
        group.add(curb);
      }
    }
  }
  return group;
}
