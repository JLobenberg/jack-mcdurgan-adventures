// Placeholder meshes built from data. Swap this file for sprites/models later.
import * as THREE from "three";

const KIND_STYLE = {
  tree: { color: 0x2f7d32, height: 2.0 },
  rock: { color: 0x8a8a8a, height: 0.8 },
  wall: { color: 0x7a5a3a, height: 1.5 },
  default: { color: 0xc0409a, height: 1.0 } // loud magenta = "unstyled kind"
};

// Sim (x, y) -> three (x, 0, z=y). Boxes are given by centre + size.
export function buildGround(bounds) {
  const w = bounds.maxX - bounds.minX;
  const h = bounds.maxY - bounds.minY;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ color: 0x5aa05a })
  );
  mesh.rotation.x = -Math.PI / 2; // lay flat
  mesh.position.set(bounds.minX + w / 2, 0, bounds.minY + h / 2);
  return mesh;
}

export function buildObstacle(o) {
  const style = KIND_STYLE[o.kind] || KIND_STYLE.default;
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(o.w, style.height, o.h),
    new THREE.MeshLambertMaterial({ color: style.color })
  );
  mesh.position.set(o.x, style.height / 2, o.y);
  return mesh;
}

// Jack: an orange box with a small cream "nose" showing the facing direction.
export function buildPlayer(radius) {
  const group = new THREE.Group();
  const size = radius * 2;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(size, 1.0, size),
    new THREE.MeshLambertMaterial({ color: 0xe8801a })
  );
  body.position.y = 0.5;
  const nose = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 1.1, 0.3),
    new THREE.MeshLambertMaterial({ color: 0xfff0c0 })
  );
  nose.position.y = 0.55;
  group.add(body, nose);
  return { group, nose };
}

// Billboarded character sprite from a 5 x 4 sheet (see anim.js). Unlit so the
// art keeps its own colours. Uses alphaTest (hard alpha) so it depth-sorts
// correctly against the 3D greybox obstacles.
export function buildSpriteSheetMesh(url, frameW, frameH, cols, rows, worldW, worldH) {
  let onLoaded = () => {};
  const texture = new THREE.TextureLoader().load(url, () => onLoaded());
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.repeat.set(1 / cols, 1 / rows);

  const material = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldH), material);
  mesh.visible = false; // shown once the image has loaded

  const api = {
    mesh,
    loaded: false,
    setFrame(col, row) {
      texture.offset.set(col / cols, 1 - (row + 1) / rows); // v=0 is the bottom row
    }
  };
  // Show only after load; if the image is missing the caller keeps its fallback.
  onLoaded = () => { api.loaded = true; };
  return api;
}

// Soft contact shadow, a separate decal under an entity (never baked into sprites).
export function buildShadow(radius) {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.02;
  mesh.scale.set(1, 0.6, 1); // squashed ellipse (in the ground plane)
  mesh.renderOrder = 1;
  return mesh;
}
