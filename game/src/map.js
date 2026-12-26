// Exact cartographic renderer: the drawn map uses the same heightAt as the 3D terrain.
import { WORLD, ISLANDS, CAUSEWAYS, BEACONS, LANDMARKS, REGIONS, ROUTE } from './config.js';
import { heightAt } from './terrain.js';

function hex(n) {
  return '#' + n.toString(16).padStart(6, '0');
}

function drawTerrain(ctx, size, stepPx = 4) {
  const w = size / stepPx;
  const cell = WORLD.size / w;
  for (let iy = 0; iy < w; iy++) {
    for (let ix = 0; ix < w; ix++) {
      const x = -WORLD.half + (ix + 0.5) * cell;
      const z = -WORLD.half + (iy + 0.5) * cell;
      const h = heightAt(x, z);
      if (h <= 0.25) {
        ctx.fillStyle = h > -2 ? '#1e8ba3' : h > -6 ? '#14738e' : '#0e5570';
      } else if (h < 4) ctx.fillStyle = '#e8d2a2';
      else if (h < 14) ctx.fillStyle = '#8cb581';
      else if (h < 28) ctx.fillStyle = '#6e9b6b';
      else if (h < 44) ctx.fillStyle = '#b98862';
      else ctx.fillStyle = '#8a7a74';
      ctx.fillRect(ix * stepPx, iy * stepPx, stepPx + 1, stepPx + 1);
    }
  }
  // Coastline contour at sea level + ridge contours
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(255, 245, 210, 0.75)';
  for (let iy = 0; iy < w; iy++) {
    for (let ix = 0; ix < w; ix++) {
      const x = -WORLD.half + (ix + 0.5) * cell;
      const z = -WORLD.half + (iy + 0.5) * cell;
      const h = heightAt(x, z);
      const e = heightAt(x + cell, z);
      const s = heightAt(x, z + cell);
      if ((h > 0.25) !== (e > 0.25) || (h > 0.25) !== (s > 0.25)) {
        ctx.fillStyle = '#f8e4b0';
        ctx.fillRect(ix * stepPx, iy * stepPx, stepPx, stepPx);
      } else if (Math.floor(h / 12) !== Math.floor(e / 12) || Math.floor(h / 12) !== Math.floor(s / 12)) {
        ctx.fillStyle = 'rgba(70, 52, 38, 0.35)';
        ctx.fillRect(ix * stepPx, iy * stepPx, stepPx, stepPx);
      }
    }
  }
}

export function worldToMap(x, z, size) {
  return { u: ((x + WORLD.half) / WORLD.size) * size, v: ((z + WORLD.half) / WORLD.size) * size };
}

function drawCauseways(ctx, size, color, width) {
  const byId = Object.fromEntries(ISLANDS.map((i) => [i.id, i]));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  for (const [a, b] of CAUSEWAYS) {
    const p = byId[a];
    const q = byId[b];
    const p1 = worldToMap(p.x, p.z, size);
    const p2 = worldToMap(q.x, q.z, size);
    ctx.beginPath();
    ctx.moveTo(p1.u, p1.v);
    ctx.lineTo(p2.u, p2.v);
    ctx.stroke();
  }
}

function drawRoute(ctx, size, lineWidth = 3) {
  ctx.save();
  ctx.strokeStyle = '#ffb347';
  ctx.lineWidth = lineWidth;
  ctx.setLineDash([9, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ROUTE.forEach((p, i) => {
    const { u, v } = worldToMap(p.x, p.z, size);
    if (i === 0) ctx.moveTo(u, v);
    else ctx.lineTo(u, v);
  });
  ctx.stroke();
  ctx.restore();
}

function drawBeacons(ctx, size, state, big) {
  for (const b of BEACONS) {
    const { u, v } = worldToMap(b.x, b.z, size);
    const lit = state.lit[b.id];
    const r = big ? 9 : 4;
    ctx.save();
    ctx.beginPath();
    ctx.arc(u, v, r + (lit ? 5 : 2), 0, Math.PI * 2);
    ctx.fillStyle = lit ? 'rgba(110,250,255,0.35)' : 'rgba(255,179,71,0.22)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(u, v - r);
    ctx.lineTo(u + r, v);
    ctx.lineTo(u, v + r);
    ctx.lineTo(u - r, v);
    ctx.closePath();
    ctx.fillStyle = lit ? hex(b.glow) : '#253845';
    ctx.fill();
    ctx.lineWidth = big ? 2.4 : 1.4;
    ctx.strokeStyle = lit ? '#ffffff' : '#ffb347';
    ctx.stroke();
    if (big) {
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0b2230';
      ctx.fillText(b.label, u + 1, v + 25);
      ctx.fillStyle = '#fff6dc';
      ctx.fillText(b.label, u, v + 24);
    }
    ctx.restore();
  }
}

function drawSecondaryLandmarks(ctx, size, state, big) {
  for (const lm of LANDMARKS) {
    const { u, v } = worldToMap(lm.x, lm.z, size);
    const seen = state.discovered.has(lm.id);
    const r = big ? 3.4 : 1.6;
    ctx.fillStyle = seen ? '#7df6ff' : '#ffeed0';
    ctx.fillRect(u - r, v - r, r * 2, r * 2);
    ctx.strokeStyle = '#173b4d';
    ctx.lineWidth = big ? 1 : 0.6;
    ctx.strokeRect(u - r, v - r, r * 2, r * 2);
  }
}

function drawRegions(ctx, size) {
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  for (const reg of REGIONS) {
    const { u, v } = worldToMap(reg.x, reg.z, size);
    ctx.fillStyle = 'rgba(7, 28, 38, 0.85)';
    ctx.fillText(reg.name, u + 1, v + 1);
    ctx.fillStyle = '#ffe29c';
    ctx.fillText(reg.name, u, v);
  }
}

function drawPlayer(ctx, size, player, big) {
  const { u, v } = worldToMap(player.x, player.z, size);
  const r = big ? 11 : 6;
  ctx.save();
  ctx.translate(u, v);
  ctx.rotate(-player.yaw);
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.72, r * 0.8);
  ctx.lineTo(0, r * 0.42);
  ctx.lineTo(-r * 0.72, r * 0.8);
  ctx.closePath();
  ctx.fillStyle = '#ff5d42';
  ctx.fill();
  ctx.lineWidth = big ? 2 : 1.2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.restore();
}

export function drawMinimap(canvas, state, player, shards) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  drawTerrain(ctx, size, 5);
  drawCauseways(ctx, size, '#d9cfb7', 5);
  drawRoute(ctx, size, 2);
  for (let i = 0; i < shards.length; i++) {
    if (state.shardsTaken.has(i)) continue;
    const s = shards[i];
    const { u, v } = worldToMap(s.x, s.z, size);
    ctx.fillStyle = '#7df6ff';
    ctx.fillRect(u - 1.5, v - 1.5, 3, 3);
  }
  drawSecondaryLandmarks(ctx, size, state, false);
  drawBeacons(ctx, size, state, false);
  drawPlayer(ctx, size, player, false);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);
}

export function drawFullMap(canvas, state, player, shards) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b2b3a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const mapSize = Math.min(canvas.width - 24, canvas.height - 24);
  const ox = 12;
  const oy = (canvas.height - mapSize) / 2;
  ctx.save();
  ctx.translate(ox, oy);
  drawTerrain(ctx, mapSize, 3);
  drawCauseways(ctx, mapSize, '#e4d9be', 7);
  drawRoute(ctx, mapSize, 3);
  for (let i = 0; i < shards.length; i++) {
    if (state.shardsTaken.has(i)) continue;
    const s = shards[i];
    const { u, v } = worldToMap(s.x, s.z, mapSize);
    ctx.fillStyle = '#7df6ff';
    ctx.beginPath();
    ctx.arc(u, v, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Chart grid and scale bar
  ctx.strokeStyle = 'rgba(255, 236, 190, 0.14)';
  ctx.lineWidth = 1;
  for (let g = 1; g < 6; g++) {
    const p = (mapSize * g) / 6;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, mapSize); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(mapSize, p); ctx.stroke();
  }
  drawRegions(ctx, mapSize);
  drawSecondaryLandmarks(ctx, mapSize, state, true);
  drawBeacons(ctx, mapSize, state, true);
  drawPlayer(ctx, mapSize, player, true);
  ctx.strokeStyle = '#ffe29c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(14, mapSize - 16); ctx.lineTo(94, mapSize - 16); ctx.stroke();
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffe29c';
  ctx.fillText('250 m', 54, mapSize - 21);
  // Compass rose
  const cx = mapSize - 36;
  const cy = 36;
  ctx.strokeStyle = 'rgba(255,246,220,0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff6dc';
  ctx.fillText('N', cx, cy - 22);
  ctx.beginPath();
  ctx.moveTo(cx, cy - 14);
  ctx.lineTo(cx + 4, cy + 6);
  ctx.lineTo(cx - 4, cy + 6);
  ctx.closePath();
  ctx.fillStyle = '#ffb347';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, mapSize - 3, mapSize - 3);
  ctx.restore();
}
