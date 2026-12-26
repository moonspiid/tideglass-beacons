// Pure quest-logic regression tests (no browser required): node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { BEACONS, LANDMARKS, START } from '../game/src/config.js';
import {
  createQuestState,
  litCount,
  lightBeacon,
  collectNearbyShards,
  discoverNearbyLandmarks,
  nearestUnlitBeacon,
  routeTarget,
  questHeader,
  ALL_LANDMARKS,
} from '../game/src/tasks.js';

test('the five beacons start dark and the nearest guides the route', () => {
  const q = createQuestState();
  assert.equal(litCount(q), 0);
  const near = nearestUnlitBeacon(q, START.x, START.z);
  assert.equal(near.beacon.id, 'harbor-light');
  assert.equal(routeTarget(q, START.x, START.z).name, 'Harbor Lighthouse');
});

test('a beacon only lights when approached, and completion follows the fifth', () => {
  const q = createQuestState();
  assert.equal(lightBeacon(q, 'harbor-light', 0, 0), false);
  for (const b of BEACONS) {
    assert.equal(lightBeacon(q, b.id, b.x + 5, b.z), true);
    assert.equal(lightBeacon(q, b.id, b.x, b.z), false);
  }
  assert.equal(litCount(q), 5);
  assert.equal(q.completed, true);
  assert.equal(nearestUnlitBeacon(q, 0, 0), null);
  assert.match(questHeader(q), /5 \/ 5 lit/);
});

test('shards are collected once within reach', () => {
  const q = createQuestState();
  const positions = [{ x: 10, z: 10 }, { x: 100, z: 100 }, { x: 12, z: 11 }];
  assert.deepEqual(collectNearbyShards(q, positions, 10, 10), [0, 2]);
  assert.deepEqual(collectNearbyShards(q, positions, 10, 10), []);
  assert.equal(q.shardsTaken.size, 2);
});

test('28 landmarks are discoverable once and tracked in the quest header', () => {
  const q = createQuestState();
  assert.equal(ALL_LANDMARKS.length, 28);
  const found = discoverNearbyLandmarks(q, LANDMARKS[0].x, LANDMARKS[0].z, 40);
  assert.ok(found.length > 0);
  assert.deepEqual(discoverNearbyLandmarks(q, LANDMARKS[0].x, LANDMARKS[0].z, 40), []);
  assert.match(questHeader(q), /28 landmarks/);
});
