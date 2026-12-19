// The only module (with camera.js / meshes.js) that imports Three.js.
// Receives snapshots from the sim; never mutates sim state.
import * as THREE from "three";
import { createFollowCamera, spriteWorldHeight, PIXELS_PER_UNIT, VIEW_W, VIEW_H } from "./camera.js";
import { buildGround, buildObstacle, buildPlayer, buildSpriteSheetMesh, buildShadow } from "./meshes.js";
import { COLS, ROWS, ROW, facingToRow, frameColumn } from "./anim.js";

const JACK = { url: "./assets/sprites/jack.png", frameW: 24, frameH: 32 };

const INTERNAL_W = VIEW_W * PIXELS_PER_UNIT; // 240
const INTERNAL_H = VIEW_H * PIXELS_PER_UNIT; // 160

export function createRenderer(canvas, room, { view = "tilted" } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1);
  renderer.setSize(INTERNAL_W, INTERNAL_H, false); // low internal resolution

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1c2b1c);
  // Simple fixed lighting so box tops and fronts read as different shades.
  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-0.4, 1, 0.6); // from above, slightly west and south
  scene.add(sun);

  scene.add(buildGround(room.bounds));
  for (const o of room.obstacles) scene.add(buildObstacle(o));

  const player = buildPlayer(0.4); // greybox box: fallback + the ?view=topdown view
  scene.add(player.group);

  // Upright sprite only makes sense in the tilted view (it is edge-on from straight above).
  const tilted = view !== "topdown";
  const sprite = tilted
    ? buildSpriteSheetMesh(
        JACK.url, JACK.frameW, JACK.frameH, COLS, ROWS,
        JACK.frameW / PIXELS_PER_UNIT, spriteWorldHeight(JACK.frameH))
    : null;
  const spriteH = spriteWorldHeight(JACK.frameH);
  if (sprite) scene.add(sprite.mesh);
  const shadow = buildShadow(0.55);
  scene.add(shadow);

  let row = ROW.south;
  let walkTime = 0;

  const follow = createFollowCamera(view);

  // Scale the tiny canvas up by whole numbers so pixels stay crisp.
  function fit() {
    const scale = Math.max(1, Math.floor(Math.min(
      window.innerWidth / INTERNAL_W, window.innerHeight / INTERNAL_H
    )));
    canvas.style.width = INTERNAL_W * scale + "px";
    canvas.style.height = INTERNAL_H * scale + "px";
  }
  fit();
  window.addEventListener("resize", fit);

  return {
    // alpha in [0,1] interpolates between the previous and current tick.
    // frameDt is real elapsed seconds, used only for camera smoothing.
    draw(snap, alpha, frameDt) {
      const p = snap.player;
      const x = p.prevX + (p.x - p.prevX) * alpha;
      const y = p.prevY + (p.y - p.prevY) * alpha;

      player.group.position.set(x, 0, y); // sim y -> three z
      player.nose.position.x = p.facing.x * p.radius * 0.8;
      player.nose.position.z = p.facing.y * p.radius * 0.8;
      shadow.position.set(x, 0.02, y);

      if (sprite) {
        // Animation state is derived from the snapshot; the sim knows nothing of it.
        const moving = Math.hypot(p.x - p.prevX, p.y - p.prevY) > 1e-4;
        walkTime = moving ? walkTime + frameDt : 0;
        row = facingToRow(p.facing, row);
        sprite.setFrame(frameColumn(moving, walkTime), row);
        // Anchor = bottom-centre of the frame sits on the ground at (x, y).
        sprite.mesh.position.set(x, spriteH / 2, y);
        sprite.mesh.visible = sprite.loaded;
        player.group.visible = !sprite.loaded; // box only until the art has loaded
      }

      follow.update(x, y, snap.bounds, frameDt);
      renderer.render(scene, follow.camera);
    }
  };
}
