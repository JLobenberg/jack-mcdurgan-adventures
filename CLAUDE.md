# The Adventures of Jack McDurgan

Browser-based top-down action-adventure RPG. Comedic fantasy; Zelda-style exploration,
real-time combat later. GBA-era pixel look first, optional cartoony 3D upgrade later.

- Repo: https://github.com/JLobenberg/jack-mcdurgan-adventures (public)
- Live site (GitHub Pages, serves `main`): https://jlobenberg.github.io/jack-mcdurgan-adventures/

## Working rules (same as Starship Patrol)
- Work from this repo. Push tested edits straight to `main` so the live site stays current. No PRs unless asked.
- Run `npm test` before every push. Do not push with failing tests.
- No build step: GitHub Pages serves the files as they are. Use relative paths only (the site lives under a sub-path).
- Three.js is vendored in `vendor/` (r187, MIT). Do not switch to a CDN without asking.
- Don't add combat, enemies, dialogue, inventory or quests until asked. Current scope is the greybox.

## Architecture (the one rule that matters)
Simulation is separate from rendering so the renderer can be swapped (2D sprites -> 3D) without touching game logic.

```
input/keyboard.js --intent--> sim.step(state, intent, FIXED_DT) --> state
                                   sim.snapshot(state) --> render.draw(snapshot, alpha, frameDt)
```
- `src/sim/`   state, movement, collision, fixed-timestep accumulator, snapshot. NO Three.js, NO DOM. `step()` is the only mutator.
- `src/input/` keys -> `{ moveX, moveY }` intent. Knows nothing about sim or render.
- `src/render/` the only place Three.js is imported. Reads snapshots only; never mutates sim state.
- `src/data/`  rooms as plain JS modules (`export default {...}`), not JSON (JSON imports aren't portable in browsers).
- `src/main.js` the only file that imports all three layers.
- `test/sim.test.js` headless tests, including a check that sim/input never import Three.js or touch the DOM.

## Conventions
- Sim axes: +x east, +y south. Renderer maps sim (x, y) -> three (x, 0, z = y). Screen-up = north = -y.
- World units: 1 unit = 1 tile = 16 px. Speeds are units/second. Fixed tick = 1/60 s.
- Obstacles are AABBs given by centre (x, y) + size (w, h). Player is a circle (radius 0.4).
- Camera: orthographic three-quarter view (45° pitch, GBA-Zelda style), 15x10 ground units visible (240x160 internal px), scaled by whole numbers with nearest-neighbour filtering. Ground is 16 px/unit in both axes; heights are foreshortened. `?view=topdown` shows the old straight-down camera. Characters will be upright billboard sprites, 4 facing directions.
- Facing is a unit vector in sim state and persists when idle (needed later for tankard swings).

## Decisions
- Camera: tilted three-quarter view chosen over straight-down and isometric (Dec 2026). Sprite spec: `docs/SPRITE_SPEC.md`. Environment/prop/building/layering spec: `docs/ENVIRONMENT_SPEC.md` (collision footprints come from asset manifests, not from the art).
- Art is generated outside this repo (ChatGPT) and cleaned up by the user; code and integration happen in Claude Code.

## Status
**v0.1 greybox done:** one room (`clearing_01`), Jack drawn from `assets/sprites/jack.png` (billboard sprite, 4 facing rows, idle + 4-frame walk; animation state lives in `src/render/anim.js`, not the sim; the box is the fallback and the `?view=topdown` view), 8-direction
movement (diagonals normalised), circle-vs-AABB collision with sliding, smooth follow camera, fixed timestep.

## Next ideas (not started; ask first)
- Tilesets and props from `docs/ENVIRONMENT_SPEC.md`; switch to y-sorted sprites (needed once props are sprites, not 3D boxes)
- Room transitions / multiple rooms
- Tankard swing (uses facing), then enemies and combat
