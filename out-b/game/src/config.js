// World constants, palette, islands, causeways, beacons, secondary landmarks and quest copy.
export const WORLD = {
  size: 1200,
  half: 600,
  sea: 0,
  grid: 150,
  seed: 918273,
};

export const PALETTE = {
  sand: 0xe8d2a2,
  grass: 0x6fa26b,
  highland: 0x9d8a67,
  cliff: 0xc77a56,
  ash: 0x6c6670,
  stone: 0xe6dfd0,
  darkStone: 0x53545a,
  waterDeep: 0x11607a,
  waterShallow: 0x2ba3a8,
  cyan: 0x5ef0ff,
  amber: 0xffb347,
  ember: 0xff6b35,
  wood: 0x7a4c34,
  leaf: 0x2f6b52,
};

export const ISLANDS = [
  { id: 'harbor', x: 0, z: 0, rx: 165, rz: 145, peak: 36, tint: 0 },
  { id: 'lantern', x: -280, z: -200, rx: 128, rz: 118, peak: 48, tint: 1 },
  { id: 'forge', x: 255, z: -225, rx: 145, rz: 132, peak: 64, tint: 2 },
  { id: 'observatory', x: -265, z: 245, rx: 138, rz: 128, peak: 52, tint: 1 },
  { id: 'temple', x: 275, z: 235, rx: 130, rz: 120, peak: 44, tint: 0 },
  { id: 'spire', x: 5, z: -410, rx: 118, rz: 108, peak: 72, tint: 2 },
];

// Stone causeways joining the six islands; the same segments drive terrain, roads and the map.
export const CAUSEWAYS = [
  ['harbor', 'lantern'],
  ['harbor', 'forge'],
  ['harbor', 'observatory'],
  ['harbor', 'temple'],
  ['lantern', 'spire'],
  ['forge', 'spire'],
  ['lantern', 'observatory'],
  ['forge', 'temple'],
  ['observatory', 'temple'],
];

export const BEACONS = [
  { id: 'harbor-light', name: 'Harbor Lighthouse', x: 38, z: -42, kind: 'lighthouse', glow: 0x63f2ff, label: 'HARBOR LIGHT' },
  { id: 'lantern-spire', name: 'Lantern Crystal Spire', x: -292, z: -214, kind: 'spire', glow: 0x7cf0ff, label: 'CRYSTAL SPIRE' },
  { id: 'forge-caldera', name: 'Ember Forge Caldera', x: 268, z: -240, kind: 'forge', glow: 0xff8a3d, label: 'EMBER FORGE' },
  { id: 'sky-observatory', name: 'Sky Observatory', x: -278, z: 258, kind: 'observatory', glow: 0xffe08a, label: 'OBSERVATORY' },
  { id: 'tide-temple', name: 'Tideglass Temple', x: 288, z: 248, kind: 'temple', glow: 0x6ef7c8, label: 'TIDE TEMPLE' },
];

// 23 secondary landmarks: arches, watchtowers, windmills, stone rings, springs and wrecks.
// Together with the 5 great beacons they form 28 named, discoverable landmarks.
export const LANDMARKS = [
  { id: 'harbor-gate', name: 'Saltwind Arch', x: -35, z: 25, kind: 'arch' },
  { id: 'harbor-watch', name: 'Harbor Watchtower', x: -88, z: -18, kind: 'watchtower' },
  { id: 'harbor-windmill', name: 'Sailmill Ridge', x: 95, z: 55, kind: 'windmill' },
  { id: 'harbor-wreck', name: 'The Pale Wreck', x: 12, z: 118, kind: 'wreck' },
  { id: 'harbor-stones', name: 'Cartographer Stones', x: -60, z: 95, kind: 'stones' },
  { id: 'lantern-arch', name: 'Glasswind Arch', x: -225, z: -145, kind: 'arch' },
  { id: 'lantern-watch', name: 'North Watchtower', x: -340, z: -240, kind: 'watchtower' },
  { id: 'lantern-springs', name: 'Opal Springs', x: -245, z: -265, kind: 'springs' },
  { id: 'lantern-windmill', name: 'Lantern Sailmill', x: -315, z: -160, kind: 'windmill' },
  { id: 'forge-arch', name: 'Cinder Arch', x: 195, z: -175, kind: 'arch' },
  { id: 'forge-watch', name: 'Ember Watchtower', x: 320, z: -180, kind: 'watchtower' },
  { id: 'forge-stones', name: 'Basalt Ring', x: 225, z: -295, kind: 'stones' },
  { id: 'forge-kiln', name: 'Old Glass Kiln', x: 305, z: -270, kind: 'kiln' },
  { id: 'sky-arch', name: 'Meridian Arch', x: -205, z: 200, kind: 'arch' },
  { id: 'sky-watch', name: 'Starling Watchtower', x: -330, z: 280, kind: 'watchtower' },
  { id: 'sky-springs', name: 'Moonwell Basin', x: -235, z: 300, kind: 'springs' },
  { id: 'temple-arch', name: 'Coral Gate', x: 215, z: 195, kind: 'arch' },
  { id: 'temple-stones', name: 'Tidewatch Ring', x: 335, z: 200, kind: 'stones' },
  { id: 'temple-windmill', name: 'Temple Sailmill', x: 315, z: 285, kind: 'windmill' },
  { id: 'spire-stones', name: 'Echo Ring', x: -55, z: -370, kind: 'stones' },
  { id: 'spire-arch', name: 'Crystal Gate', x: 60, z: -370, kind: 'arch' },
  { id: 'spire-springs', name: 'Prism Pool', x: -65, z: -450, kind: 'springs' },
  { id: 'harbor-beacon-post', name: 'Harbor Signal Post', x: -125, z: 60, kind: 'watchtower' },
];

export const REGIONS = [
  { name: 'HARBOR ISLE', x: -35, z: 160 },
  { name: 'LANTERN ISLE', x: -370, z: -70 },
  { name: 'EMBER ISLE', x: 370, z: -95 },
  { name: 'SKY ISLE', x: -365, z: 395 },
  { name: 'TEMPLE ISLE', x: 375, z: 375 },
  { name: 'CRYSTAL ISLE', x: 105, z: -350 },
];

// The cartographer route, used for in-world glowing cairns, the route ribbon and the map.
export const ROUTE = [
  { x: 0, z: 65 },
  { x: 38, z: -42 },
  { x: -90, z: -105 },
  { x: -215, z: -160 },
  { x: -292, z: -214 },
  { x: -160, z: -320 },
  { x: 5, z: -410 },
  { x: 160, z: -325 },
  { x: 268, z: -240 },
  { x: 140, z: -110 },
  { x: 275, z: 235 },
  { x: 10, z: 285 },
  { x: -278, z: 258 },
  { x: -135, z: 130 },
  { x: 0, z: 65 },
];

export const START = { x: 0, z: 85, yaw: 0.2 };
export const QUEST = {
  title: 'THE FIVE TIDE BEACONS',
  subtitle: '6 ISLANDS · 9 CAUSEWAYS · 28 LANDMARKS · 36 SHARDS',
  brief: 'Relight every beacon around the Shattered Coast so the sea charts can be drawn again.',
  hint: 'Follow the amber cairns. Press E at a dark beacon to wake its lantern.',
  shard_count: 36,
};
