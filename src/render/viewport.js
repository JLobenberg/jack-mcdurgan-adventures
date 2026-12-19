// The game's fixed internal resolution and how it maps onto the browser window.
// Pure (no Three.js, no DOM) so it can be unit-tested. One place defines the numbers.
//
// 16:9 widescreen: 384 x 216 internal pixels at 16 px per world unit shows
// 24 x 13.5 ground units. Art is never rescaled; a wider/taller view just shows more world.
// 384 x 216 was picked because it scales by whole numbers onto the common screens:
// 1080p = 5x exactly, 4K = 10x exactly, 1440p = 6x with a thin border.

export const PIXELS_PER_UNIT = 16;
export const INTERNAL_W = 384;
export const INTERNAL_H = 216;
export const VIEW_W = INTERNAL_W / PIXELS_PER_UNIT; // 24 world units
export const VIEW_H = INTERNAL_H / PIXELS_PER_UNIT; // 13.5 world units

// Largest whole-number scale that fits the window; the canvas keeps 16:9 and the rest of the
// window is letterboxed. The whole number is counted in DEVICE pixels (dpr = devicePixelRatio),
// so a 4K screen at 150% browser scaling still gets crisp, evenly sized pixels. Only if the
// window is smaller than 1x is a fractional scale used, so the picture is never cropped.
// `scale` is in CSS pixels per picture pixel (what the layout uses).
export function computeScale(windowW, windowH, dpr = 1) {
  const d = dpr > 0 ? dpr : 1;
  const fit = Math.min((windowW * d) / INTERNAL_W, (windowH * d) / INTERNAL_H);
  const integer = fit >= 1;
  const device = integer ? Math.floor(fit) : Math.max(fit, 0.01);
  const scale = device / d;
  return {
    scale,
    integer,
    deviceScale: device,
    width: Math.round(INTERNAL_W * scale),
    height: Math.round(INTERNAL_H * scale)
  };
}

function clampRange(v, lo, hi) {
  if (lo > hi) return (lo + hi) / 2; // room smaller than the view: centre it
  return v < lo ? lo : v > hi ? hi : v;
}

// Where the camera may look so the view never shows outside the room.
export function clampCameraTarget(x, y, bounds) {
  return {
    x: clampRange(x, bounds.minX + VIEW_W / 2, bounds.maxX - VIEW_W / 2),
    y: clampRange(y, bounds.minY + VIEW_H / 2, bounds.maxY - VIEW_H / 2)
  };
}
