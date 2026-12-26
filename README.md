# TIDEGLASS — The Beacon Cartographer

[![make.fun badge](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun rank](https://make.fun/badge/best-open-world-game-20261224-0000/moonspiid/tideglass-beacons/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![make.fun reward](https://make.fun/badge/best-open-world-game-20261224-0000/moonspiid/tideglass-beacons/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

An original offline open-world exploration game for desktop browsers. Six islands, nine stone causeways, 28 named landmarks, five dark Tide Beacons and 36 recoverable tide shards form a dense world you can cross on foot or aboard a hover-skiff.

**One-sentence idea:** follow the glowing amber route across 6 islands, discover 28 landmarks and relight all five Tide Beacons so the sea charts can be drawn again.

## Features

- **Exact cartography:** the drawn chart and minimap use the very same analytic heightfield as the 3D terrain — coastline, contour bands, causeways, route, beacon status, shards and your live position always match the world.
- **28 discoverable landmarks:** five great beacon towers (Lighthouse, Crystal Spire, Ember Forge, Sky Observatory, Tideglass Temple) plus 23 arches, watchtowers, windmills, standing-stone rings, hot springs, kilns and wrecks, with a live discovery counter. Harbor Lighthouse, Lantern Crystal Spire, Ember Forge Caldera, Sky Observatory and Tideglass Temple, each with its own architecture, colour and activation beam.
- **Two ways to travel:** walk the islands and causeways (WASD, Shift to sprint) or press `V` to board the hover-skiff and glide freely over sea and land.
- **Navigation with weight:** camera-relative movement, acceleration, shoreline collision, smooth follow camera with mouse-drag orbit, floating amber cairns and a live objective distance.
- **Systems that reward exploring:** relight beacons with `E`, collect 36 tide shards, discover 28 named landmarks, speak to the Harbor Keeper, track all 5 objectives and finish with a charted-coast celebration.
- **Procedural everything:** terrain, trees, rocks, villages, clouds, water texture and WebAudio wind/chimes are generated from fixed seeds; zero network requests.
- **Deterministic build:** `main.ts` copies `game/` and `screenshots/` and writes `dossier.json` byte-for-byte reproducibly.

## Controls

| Key | Action |
| --- | --- |
| `W A S D` | Move (camera-relative) |
| `Shift` | Sprint / boost |
| `V` | Board or disembark the hover-skiff |
| `E` | Light a beacon / speak to the keeper |
| `M` | Toggle the full cartographer's chart |
| `R` | Return to the harbor start |
| Mouse drag / wheel | Orbit and tilt the camera |

## Architecture

```
game/index.html          HUD markup and module entry
game/styles.css          High-contrast wide-screen HUD and chart layout
game/vendor/three.module.min.js   Vendored Three.js (offline)
game/src/config.js       World constants, islands, causeways, beacons, route, quest copy
game/src/random.js       Seeded PRNG and smooth value noise
game/src/terrain.js      Analytic heightAt(), meshes, sea, stone causeways
game/src/landmarks.js    Five beacon towers, villages, instanced vegetation, route cairns
game/src/characters.js   Explorer, hover-skiff, keeper, tide shards
game/src/world.js        Scene, lighting, sky, clouds, animated water
game/src/player.js       Movement physics, shoreline collision, follow camera
game/src/tasks.js        Pure quest state (beacons, shards, guidance)
game/src/map.js          Exact top-down chart and minimap renderer
game/src/hud.js          HUD, checklist, compass, prompts, notifications
game/src/input.js        Keyboard and mouse controls
game/src/audio.js        Procedural WebAudio ambience and chimes
game/src/shots.js        Deterministic photo-mode presets (?shot=1..4)
game/src/main.js         Bootstrap and animation loop
main.ts                  make.fun entrypoint (copies game/ + screenshots/, writes dossier.json)
vendor/makefun-game.ts   Official kit dossier library (unchanged)
tools/                   CDP screenshot capture, determinism test
tests/tasks.test.mjs     Pure quest-logic regression tests
```

## Run locally

```bash
node serve.ts 8080
# open http://127.0.0.1:8080
```

Screenshot photo-mode: `http://127.0.0.1:8080/?shot=1` (1: cover vista, 2: full chart, 3: on foot at the Crystal Spire, 4: hover-skiff crossing).

```bash
node --test tests/tasks.test.mjs       # quest logic
node tools/shots.mjs                   # 4 real Chrome CDP captures
node tools/test-build.mjs              # two byte-identical dossier runs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Technologies

Three.js (vendored ESM), native ES modules, HTML5 Canvas 2D chart, WebAudio, Node 22 for tests and packaging. No build step, no external assets, no network requests.

## License

MIT — see [LICENSE](LICENSE).
