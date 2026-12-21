# Dungeon gate readability — scoped art handoff

Audit pin: main `1596ee4a66fc20029c76d6c294b974ad5c256b8a`.
All positions and footprints below derive from authored gate records or the exact `site()/gate()` helper in `src/data/world/sites.js`. Units are tiles (16px), x/y are the gate collider centre, w/h are its **existing collision** dimensions. Do not modify these, existing jambs, exits, puzzles, flags, saved progress or water/trap mechanics. No code or live manifest changes in this delivery.

## Asset lookup (closed/open suffix)

All paths relative to `assets/art-staging/dungeon-gates-readability/png/`. Select `-closed.png` vs `-open.png` from the *existing* `g.open` snapshot. No new gameplay states. Anchor is bottom-centre in native pixels; world position for both states is `(g.x, g.y + g.h/2)`. Width and height are art canvas, NOT a new collider.

| Short code | File stem | Canvas px | Anchor px | Existing gate shape |
|---|---|---|---|---|
| P3 | gate-portcullis-ew-48 | 48×40 | 24,40 | 3×1 |
| P4 | gate-portcullis-ew-64 | 64×40 | 32,40 | 4×0.5 or 4×1 |
| P11 | gate-portcullis-ew-176 | 176×40 | 88,40 | 11×1 — special wide vat-floor barrier |
| B4 | door-crossbar-ew-64 | 64×40 | 32,40 | 4×0.5 or 4×1 |
| PS3 | gate-portcullis-ns-48 | 16×48 | 8,48 | 1×3 |
| PS4 | gate-portcullis-ns-64 | 16×64 | 8,64 | 1×4 |
| PS5 | gate-portcullis-ns-80 | 16×80 | 8,80 | 1×5 |
| PH4 | gate-portcullis-ns-64 | 16×64 | 8,64 | 0.5×4 |
| BS4 | door-crossbar-ns-64 | 16×64 | 8,64 | 1×4 |
| BS5 | door-crossbar-ns-80 | 16×80 | 8,80 | 1×5 |
| BH4 | door-crossbar-ns-64 | 16×64 | 8,64 | 0.5×4 |
| PA | gate-portcullis-arch-48 | 48×48 | 24,48 | Existing 3×1 arched family, 1.625-tile nominal aperture only |
| BA | door-crossbar-arch-48 | 48×48 | 24,48 | Existing 3×1 arched family, 1.625-tile nominal aperture only |

EW is the axis of the span, not travel direction: Jack moves north/south. NS is the side-profile span: Jack moves east/west. NS sprites are intentionally not rotated EW sprites. The half-tile side canvas is 16px (4px artistic projection on either side of the 8px collider); leave the collider at 0.5 tile. Open side end receivers are decorative only. Full-width gate art adds no collision or permanent jamb. Open front artwork retains thin end sleeves and raised hardware with clear lower aperture. PA/BA adapt approved Underworks iron/service open arch frames exactly; optional replacements **only where matching authored jambs exist**, not a reason to narrow a corridor. No currently audited live gate uses the iron/service family, so these are reusable optional alternatives.

## Current Wild Labyrinth — Adventure, Development Wild Labyrinth, Test Campaign 3

Source `src/data/world/wildHalls.js` (shared via company registry; Test 3 clones these rooms). Renderer `src/render/freight.js` 209–250 uses generic wall caps for horizontal bars; named doors already use Underworks C. The permanent grille already has distinct painted bars and is never opened.

| Room | Gate ID | x,y | w×h | Flag | Style / disposition |
|---|---|---|---|---|---|
| wild_halls | west_plate | 24,28 | 4×1 | wl_weight | P4 |
| wild_halls | stoneReturn | 31.5,18 | 3×1 | wl_stone | P3 |
| wild_halls | stoneMouth | 31.5,34 | 3×1 | wl_stone | P3 |
| wild_halls | flameReturn | 72.5,18 | 3×1 | wl_flame | P3 |
| wild_halls | flameMouth | 72.5,34 | 3×1 | wl_flame | P3 |
| wild_halls | west_wall | 9,42 | 4×1 | wl_handle | KEEP sliding/receding **stone wall**, dialogue and the wall clue explicitly identify it as such |
| wild_halls | stoneGrille | 24.5,18.5 | 3×1 | none | KEEP existing always-blocked iron grille; already has visible verticals, not a switch gate |
| wild_halls | sentinel | 52,29.5 | 6×1 | wl_bound | KEEP boss door; exact 64×64 sprite at 32,64 with existing side jamb filler |
| wild_halls | stoneVault | 16,18.5 | 6×1 | wl_divided | KEEP seal door 64×64 + current two stone-lock indicators |
| wild_halls | flameVault | 87,18.5 | 6×1 | wl_lit | KEEP seal door 64×64 |
| wild_depths | echoVault | 36,13.5 | 6×1 | wl_song | KEEP seal door 64×64 |

Exclude `cache`, `library`, `crypt` (cracked wall, bookshelf, secret passage), breakable casks/crates and portal `wild_threshold` (monumental seal, not a gate record).

## Original Labyrinth — Development Original Labyrinth / legacy saves / Fork combat copy

Source `src/data/world/prologue.js`, helper `seal()`. Every listed N gate is 4×0.5 at y=2, bottom centre y=2.25. Current generic mesh is a brown block, not bars. `wild_fork` also copied to Brewhand Fork practice, whose exits have intentionally been removed; if that copy still displays the gate, use the same skin only; don't re-enable exits.

| Room | Gate ID | x,y | w×h | Flag | Style |
|---|---|---|---|---|---|
| wild_grove | north | 19,2 | 4×0.5 | wild_stone | B4 |
| wild_pass | north | 17,2 | 4×0.5 | wild_clear | P4 |
| wild_fork | north | 20,2 | 4×0.5 | wild_fork_clear | P4 |
| wild_mill | north | 23,2 | 4×0.5 | wild_spotted | B4 |
| wild_court | north | 16,2 | 4×0.5 | wild_open | P4 |
| wild_basin | north | 12,2 | 4×0.5 | wild_fitting | B4 |

Exclude `breach`, `wild_shortcut` (barrels), `mill_race`, `mill_sluice`, `mill_outfall` (water), the Vessel Seal decorative arched door (device-gated exit, not a physical gate).

## Root Cellar (legacy original) and Receiving Dock

Source `src/data/world/rootCellar.js`, `receivingDock.js`, `sites.js`.
Applies to old Adventure saves and Dev Root Cellar. Hall/vat/pump/vault rooms are 24×18. Every helper gate uses the exact portal opening shape: north 4×0.5, east/west 0.5×4. Both sides of the service bolt remain matched.

| Room | Gate ID | x,y | w×h | Flag | Style |
|---|---|---|---|---|---|
| dry_root | east | 22,9 | 0.5×4 | root_drain | PH4 (sluice) |
| dry_pump | west | 2,9 | 0.5×4 | root_key | BH4 (key unlock; keep key rule) |
| dry_pump | east | 22,9 | 0.5×4 | root_return | BH4 |
| dry_settling | west | 2,9 | 0.5×4 | root_return | BH4 |
| dry_vats | north | 12,2 | 4×0.5 | root_waves | P4 |
| dry_settling | north | 12,2 | 4×0.5 | root_guardian_key | B4 |
| dry_vault | north | 12,2 | 4×0.5 | root_done | B4 (hoist) |
| dry_vault | east | 22,9 | 0.5×4 | nell_ledger | PH4 (freight gate) |

Exclude `dry_stores:niche` (concealed stone cache) and all channel barriers. `dry_dock:dock-channel` is flooded water, not a barred door. No barred physical gate inside Receiving Dock itself beyond the Vault's east freight entrance. The forest north hoist is an **exit condition** without a gate record; do not introduce a physical gate or overwrite the sign.

## Root Cellar V2 — new Adventure saves and Dev preview

Source `src/data/world/rootCellarV2.js`; `src/data/cellarRoutes.js` clones the same floor into `dry_root_v2` (Adventure) and `dev_root_cellar_v2` (Dev). Generic side bars currently rendered as chains. Wide gate is not a four-tile gate.

| Room | Gate ID | x,y | w×h | Flag | Style |
|---|---|---|---|---|---|
| both IDs above | stores_lock | 28,35.5 | 1×5 | root_key | BS5 |
| both IDs above | rc2_shutter | 58,35 | 1×4 | root_return | BS4 |
| both IDs above | rc2_vats | 82.5,50 | 11×1 | root_waves | P11 (176px native, no stretching or centre blocker) |
| both IDs above | rc2_outer | 80,25 | 6×1 | root_guardian_key | KEEP existing named key arch, 48×48 anchor 24,48, nominal 1.625-tile aperture plus existing side jamb filler |
| both IDs above | east | 98,12.5 | 1×5 | nell_ledger | PS5 |

Exclude `rc2_sluice`, `rc2_tank` (water), `seam` (secret), all breakable barrels and crates. Hoist north exit lock is exit-only; do not add a new collider. No change to lift or dock route.

## Forgotten Underworks — Dev Dungeon Crawl V2 / Test Campaign 3 cloned floors

Source `src/data/world/underworks.js`, `freightFloor.js`, `lastRound.js`. IDs `uw_1`, `uw_2`, `uw_3` preserved in Test 3; no duplicate assets required.

| Room | Gate ID | x,y | w×h | Flag | Style |
|---|---|---|---|---|---|
| uw_1 | supply | 11,71 | 4×1 | uw_keeper | KEEP existing named key arch, 48×48 with existing filler / jambs |
| uw_1 | partition | 77.5,25 | 1×4 | uw_plate | PS4 |
| uw_1 | twin | 48,14 | 6×1 | uw_twin | KEEP 64×64 twin gate; existing obvious metal crossbar and independent hook/wheel sockets |
| uw_2 | regulator | 56,29 | 6×1 | uw_pressure | KEEP 64×64 named freight door (distinct iron lattice and cross braces) |
| uw_2 | sump | 29.5,31.5 | 1×3 | uw_drain | PS3 |
| uw_2 | bypass | 80,38 | 1×4 | uw_trap_off | PS4 (gate ONLY, not carriage/vent) |
| uw_2 | freight | 79,16 | 1×4 | uw_balance | PS4 |
| uw_2 | east_regulator | 75.5,16 | 1×4 | uw_pressure | PS4 |
| uw_3 | oath | 40,22 | 6×1 | uw_oath | KEEP 64×64 named boss door |

Exclude `store` secret, pool/vault/link water, breakables, trap carriages, rails, switches, wheels, lift and all scenery. Existing named key/boss/seal/twin/freight assets intentionally unchanged: they have meaningful motifs and established jamb geometry. Do not auto-map all `art:"bars"` without checking `plan.doors` and explicit exceptions.

## Development original Dungeon Crawl

Source `src/data/world/dungeonCrawl.js`. `clearThreshold()` creates gates via `site()/gate()`.

| Room | ID | x,y | w×h | Flag | Style |
|---|---|---|---|---|---|
| dev_crawl_pipe | north | 5,2 | 4×0.5 | crawl_pipe_clear | P4 |
| dev_crawl_casks | north | 11,2 | 4×0.5 | crawl_casks_clear | P4 |
| dev_crawl_sluice | north | 10,2 | 4×0.5 | crawl_drain | P4 |
| dev_crawl_fork | north | 12,2 | 4×0.5 | crawl_fork_clear | P4 |

Exclude `crawl_channel` water, Warden's reward chest, pressure plate and movable cask. No physical gate in Keeper's Stores or final Vault.

## Dungeon templates and Sandbox

Source `src/data/world/dungeonTemplates.js`, `sandbox.js`.

| Room | ID | x,y | w×h | Flag | Style |
|---|---|---|---|---|---|
| dev_loop_entry | east | 22,9 | 0.5×4 | dev_loop_bolt | BH4 |
| dev_loop_cache | south | 12,16 | 4×0.5 | dev_loop_bolt | B4 |
| dev_pumps_floor | north | 12,2 | 4×0.5 | dev_pumps_drain | P4 |
| dev_guard_ward | north | 12,2 | 4×0.5 | dev_guard_door | B4 |
| lab_combat | west | 2,9 | 0.5×4 | lab_brawl | PH4 |
| lab_puzzle | north | 12,2 | 4×0.5 | lab_lock | B4 |
| lab_explore | east | 22,9 | 0.5×4 | lab_cut | BH4 |
| lab_secret | west | 2,9 | 0.5×4 | lab_cut | BH4 |
| lab_final | east | 22,9 | 0.5×4 | lab_done | PH4 |

Keep `lab_explore:north` concealed secret wall, `dev_pumps_channel` water, traps and ordinary doors. The existing trap-kit 32×32 barred-gate pair already reads as iron bars and may be reused unchanged **only for a true two-tile matching arched gate**; do not enlarge it for the wide cases.

## Legacy Brewery of Doom / Combat Test and dungeon entrance

Source `src/data/room02.js`, `room03.js`, `valley_graph.js`.

| Room | ID | x,y | w×h | Flag | Style |
|---|---|---|---|---|---|
| brewery_dungeon_01 | clear-gate | 20,3.5 | 4×1 | brewery_test_cleared | P4 |
| rotten_woods_01 | brewery-gate | 18,2.25 | 4×0.5 | brewery_gate_unlocked | B4 (outside dungeon entrance; actual gate, do not replace its wall) |

Exclude `woods-thicket` (outdoor patrol enclosure), village road barricade, orchard fence latches, cart cargo, old hollow's natural roots, stub-region blockers, and ordinary interior doors. Other combat test scenes that don't author gates need no art. Exit-only quest conditions are not physical gates.

## Deferred integration notes for Coding Monkey (no changes in this branch)

* Legacy `src/render/renderer.js`: generic fallback currently creates a brown `buildObstacle({kind:"gate"})` and toggles the entire mesh off when open (lines 183–223, 636 at audit pin). When integrating this art, select the two skins by ID/shape rather than changing gate objects. Draw open sprites too. Use existing `placeArt` foot sorting and preserve collision and authored flags; check side profile placement separately, since a standing billboard is not a floor-plane sprite. For profile N-S sprites use the appropriate existing ground/freight layer or equivalent native-scale projection, not a rotated upright door billboard.
* Planned floors `src/render/freight.js` 209–250: generic EW bars presently draw `wall-cap-10`, generic NS bars draw `chain-vertical`. Replace **only selected rows** in mapping. Preserve `plan.doors` named art path, existing special overlays, procedural permanent grille, crates, concealed passages, water and damage/reveal effects. Canvas draw uses native pixel anchor `x*16, (y+h/2)*16` for both states. Do not use the existing fixed front-door `y+8` for tall side gates.
* Test 3 clones original Wild Halls/Underworks floors; map room+gate IDs rather than campaign IDs. Adventure Root Cellar V2 shares source with Dev; old saves maintain old rooms. Validate all active campaign variants after any rename/release, because this handoff is pinned to the audited commit, not later queue changes.
* Open frames communicate an unobstructed centre; never register their canvas or raised ornamental hardware as a new collision box. For front open lintels/rails use existing foreground/occlusion convention; for side profiles check overlap and draw order on live camera. The visual model does not change passability. Existing `g.open` remains authoritative.
* Art files are technically validated, but the runtime display and map placements have not been integrated or played. Preview compositions are original project-asset composites at exact native 384×216, not screenshots of the shipped game.
