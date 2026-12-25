// Deterministic photo-mode presets used to capture genuine in-game screenshots.
import { heightAt } from './terrain.js';
import { BEACONS } from './config.js';

function setOnFoot(player, x, z, yaw) {
  player.state.mounted = false;
  player.state.x = x;
  player.state.z = z;
  player.state.yaw = yaw;
  player.state.heading = yaw;
  player.state.speed = 0;
  player.place();
}

function setMounted(player, x, z, yaw) {
  player.state.mounted = true;
  player.state.x = x;
  player.state.z = z;
  player.state.yaw = yaw;
  player.state.heading = yaw;
  player.state.speed = 24;
  player.place();
}

export function applyShot(index, world, player, quest) {
  const q = Math.max(1, Math.min(4, index));
  // Start from a clean quest state, then light the beacons each tableau has already reached.
  for (const b of BEACONS) {
    quest.lit[b.id] = false;
    world.beacons.find((x) => x.id === b.id).lit = false;
    world.beacons.find((x) => x.id === b.id).lampMat.emissiveIntensity = 0.08;
    world.beacons.find((x) => x.id === b.id).beamMat.opacity = 0;
    world.beacons.find((x) => x.id === b.id).light.intensity = 0;
  }
  quest.shardsTaken.clear();
  quest.completed = false;

  if (q === 1) {
    setOnFoot(player, 38, -22, 0);
    player.setCamera({ x: 92, y: 42, z: 66 }, { x: 34, y: 18, z: -52 });
    return { map: false, prompt: 'E · LIGHT HARBOR LIGHTHOUSE', time: 3.2, camPos: { x: 92, y: 42, z: 66 }, camTarget: { x: 34, y: 18, z: -52 } };
  }
  if (q === 2) {
    setOnFoot(player, 38, -22, 0);
    light('harbor-light', world, quest);
    for (const i of [0, 1, 2, 3]) quest.shardsTaken.add(i);
    player.setCamera({ x: 92, y: 42, z: 66 }, { x: 34, y: 18, z: -52 });
    return { map: true, prompt: null, time: 6.4, camPos: { x: 92, y: 42, z: 66 }, camTarget: { x: 34, y: 18, z: -52 } };
  }
  if (q === 3) {
    setOnFoot(player, -278, -188, 0.4);
    light('harbor-light', world, quest);
    for (const i of [0, 1, 4, 7]) quest.shardsTaken.add(i);
    player.setCamera({ x: -244, y: 34, z: -132 }, { x: -292, y: 24, z: -214 });
    return { map: false, prompt: 'E · LIGHT LANTERN CRYSTAL SPIRE', time: 9.1, camPos: { x: -244, y: 34, z: -132 }, camTarget: { x: -292, y: 24, z: -214 } };
  }
  setMounted(player, 142, -112, 2.55);
  light('harbor-light', world, quest);
  light('lantern-spire', world, quest);
  light('sky-observatory', world, quest);
  for (const i of [0, 1, 2, 3, 5, 6, 9]) quest.shardsTaken.add(i);
  const gy = Math.max(1.2, heightAt(player.state.x, player.state.z) + 1.1);
  world.skiff.position.set(player.state.x, gy, player.state.z);
  world.skiff.rotation.y = player.state.yaw;
  player.setCamera({ x: 78, y: 44, z: -18 }, { x: 245, y: 18, z: -225 });
  return { map: false, prompt: null, time: 12.7, camPos: { x: 78, y: 44, z: -18 }, camTarget: { x: 245, y: 18, z: -225 } };
}

function light(id, world, quest) {
  quest.lit[id] = true;
  const b = world.beacons.find((x) => x.id === id);
  b.lit = true;
  b.lampMat.emissiveIntensity = 1.6;
  b.beamMat.opacity = 0.24;
  b.light.intensity = 2.6;
}
