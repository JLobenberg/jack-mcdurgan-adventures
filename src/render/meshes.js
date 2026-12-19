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
