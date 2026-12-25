// Pure quest state for Tideglass: beacon lighting, shard collection and route guidance.
import { BEACONS, ROUTE, QUEST } from './config.js';

export function createQuestState() {
  return {
    lit: Object.fromEntries(BEACONS.map((b) => [b.id, false])),
    shardsTaken: new Set(),
    visited: new Set(['harbor']),
    completed: false,
    events: [],
  };
}

export function litCount(state) {
  return BEACONS.reduce((n, b) => n + (state.lit[b.id] ? 1 : 0), 0);
}

export function nearestUnlitBeacon(state, x, z) {
  let best = null;
  let bestD = Infinity;
  for (const b of BEACONS) {
    if (state.lit[b.id]) continue;
    const d = Math.hypot(b.x - x, b.z - z);
    if (d < bestD) {
      bestD = d;
      best = b;
    }
  }
  return best ? { beacon: best, distance: bestD } : null;
}

export function canLightBeacon(state, beaconId, x, z) {
  const b = BEACONS.find((item) => item.id === beaconId);
  if (!b || state.lit[beaconId]) return false;
  return Math.hypot(b.x - x, b.z - z) < 22;
}

export function lightBeacon(state, beaconId, x, z) {
  if (!canLightBeacon(state, beaconId, x, z)) return false;
  state.lit[beaconId] = true;
  state.events.push({ type: 'beacon', id: beaconId });
  if (litCount(state) === BEACONS.length) state.completed = true;
  return true;
}

export function collectNearbyShards(state, positions, x, z, radius = 6.5) {
  const found = [];
  positions.forEach((p, index) => {
    if (state.shardsTaken.has(index)) return;
    if (Math.hypot(p.x - x, p.z - z) <= radius) {
      state.shardsTaken.add(index);
      state.events.push({ type: 'shard', index });
      found.push(index);
    }
  });
  return found;
}

export function routeTarget(state, x, z) {
  const next = nearestUnlitBeacon(state, x, z);
  if (!next) return { x: ROUTE[0].x, z: ROUTE[0].z, name: 'Harbor of Tideglass', distance: Math.hypot(ROUTE[0].x - x, ROUTE[0].z - z) };
  return { x: next.beacon.x, z: next.beacon.z, name: next.beacon.name, distance: next.distance };
}

export function questHeader(state) {
  return `${QUEST.title} — ${litCount(state)} / ${BEACONS.length} lit, ${state.shardsTaken.size} / 12 shards`;
}
