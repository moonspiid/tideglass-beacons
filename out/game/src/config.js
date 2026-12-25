// World constants, palette, islands, causeways, beacons and quest copy for Tideglass.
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

// The suggested cartographer route, used for in-world cairns, the map and guidance.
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
  brief: 'Relight every beacon around the Shattered Coast so the sea charts can be drawn again.',
  hint: 'Follow the amber cairns. Press E at a dark beacon to wake its lantern.',
};
