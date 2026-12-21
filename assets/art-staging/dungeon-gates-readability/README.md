# Dungeon gate readability kit — art-only review

Native original iron portcullis and crossbar-door silhouettes with open states. Reuses the approved project's dark Underkeep/Cellar palette, plus exact 48×48 masonry from the already approved Underworks iron/service arches in the two optional arch pairs. No third party artwork. Native 16 pixels/world tile; no smoothing, gradients, text, baked lighting or antialiasing in sprites. Actual game viewport 384×216.

22 individual transparent PNGs (11 state pairs). Side profile is shared by 0.5- and 1-tile barriers where the same span is appropriate. The 176px gate is specific to Root Cellar V2's wide vat-floor barrier. Existing trap-kit gate, unique seal/boss/key/twin/freight doors, traps and secrets are preserved.

- [Gate mapping and exact filenames, states, dimensions, anchors, audited room/gate IDs](GATE-MAPPING.md)
- [Front native-scale review](Gate_front_states.png)
- [Special orientation and arch review](Gate_special_states.png)
- `png/` individual runtime-ready files, `previews/` native 384×216 room mockups (not gameplay screenshots).
- `asset-specs.json` descriptive handoff metadata, NOT a runtime manifest.
- [Validation](VALIDATION.txt)

Audit commit: 1596ee4a66fc20029c76d6c294b974ad5c256b8a. No gameplay, scenes, loader, existing assets, or manifests changed. This is an isolated art-only staging branch for future integration. Existing gate collision and state remain authoritative. Verify camera/occlusion in-game when integrated.
