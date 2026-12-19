// UI skin: turns assets/ui/manifest.json into CSS custom properties (pure, no DOM).
// Frames are 9-slice images: the corners stay pixel-exact, edges and centre stretch.
// Manifest "padding" is measured from the IMAGE edge (what an artist sees), but the CSS
// border already covers `slice` pixels, so the extra CSS padding is max(0, padding - slice).

const SIDES = ["top", "right", "bottom", "left"];
const FRAMES = [["dlg", "dialogue-box"], ["tab", "name-tab"], ["prm", "prompt"]];

export function cssPadding(padding, slice) {
  const p = padding || {};
  const out = {};
  for (const side of SIDES) out[side] = Math.max(0, (Number.isFinite(p[side]) ? p[side] : 0) - slice);
  return out;
}

// manifest: parsed assets/ui/manifest.json (or null). resolveUrl(file) -> absolute URL.
// Returns { vars, frames } where vars is a { "--name": "value" } map ({} when there is no manifest).
export function skinVars(manifest, resolveUrl) {
  const vars = {};
  if (!manifest || !manifest.frames) return vars;
  for (const [prefix, key] of FRAMES) {
    const f = manifest.frames[key];
    if (!f || !f.file) continue;
    const pad = cssPadding(f.padding, f.slice);
    vars[`--${prefix}-img`] = `url("${resolveUrl(f.file)}")`;
    vars[`--${prefix}-slice`] = String(f.slice);
    for (const side of SIDES) vars[`--${prefix}-pad-${side[0]}`] = String(pad[side]); // unitless, multiplied by --s in CSS
    vars[`--${prefix}-color`] = f.textColor || "#f2f7f2";
    if (key === "name-tab") vars["--tab-lift"] = String(f.slice - (f.overlap || 0));
  }
  for (const [name, ic] of Object.entries(manifest.icons || {})) {
    if (ic && ic.file) {
      vars[`--icon-${name}`] = `url("${resolveUrl(ic.file)}")`;
      vars[`--icon-${name}-w`] = String(ic.size ? ic.size[0] : 8);
      vars[`--icon-${name}-h`] = String(ic.size ? ic.size[1] : 8);
    }
  }
  return vars;
}

// A skin counts as usable only if the dialogue box frame is present.
export const isSkinned = (vars) => Boolean(vars["--dlg-img"]);
