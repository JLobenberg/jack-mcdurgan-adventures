// The only module (with camera.js / meshes.js / ground.js) that imports Three.js.
// Receives snapshots from the sim; never mutates sim state.
//
// Layering (docs/ENVIRONMENT_SPEC.md section 4): ground first, then contact shadows,
// then every standing thing (props, buildings, Jack) painted back-to-front by the y of
// its feet. The depth buffer is not used, so "walking behind" a tree is just draw order.
import * as THREE from "three";
import { createFollowCamera, spriteWorldHeight } from "./camera.js";
import { PIXELS_PER_UNIT, INTERNAL_W, INTERNAL_H, computeView } from "./viewport.js";
import { buildObstacle, buildPlayer, buildSpriteSheetMesh, buildShadow, buildPropSprite, buildFootprintOverlay } from "./meshes.js";
import { createGround } from "./ground.js";
import { COLS, ROWS, ROW, facingToRow, frameColumn } from "./anim.js";
import { LAYER, sortOrder } from "./layers.js";
import { MUGS } from "../data/items.js";

const DEFAULT_SHEET = { frameW: 24, frameH: 32 }; // used only if the sprites manifest is missing

export function createRenderer(canvas, room, opts = {}) {
  const { view = "tilted", propDefs = {}, terrainDef = null, atlasUrl = null, debug = false, sheet = null, characters = {} } = opts;
  const frame = sheet || DEFAULT_SHEET;
  const JACK = { url: characters.jack || "./assets/sprites/jack.png", frameW: frame.frameW, frameH: frame.frameH };
  const tilted = view !== "topdown";

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.setPixelRatio(1);
  renderer.setSize(INTERNAL_W, INTERNAL_H, false); // low internal resolution

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1c2b1c);

  // Simple fixed lighting so the greybox box faces (fallbacks, raw obstacles) read as 3D.
  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-0.4, 1, 0.6);
  scene.add(sun);

  scene.add(createGround(room, terrainDef, atlasUrl));

  // Raw collision boxes without art (normally none): drawn as boxes in the sorted layer.
  for (const o of room.obstacles || []) {
    const m = buildObstacle(o);
    m.renderOrder = sortOrder(o.y + o.h / 2);
    scene.add(m);
  }

  // Props and buildings: upright sprites in the tilted view, footprint boxes from above.
  const textures = new Map();
  for (const p of room.props || []) {
    const def = propDefs[p.id];
    if (!def) throw new Error(`room "${room.id}": unknown prop id "${p.id}"`);
    if (tilted) {
      const worldH = spriteWorldHeight(def.size[1]);
      const m = buildPropSprite(def, textures, worldH);
      m.position.set(p.x, worldH / 2, p.y); // anchor = bottom-centre sits on the ground at (x, y)
      m.renderOrder = def.overhead ? LAYER.OVERHEAD : sortOrder(p.y);
      scene.add(m);
    } else if (def.blocks) {
      const m = buildObstacle({ kind: def.category, x: p.x, y: p.y - def.footprint.d / 2, w: def.footprint.w, h: def.footprint.d });
      m.renderOrder = sortOrder(p.y);
      scene.add(m);
    }
  }

  // NPCs: standing characters from the same sheets as Jack. Feet are the anchor; they sort
  // with props and Jack by feet y, and get a contact shadow like Jack.
  const npcSprites = new Map(); // id -> { spr, base }
  for (const n of room.npcs || []) {
    if (tilted) {
      const url = characters[n.character];
      if (!url) throw new Error(`room "${room.id}", npc "${n.id}": unknown character "${n.character}"`);
      const worldH = spriteWorldHeight(frame.frameH);
      const spr = buildSpriteSheetMesh(url, frame.frameW, frame.frameH, COLS, ROWS, frame.frameW / PIXELS_PER_UNIT, worldH);
      spr.setFrame(0, ROW[n.facing]); // standing: idle column, facing row
      spr.mesh.position.set(n.x, worldH / 2, n.y);
      spr.mesh.renderOrder = sortOrder(n.y, true);
      const sh = buildShadow();
      sh.position.set(n.x, 0.02, n.y);
      scene.add(spr.mesh, sh);
      npcSprites.set(n.id, { spr, base: n.facing });
    } else {
      const fp = n.footprint || { w: 0.7, d: 0.5 };
      const m = buildObstacle({ kind: "npc", x: n.x, y: n.y - fp.d / 2, w: fp.w, h: fp.d });
      m.renderOrder = sortOrder(n.y, true);
      scene.add(m);
    }
  }

  // Training dummies (sim "targets"): a box that flashes red when hit and flops over at 0 hp.
  const targetMeshes = new Map();
  for (const t of room.targets || []) {
    const m = buildObstacle({ kind: "target", x: t.x, y: t.y, w: 0.8, h: 0.8 });
    m.renderOrder = sortOrder(t.y + 0.4, false);
    m.userData.base = m.material.color.getHex();
    scene.add(m);
    targetMeshes.set(t.id, m);
  }
  // Gates (the north barricade): a wooden block that disappears when the sim says it's open.
  const gateMeshes = new Map();
  for (const g of room.gates || []) {
    const m = buildObstacle({ kind: "gate", x: g.x, y: g.y, w: g.w, h: g.h });
    m.renderOrder = sortOrder(g.y + g.h / 2, false);
    scene.add(m);
    gateMeshes.set(g.id, m);
  }
  // Enemies (placeholder boxes, created on first sight in a snapshot). The colour shows what
  // the sim says they are doing: green chasing, yellow windup (the telegraph), red striking,
  // white staggered, grey flat when defeated.
  const enemyMeshes = new Map();
  const ENEMY_COLOR = { idle: 0x6a8f3a, chase: 0x6a8f3a, stun: 0xf0f0f0, dead: 0x555555 };
  // Tankard swing placeholder: a gold mug that follows the sim's attack phase (art replaces it).
  // The Brewmaster's Bonker, placeholder: an oversized wooden tankard with two iron bands, and a brass
  // bell. A group so it can swing through an arc; `tankard.liquid` takes the drink colour. The sprite replaces it.
  const tankard = new THREE.Group();
  {
    const mat = (color) => new THREE.MeshBasicMaterial({ color, depthTest: false });
    const part = (geo, color, y) => { const m = new THREE.Mesh(geo, mat(color)); m.position.y = y; tankard.add(m); return m; };
    part(new THREE.CylinderGeometry(0.2, 0.17, 0.46, 12), 0x8a5a2b, 0);                 // wooden body
    part(new THREE.CylinderGeometry(0.215, 0.215, 0.05, 12), 0x4a4d55, -0.14);          // iron bands
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12), 0x4a4d55, 0.12);
    tankard.liquid = part(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 12), 0xe8b630, 0.235); // the beer
    part(new THREE.SphereGeometry(0.05, 6, 5), 0xd9a520, -0.3);                         // little brass bell
    const handle = part(new THREE.BoxGeometry(0.16, 0.05, 0.05), 0x4a4d55, 0); handle.position.set(0.28, 0, 0);
  }
  tankard.visible = false;
  tankard.traverse((o) => { if (o.isMesh) o.material.depthTest = false; });
  scene.add(tankard);
  const setGroupOrder = (g, n) => g.traverse((o) => { if (o.isMesh) o.renderOrder = n; });
  // Drink colours for the swing (placeholders): lager gold, stout dark, IPA orange, shandy pale, dry grey.
  const DRINK_COLOR = { lager: 0xe8b630, stout: 0x4a2c18, ipa: 0xf08a24, shandy: 0xf0e070, none: 0xb8b8b8 };
  // Stout puddles (placeholder): flat dark discs, a small pool of them.
  const puddleMeshes = Array.from({ length: 8 }, () => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x2e1a0c, transparent: true, opacity: 0.65, depthTest: false }));
    m.visible = false; m.renderOrder = LAYER.SHADOW - 50; scene.add(m); return m;
  });
  // Hit feedback (placeholders): a pale burst where a hit lands, and a beer puddle that fades.
  const impactMeshes = Array.from({ length: 12 }, () => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.55, 1, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0.9, depthTest: false }));
    m.visible = false; m.renderOrder = 100002; scene.add(m); return m;
  });
  const decalMeshes = Array.from({ length: 12 }, () => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.55, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9962a, transparent: true, opacity: 0.5, depthTest: false }));
    m.visible = false; m.renderOrder = LAYER.SHADOW - 40; scene.add(m); return m;
  });
  // Particles and the beer spill projectile (placeholders; the flying-beer sprite is being supplied separately).
  const pool = (n, make) => Array.from({ length: n }, () => { const m = make(); m.visible = false; scene.add(m); return m; });
  const foamBits = pool(60, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false })); m.renderOrder = 100003; return m; });
  const dropBits = pool(40, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: 0xe8b630, transparent: true, depthTest: false })); m.renderOrder = 100003; return m; });
  const splashDiscs = pool(8, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2b830, transparent: true, depthTest: false })); m.renderOrder = 100002; return m; });
  const shots = pool(6, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf2b830, depthTest: false })); m.renderOrder = 100004; return m; });
  const tintColor = new THREE.Color();
  // Enemy health bar (placeholder): a dark backing and a red fill, floating over the enemy.
  const buildHpBar = () => {
    const group = new THREE.Group();
    const back = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.14), new THREE.MeshBasicMaterial({ color: 0x1a0c0c, depthTest: false }));
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.08), new THREE.MeshBasicMaterial({ color: 0xe0304a, depthTest: false }));
    fill.position.z = 0.001;
    group.add(back, fill); group.visible = false;
    return { group, fill };
  };
  // Guard endurance bar (placeholder): over Jack's head while the guard is up or recovering. Blue, then amber, then red as it wears down;
  // grey and refilling while the guard is broken (the cooldown).
  const guardBar = buildHpBar();
  guardBar.fill.material.color.setHex(0x6ab4ff); scene.add(guardBar.group);
  // Foam Splash ring (placeholder): a white ring that grows to the attack's radius while the sim says it is active.
  const splashRing = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthTest: false }));
  splashRing.visible = false; splashRing.renderOrder = 100001; scene.add(splashRing);
  const splashFill = new THREE.Mesh(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6e7b0, transparent: true, opacity: 0.3, depthTest: false }));
  splashFill.visible = false; splashFill.renderOrder = 100000; scene.add(splashFill);
  // Ground hazards (the keg lobber): a red ring that fills in while telegraphing, then an orange disc while it bites.
  const hazardMeshes = pool(8, () => {
    const g = new THREE.Group();
    // dark outline (reads on any floor), a thick coloured ring, a filling disc, and a thin ring that closes in to show the landing time
    g.edge = new THREE.Mesh(new THREE.RingGeometry(0.98, 1.12, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a0505, transparent: true, opacity: 0.85, depthTest: false }));
    g.ring = new THREE.Mesh(new THREE.RingGeometry(0.76, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, depthTest: false }));
    g.disc = new THREE.Mesh(new THREE.CircleGeometry(0.76, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff3030, transparent: true, opacity: 0.35, depthTest: false }));
    g.close = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthTest: false }));
    g.add(g.edge, g.disc, g.ring, g.close); g.traverse((o) => { if (o.isMesh) o.renderOrder = LAYER.SHADOW - 30; });
    return g;
  });
  // Guard (block): a pale arc on the ground in front of Jack showing what the guard covers; red as the guard wears down.
  const guardArc = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20, -1.27, 2.54).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9ad0ff, transparent: true, opacity: 0.25, depthTest: false }));
  guardArc.visible = false; guardArc.renderOrder = 99990; scene.add(guardArc);
  // Camera shake (set from main.js on big moments): decays on its own.
  let shakeMag = 0, shakeLeft = 0;
  // Pickups (placeholder cubes): hops green, water blue, forgotten pint gold. Bob gently.
  const PICKUP_COLOR = { hops: 0x86c440, water: 0x4aa6e8, forgotten_pint: 0xf4c84a, beer_refill: 0xff9a2e };
  const pickupMeshes = new Map();
  const hitRing = debug ? new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffff00, depthTest: false })) : null;
  if (hitRing) { hitRing.visible = false; hitRing.renderOrder = 200000; scene.add(hitRing); }

  const player = buildPlayer(0.4); // greybox box: fallback + the ?view=topdown view
  scene.add(player.group);

  // Upright sprite only makes sense in the tilted view (it is edge-on from straight above).
  const sprite = tilted
    ? buildSpriteSheetMesh(
        JACK.url, JACK.frameW, JACK.frameH, COLS, ROWS,
        JACK.frameW / PIXELS_PER_UNIT, spriteWorldHeight(JACK.frameH))
    : null;
  const spriteH = spriteWorldHeight(JACK.frameH);
  if (sprite) scene.add(sprite.mesh);
  const shadow = buildShadow();
  scene.add(shadow);

  let overlayAdded = false;
  let row = ROW.south;
  let walkTime = 0;

  const follow = createFollowCamera(view);

  // Scale the picture up by a whole number and size it to FILL the window (384 x 216 at 1080p / 4K, a little more
  // world at 1440p / 720p; see computeView). The #stage wrapper is sized to match, so UI placed inside it follows the picture.
  const stage = canvas.parentElement;
  let shownW = 0, shownH = 0;
  const DISPLAY_KEY = "jack-mcdurgan.display"; // "auto" (whole-number pixels, a little more world) or "stretch" (exact view, filled by a fractional scale)
  let displayMode = "auto";
  try { if (localStorage.getItem(DISPLAY_KEY) === "stretch") displayMode = "stretch"; } catch (e) { /* storage blocked: stay on auto */ }
  function fit() {
    const { scale, width, height, internalW, internalH } = computeView(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1, displayMode);
    if (internalW !== shownW || internalH !== shownH) {
      shownW = internalW; shownH = internalH;
      renderer.setSize(internalW, internalH, false); // the drawing surface follows the picture size
      follow.setView(internalW / PIXELS_PER_UNIT, internalH / PIXELS_PER_UNIT);
    }
    stage.style.width = width + "px";
    stage.style.height = height + "px";
    stage.style.setProperty("--s", String(scale)); // UI sizes itself in multiples of this
  }
  fit();
  window.addEventListener("resize", fit);

  const npcRow = new Map(); // current row per NPC (for diagonal hysteresis)
  return {
    get displayMode() { return displayMode; },
    toggleDisplayMode() {
      displayMode = displayMode === "auto" ? "stretch" : "auto";
      try { localStorage.setItem(DISPLAY_KEY, displayMode); } catch (e) { /* ignore */ }
      fit();
      return displayMode;
    },
    // Turn an NPC toward a direction vector {x, y} (sim axes), or back to its placed
    // facing with null. Used while talking so the NPC looks at Jack.
    setNpcFacing(id, vector) {
      const e = npcSprites.get(id);
      if (!e) return;
      const row = vector ? facingToRow(vector, npcRow.get(id) ?? ROW[e.base]) : ROW[e.base];
      npcRow.set(id, row);
      e.spr.setFrame(0, row);
    },
    // Presentation only: shake the camera for ~0.25 s (magnitude in world units; 0.12 = about 2 px).
    shake(mag = 0.12) { shakeMag = Math.max(shakeMag * (shakeLeft > 0 ? 1 : 0), mag); shakeLeft = 0.25; },
    // alpha in [0,1] interpolates between the previous and current tick.
    // frameDt is real elapsed seconds, used only for camera smoothing and animation.
    draw(snap, alpha, frameDt) {
      const p = snap.player;
      const x = p.prevX + (p.x - p.prevX) * alpha;
      const y = p.prevY + (p.y - p.prevY) * alpha;

      if (debug && !overlayAdded) { // ?debug=1: show collision footprints (red) and door triggers (blue)
        overlayAdded = true;
        for (const c of snap.colliders) scene.add(buildFootprintOverlay(c, 0xff2020));
        for (const t of snap.triggers) scene.add(buildFootprintOverlay(t, 0x2060ff));
      }

      for (const t of snap.targets) {
        const m = targetMeshes.get(t.id);
        if (!m) continue;
        const flash = snap.tick - t.hitTick < 12;
        m.material.color.setHex(t.hp <= 0 ? 0x555555 : flash ? 0xd03030 : m.userData.base);
        m.scale.y = t.hp <= 0 ? 0.25 : 1;
        m.position.y = (1.2 * m.scale.y) / 2;
      }

      for (const g of snap.gates) { const m = gateMeshes.get(g.id); if (m) m.visible = !g.open; }
      for (const e of snap.enemies) {
        let m = enemyMeshes.get(e.id);
        if (!m) {
          const url = tilted && e.sprite ? characters[e.sprite] : null;
          m = url
            ? buildSpriteSheetMesh(url, frame.frameW, frame.frameH, COLS, ROWS, frame.frameW / PIXELS_PER_UNIT, spriteWorldHeight(frame.frameH))
            : { mesh: buildObstacle({ kind: "enemy", x: 0, y: 0, w: e.radius * 2, h: e.radius * 2 }), loaded: true, box: true };
          m.walkTime = 0; m.row = ROW.south;
          m.shadow = buildShadow();
          m.bar = buildHpBar();
          scene.add(m.mesh); scene.add(m.shadow); scene.add(m.bar.group);
          enemyMeshes.set(e.id, m);
        }
        const ex = e.prevX + (e.x - e.prevX) * alpha, ey = e.prevY + (e.y - e.prevY) * alpha;
        let color = ENEMY_COLOR[e.mode] ?? e.color, lift = 0;
        const flash = snap.tick - e.hitTick < 5 && e.hp > 0; // a quick red flash when Jack's hit lands
        if (e.mode === "attack" && e.attack) {
          color = e.attack.phase === "windup" ? 0xf2d230 : e.attack.phase === "active" ? 0xe02020 : e.color;
          lift = e.attack.phase === "windup" ? 0.25 * e.attack.progress : 0; // rears up before striking
        }
        const dead = e.mode === "dead";
        if (m.box) {
          m.mesh.material.color.setHex(flash ? 0xff3030 : color);
          m.mesh.scale.y = dead ? 0.2 : 1 + lift;
          m.mesh.position.set(ex, 0.5 * m.mesh.scale.y, ey);
        } else {
          // Sprite: tint shows the telegraph (yellow windup, red strike, white-hot stagger); the sim's facing picks the row.
          const moving = Math.hypot(e.x - e.prevX, e.y - e.prevY) > 1e-4;
          m.walkTime = moving ? m.walkTime + frameDt : 0;
          m.row = facingToRow(e.facing, m.row);
          m.setFrame(frameColumn(moving, m.walkTime), m.row);
          const tint = e.mode === "attack" && e.attack ? (e.attack.phase === "windup" ? 0xffe060 : e.attack.phase === "active" ? 0xff6060 : 0xffffff) : e.mode === "stun" ? 0xffa0a0 : 0xffffff;
          m.mesh.material.color.setHex(dead ? 0x777777 : flash ? 0xff3030 : tint);
          if (!flash && !dead) m.mesh.material.color.multiply(tintColor.setHex(e.tint)); // kinds that share a sheet are told apart by tint
          m.mesh.scale.y = dead ? 0.2 : 1 + lift * 0.4;
          m.mesh.position.set(ex, (spriteWorldHeight(frame.frameH) / 2) * m.mesh.scale.y, ey);
          m.mesh.visible = m.loaded;
        }
        m.shadow.visible = !dead;
        const showBar = !dead && e.hp < e.maxHp; // a health bar once an enemy has been hurt
        m.bar.group.visible = showBar;
        if (showBar) {
          m.bar.group.position.set(ex, (m.box ? 1.15 : spriteWorldHeight(frame.frameH)) + 0.15, ey);
          m.bar.fill.scale.x = Math.max(0.001, e.hp / e.maxHp);
          m.bar.fill.position.x = -(1 - m.bar.fill.scale.x) * 0.4;
          m.bar.group.traverse((o) => { if (o.isMesh) o.renderOrder = sortOrder(ey, true) + 5; });
        }
        m.shadow.position.set(ex, 0.02, ey);
        m.mesh.renderOrder = sortOrder(ey, true);
      }

      // Pickups on the ground, stout puddles, foam: placeholder effects until the art side draws them.
      const seen = new Set();
      for (const k of snap.pickups) {
        seen.add(k.id);
        let m = pickupMeshes.get(k.id);
        if (!m) {
          m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), new THREE.MeshLambertMaterial({ color: PICKUP_COLOR[k.kind] ?? 0xffffff, depthTest: false }));
          scene.add(m); pickupMeshes.set(k.id, m);
        }
        m.position.set(k.x, 0.3 + 0.08 * Math.sin(snap.tick / 12 + k.x), k.y);
        m.rotation.y = snap.tick / 30;
        m.renderOrder = sortOrder(k.y, true) + 1;
      }
      for (const [id, m] of pickupMeshes) if (!seen.has(id)) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); pickupMeshes.delete(id); }
      puddleMeshes.forEach((m, i) => {
        const u = snap.puddles[i];
        m.visible = !!u;
        if (u) { m.position.set(u.x, 0.03, u.y); m.scale.setScalar(u.r * Math.min(1, u.ttl / 30)); }
      });

      { // combat effects, straight from the sim's fx list (age/life are sim ticks)
        const impacts = snap.fx.filter((f) => f.type === "impact"), decals = snap.fx.filter((f) => f.type === "decal");
        impactMeshes.forEach((m, i) => {
          const f = impacts[i]; m.visible = !!f;
          if (f) { m.position.set(f.x, 0.35, f.y); m.scale.setScalar(0.4 + 1.1 * f.t); m.material.opacity = 0.9 * (1 - f.t); }
        });
        decalMeshes.forEach((m, i) => {
          const f = decals[i]; m.visible = !!f;
          if (f) { m.position.set(f.x, 0.04, f.y); m.scale.setScalar(0.7 + 0.5 * Math.min(1, f.t * 6)); m.material.opacity = 0.5 * (1 - f.t); }
        });
      }
      { // foam, droplets, splash bursts and flying beer: all straight from the sim (positions advance with its ticks)
        const of = (type) => snap.fx.filter((f) => f.type === type);
        const place = (list, items, fn) => list.forEach((m, i) => { const f = items[i]; m.visible = !!f; if (f) fn(m, f); });
        place(foamBits, of("foam"), (m, f) => { m.position.set(f.x, 0.35 + 0.5 * f.t, f.y); m.scale.setScalar(1 - 0.5 * f.t); m.material.opacity = 1 - f.t; });
        place(dropBits, of("droplet"), (m, f) => { m.position.set(f.x, 0.3 + 0.6 * Math.sin(Math.PI * f.t), f.y); m.material.opacity = 1 - 0.6 * f.t; });
        place(splashDiscs, of("splash"), (m, f) => { m.position.set(f.x, 0.06, f.y); m.scale.setScalar(0.5 + 1.3 * f.t); m.material.opacity = 0.7 * (1 - f.t); });
        place(shots, snap.projectiles, (m, q) => { m.position.set(q.x, 0.45, q.y); m.renderOrder = sortOrder(q.y, true) + 3; });
      }
      const atk = p.attack;
      const gd = p.guard, guarding = !atk && !p.dodge && !p.defeated && (gd.up || gd.raising);
      tankard.visible = (!!atk && atk.kind !== "splash") || guarding; // the foam splash is a ring, not a swing
      guardArc.visible = guarding;
      const showGuardBar = !p.defeated && (gd.up || gd.raising || gd.broken > 0 || gd.value < gd.max);
      guardBar.group.visible = showGuardBar;
      if (showGuardBar) {
        const frac = gd.broken > 0 ? 1 - gd.broken : gd.value / gd.max; // broken: refills as the cooldown runs out
        guardBar.group.position.set(x, spriteWorldHeight(JACK.frameH) + 0.15, y);
        guardBar.fill.scale.x = Math.max(0.001, frac);
        guardBar.fill.position.x = -(1 - guardBar.fill.scale.x) * 0.4;
        if (gd.broken > 0) guardBar.fill.material.color.setHex(0x8a8aa0);
        else guardBar.fill.material.color.setHex(frac > 0.5 ? 0x6ab4ff : frac > 0.25 ? 0xf2b830 : 0xe0304a); // blue, amber, then red as it runs low
        guardBar.group.traverse((o) => { if (o.isMesh) o.renderOrder = sortOrder(y, true) + 5; });
      }
      if (guarding) { // the mug held up in front: a shield. The arc fills in once the guard is really up, and reddens as it wears down.
        guardArc.position.set(x, 0.06, y);
        guardArc.rotation.y = -Math.atan2(p.facing.y, p.facing.x);
        const low = 1 - gd.value / gd.max;
        guardArc.material.color.setRGB(0.6 + 0.4 * low, 0.82 - 0.5 * low, 1 - 0.7 * low);
        guardArc.material.opacity = gd.up ? 0.3 : 0.12;
        tankard.position.set(x + p.facing.x * 0.45, gd.up ? 0.95 : 0.7, y + p.facing.y * 0.45);
        tankard.quaternion.identity();
        setGroupOrder(tankard, sortOrder(y + p.facing.y * 0.45, true) + 2);
      }
      const tier = Math.max(1, MUGS.findIndex((m) => m.id === p.loadout.mug) + 1);
      tankard.scale.setScalar(1.35 + 0.12 * (tier - 1)); // oversized, and better mugs look bigger
      if (atk) tankard.liquid.material.color.setHex(DRINK_COLOR[atk.drink || "none"]);
      { // Foam Splash: a ring that braces in during the windup, bursts to full radius while active, then fades
        const sp = atk && atk.kind === "splash" ? atk : null;
        splashRing.visible = splashFill.visible = !!sp;
        if (sp) {
          const R = 2.0, k = sp.phase === "windup" ? 0.25 + 0.2 * sp.progress : sp.phase === "active" ? 0.45 + 0.55 * sp.progress : 1;
          const fade = sp.phase === "recovery" ? 1 - sp.progress : 1;
          for (const m of [splashRing, splashFill]) { m.position.set(x, 0.07, y); m.scale.setScalar(R * k); }
          splashRing.material.opacity = 0.85 * fade; splashFill.material.opacity = (sp.phase === "windup" ? 0.1 : 0.32) * fade;
        }
      }
      hazardMeshes.forEach((g, i) => {
        const h = snap.hazards[i]; g.visible = !!h;
        if (!h) return;
        g.position.set(h.x, 0.05, h.y); g.scale.setScalar(h.r);
        g.ring.material.color.setHex(h.active ? 0xff8a1e : 0xff2a2a);
        g.disc.material.color.setHex(h.active ? 0xff8a1e : 0xff2a2a);
        g.disc.material.opacity = h.active ? 0.7 : 0.25 + 0.3 * h.t;    // fills in as it nears landing
        g.ring.material.opacity = h.active ? 1 : 0.75 + 0.25 * Math.abs(Math.sin(h.t * 16)); // pulses while telegraphing
        g.edge.material.opacity = 0.85;
        g.close.visible = !h.active;                                    // a white ring shrinks onto the edge as the keg lands
        g.close.scale.setScalar(2.2 - 1.2 * h.t);
        g.close.material.opacity = 0.35 + 0.6 * h.t;
      });
      if (hitRing) hitRing.visible = !!(atk && atk.hitbox);
      if (atk) {
        // Windup: raised behind Jack. Active: swept through the hitbox. Recovery: lowered back.
        const f = atk.facing, u = atk.progress;
        const ahead = atk.phase === "windup" ? -0.35 * u : atk.phase === "active" ? -0.35 + 1.25 * u : 0.9 - 0.6 * u;
        const height = atk.phase === "windup" ? 0.7 + 0.5 * u : atk.phase === "active" ? 1.2 - 0.5 * u : 0.7 - 0.2 * u;
        tankard.position.set(x + f.x * ahead, height, y + f.y * ahead);
        // Swing arc: tipped back over the shoulder in the windup, whipped forward and down through the active
        // phase (the smack), then eased back. The tilt axis is horizontal and perpendicular to the facing.
        const tilt = atk.phase === "windup" ? -0.4 - 0.9 * u : atk.phase === "active" ? -1.3 + 2.6 * u : 1.3 * (1 - u);
        tankard.quaternion.setFromAxisAngle(new THREE.Vector3(-f.y, 0, f.x), tilt);
        setGroupOrder(tankard, sortOrder(y + f.y * ahead, true) + 2);
        if (hitRing && atk.hitbox) { hitRing.position.set(atk.hitbox.x, 0.05, atk.hitbox.y); hitRing.scale.setScalar(atk.hitbox.r); }
      }

      const order = sortOrder(y, true);
      player.group.position.set(x, 0, y); // sim y -> three z
      player.nose.position.x = p.facing.x * p.radius * 0.8;
      player.nose.position.z = p.facing.y * p.radius * 0.8;
      for (const child of player.group.children) child.renderOrder = order;
      shadow.position.set(x, 0.02, y);

      if (sprite) {
        // Animation state is derived from the snapshot; the sim knows nothing of it.
        const moving = Math.hypot(p.x - p.prevX, p.y - p.prevY) > 1e-4;
        walkTime = moving ? walkTime + frameDt : 0;
        row = facingToRow(p.facing, row);
        sprite.setFrame(frameColumn(moving, walkTime), row);
        // Anchor = bottom-centre of the frame sits on the ground at (x, y).
        sprite.mesh.position.set(x, spriteH / 2, y);
        sprite.mesh.rotation.z = 0;
        sprite.mesh.renderOrder = order;
        sprite.mesh.material.color.setHex(p.dodge ? 0x8ec8ff : p.guard.broken > 0 ? 0xa0a0b8 : 0xffffff); // a pale blue streak while dodging; dull and dazed with a broken guard
        if (p.dodge) { sprite.mesh.position.x -= p.dodge.dx * 0.25; sprite.mesh.position.z -= p.dodge.dy * 0.25; sprite.mesh.position.y -= 0.12; sprite.mesh.scale.set(1.12, 0.88, 1); } else sprite.mesh.scale.set(1, 1, 1);
        const blink = p.invuln > 0 && Math.floor(p.invuln / 4) % 2 === 0; // flicker while immune after a hit
        sprite.mesh.visible = sprite.loaded && !blink && !p.defeated;
        player.group.visible = !sprite.loaded; // box only until the art has loaded
      }

      for (const { spr } of npcSprites.values()) spr.mesh.visible = spr.loaded; // show once the image has loaded

      follow.update(x, y, snap.bounds, frameDt);
      if (shakeLeft > 0) { // jolt the camera by whole internal pixels so the picture stays crisp
        shakeLeft -= frameDt;
        const k = Math.max(0, shakeLeft / 0.25) * shakeMag, px = 1 / PIXELS_PER_UNIT;
        follow.camera.position.x += Math.round((Math.random() * 2 - 1) * k / px) * px;
        follow.camera.position.z += Math.round((Math.random() * 2 - 1) * k / px) * px;
      }
      renderer.render(scene, follow.camera);
    }
  };
}
