import {rootCellarV2} from "../data/world/rootCellarV2.js";
import {companyRooms} from "../data/company.js";
import {floorMap} from "./floorMap.js";
import { renderMap } from "./maps.js";
import { categories } from "../data/tutorials.js";
import { lessonIcon } from "./tutorialView.js";
// Quest journal: a small panel (toggle with Tab) showing each quest, its current objective, the
// discovery counter and whether the way out is open. Pure DOM; redraws only when the story changed.
import { fillText } from "../story/story.js";

export function createJournal(
  stage,
  quests,
  story,
  resources = () => ({ hops: 0, water: 0 }),
  objective = null,
  guide,
  device = () => "keys",
  mapState = null
) {
  const panel = document.createElement("div"),
    el = document.createElement("section");
  panel.id = "journal";
  const shade = document.createElement("div");
  shade.id = "journal-shade";
  shade.hidden = true;
  stage.append(shade, panel);
  shade.onclick = close;
  const tabs = mapState?.room.plan ? ["quests","floor","library"] : mapState ? ["quests", "library", "town", "world"] : ["quests", "library"];
  const otherFloor=mapState?.room.plan?.wild && (mapState.room.id==="wild_halls"?"wild_depths":"wild_halls");
  if(otherFloor) tabs.splice(2,0,"otherFloor");
  const dockSurvey=mapState?.room.id==="dry_dock" && story.get("root_v2");
  if (mapState?.room.dungeon?.id === "dry_root" && !mapState.room.plan) tabs.splice(2,0,"cellar");
  if (mapState?.room.plan?.rootV2) tabs.push("town","world");
  if (mapState?.room.worldSite?.floors.includes(mapState.room.id)) tabs.push("world");
  const labels = { otherFloor:otherFloor==="wild_halls"?"Halls":"Depths",floor:otherFloor?(otherFloor==="wild_halls"?"Depths":"Halls"):"Floor map", cellar: "Cellar", quests: "Quests", library: "Tutorials", town: "Town map", world: "World map" };
  let tab = "quests",
    filter = null,
    selected = 0;
  const entries = () => guide.pages(device(), filter);
  function close() {
    panel.classList.remove("show");
    shown = false;
    shade.hidden = true;
  }
  function select(index) {
    const count = entries().length;
    selected = count ? (index + count) % count : 0;
    render();
  }
  function render() {
    drawn = key();
    const map = tab === "otherFloor" || tab === "floor" || tab === "world" || tab === "town" || tab === "cellar";
    panel.classList.toggle("cartography", map);
    panel.classList.toggle("quest-log", tab === "quests" && !!objective);
    panel.innerHTML = `<nav>${tabs.map((id) => `<button data-tab="${id}" aria-pressed="${tab === id}">${labels[id]}</button>`).join("")}
      <button data-close>Close ×</button></nav>`;
    panel.append(el);
    if (tab==="floor") el.innerHTML=floorMap(story,mapState);
    else if(tab==="otherFloor") {
      const room=companyRooms[otherFloor];
      el.innerHTML=story.get(room.plan.survey) || room.plan.chambers.some(c=>story.get(c.visit))
        ? floorMap(story,{room,gates:room.gates.map(g=>({...g,open:story.get(g.openWhen)}))})
        : "<p>Uncharted. Explore this floor or find the survey.</p>";
    }
    else if(tab==="cellar" && dockSurvey) {
      const room=rootCellarV2.rooms[0];
      el.innerHTML=floorMap(story,{room,gates:room.gates.map(g=>({...g,open:story.get(g.openWhen)}))});
    }
    else if (map) el.innerHTML = renderMap(tab, story, mapState);
    else if (tab === "quests") draw();
    else {
      const pages = entries(),
        page = pages[selected];
      const groups = Object.entries(categories)
        .map(([id, name]) => {
          const links = pages
            .map((p, i) =>
              p.category === id ? `<button data-index="${i}" aria-pressed="${selected === i}">${p.title}</button>` : ""
            )
            .join("");
          return links ? `<div class="group">${name}</div>${links}` : "";
        })
        .join("");
      el.innerHTML = page
        ? `<div class="library"><div>${groups}</div><article>
        ${lessonIcon(page.item)}<h3>${page.title}</h3><div class="meta">${page.status} · Review</div>
        ${page.lines.map((line, i) => `<p>${i + 1}. ${line}</p>`).join("")}
        ${filter ? '<button data-tab="library">All tutorials</button>' : ""}</article></div>`
        : "<p>Lessons appear here as you encounter them.</p>";
    }
    const footer = document.createElement("footer");
    footer.textContent =
      device() === "pad"
        ? "← → Tabs   ↑ ↓ Lessons   LB/RB Scroll   B Back"
        : device() === "mouse"
          ? "Choose a tab or lesson to read it."
          : "← → Tabs   ↑ ↓ Lessons   PgUp/Dn Scroll   Esc Back";
    if (tab === "quests" && objective)
      footer.textContent = device() === "pad" ? "D-pad ← → Tabs   LB/RB Scroll   B Back" :
        device() === "mouse" ? "Click a tab to switch pages" : "← → Tabs   PgUp/Dn Scroll   Esc Back";
    if (map)
      footer.textContent =
        ((tab === "floor" || tab==="otherFloor") ? ((mapState.room.plan.rootV2 && mapState.room.name) || mapState.room.plan.title || (mapState.room.plan.wild ? "Wild Labyrinth" : "Underworks")) : tab === "cellar" ? "Root Cellar" : tab === "world" ? "Visited places" : "Village plan") +
        "   ·   " +
        (device() === "pad"
          ? "D-pad ← → Tabs   B Back"
          : device() === "mouse"
            ? "Click a tab to switch maps"
            : "← → Tabs   Esc Back");
    panel.append(footer);
    panel.querySelector("[data-index][aria-pressed=true]")?.scrollIntoView({ block: "nearest" });
  }
  function show(next = "quests", subset = null) {
    if(otherFloor && (next==="floor" || next==="otherFloor") && story.get("wl_survey") && !story.get("wl_map_read"))
      story.apply({wl_map_read:true});
    tab = next;
    filter = subset;
    selected = 0;
    shown = true;
    shade.hidden = false;
    panel.classList.add("show");
    render();
    panel.scrollTop = el.scrollTop = 0;
  }
  const trackable = sides => sides?.find(q => q.trackingId && !q.done);
  function toggleLedger() {
    const goal = objective?.();
    if (tab !== "quests") return;
    const side = trackable(goal?.sides);
    if (side) story.apply({ tracked_side: story.get("tracked_side") === side.trackingId ? 0 : side.trackingId });
    else if (goal?.trackLedger || goal?.trackDock) story.apply({ track_nell: !story.get("track_nell") });
    else return;
    render();
    el.scrollTop = 0;
  }
  panel.onclick = (e) => {
    const data = e.target.closest("button")?.dataset;
    if (!data) return;
    if (data.close !== undefined) close();
    else if (data.track !== undefined) toggleLedger();
    else if (data.tab) show(data.tab);
    else select(Number(data.index));
  };
  let shown = false,
    drawn = "";

  const key = () => {
    const r = resources();
    return `${device()}/${story.version}/${r.hops}/${r.water}`;
  };

  function draw() {
    drawn = key();
    const { hops, water, supplyLabel } = resources();
    if (objective) {
      const { number, title, text, task, test, company, location, sides = [], local, why, returnText, trackLedger, trackDock, protectedIngredients, clues: trail = [] } = objective();
      if (test) {
        el.innerHTML = `<h3>${title}</h3><div class="q"><b>Next step</b><span>${text}</span>
          ${task ? `<span>${task}</span>` : ""}</div><div class="meta">Hops ${hops} · Water ${water}</div>`;
        return;
      }
      if (company) {
        const party = story.get("co_friends")
          ? "Jack · Melvin · Mr. Farty Pants"
          : story.get("co_affliction")
            ? "Jack · Melvin"
            : "Jack";
        const side = trackable(sides);
        const tracking = side ? story.get("tracked_side") === side.trackingId : !!story.get("track_nell");
        const shortcut = device() === "pad" ? "A · " : device() === "mouse" ? "" : "T · ";
        const track = side || trackLedger || trackDock ? `<button data-track aria-pressed="${tracking}">${shortcut}${tracking ? "Untrack" : "Track"} ${side ? side.title : trackDock ? "dock" : "ledger"}</button>` : "";
        el.innerHTML = `${track}<h3>${number === 0 ? "Prologue · The Mysterious Pint" : mapState?.room.lastRound ? "Act I · The Last Round" : "Act I · The Unlikely Company"}</h3><div class="q"><b>${title}</b>
          <span>${why ? task : text}</span>
          ${why ? `<span>${why}</span>` : text === task ? "" : `<span>${task}</span>`}</div>
          ${local || why ? `<div class="q"><b>${location}</b><span>${local || text}</span></div>` : ""}
          ${returnText ? `<div class="q"><b>Return route</b><span>${returnText}</span></div>` : ""}
          ${protectedIngredients ? `<div class="q"><b>Protected for the recipe</b><span>${protectedIngredients}</span><span>Crafting uses backpack supplies only.</span></div>` : ""}
          ${trail.length ? `<div class="q"><b>On the trail</b>${trail.map(note => `<span>· ${note}</span>`).join("")}</div>` : ""}
          ${sides.map(q => `<div class="q${q.done ? " done" : ""}"><b>SIDE · ${q.title}${q.done ? " · Done" : ""}</b><span>${q.text}</span></div>`).join("")}
          <div class="meta">${local || why ? "" : location + " · "}${party}<br>${supplyLabel ? supplyLabel + " · " : ""}Hops ${hops} · Water ${water}</div>`;
        return;
      }
      const clues = [
        ["dry_sample", "Blue residue in the farm water."],
        ["dry_seal", "Someone dug up through the cemetery."],
        ["dry_private", "Melvin will tell them when he is ready."],
        ["dry_public", "Stand beside Melvin when he tells them."],
        ["dry_map", "The leak starts at the brewery."],
        ["dry_supplies", "Six pumps delivered after closing."],
        ["dry_key", "Someone tampered with the safety pin."]
      ];
      el.innerHTML =
        `<h3>Act I · The Dry Valley</h3><div class="q"><b>${number}/8 · ${title}</b>
        <span>${text} ${text === task ? "" : task}</span></div>` +
        clues
          .filter(([flag]) => story.get(flag))
          .map(([, note]) => `<div class="q done"><span>· ${note}</span></div>`)
          .join("") +
        `<div class="meta">Hops ${hops} · Water ${water}</div>`;
      return;
    }
    const rows = quests
      .filter((q) => story.matches(q.started))
      .map((q) => {
        const done = story.matches(q.done);
        const obj = done ? "Done." : fillText((q.objective.find((o) => story.matches(o.when)) || {}).text || "", story);
        return `<div class="q ${done ? "done" : ""}"><b>${done ? "\u2713" : "\u2022"} ${q.title}</b><span>${obj}</span></div>`;
      });
    el.innerHTML =
      `<h3>Journal</h3>${rows.join("") || '<div class="q"><span>Nothing yet. Talk to people, read signs.</span></div>'}` +
      `<div class="meta">Discoveries: ${Number(story.get("discoveries")) || 0}/3 \u00b7 Road north: ${story.get("exit_unlocked") ? "open" : "blocked"}</div>` +
      (hops || water ? `<div class="meta">Hops: ${hops} \u00b7 Water: ${water}</div>` : "");
  }
  return {
    toggle() {
      if (shown) close();
      else show();
    },
    help(subset = null) {
      show("library", subset);
    },
    input(code) {
      if (["Escape", "Tab", "KeyM", "KeyI"].includes(code)) close();
      else if (tab === "quests" && (code === "KeyT" || code === "Enter")) toggleLedger();
      else if (code === "PageUp" || code === "PageDown") {
        const area = panel.classList.contains("quest-log") ? el : panel.querySelector("article") || panel;
        area.scrollTop += (code === "PageUp" ? -1 : 1) * area.clientHeight * 0.8;
      }
      else if (code === "KeyH" || (filter && code === "Enter")) show("library");
      else if (code === "ArrowRight" || code === "ArrowLeft") {
        const delta = code === "ArrowRight" ? 1 : -1;
        show(tabs[(tabs.indexOf(tab) + delta + tabs.length) % tabs.length]);
      } else if (tab === "library" && (code === "ArrowUp" || code === "ArrowDown"))
        select(selected + (code === "ArrowUp" ? -1 : 1));
    },
    update() {
      if (shown && drawn !== key()) render();
    },
    get open() {
      return shown;
    }
  };
}
