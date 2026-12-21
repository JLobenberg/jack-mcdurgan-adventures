import test from "node:test";
import assert from "node:assert/strict";
import { createTitleMenu } from "../src/ui/titleMenu.js";
const C = (hasSave) => [{ id: "test", label: "Test Campaign", hasSave }];
const WITH = { campaigns: C(true), lastId: "test" };
const WITHOUT = { campaigns: C(false), lastId: "test" };

test("without a save the choices are Test Campaign, Options and How to Play; the adventure starts at once", () => {
  const m = createTitleMenu(WITHOUT);
  assert.deepEqual(m.view().items, ["Test Campaign", "Options", "How to Play"]);
  assert.equal(m.pick(), "new:test");
});

test("with a save, Continue comes first and is selected", () => {
  const m = createTitleMenu(WITH);
  assert.deepEqual(m.view().items, ["Continue", "Test Campaign", "Options", "How to Play"]);
  assert.equal(m.view().selected, 0);
  assert.equal(m.pick(), "continue:test");
});

test("selection wraps", () => {
  const m = createTitleMenu(WITH);
  m.move(-1);
  assert.equal(m.view().selected, 3);
  m.move(1);
  assert.equal(m.view().selected, 0);
});

test("Test Campaign over a save asks first, with the safe choice selected", () => {
  const m = createTitleMenu(WITH);
  m.move(1);
  assert.equal(m.pick(), null);
  const v = m.view();
  assert.equal(v.screen, "confirm");
  assert.match(v.heading, /erased/);
  assert.equal(v.selected, 0);
  assert.equal(v.items[0], "Keep my progress");
  assert.equal(m.pick(), null, "confirming the safe choice goes back");
  assert.equal(m.view().screen, "main");
  assert.equal(m.view().selected, 0, "back on Continue");
  m.pick(1); m.move(1);
  assert.equal(m.pick(), "erase:test");
});

test("back() leaves the confirmation; clicking an item picks it", () => {
  const m = createTitleMenu(WITH);
  m.pick(1);
  m.back();
  assert.equal(m.view().screen, "main");
  assert.equal(m.pick(0), "continue:test");
  m.select(9);
  assert.equal(m.view().selected, 0, "out-of-range select ignored");
});

test("Options toggles music and fullscreen from live settings; the main screen uses the title layout", () => {
  const opts = { music: true, fullscreen: false };
  const m = createTitleMenu({ ...WITHOUT, getOptions: () => opts });
  assert.equal(m.view().layout, "left");
  assert.match(m.view().footer, /Navigate/);
  m.move(1);
  assert.equal(m.pick(), null);
  assert.deepEqual(m.view().items, ["Music: On", "Fullscreen: Off", "Screen: Auto", "Vibration: On", "Back"]);
  assert.equal(m.view().layout, "center");
  assert.equal(m.pick(0), "music");
  opts.music = false; opts.fullscreen = true;
  assert.deepEqual(m.view().items, ["Music: Off", "Fullscreen: On", "Screen: Auto", "Vibration: On", "Back"]);
  assert.equal(m.view().screen, "options", "toggling stays on the screen");
  assert.equal(m.pick(2), "display");
  opts.display = "stretch";
  assert.equal(m.view().items[2], "Screen: Stretch to fill");
  assert.equal(m.pick(3), "vibration");
  assert.equal(m.pick(4), null);
  assert.equal(m.view().screen, "main");
});

test("Continue identifies which campaign will resume", () => {
  const campaigns = [...C(true), { id: "adventure", label: "Start the Adventure", hasSave: true }];
  for (const [lastId, name] of [["test", "Test Campaign"], ["adventure", "Adventure"]]) {
    const menu = createTitleMenu({ campaigns, lastId });
    assert.equal(menu.view().items[0], "Continue · " + name);
    assert.equal(menu.pick(), "continue:" + lastId);
  }
});

test("a named Adventure always opens its slot list, even when another campaign was played last", () => {
  const campaigns = [{ id: "adventure", label: "Start the Adventure", hasSave: true }, ...C(true)];
  const menu = createTitleMenu({ campaigns, slotCampaign: "adventure", lastId: "test" });
  assert.equal(menu.pick(), "slots");
  menu.pick(1);
  assert.equal(menu.view().screen, "campaign");
});

test("Development groups only dungeons and keeps nested Continue, erase and Back behavior", async () => {
  const {CAMPAIGNS} = await import("../src/data/campaigns.js");
  const {listSaves,saveKey} = await import("../src/save/save.js");
  const storage={getItem:k=>k===saveKey("sandbox") ? JSON.stringify({v:2,room:"lab_prep"}) : null};
  const menu = createTitleMenu({campaigns:listSaves(CAMPAIGNS,storage),slotCampaign:"adventure"});
  assert.deepEqual(menu.view().items,["Start the Adventure","Dungeon Smash","Development","Options","How to Play"]);
  assert.equal(menu.pick(1),"new:smash");
  menu.pick(2);
  assert.deepEqual(menu.view().items,["Test Campaign","Combat Test · Brewhand Pilot","4-Axis Combat","Test Campaign 2","Test Campaign 3","Test Dungeons","Wild Labyrinth","Tasting Vault · Practice","Back"]);
  assert.equal(menu.pick(7),"taste");
  assert.equal(menu.pick(6),"new:labyrinth");
  assert.equal(menu.pick(3),"new:test2");
  assert.equal(menu.pick(4),"new:test3");
  assert.equal(menu.pick(1),"new:brewhand-pilot");
  assert.equal(menu.pick(2),"new:ranged-aim-test");
  menu.pick(5);
  assert.equal(menu.view().screen,"dungeons");
  assert.deepEqual(menu.view().items,["Combat Test","Dungeon Sandbox","Wild Labyrinth","Root Cellar",
    "Receiving Dock","Combat Test · Labyrinth Fork","Type 1 · Shortcut Loop","Type 2 · Pumpworks",
    "Type 3 · Guardian Route","Dungeon Crawl","Dungeon Crawl V2 · Forgotten Underworks","Root Cellar V2","Original Labyrinth","Back"]);
  menu.pick(1);
  assert.equal(menu.pick(0),"continue:sandbox");
  menu.pick(1);
  assert.equal(menu.pick(1),"erase:sandbox");
  menu.back();
  assert.equal(menu.view().screen,"dungeons");
  assert.equal(menu.view().selected,1);
  for (const [i,id] of [[2,"labyrinth"],[3,"cellar"],[4,"dock"],[5,"brewhand-fork"],
    [6,"dungeon-type-1"],[7,"dungeon-type-2"],[8,"dungeon-type-3"],[9,"dungeon-crawl"],[10,"dungeon-crawl-v2"],[11,"root-cellar-v2"]]) {
    assert.equal(menu.pick(i),"new:"+id);
    assert.ok(CAMPAIGNS.find(c=>c.id===id).sessionOnly);
  }
  assert.equal(menu.pick(12),"new:labyrinth-legacy");
  menu.pick(13);
  assert.equal(menu.view().screen,"development");
  assert.equal(menu.view().items[menu.view().selected],"Test Dungeons");
  menu.back();
  assert.equal(menu.view().screen,"main");
});

test("Wild Labyrinth always starts in the Halls, even with stale save data", async () => {
  const { CAMPAIGNS, campaignById } = await import("../src/data/campaigns.js");
  const { companyRooms } = await import("../src/data/company.js");
  const { openingMusic } = await import("../src/data/music.js");
  const { createStory } = await import("../src/story/story.js");
  const { nextScene } = await import("../src/story/company.js");
  const { listSaves } = await import("../src/save/save.js");
  const storage = { getItem: () => JSON.stringify({ v: 2, room: "wild_gate" }) };
  const menu = createTitleMenu({ campaigns: listSaves(CAMPAIGNS, storage), slotCampaign: "adventure" });
  menu.move(2);
  menu.pick();
  menu.pick(5);
  menu.select(2);
  assert.equal(menu.view().items[menu.view().selected], "Wild Labyrinth");
  assert.equal(menu.pick(), "new:labyrinth");
  const shortcut = campaignById("labyrinth");
  assert.equal(shortcut.sessionOnly, true);
  const room = companyRooms[shortcut.start];
  assert.equal(room.id, "wild_halls");
  assert.equal(nextScene({ room, player: room.playerStart }, createStory(shortcut.initial)), null);
  assert.deepEqual(openingMusic(room, shortcut.initial), {});
});

test("temporary runs offer an exit confirmation without saving or sandbox controls", async () => {
  const { createPauseMenu } = await import("../src/ui/pauseMenu.js");
  const menu = createPauseMenu({ sessionOnly: true });
  assert.ok(!menu.view().items.includes("Save Game"));
  assert.ok(!menu.view().items.includes("Developer panel"));
  menu.move(-1);
  menu.pick();
  assert.deepEqual(menu.view().items, ["Exit to Main Menu", "Cancel"]);
  menu.back();
  assert.equal(menu.view().screen, "main");
  menu.pick();
  assert.equal(menu.pick(), "exit");
  assert.ok(createPauseMenu().view().items.includes("Save Game"));
});

test("Root Cellar starts a fresh temporary Company run with the farm gate open and cellar untouched", async () => {
  const { CAMPAIGNS, campaignById } = await import("../src/data/campaigns.js");
  const { companyRooms } = await import("../src/data/company.js");
  const { createStory } = await import("../src/story/story.js");
  const { companyObjective } = await import("../src/story/company.js");
  const { listSaves } = await import("../src/save/save.js");
  const { createInventory, addItem } = await import("../src/sim/inventory.js");
  const storage = { getItem: () => JSON.stringify({ v: 2, room: "dry_vault" }) };
  const menu = createTitleMenu({ campaigns: listSaves(CAMPAIGNS, storage), slotCampaign: "adventure" });
  menu.pick(2);
  menu.pick(5);
  assert.equal(menu.view().items.filter(label => label === "Root Cellar").length, 1);
  assert.equal(menu.pick(3), "new:cellar");
  const c = campaignById("cellar");
  assert.ok(c.development && c.sessionOnly);
  const hall = companyRooms[c.start], story = createStory(c.initial);
  assert.equal(hall.id, "dry_root");
  assert.equal(hall.dungeon.id, "dry_root");
  assert.ok(story.matches(companyRooms.dry_village.exits.find(z => z.id === "north").when));
  assert.ok(hall.cast.every(n => story.get(n.joinedWhen)));
  assert.ok(hall.gates.every(g => !story.get(g.openWhen)));
  assert.ok(!Object.keys(c.initial).some(k => k.startsWith("root_") || k.startsWith("got_")));
  assert.match(companyObjective(story,hall.id).local,/Pumps north/);
  const pack = createInventory();
  for (const [id, qty] of Object.entries(c.kit)) assert.ok(addItem(pack,id,qty).ok);
  assert.ok(pack.backpack.includes(null));
});

test("Party is available only with a roster and returns focus to its pause row", async () => {
  const { createPauseMenu } = await import("../src/ui/pauseMenu.js");
  assert.ok(!createPauseMenu().view().items.includes("Party"));
  const party = ["Jack · 4/5 hearts"];
  const menu = createPauseMenu({ party: () => party });
  const row = menu.view().items.indexOf("Party");
  menu.pick(row);
  assert.deepEqual(menu.view().lines, party);
  menu.back();
  assert.equal(menu.view().selected, row);
  party.push("Melvin");
  menu.openParty();
  assert.deepEqual(menu.view().lines, party);
  menu.pick();
  assert.equal(menu.view().screen, "main");
});
