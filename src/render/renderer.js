// The only module (with camera.js / meshes.js) that imports Three.js.
// Receives snapshots from the sim; never mutates sim state.
import * as THREE from "three";
import { createFollowCamera, PIXELS_PER_UNIT, VIEW_W, VIEW_H } from "./camera.js";
import { buildGround, buildObstacle, buildPlayer } from "./meshes.js";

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

  const player = buildPlayer(0.4);
  scene.add(player.group);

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

      follow.update(x, y, snap.bounds, frameDt);
      renderer.render(scene, follow.camera);
    }
  };
}
