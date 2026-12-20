// Orthographic follow camera with smoothing and pixel snapping.
// view "tilted" (default): three-quarter view like GBA-era Zelda. Ground keeps
//   16 px per unit in BOTH axes; heights are foreshortened by the tilt.
// view "topdown": straight down, as in the original greybox (?view=topdown).
import * as THREE from "three";

import { PIXELS_PER_UNIT, VIEW_W, VIEW_H, clampCameraTarget } from "./viewport.js";

const HEIGHT = 30;        // camera height above the ground
const FOLLOW_RATE = 8;    // higher = snappier follow
const TILT_DEG = 45;      // camera pitch above the horizon (90 = straight down)

// World height (units) an upright sprite must have so 1 art pixel = 1 screen pixel.
// Heights are 16 * cot(pitch) px per unit, so px / (16 * cot) = px * tan / 16.
export function spriteWorldHeight(px) {
  return (px * Math.tan((TILT_DEG * Math.PI) / 180)) / PIXELS_PER_UNIT;
}

export function createFollowCamera(view = "tilted") {
  const tilted = view !== "topdown";
  const pitch = tilted ? (TILT_DEG * Math.PI) / 180 : Math.PI / 2;
  // The ground is foreshortened by sin(pitch); shrinking the frustum by the
  // same factor keeps ground tiles a full 16 px deep on screen.
  const halfH = (VIEW_H / 2) * Math.sin(pitch);
  const camera = new THREE.OrthographicCamera(
    -VIEW_W / 2, VIEW_W / 2, halfH, -halfH, 0.1, 100
  );
  // Screen-up is world north (-z in three, -y in sim).
  if (tilted) camera.up.set(0, 1, 0);
  else camera.up.set(0, 0, -1);

  let viewW = VIEW_W, viewH = VIEW_H; // world units visible; the renderer widens them a little to fill 1440p / 720p windows (see viewport.js computeView)
  let cx = 0;
  let cz = 0;
  let initialised = false;

  return {
    camera,
    // Change the visible area (world units). Called by the renderer when the window changes.
    setView(w, h) {
      viewW = w; viewH = h;
      camera.left = -w / 2; camera.right = w / 2;
      camera.top = (h / 2) * Math.sin(pitch); camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
    },
    // Sim (x, y) maps to three (x, 0, z=y). `frameDt` is REAL elapsed seconds.
    update(targetX, targetY, bounds, frameDt) {
      // Keep the view inside the room so the void never shows.
      const { x: tx, y: tz } = clampCameraTarget(targetX, targetY, bounds, viewW, viewH);

      if (!initialised || Math.hypot(tx - cx, tz - cz) > viewH / 2) { // snap on a distant respawn
        cx = tx; cz = tz; initialised = true;
      } else {
        const k = 1 - Math.exp(-FOLLOW_RATE * frameDt);
        cx += (tx - cx) * k;
        cz += (tz - cz) * k;
      }

      // Snap to the pixel grid so pixel art doesn't shimmer while scrolling.
      const sx = Math.round(cx * PIXELS_PER_UNIT) / PIXELS_PER_UNIT;
      const sz = Math.round(cz * PIXELS_PER_UNIT) / PIXELS_PER_UNIT;
      // Tilted: sit south of the target, looking north and down.
      camera.position.set(sx, HEIGHT * Math.sin(pitch), sz + HEIGHT * Math.cos(pitch));
      camera.lookAt(sx, 0, sz);
    }
  };
}
