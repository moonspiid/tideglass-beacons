// TIDEGLASS — main game loop, interaction handling and deterministic screenshot mode.
import * as THREE from '../vendor/three.module.min.js';
import { WORLD, START } from './config.js';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createQuestState, lightBeacon, collectNearbyShards, discoverNearbyLandmarks, litCount, questHeader } from './tasks.js';
import { createHud } from './hud.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const world = createWorld();
const player = createPlayer(world);
const quest = createQuestState();
const hud = createHud(world);
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shotParam = Number(params.get('shot') ?? 0);
const shot = shotParam > 0 ? applyShot(shotParam, world, player, quest) : null;
window.__TIDEGLASS_STATE__ = quest;
window.__TIDEGLASS_PLAYER__ = player.state;
window.__TIDEGLASS_SHARDS__ = world.shards;

function nearestBeacon() {
  let best = null;
  let bestD = 25;
  for (const b of world.beacons) {
    if (quest.lit[b.id]) continue;
    const d = Math.hypot(b.x - player.state.x, b.z - player.state.z);
    if (d < bestD) {
      bestD = d;
      best = b;
    }
  }
  return best;
}

function interact() {
  audio.start();
  const b = nearestBeacon();
  if (b && lightBeacon(quest, b.id, player.state.x, player.state.z)) {
    const target = world.beacons.find((x) => x.id === b.id);
    target.lit = true;
    audio.beaconChime();
    hud.toast(quest.completed ? 'ALL FIVE BEACONS LIT — THE COAST IS CHARTED!' : `${b.name.toUpperCase()} AWAKENED  (${litCount(quest)} / 5)`, 4);
    return;
  }
  const kd = Math.hypot(player.state.x - world.keeper.root.position.x, player.state.z - world.keeper.root.position.z);
  if (kd < 16 && !quest.spokeKeeper) {
    quest.spokeKeeper = true;
    audio.shardChime();
    hud.toast('KEEPER: "Follow the amber cairns. Relight all five beacons."', 5);
  }
}

const actions = {
  toggleMount() {
    audio.start();
    player.toggleMount();
    audio.shardChime();
  },
  cycleTime() {
    const modes = ['GOLDEN HOUR', 'DAWN', 'DUSK', 'STARLIGHT'];
    const next = modes[(modes.indexOf(world.timeOfDay) + 1) % modes.length];
    world.setTimeOfDay(next);
    hud.toast(`SKY: ${next}`, 2.2);
  },
  interact,
  reset() {
    player.state.x = START.x;
    player.state.z = START.z;
    player.state.yaw = START.yaw;
    player.state.cameraYaw = 0.35;
    player.state.mounted = false;
    player.place();
  },
};
const input = createInput(canvas, player, hud, actions);
window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  player.camera.aspect = window.innerWidth / window.innerHeight;
  player.camera.updateProjectionMatrix();
});

let t = shot ? shot.time : 0;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) t += dt;
  if (shot) {
    hud.toggleMap(shot.map);
  } else {
    player.update(dt, input.keys);
    audio.update(player.state.speed, player.state.mounted);
    const found = collectNearbyShards(quest, world.shards, player.state.x, player.state.z);
    if (found.length > 0) {
      audio.shardChime();
      hud.toast(`TIDE SHARD RECOVERED  ${quest.shardsTaken.size} / ${world.shards.length}`, 2.4);
    }
    const seen = discoverNearbyLandmarks(quest, player.state.x, player.state.z);
    if (seen.length > 0) hud.toast(`LANDMARK DISCOVERED: ${seen[seen.length - 1].name.toUpperCase()}  (${quest.discovered.size} / 28)`, 3);
  }
  world.update(t, dt, quest, player.state);
  if (shot) player.setCamera(shot.camPos, shot.camTarget);
  hud.update(dt, quest, player.state, world.shards, nearestBeacon());
  if (shot?.prompt) {
    hud.dom.prompt.textContent = shot.prompt;
    hud.dom.prompt.classList.add('show');
  }
  renderer.render(world.scene, player.camera);
  requestAnimationFrame(frame);
}

window.__TIDEGLASS_READY__ = true;
window.__TIDEGLASS_QUEST_HEADER__ = questHeader;
requestAnimationFrame(frame);
