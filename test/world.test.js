// The real campaign ("adventure"): registered, starts in Jack's valley room, and that room is playable data.
import test from "node:test";
import assert from "node:assert/strict";
import { CAMPAIGNS, campaignById } from "../src/data/campaigns.js";
import { ROOMS } from "../src/data/rooms.js";
import { createState, step, snapshot, indexDefs, activeColliders } from "../src/sim/index.js";
import { resolveCircleAabb } from "../src/sim/collision.js";
import { readFileSync } from "node:fs";

const json = (f) => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"));
const propDefs = { ...indexDefs(json("assets/props/manifest.json"), "props", "./assets"), ...indexDefs(json("assets/buildings/manifest.json"), "buildings", "./assets") };

test("the real campaign is first on the title screen and has its own save slot and start room", () => {
  const c = campaignById("adventure");
  assert.ok(c); assert.equal(CAMPAIGNS[0].id, "adventure");
  assert.ok(ROOMS[c.start], "start room exists");
  assert.equal(new Set(CAMPAIGNS.map((x) => x.id)).size, CAMPAIGNS.length, "unique campaign ids");
});

test("Jack's valley room: right size, terrain map matches its bounds, Jack starts in the open and can walk", () => {
  const room = ROOMS.schnitzelfritz_01;
  const rows = room.terrain.rows;
  assert.equal(rows.length, room.bounds.maxY); assert.ok(rows.every((r) => r.length === room.bounds.maxX));
  assert.ok(room.bounds.maxX >= 24 && room.bounds.maxY >= 13.5);
  const s = createState(room, propDefs);
  for (const c of activeColliders(s)) assert.equal(resolveCircleAabb(room.playerStart, 0.4, c), false, `start overlaps ${c.id}`);
  const x0 = snapshot(s).player.x;
  for (let i = 0; i < 30; i++) step(s, { moveX: 1, moveY: 0 }, 1 / 60);
  assert.ok(snapshot(s).player.x > x0, "Jack moves");
});
