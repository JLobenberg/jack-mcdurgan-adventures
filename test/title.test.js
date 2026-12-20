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

test("development tools retain their own continue, erase and back actions", async () => {
  const {CAMPAIGNS} = await import("../src/data/campaigns.js");
  const menu = createTitleMenu({ campaigns: CAMPAIGNS.map(c=>({...c,hasSave:c.id==="sandbox"})),slotCampaign:"adventure" });
  assert.deepEqual(menu.view().items,["Start the Adventure","Development","Options","How to Play"]);
  menu.pick(1);
  assert.deepEqual(menu.view().items,["Test Campaign","Combat Test","Dungeon Sandbox","Back"]);
  menu.pick(2);
  assert.equal(menu.pick(0),"continue:sandbox");
  menu.pick(1);
  assert.equal(menu.pick(1),"erase:sandbox");
  menu.back();
  assert.equal(menu.view().screen,"development");
  menu.pick(3);
  assert.equal(menu.view().screen,"main");
});
