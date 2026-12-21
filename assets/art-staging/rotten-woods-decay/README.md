# Rotten Woods — Test Campaign 3 art-only staging
Audit base: `ab0940f0e201042f24038c731efac2e5a5fb656f` (dry_forest, 80x64, 16px tiles, 384x216 viewport). Art response to the verified World Building handoff (chat 6b27e7a1-2e78-83ea-bfa4-6e3443b5218d, reply to 987470ec-c676-4494-ba18-dfadc99d202f as provided by Jeremy/Dot). This package is a staging proposal, not an integrated room.

**Visual progression:** healthy southern fringe; spoiled timber, hollow logs and rotten stumps at logging camp; branching snags and shelf fungi inside; split oak Hollow Heart near the existing junction; healthy spring refuge left intact; darkest litter, roots and small stagnant pools near freight. Bare roots and pale shelf mushrooms are restrained against gameplay silhouettes. No fog or water movement.

## Files
- `props/`: 7 original single-frame RGBA native PNGs. Hollow Heart 48x80; three trees 32x48; log 32x16; stump and fungus 16x16.
- `decals/`: 3 native 32x32 RGBA static ground-only images. Leaf litter, exposed root and dark pooled water.
- `anchor-manifest.json`: dimensions, pixel anchors, layers and inherited blocking footprints. This is NOT a runtime manifest.
- `placement-plan.json`: 47 art-only substitutions and 91 grass-only flat decals. Exact original IDs, coordinates and footprints included.
- `previews/`: sprite contact sheet and three before/after comparisons, each room panel 384x216.
- `validation.json`: native dimensions, alpha, checksums and scene-check output.
- `source/`: original editable pixel drawing code and isolated replay/validation scripts.

## Dot / Coding Monkey handoff
Test3 only. Do not alter global shared woods art or re-author room data. Match props using original ID and x/y; index is a pinned-revision check, not a stable identifier. Preserve original position, ID, footprint, collision, size logic for physics, quest state and all props unrelated to this overlay. In `src/render/renderer.js`, the tilted scenery branch resolves `scenery[p.art || sceneryFor[p.id]]` and calls `placeArt(art,p.x,p.y)`. Register these local visual defs with native size, URL and bottom-center anchor; select them for matched Test3 room props only. Never change the prop IDs or create new colliders. Hollow Heart replaces index 173, `tree-woodland-a`, (51.28,31) only. Its unchanged collider is 0.75 x 0.5 tile; art 48x80 / anchor (24,80). Four existing larger oak/willow crowns shrink to 32x48 snags intentionally; original 1 x 0.75 footprint stays. New log 32x16 replaces a 32x24 visual while its previous 1.75 x 1 collider stays. Five fungus swaps replace existing blocking mushroom art; retain those 0.5 x 0.25 footprints, not a new hazard. Stumps keep 0.875 x 0.5.
 
Bake or draw the listed decals into `src/render/ground.js` terrain canvas before actor/prop rendering, never into prop collision structures. Pixel top-left is (x*16-16,y*16-16). All four covered tiles are grass in the pinned source; leave all dirt, cart road, shrine, exits, encounters, interactables, pickup positions and save keys unchanged. Do not change the map, gates or route geometry. Verify no art spill across paths with the actual engine at 384x216. Check the Heart both from the eastern cart road and on the return from the western shrine. Recheck current main for map drift before applying any coordinate match.

## Provenance and verification
All ten images are independently authored at final game resolution with hard pixel polygons, lines and single pixels (Pillow); no sampled or borrowed pixels, AI concept shrink, text or smoothing. Intended for the original game under the game's asset terms. Approved existing assets are present only in derived in-room previews. Tested PNG RGBA, binary transparency, transparent RGB zero, native dimensions and bottom-center foot row for standing props. Original and in-memory art-only room clone have identical terrain, exits, interactables, enemies and full 296-prop collider list. Map scenes use actual shipped renderer and terrain with a software Canvas adapter (not live WebGL); actors come from the shipped assets; no playthrough, save or combat test. Optional motion omitted.
 
To reproduce on a local checkout of the pinned base with Python Pillow, Node and `@napi-rs/canvas` installed (bundled Three at vendor/three.module.js):
```sh
export ROTWOOD_REPO=/absolute/path/to/pinned/repo
python source/draw_rotten_woods.py
node --experimental-loader ./source/preview-loader.mjs ./source/export-map.mjs "$ROTWOOD_REPO" /tmp/rotwood-review
python source/plan_preview.py /tmp/rotwood-review/map.json
node --experimental-loader ./source/preview-loader.mjs ./source/render_mockups.mjs "$ROTWOOD_REPO" /tmp/rotwood-review/mockups
python source/validate_and_preview.py /tmp/rotwood-review/mockups
```
No runtime/gameplay edits, main merge or deployment from this art pass.
