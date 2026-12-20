import { tutorials, textFor, categories } from "../data/tutorials.js";
import { addItem, countOf } from "../sim/inventory.js";

// The slot's ordinary story flags survive travel, reloads and legacy saves.
// Positive numbers are the discovery order. Negative values are final.
const key = (id) => "lesson_" + id;
export function createTutorials(story, definitions = tutorials) {
  const status = (t) => story.get(key(t.id));
  let active = null;
  const pending = () => definitions.filter((t) => status(t) > 0).sort((a, b) => status(a) - status(b));
  function discover(context) {
    for (const t of definitions) {
      if (status(t) || !t.trigger(context)) continue;
      const order = Number(story.get("lesson_order")) + 1;
      story.apply({ lesson_order: order, [key(t.id)]: t.reference ? -1 : order });
    }
  }
  return {
    discover,
    update(c) {
      active = null;
      if (!c.safe || c.blocked) return null;
      discover(c);
      for (const t of pending()) {
        if (t.available && !t.available(c)) continue;
        const index = t.steps.findIndex((s) => !s.done(c));
        if (index < 0) {
          story.apply({ [key(t.id)]: -1 });
          continue;
        }
        active = t;
        const step = t.steps[index];
        return {
          id: t.id,
          title: t.title,
          item: t.item,
          position: index + 1,
          total: t.steps.length,
          target: step.target,
          text: textFor(step, c.device)
        };
      }
      return null;
    },
    // An instantaneous action can remove the item before the next render.
    // Evaluate its completion against the confirmed action at the time of use.
    action(context) {
      for (const t of pending()) {
        if (!t.steps.every((step) => step.done(context))) continue;
        story.apply({ [key(t.id)]: -1 });
        if (active === t) active = null;
        return;
      }
    },
    skip() {
      if (!active) return false;
      story.apply({ [key(active.id)]: -2 });
      active = null;
      return true;
    },
    pages(device, filter) {
      const order = Object.keys(categories);
      return definitions
        .filter((t) => status(t) && (!filter || filter.includes(t.category)))
        .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category))
        .map((t) => ({
          id: t.id,
          title: t.title,
          category: t.category,
          item: t.item,
          status: status(t) === -2 ? "Skipped" : status(t) === -1 ? "Completed" : "In progress",
          lines: t.steps.map((s) => textFor(s, device))
        }));
    }
  };
}

// Only gameplay processes combat events or supplies the first snack.
// The journal only calls pages(), even during an unfinished lesson.
export function createFieldGuide(state, story) {
  const lessons = createTutorials(story);
  const p = state.player;
  const ongoing = () => !story.get("lesson_heal") || story.get("lesson_heal") > 0;
  return {
    ...lessons,
    event(ev) {
      if (ev.type === "swing") lessons.discover({ fought: true });
      if (ev.type === "splash") lessons.discover({ foam: true });
      if (ev.type === "spill") lessons.discover({ blast: true });
      if (!ongoing()) return;
      if (ev.type === "hurt") {
        story.apply({ lesson_wound: !p.defeated, lesson_victory: false });
      }
      if (ev.type === "hit" && ev.kill && !ev.dummy && story.get("lesson_wound")) story.apply({ lesson_victory: true });
    },
    tick(ui) {
      const injured = p.hp > 0 && p.hp < p.maxHp;
      const safe =
        state.waves.next >= state.waves.list.length &&
        !p.defeated &&
        !p.knockTicks &&
        !p.attack &&
        !p.dodge &&
        !state.hazards.length &&
        !state.enemies.some((e) => e.hp > 0 && (e.mode !== "idle" || Math.hypot(e.x - p.x, e.y - p.y) < 8));
      const context = {
        ...ui,
        safe,
        injured,
        wounded: story.get("lesson_wound"),
        victory: story.get("lesson_victory"),
        moved: Math.hypot(p.vx, p.vy) > 0,
        fought: story.get("co_chicken")
      };
      if (!ui.blocked && safe && injured && context.wounded && context.victory && !story.get("lesson_heal")) {
        if (!countOf(p.inventory, "pub_pretzel") && !addItem(p.inventory, "pub_pretzel").ok) context.victory = false;
      }
      context.hasFood = countOf(p.inventory, "pub_pretzel") > 0;
      return lessons.update(context);
    }
  };
}
