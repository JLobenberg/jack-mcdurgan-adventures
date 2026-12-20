import { defense, textFor } from "../data/tutorials.js";
import { lines, wakeBanter, pieBanter } from "../data/companyLines.js";
import { places } from "../data/company.js";
import { syncParty } from "../sim/party.js";
import { buildEnemies } from "../sim/enemies.js";

export const exchanges = ["ambition", "home", "last_words", "shoulder", "company", "blue"];
const route = [
  ["chicken", "dry_arrival", "Find civilization."],
  ["co_first", "dry_arrival", "Defend yourself! Smack or dodge the chicken."],
  ["affliction", "dry_arrival", "Meet the stranger by the bushes east of the bend."],
  ["walk", "dry_crossing", "Follow the north road to Schnitzelfritz."],
  ["assist", "dry_crossing", "Clear the road with Melvin."],
  ["tap", "dry_village", "Cross the bridge. Find the pub to the west."],
  ["publican", "dry_tap", "Enter the tavern and approach the publican."],
  ["friends", "dry_village", "Follow Eastern Lane to the pies by the cottage."],
  ["business", "dry_office", "Meet Mayor McWuzzle in the office north of the pub."]
];
const flag = (id) => (id.startsWith("co_") ? id : "co_" + id);
export function companyObjective(story, room, padMode = false) {
  const done = story.get("co_business");
  const [beat, goal, task] = route.find(([id]) => !story.get(flag(id))) || [
    "farm",
    "dry_fields",
    "Investigate the increasingly aggressive livestock and discover what is causing their unusual behavior."
  ];
  const title = done
    ? "Trouble on the Farms"
    : story.get("co_publican")
      ? "The Dry Tap Affliction"
      : "The Unlikely Company";
  let text = task;
  if (goal !== room) {
    if (room === "dry_office" || room === "dry_tap") text = "Leave by the south door.";
    if (room === "dry_orchard") text = "Return east to Barstool Meadow.";
    if (room === "dry_arrival") text = "Take the north road with Melvin.";
    if (room === "dry_crossing") text = "Continue north across the bridge.";
    if (room === "dry_village" && goal === "dry_fields") text = "Follow the east road to the farms.";
  }
  if (beat === "co_first") text = story.get("lesson_sparring") > 0 ? "Practice with the chicken." : textFor(defense, padMode ? "pad" : "keys");
  if (room === "dry_tap" && beat === "publican") text = "Walk up to the bar.";
  if (room === "dry_office" && beat === "business") text = "Approach McWuzzle’s desk.";
  if (room === "dry_fields") text = "Investigate the aggressive livestock.";
  if (room === "dry_fields" && story.get("co_fields_clear")) text = "Part 1 complete · Explore with your company.";
  return {
    number: 1,
    title,
    task: story.get("co_publican") && !done ? "Speak with Mayor McWuzzle to learn what happened to the brewery." : task,
    text,
    location: places[room],
    company: true
  };
}

export function nextScene(state, story) {
  const { room, player: p } = state;
  const has = (name) => story.get(flag(name));
  const near = (x, y, r) => Math.hypot(p.x - x, p.y - y) <= r;
  switch (room.id) {
    case "dry_arrival":
      if (!has("pint")) return "pint";
      if (!has("wake")) return "wake";
      if (!has("chicken") && near(16, 12, 4.6)) return "chicken";
      if (has("co_first") && !has("gravy")) return "gravy";
      if (has("gravy") && !has("leaf") && near(19, 11.25, 3)) return "leaf";
      if (has("leaf") && !has("affliction")) return "affliction";
      break;
    case "dry_crossing":
      if (!has("walk")) return "walk";
      if (has("co_help") && !has("assist")) return "assist";
      break;
    case "dry_village":
      if (!has("tap") && near(14, 14, 5)) return "tap";
      if (has("publican") && !has("pies") && near(38, 27, 3.2)) return "pies";
      if (has("pies") && !has("friends")) return "friends";
      break;
    case "dry_tap":
      if (!has("publican") && near(12, 6, 3.2)) return "publican";
      break;
    case "dry_office":
      if (has("friends") && !has("business") && near(12, 6, 3.2)) return "business";
      break;
  }
  return null;
}

// Story state is serialized by the existing slot store. Save the source line
// rather than its page so switching screen sizes never skips part of a scene.
export function createCompany({ state, story, conversations, dialogue, paginate, notify, stage }) {
  conversations["company-road"] = { lines: ["East to Barstool Meadow. If the milestone follows you home, please return it."] };
  conversations["company-lane"] = {
    lines: ["Eastern Lane. Follow the washing round the bend to the cottage of Mr. Farty Pants."]
  };
  const id = state.room.id;
  let scene = null,
    pageMap = [],
    lastBeat = -1,
    age = 0,
    wait = Number(story.get("co_wait")),
    banter = null,
    remaining = 0;
  const waiting = id === "dry_arrival" ? "co_chicken" : id === "dry_crossing" ? "co_walk" : null;
  if (waiting && !story.get(waiting)) state.enemies = [];
  syncParty(state, story);
  function savedLine(key) {
    let index = story.get("line_" + key);
    // Old saves used lines 5–8 for the shorter exchange. Resume at the
    // laugh or preserve the exact line once the search had resumed.
    if (key === "leaf" && !story.get("leaf_banter") && index >= 5) {
      index = index < 9 ? 5 : index + wakeBanter.length - 4;
    } else if (key === "leaf" && story.get("leaf_banter") === true && index >= 12) {
      // The first version of the wake had eight lines, including Melvin's cutoff.
      index += wakeBanter.length - 8;
    }
    if (key === "pies" && !story.get("pie_banter") && index >= 11) index += pieBanter.length;
    return Number.isInteger(index) && lines[key][index] ? index : 0;
  }
  function begin(key) {
    scene = key;
    const start = savedLine(key);
    const script = lines[key].map(([speaker, text]) => ({ speaker, text }));
    pageMap = script.flatMap(({ text }, i) => Array(paginate ? paginate(text).length : 1).fill(i));
    conversations["company-" + key] = { lines: script, set: { [flag(key)]: true } };
    dialogue.open("company-" + key);
    while (pageMap[dialogue.view().index] < start && dialogue.isOpen) {
      dialogue.update(60);
      dialogue.advance();
    }
    lastBeat = -1;
  }
  function finish() {
    const old = scene;
    scene = null;
    // Hand control back where Jack finished walking past Melvin on the road.
    if (old === "affliction") {
      const melvin = state.room.cast[0];
      const x = melvin.x - 1.25,
        y = melvin.y - 1.15;
      Object.assign(state.player, { x, y, prevX: x, prevY: y, facing: { x: 0, y: -1 } });
    }
    syncParty(state, story, old);
    if (old === "affliction" || old === "friends") {
      notify((old === "friends" ? "Mr. Farty Pants" : "Melvin") + " has joined your party!", 3100);
      stage.sound("join");
    }
    if (old === "chicken" || old === "walk") {
      state.projectiles = [];
      state.player.attack = null;
      state.enemies = buildEnemies(state.room);
    }
    if (old === "publican") notify("The Dry Tap Affliction · Speak to Mayor McWuzzle", 3300);
    if (old === "business") notify("Quest unlocked · Trouble on the Farms", 3300);
    stage.end(old);
  }
  function speak(key, dt) {
    const k = "line_" + key;
    const i = savedLine(key);
    const [name, text] = lines[key][i];
    if (!remaining) remaining = Math.max(2, 0.7 + text.length / 19);
    stage.caption(name, text);
    remaining = Math.max(0, remaining - dt);
    if (remaining) return;
    if (i + 1 < lines[key].length) story.apply({ [k]: i + 1 });
    else {
      story.apply({ [flag(key)]: true, co_wait: 0 });
      stage.caption();
      banter = null;
      if (key === "walk") finish();
    }
  }
  return {
    get active() {
      return !!scene;
    },
    get walking() {
      return scene === "walk";
    },
    skipLine() {
      remaining = 0.001;
    },
    update(dt, blocked, holdBanter = false) {
      stage.caption();
      if (blocked) return;
      if (state.player.defeated) {
        stage.pose(null, 0, 0);
        return;
      }
      if (scene && scene !== "walk" && !dialogue.isOpen) finish();
      if (!scene && !dialogue.isOpen) {
        const key = nextScene(state, story);
        if (key === "walk") scene = key;
        else if (key) begin(key);
      }
      if (scene === "walk") {
        stage.pose(null, 0, 0);
        speak("walk", dt);
        return;
      }
      if (scene) {
        const beat = pageMap[dialogue.view().index];
        if (lastBeat !== beat) {
          lastBeat = beat;
          age = 0;
          const progress = { ["line_" + scene]: beat };
          if (scene === "leaf") progress.leaf_banter = 2;
          if (scene === "pies") progress.pie_banter = true;
          story.apply(progress);
          stage.cue(scene, beat);
        }
        age += dt;
        stage.pose(scene, beat, age);
        return;
      }
      stage.pose(null, 0, 0);
      if (holdBanter) return;
      const p = state.player;
      if (
        !story.get("co_friends") ||
        dialogue.isOpen ||
        state.room.indoor ||
        state.enemies.some((e) => e.hp > 0) ||
        p.attack ||
        p.dodge ||
        p.knockTicks ||
        state.hazards.length
      )
        return;
      if (!banter) {
        if (Math.hypot(p.vx, p.vy) < 0.1) return;
        const next = exchanges.find((k) => !story.get(flag(k)));
        if (!next) return;
        wait += dt;
        if (Math.floor(wait) > Number(story.get("co_wait"))) story.apply({ co_wait: Math.floor(wait) });
        const previous = exchanges.some((k) => story.get(flag(k)));
        if (wait < (previous ? 35 : 6) && !savedLine(next)) return;
        banter = next;
        wait = 0;
      }
      if (banter) speak(banter, dt);
    }
  };
}
