// Player explorer, hover-skiff vehicle, harbor keeper and collectible tide shards.
import * as THREE from '../vendor/three.module.min.js';
import { PALETTE, BEACONS, LANDMARKS, ROUTE, QUEST } from './config.js';
import { heightAt } from './terrain.js';
import { mulberry32 } from './random.js';

const MAT = {
  cloak: new THREE.MeshLambertMaterial({ color: 0xd95f3c }),
  coat: new THREE.MeshLambertMaterial({ color: 0x2c4b68 }),
  skin: new THREE.MeshLambertMaterial({ color: 0xe8b98e }),
  hat: new THREE.MeshLambertMaterial({ color: 0xe6c47a }),
  boot: new THREE.MeshLambertMaterial({ color: 0x4a3327 }),
  hull: new THREE.MeshPhongMaterial({ color: 0xf0e4c8, shininess: 60 }),
  trim: new THREE.MeshPhongMaterial({ color: 0xd18b3c, shininess: 70 }),
  sail: new THREE.MeshLambertMaterial({ color: 0xf7f0dc, side: THREE.DoubleSide }),
  glow: new THREE.MeshBasicMaterial({ color: PALETTE.cyan }),
}

export function buildExplorer() {
  const root = new THREE.Group();
  root.name = 'Explorer';
  const body = new THREE.Group();
  root.add(body);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 2.3, 8), MAT.coat);
  torso.position.y = 2.3;
  body.add(torso);
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.6, 8, 1, true), MAT.cloak);
  cloak.position.set(0, 2.1, -0.25);
  body.add(cloak);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), MAT.skin);
  head.position.y = 3.9;
  body.add(head);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.16, 12), MAT.hat);
  brim.position.y = 4.35;
  body.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, 0.7, 10), MAT.hat);
  crown.position.y = 4.7;
  body.add(crown);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 0.7), MAT.trim);
  pack.position.set(0, 2.5, -0.9);
  body.add(pack);
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.5, 6), MAT.boot);
    leg.position.set(side * 0.42, 0.75, 0);
    body.add(leg);
    legs.push(leg);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 1.6, 6), MAT.coat);
    arm.position.set(side * 1.05, 2.4, 0);
    arm.rotation.z = side * 0.18;
    body.add(arm);
  }
  return { root, body, legs };
}

export function buildSkiff() {
  const root = new THREE.Group();
  root.name = 'HoverSkiff';
  const hull = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 7.4), MAT.hull);
  hull.position.y = 1.6;
  root.add(hull);
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.4, 4), MAT.hull);
  bow.rotation.x = Math.PI / 2;
  bow.rotation.y = Math.PI / 4;
  bow.position.set(0, 1.6, 5.2);
  root.add(bow);
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.9, 7.2), MAT.trim);
    rail.position.set(side * 1.9, 2.3, 0);
    root.add(rail);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 9.5, 6), MAT.trim);
  mast.position.set(0, 6.2, -0.6);
  root.add(mast);
  const sailShape = new THREE.BufferGeometry();
  sailShape.setAttribute('position', new THREE.Float32BufferAttribute([0, 10.6, -0.6, 0, 2.2, -0.6, 0, 2.4, 5.3], 3));
  sailShape.computeVertexNormals();
  const sail = new THREE.Mesh(sailShape, MAT.sail);
  sail.rotation.y = 0.42;
  root.add(sail);
  const keel = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.28, 8, 18), MAT.glow);
  keel.rotation.x = Math.PI / 2;
  keel.position.y = 0.65;
  root.add(keel);
  const glowLight = new THREE.PointLight(PALETTE.cyan, 0.8, 26);
  glowLight.position.y = 1.2;
  root.add(glowLight);
  return root;
}

export function buildKeeper() {
  const root = new THREE.Group();
  root.name = 'HarborKeeper';
  const robe = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4.2, 8), new THREE.MeshLambertMaterial({ color: 0x335c8a }));
  robe.position.y = 2.1;
  root.add(robe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), MAT.skin);
  head.position.y = 4.6;
  root.add(head);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.6, 8), MAT.cloak);
  hood.position.y = 5.2;
  root.add(hood);
  const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), new THREE.MeshBasicMaterial({ color: PALETTE.amber }));
  lantern.position.set(1.7, 2.8, 0.6);
  root.add(lantern);
  const mark = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
  mark.position.y = 7.2;
  root.add(mark);
  return { root, mark, lantern };
}

export function buildShards() {
  const rand = mulberry32(77123);
  const mat = new THREE.MeshPhongMaterial({ color: 0x7df6ff, emissive: 0x3ad6e8, emissiveIntensity: 0.65, shininess: 110, flatShading: true });
  const shards = [];
  const anchors = [...BEACONS, ...LANDMARKS, ...ROUTE.filter((_, i) => i % 2 === 0)];
  for (let i = 0; i < QUEST.shard_count; i++) {
    const a = anchors[i % anchors.length];
    const ang = rand() * Math.PI * 2;
    const dist = 14 + rand() * 26;
    const x = a.x + Math.cos(ang) * dist;
    const z = a.z + Math.sin(ang) * dist;
    const y = Math.max(2.5, heightAt(x, z) + 3.6);
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(1.65, 0), mat);
    mesh.position.set(x, y, z);
    shards.push({ mesh, x, z, y, taken: false });
  }
  return shards;
}
