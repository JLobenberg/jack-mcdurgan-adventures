# UI spec (dialogue box, prompt, icons)

The game draws its UI from images listed in `assets/ui/manifest.json`. If the manifest is
missing, the game falls back to a plain built-in look, so UI art can be swapped in at any time.
Current files are **placeholders** (`"placeholder": true`); replace the PNGs and remove the flag.

## Big picture
- UI is drawn on the 320x180 picture, so UI art uses the same pixel grid as everything else:
  1 image pixel = 1 picture pixel (scaled by the whole-number window scale). No smoothing.
- Frames are **9-slice**: the four corners are copied exactly, the four edges and the middle stretch.
  So the art side draws one small frame and the engine fits it to any text length.
- Hard alpha only (a pixel is fully opaque or fully transparent), same as sprites.

## Frames (`frames` in the manifest)
| key | used for | placeholder size | slice |
|---|---|---|---|
| `dialogue-box` | the main text box | 24x24 | 8 |
| `name-tab` | speaker name, sits on top edge of the box | 16x16 | 5 |
| `prompt` | the "E: talk to ..." label | 16x16 | 4 |

Fields per frame:
- `file`: PNG in `assets/ui/` (lowercase kebab-case).
- `size`: `[w, h]` of the PNG. Any size works if it matches the file.
- `slice`: whole pixels of corner kept unstretched, measured from each edge. The image must be
  larger than `2 * slice` on both axes (needs a stretchable middle).
- `padding`: `{top,right,bottom,left}` space from the **image edge** to where text may start
  (so it must be at least `slice` for text to stay inside the border art; smaller values are treated as 0 extra).
- `textColor`: `"#rrggbb"` text colour that reads on this frame.
- `overlap` (`name-tab` only): pixels the tab sinks into the box's top edge.

## Icons (`icons`)
`more` (blinking "press to continue", bottom-right of the box) and `end` (last line of a conversation).
8x8 PNGs by default; `size` in the manifest must match the file.

## Rules the checker enforces (`npm run check-assets`)
Image size equals manifest size; whole-number `slice` >= 1 with a stretchable middle; whole-number
padding >= 0; `textColor` is `#rrggbb`; hard alpha; files exist. Placeholders give a warning.

## Not covered by art
- **Fonts:** ChatGPT can design box art but a pixel font is a font file, not an image. Today the text uses a
  system monospace font. A custom pixel font needs an open licence (for example SIL OFL) and can be added by the engine side.
- **Portraits** (a face beside the text) would change the box layout. Tell the engine side before drawing them.
- Health, inventory and menus will reuse the same frame style and palette; keep the frames consistent.
