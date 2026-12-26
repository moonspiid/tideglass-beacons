// Scene assembly: gradient horizon sky, golden sunlight, sea, islands, clouds, wake and animation.
import * as THREE from '../vendor/three.module.min.js';
import { WORLD, PALETTE } from './config.js';
import { buildTerrain, buildWater, buildCausewayRoads, heightAt } from './terrain.js';
import { buildLandmarks, updateLandmarks } from './landmarks.js';
import { buildExplorer, buildSkiff, buildKeeper, buildShards } from './characters.js';
import { mulberry32 } from './random.js';

export function createWorld() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xb9dfeb, 0.00145);

  const hemi = new THREE.HemisphereLight(0xe4f8ff, 0x99755b, 1.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe9bc, 1.55);
  sun.position.set(-260, 380, 180);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x7cd8ea, 0.42);
  fill.position.set(220, 140, -240);
  scene.add(fill);

  buildSkyDome(scene);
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
  scene.add(explorer.root, skiff, keeper.root);
  const shards = buildShards();
  for (const s of shards) scene.add(s.mesh);

  const wake = buildWake(scene);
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
    update(t, dt, state, player) {
      water.texture.offset.x = (t * 0.006) % 1;
      water.texture.offset.y = (t * 0.004) % 1;
      updateLandmarks(landmarks.beacons, landmarks.animated, t);
      keeper.mark.position.y = 7.2 + Math.sin(t * 2.5) * 0.55;
      keeper.mark.rotation.y = t * 1.2;
      for (let i = 0; i < shards.length; i++) {
        const s = shards[i];
        s.mesh.visible = !state.shardsTaken.has(i);
        s.mesh.rotation.y = t * 1.4 + i;
        s.mesh.position.y = s.y + Math.sin(t * 2 + i * 0.7) * 0.7;
      }
      if (player && player.mounted) {
        wake.group.visible = true;
        wake.group.position.set(player.x, Math.max(0.5, skiff.position.y - 0.3), player.z);
        wake.group.rotation.y = player.yaw;
        wake.rings.forEach((r, i) => {
          const phase = (t * 1.6 + i * 0.33) % 1;
          r.position.z = -3 - phase * 14;
          r.scale.setScalar(0.6 + phase * 2.1);
          r.material.opacity = 0.45 * (1 - phase);
        });
      } else wake.group.visible = false;
    },
  };
}

function buildSkyDome(scene) {
  const geo = new THREE.SphereGeometry(2000, 24, 14);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {},
    vertexShader: 'varying vec3 vWorld; void main(){ vWorld = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vWorld;
      void main(){
        float h = clamp(normalize(vWorld).y * 1.4 + 0.12, 0.0, 1.0);
        vec3 horizon = vec3(0.98, 0.85, 0.70);
        vec3 mid = vec3(0.56, 0.83, 0.93);
        vec3 zenith = vec3(0.22, 0.56, 0.82);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.35, h));
        col = mix(col, zenith, smoothstep(0.3, 1.0, h));
        vec3 sunDir = normalize(vec3(-0.55, 0.62, 0.38));
        float d = max(dot(normalize(vWorld), sunDir), 0.0);
        col += vec3(1.0, 0.82, 0.48) * pow(d, 24.0) * 0.45;
        col += vec3(1.0, 0.96, 0.82) * pow(d, 420.0) * 0.9;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  scene.add(new THREE.Mesh(geo, mat));
}

function buildWake(scene) {
  const group = new THREE.Group();
  group.name = 'SkiffWake';
  const rings = [];
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0xc8f9ff, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.2, 16), mat);
    ring.rotation.x = -Math.PI / 2;
    group.add(ring);
    rings.push(ring);
  }
  group.visible = false;
  scene.add(group);
  return { group, rings };
}

function buildClouds(scene) {
  const rand = mulberry32(WORLD.seed + 404);
  const mat = new THREE.MeshLambertMaterial({ color: 0xfff5e4, transparent: true, opacity: 0.86 });
  const group = new THREE.Group();
  group.name = 'SkyClouds';
  for (let i = 0; i < 32; i++) {
    const cloud = new THREE.Group();
    const x = (rand() - 0.5) * 1600;
    const z = (rand() - 0.5) * 1600;
    cloud.position.set(x, 165 + rand() * 75, z);
    for (let k = 0; k < 3; k++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(18 + rand() * 18, 8, 6), mat);
      puff.position.set((k - 1) * 26, rand() * 6, (rand() - 0.5) * 10);
      puff.scale.set(1.5, 0.42, 0.85);
      cloud.add(puff);
    }
    group.add(cloud);
  }
  scene.add(group);
}
