// Scene assembly: golden sky, sunlight, sea, islands, villages, clouds and horizon haze.
import * as THREE from '../vendor/three.module.min.js';
import { WORLD, PALETTE } from './config.js';
import { buildTerrain, buildWater, buildCausewayRoads, heightAt } from './terrain.js';
import { buildLandmarks, updateLandmarks } from './landmarks.js';
import { buildExplorer, buildSkiff, buildKeeper, buildShards } from './characters.js';
import { mulberry32 } from './random.js';

export function createWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fd4e8);
  scene.fog = new THREE.FogExp2(0xb9e2ea, 0.00165);

  const hemi = new THREE.HemisphereLight(0xdff6ff, 0x8d6d55, 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0cf, 1.45);
  sun.position.set(-260, 380, 180);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x7cd8ea, 0.35);
  fill.position.set(220, 140, -240);
  scene.add(fill);

  const terrain = buildTerrain();
  scene.add(terrain);
  const water = buildWater();
  scene.add(water.mesh);
  scene.add(buildCausewayRoads());
  const landmarks = buildLandmarks();
  scene.add(landmarks.group);

  const explorer = buildExplorer();
  const skiff = buildSkiff();
  const keeper = buildKeeper();
  keeper.root.position.set(18, Math.max(0.5, heightAt(18, 118)), 118);
  scene.add(explorer.root, skiff.root, keeper.root);
  const shards = buildShards();
  for (const s of shards) scene.add(s.mesh);

  buildClouds(scene);
  return {
    scene,
    water,
    terrain,
    beacons: landmarks.beacons,
    explorer,
    skiff,
    keeper,
    shards,
    sun,
    update(t, dt, state) {
      water.texture.offset.x = (t * 0.006) % 1;
      water.texture.offset.y = (t * 0.004) % 1;
      updateLandmarks(landmarks.beacons, t);
      keeper.mark.position.y = 7.2 + Math.sin(t * 2.5) * 0.55;
      keeper.mark.rotation.y = t * 1.2;
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        s.mesh.visible = !state.shardsTaken.has(i);
        s.mesh.rotation.y = t * 1.4 + i;
        s.mesh.position.y = s.y + Math.sin(t * 2 + i * 0.7) * 0.7;
      }
    },
  };
}

function buildClouds(scene) {
  const rand = mulberry32(WORLD.seed + 404);
  const mat = new THREE.MeshLambertMaterial({ color: 0xfbf7ec, transparent: true, opacity: 0.82 });
  const group = new THREE.Group();
  group.name = 'SkyClouds';
  for (let i = 0; i < 26; i++) {
    const cloud = new THREE.Group();
    const x = (rand() - 0.5) * 1500;
    const z = (rand() - 0.5) * 1500;
    cloud.position.set(x, 175 + rand() * 65, z);
    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(18 + rand() * 16, 8, 6), mat);
      puff.position.set((k - 1) * 26, rand() * 6, (rand() - 0.5) * 10);
      puff.scale.set(1.5, 0.42, 0.85);
      cloud.add(puff);
    }
    group.add(cloud);
  }
  scene.add(group);
}
