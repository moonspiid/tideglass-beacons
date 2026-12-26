// HUD updates: beacon checklist, compass, interaction prompt, notifications and chart drawing.
import { BEACONS, LANDMARKS } from './config.js';
import { litCount, routeTarget, ALL_LANDMARKS } from './tasks.js';
import { drawMinimap, drawFullMap } from './map.js';

export function createHud(world) {
  const el = (id) => document.getElementById(id);
  const dom = {
    count: el('count'),
    targetName: el('target-name'),
    targetDist: el('target-dist'),
    checklist: el('checklist'),
    mapChecklist: el('map-checklist'),
    shardCount: el('shard-count'),
    landmarkCount: el('landmark-count'),
    compass: el('compass-text'),
    mode: el('mode'),
    prompt: el('prompt'),
    toast: el('toast'),
    minimap: el('minimap'),
    fullmap: el('fullmap'),
    overlay: el('map-overlay'),
  };
  for (const container of [dom.checklist, dom.mapChecklist]) {
    for (const b of BEACONS) {
      const div = document.createElement('div');
      div.className = 'chip';
      div.dataset.beacon = b.id;
      div.textContent = b.label;
      container.appendChild(div);
    }
  }
  let toastTimer = 0;

  function toast(text, seconds = 3) {
    dom.toast.textContent = text;
    dom.toast.classList.add('show');
    toastTimer = seconds;
  }

  function update(dt, state, player, shards, nearBeacon) {
    const n = litCount(state);
    dom.count.textContent = `${n} / ${BEACONS.length}`;
    dom.shardCount.textContent = `${state.shardsTaken.size} / ${shards.length}`;
    dom.landmarkCount.textContent = `${state.discovered.size} / ${ALL_LANDMARKS.length}`;
    const target = routeTarget(state, player.x, player.z);
    dom.targetName.textContent = target.name.toUpperCase();
    dom.targetDist.textContent = `${Math.round(target.distance)} m`;
    dom.mode.textContent = (player.mounted ? `HOVER-SKIFF ${Math.round(Math.abs(player.speed) * 1.7)} KN · V DISEMBARK` : 'ON FOOT · V BOARD SKIFF') + ` · ${world.timeOfDay}`;
    const deg = ((Math.round((player.yaw * 180) / Math.PI) % 360) + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    dom.compass.textContent = `${dirs[Math.round(deg / 45) % 8]} ${String(deg).padStart(3, '0')}°`;
    for (const b of BEACONS) {
      const lit = state.lit[b.id];
      for (const div of document.querySelectorAll(`[data-beacon="${b.id}"]`)) div.classList.toggle('lit', lit);
    }
    if (nearBeacon) {
      dom.prompt.textContent = `E · LIGHT ${nearBeacon.name.toUpperCase()}`;
      dom.prompt.classList.add('show');
    } else {
      const keeperDist = Math.hypot(player.x - world.keeper.root.position.x, player.z - world.keeper.root.position.z);
      if (keeperDist < 16 && !state.spokeKeeper) {
        dom.prompt.textContent = 'E · SPEAK TO THE HARBOR KEEPER';
        dom.prompt.classList.add('show');
      } else dom.prompt.classList.remove('show');
    }
    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) dom.toast.classList.remove('show');
    }
    drawMinimap(dom.minimap, state, player, shards);
    if (!dom.overlay.classList.contains('hidden')) drawFullMap(dom.fullmap, state, player, shards);
  }

  function toggleMap(force) {
    const show = force ?? dom.overlay.classList.contains('hidden');
    dom.overlay.classList.toggle('hidden', !show);
    if (show) drawFullMap(dom.fullmap, window.__TIDEGLASS_STATE__, window.__TIDEGLASS_PLAYER__, window.__TIDEGLASS_SHARDS__);
  }

  return { dom, update, toast, toggleMap };
}
