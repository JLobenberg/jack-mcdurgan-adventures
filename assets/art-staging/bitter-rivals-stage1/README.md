# The Last Round — Bitter Rivals, Stage 1 (art only)
**Audit baseline:** main `2052feed79feb857f31c4cf8200b447df0b4b94d`. Scope: Test Campaign 3 only. The current Flagship Expansion section of the shared design Doc (2026-12-21) takes precedence over the archival Nell roadmap. This folder is an isolated art handoff, not an implementation.

## Character decisions
* **Mike McGurk:** compact, wide-shouldered traditionalist; silver swept-back hair, square dark/silver moustache, slate-blue wool coat, ivory collar and brass buttons. Restrained, skeptical expression; no branding, no equipment baked in.
* **Mark McFlurp:** taller-looking, narrower experimental fermenter; auburn quiff, open grin, teal rolled-sleeve shirt, purple apron. More animated expression and a different head/body silhouette. No specific brewing tool, new quest item or mechanic implied.
* Original native-scale pixel drawing; all new character and portrait pixels authored specifically for the project. No external image sources or paid rendering services. Approved existing project art used only in preview. Editable deterministic drawing source: `source/draw_rivals.py` (Python/Pillow; not runtime code).

## Transfer only these four files into the runtime copy locations when the combined handoff is approved
| Artifact | Suggested runtime destination | Contract |
|---|---|---|
| sprites/mike-mcgurk.png | assets/sprites/mike-mcgurk.png | 120×128 RGBA |
| sprites/mark-mcflurp.png | assets/sprites/mark-mcflurp.png | 120×128 RGBA |
| portraits/mike-mcgurk.png | assets/art-staging/dialogue-portraits/portraits/mike-mcgurk.png | 32×32 RGBA |
| portraits/mark-mcflurp.png | assets/art-staging/dialogue-portraits/portraits/mark-mcflurp.png | 32×32 RGBA |

Movement frames: 24×32, 5 columns idle/walk1/walk2/walk3/walk4, 4 rows south/north/west/east. Feet at bottom center (12,32), last opaque foot row y=31. Render at 1 art pixel : 1 picture pixel with the existing NPC billboard and shadow; no collision changes. East is horizontally mirrored west as permitted by the sprite spec. NPCs currently stand still and turn toward Jack; optional walk frames are supplied for reuse, not a request to add a movement system. No combat animation/weapon art requested. Portraits are individual native files, no extra sheet columns required. The existing high-resolution sheet remains untouched; `indexPortraits` automatically selects the individual file when the speaker's ID has no column there.

Suggested character IDs: `mike-mcgurk`, `mark-mcflurp`; actual speaker aliases to be exactly `Mike McGurk`, `Mark McFlurp` (match approved dialogue). Append entries to existing character and portrait asset registries only at integration, using those destinations. Keep portrait filter pixelated and use ordinary portraits/nameplate; do not bake names into images. Do not add these actors to shared companyRooms or install them unconditionally in buildLastRound(): `src/data/storyRooms.js` uses that builder for both new Adventure slots and Test3. Coding Monkey must explicitly scope the new optional NPC/quest content to campaign.id === "test3", leaving Adventure, Test2 and original saves/route untouched. Global art registration is harmless by itself, but character placement and quest flags are not.

## Placement and dependencies
Dry Tap's current 24×16-tile interior has a central counter and side tables; example sprite foot placements (8.8,8.6) and (15.2,8.6) demonstrate readability without touching the counter or tables. They are *mockup coordinates*, not approved positions. Preserve publican at (12,5.9), existing Bottomless Cask interaction, doorway, barrier/prop layout, NPC collider defaults and routes. Account for conversation access and companions as part of integration.
The Receiving Halls (uw_1) contains existing optional side spaces (keeper's supply niche linked off Guardroom and private Store off Cask Hall). Both already have their own gates and rewards; don't repurpose their existing rewards or flags. World Building owns selection and topology of any optional annex and any recoverable tasting item; no floor, gate, item or prop art assumed or generated here. Keep all core Underworks locks and main story unchanged. Wait for the consolidated quest brief. No changes to Dry Tap floor, props, Dungeon maps, shared Doc or runtime files.

## Review files and what they show
* previews/rivals-contact.png — enlarged original sprites, portrait comparison with original trio; 1× cast and native 32px/16px face samples.
* previews/movement-contact.png — all 40 frames at 3× NN with frame boundaries outside production assets.
* previews/dry-tap-native.png — 384×216 static room composition from pinned existing `paintInterior(ctx,"tap")` geometry (camera crop y=40), existing publican/party/barrel pixels, new sprites at exact art scale; example standing positions only.
* previews/dialogue-*-native.png — same static room and approved individual portrait frame/dialogue art at native UI asset size. Illustrative name and test copy, not final dialogue. Actual CSS scales the UI based on display and may zoom camera during conversation, so these are not live screenshots.
* source/draw_rivals.py — editable original raster drawing recipe for both sheets and portraits.

Acceptance: both rivals identifiable in native 384×216 view next to Jack and the publican; 20 nonempty distinct frames per sheet; binary alpha; planted feet and no frame overflow; portrait identity survives small UI icon size; no asset paths/manifest or scene changes before consolidation. Later runtime playtest: talking to both from every direction, names and portraits correctly matched, unobstructed publican/entry and normal main route when declined, stable revisit/reload after accepted/completed quest, no appearance or flags in Adventure or old Dev campaigns. Native art and static mockups verified; live placement, depth sorting, UI zoom, actual controller/keyboard interactions and saves not tested in this art pass.
