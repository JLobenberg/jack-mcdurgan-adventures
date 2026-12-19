# Sprite spec: Jack McDurgan (v1)

Decided view: **three-quarter, 45° tilted orthographic camera**, GBA-era pixel look.
Characters are upright billboard sprites. The ground is 16 px per world unit.
The game renders at **384 x 216** (16:9), showing 24 x 13.5 world units, scaled by whole numbers. Sprite sizes are unchanged by this: a 24 x 32 frame is always 24 x 32 internal pixels, so Jack is about 1/7 of the screen height (a little smaller than before the view was widened).

## Frame
- **Frame size: 24 x 32 px.** Feet sit at the bottom-centre of the frame (this is the anchor point).
- Jack's body is about 16 px wide and 26-28 px tall inside the frame; leave transparent margin.
- His collision footprint is a circle of radius 0.4 units (~13 px across) at his feet. Keep his feet within that width.

## Directions and animations
- **4 facing directions:** south (toward camera), north (away), west, east.
  East may be a mirror of west unless the design is asymmetric (e.g. tankard in one hand, then draw both).
- **Idle:** 1 frame per direction (a 2-frame breathing idle is a bonus).
- **Walk:** 4 frames per direction (contact, passing, contact, passing).

## Sheet layout (1x size = 120 x 128 px)
- Columns (left to right): `idle, walk1, walk2, walk3, walk4` = 5 columns.
- Rows (top to bottom): `south, north, west, east` = 4 rows.
- Transparent background (PNG with alpha). No padding between frames; frames sit on an exact 24 x 32 grid.

## Pixel rules
- True pixel art: hard edges, no anti-aliasing, no gradients, no blur.
- Limited palette, about 16 colours. 1 px dark outline around the character.
- Light comes from the upper left; shade the right side and underside darker.
- Comic fantasy tone: readable silhouette, slightly exaggerated proportions (big head, small body is fine).

## Jack's design (proposal, edit freely)
- Stout, scruffy hero with a big personality; sloppy adventurer outfit; **carries a tankard** (it becomes his weapon later).
- Pick a signature colour for him that stands out against green ground: the greybox uses orange.

## Delivery
- File: `assets/sprites/jack.png`, exactly 120 x 128 px at 1x.
- Generating larger (4x, 8x or 10x) is fine for AI tools, then downscale with **nearest-neighbour** and clean up stray pixels in Piskel or Aseprite.
- Run `npm run check-assets` before committing: it checks size, grid, hard alpha, non-empty frames and feet height. Feet must touch the bottom edge of the frame and sit at the same height in every frame (a uniform 1 px gap is tolerated with a warning).
- Check: no blurry edges, every frame on the grid, feet at the same height in every frame, colours consistent across frames.

## Later (same style, 16 px tiles)
Ground tiles 16 x 16; trees about 32 x 48; rocks about 32 x 24; wall segments 16 x 32. Style is locked by Jack's sheet.
