// Orthographic top-down follow camera with smoothing and pixel snapping.
import * as THREE from "three";

export const PIXELS_PER_UNIT = 16;
export const VIEW_W = 15; // world units visible horizontally (240 px)
export const VIEW_H = 10; // world units visible vertically   (160 px)
const HEIGHT = 30;        // camera height above the ground
const FOLLOW_RATE = 8;    // higher = snappier follow

export function createFollowCamera() {
  const camera = new THREE.OrthographicCamera(
    -VIEW_W / 2, VIEW_W / 2, VIEW_H / 2, -VIEW_H / 2, 0.1, 100
  );
  camera.up.set(0, 0, -1); // screen-up is world north (-z in three, -y in sim)

  let cx = 0;
  let cz = 0;
  let initialised = false;

  return {
    camera,
    // Sim (x, y) maps to three (x, 0, z=y). `frameDt` is REAL elapsed seconds.
    update(targetX, targetY, bounds, frameDt) {
      // Keep the view inside the room so the void never shows.
      const tx = clampRange(targetX, bounds.minX + VIEW_W / 2, bounds.maxX - VIEW_W / 2);
      const tz = clampRange(targetY, bounds.minY + VIEW_H / 2, bounds.maxY - VIEW_H / 2);

      if (!initialised) {
        cx = tx; cz = tz; initialised = true;
      } else {
        const k = 1 - Math.exp(-FOLLOW_RATE * frameDt);
        cx += (tx - cx) * k;
        cz += (tz - cz) * k;
      }

      // Snap to the pixel grid so pixel art doesn't shimmer while scrolling.
      const sx = Math.round(cx * PIXELS_PER_UNIT) / PIXELS_PER_UNIT;
      const sz = Math.round(cz * PIXELS_PER_UNIT) / PIXELS_PER_UNIT;
      camera.position.set(sx, HEIGHT, sz);
      camera.lookAt(sx, 0, sz);
    }
  };
}

// Centre the view when the room is smaller than the view (min > max).
function clampRange(v, lo, hi) {
  if (lo > hi) return (lo + hi) / 2;
  return v < lo ? lo : v > hi ? hi : v;
}
