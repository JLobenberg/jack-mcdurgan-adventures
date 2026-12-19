// The game's fixed internal resolution and how it maps onto the browser window.
// Pure (no Three.js, no DOM) so it can be unit-tested. One place defines the numbers.
//
// 16:9 widescreen: 320 x 180 internal pixels at 16 px per world unit shows
// 20 x 11.25 ground units. Art is never rescaled; a wider/taller view just shows more world.

export const PIXELS_PER_UNIT = 16;
export const INTERNAL_W = 320;
export const INTERNAL_H = 180;
export const VIEW_W = INTERNAL_W / PIXELS_PER_UNIT; // 20 world units
export const VIEW_H = INTERNAL_H / PIXELS_PER_UNIT; // 11.25 world units

// Largest whole-number scale that fits the window; the canvas keeps 16:9 and the
// rest of the window is letterboxed. Only if the window is smaller than 1x is a
// fractional scale used, so the picture is never cropped.
export function computeScale(windowW, windowH) {
  const fit = Math.min(windowW / INTERNAL_W, windowH / INTERNAL_H);
  const integer = fit >= 1;
  const scale = integer ? Math.floor(fit) : Math.max(fit, 0.01);
  return {
    scale,
    integer,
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
