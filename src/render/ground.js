import { paintInterior } from "./interior.js";
import { paintEdges, paintTreeline, paintUnderstory } from "./valleyEdges.js";
// Ground: the whole room's terrain is painted once onto a canvas (16 px per tile),
// then shown as one textured plane. Falls back to flat green if no atlas is available.
import * as THREE from "three";
import { buildTileGrid, tileFor } from "./terrain.js";

const TILE = 16;

export function createGround(room, terrainDef, atlasUrl, propDefs) {
  const { bounds } = room;
  const w = bounds.maxX - bounds.minX;
  const h = bounds.maxY - bounds.minY;

  const canvas = document.createElement("canvas");
  canvas.width = w * TILE;
  canvas.height = h * TILE;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#5aa05a"; // shown until the atlas has loaded
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;

  if (room.indoor) {
    paintInterior(ctx, room.indoor);
    texture.needsUpdate = true;
  } else if (room.terrain && terrainDef && atlasUrl) {
    const grid = buildTileGrid(room.terrain);
    const img = new Image();
    img.onload = () => {
      for (let y = 0; y < grid.h; y++) {
        for (let x = 0; x < grid.w; x++) {
          const { col, row } = tileFor(grid, x, y, terrainDef);
          ctx.drawImage(img, col * TILE, row * TILE, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
        }
      }
      if (room.edges) paintUnderstory(ctx, grid, room.id === "dry_garden");
      paintEdges(ctx, room);
      texture.needsUpdate = true;
      if (room.edges) {
        const trees = ["valley-oak", "valley-alder"].map(id => {
          const tree = new Image();
          tree.src = propDefs[id].url;
          return tree.decode().then(() => tree, () => null);
        });
        Promise.all(trees).then(images => {
          paintTreeline(ctx, room, images);
          texture.needsUpdate = true;
        });
      }
    };
    img.src = atlasUrl;
  }

  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: texture })
  );
  mesh.rotation.x = -Math.PI / 2; // lay flat; image top = north
  mesh.position.set(bounds.minX + w / 2, 0, bounds.minY + h / 2);
  mesh.renderOrder = 0;
  return mesh;
}
