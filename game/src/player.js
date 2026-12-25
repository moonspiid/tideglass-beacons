// Character movement, hover-skiff riding, collision with the shoreline and follow camera.
import * as THREE from '../vendor/three.module.min.js';
import { WORLD, START } from './config.js';
import { heightAt, isWalkable } from './terrain.js';

export function createPlayer(world) {
  const state = {
    x: START.x,
    z: START.z,
    yaw: START.yaw,
    speed: 0,
    mounted: false,
    cameraYaw: 0.35,
    cameraPitch: 0.28,
    cameraDist: 26,
    walkPhase: 0,
    heading: START.yaw,
  };
  const camera = new THREE.PerspectiveCamera(58, 1280 / 480, 0.5, 2600);
  const lookTarget = new THREE.Vector3();

  function place() {
    const ground = heightAt(state.x, state.z);
    if (state.mounted) {
      const y = Math.max(1.2, ground + 1.1);
      world.skiff.position.set(state.x, y, state.z);
      world.skiff.rotation.y = state.yaw;
      world.explorer.root.visible = false;
    } else {
      world.explorer.root.position.set(state.x, Math.max(0.4, ground), state.z);
      world.explorer.root.rotation.y = state.yaw;
      world.skiff.position.set(state.x + 9, Math.max(1.2, heightAt(state.x + 9, state.z + 6) + 1.1), state.z + 6);
      world.skiff.rotation.y = state.yaw + 0.6;
      world.explorer.root.visible = true;
    }
  }
  place();

  function tryMove(nx, nz) {
    const bound = WORLD.half - 30;
    if (Math.abs(nx) > bound || Math.abs(nz) > bound) return false;
    if (!state.mounted && !isWalkable(nx, nz)) return false;
    state.x = nx;
    state.z = nz;
    return true;
  }

  function update(dt, keys) {
    const forward = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const strafe = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    const boost = keys.ShiftLeft || keys.ShiftRight;
    const maxSpeed = state.mounted ? (boost ? 58 : 34) : (boost ? 22 : 13);
    const accel = state.mounted ? 42 : 55;
    const target = forward * maxSpeed;
    state.speed += (target - state.speed) * Math.min(1, accel * dt * 0.12);
    if (Math.abs(state.speed) < 0.05) state.speed = 0;

    const yaw = state.cameraYaw;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    let vx = (fx * state.speed + rx * strafe * maxSpeed * 0.55) * dt;
    let vz = (fz * state.speed + rz * strafe * maxSpeed * 0.55) * dt;
    if (vx !== 0 || vz !== 0) {
      const moved = tryMove(state.x + vx, state.z + vz);
      if (!moved) {
        tryMove(state.x + vx, state.z);
        tryMove(state.x, state.z + vz);
      }
      const desired = Math.atan2(vx, vz);
      let diff = desired - state.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.yaw += diff * Math.min(1, dt * 9);
      state.heading = state.yaw;
      state.walkPhase += Math.hypot(vx, vz) * (state.mounted ? 0.1 : 0.65);
    }
    world.explorer.legs[0].rotation.x = Math.sin(state.walkPhase) * 0.55 * (Math.abs(state.speed) > 0.2 ? 1 : 0);
    world.explorer.legs[1].rotation.x = -Math.sin(state.walkPhase) * 0.55 * (Math.abs(state.speed) > 0.2 ? 1 : 0);
    place();
    updateCamera(dt, true);
  }

  function updateCamera(dt, smooth = true) {
    const dist = state.mounted ? 38 : 26;
    state.cameraDist += (dist - state.cameraDist) * Math.min(1, dt * 4);
    const ground = Math.max(0, heightAt(state.x, state.z));
    lookTarget.set(state.x, ground + (state.mounted ? 4.5 : 4.2), state.z);
    const h = Math.sin(state.cameraPitch) * state.cameraDist;
    const horiz = Math.cos(state.cameraPitch) * state.cameraDist;
    const desired = new THREE.Vector3(
      state.x + Math.sin(state.cameraYaw) * horiz,
      ground + 7 + h,
      state.z + Math.cos(state.cameraYaw) * horiz
    );
    if (smooth) camera.position.lerp(desired, Math.min(1, dt * 5));
    else camera.position.copy(desired);
    camera.lookAt(lookTarget);
  }

  function setCamera(pos, target) {
    camera.position.set(pos.x, pos.y, pos.z);
    lookTarget.set(target.x, target.y, target.z);
    camera.lookAt(lookTarget);
  }

  function toggleMount() {
    state.mounted = !state.mounted;
    if (state.mounted && !isWalkable(state.x, state.z)) {
      // boarding from a causeway or shore is always possible
    }
    place();
  }

  return { state, camera, place, update, updateCamera, setCamera, toggleMount };
}
