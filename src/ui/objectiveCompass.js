import { questWaypoint } from "../story/questWaypoint.js";
import { createAdventureRoute } from "../story/adventureCompass.js";
import { objectiveCue } from "../story/ledgerCompass.js";

const expandedMs = 4000;
const preference = "jack.compass.enabled";
const directions = ["east", "southeast", "south", "southwest", "west", "northwest", "north", "northeast"];

export function createObjectiveCompass(stage, rooms, room, story, objective, state, route = null, { adventure = false, campaign = adventure } = {}) {
  const guidance = route || (adventure ? createAdventureRoute(rooms, state, story, objective) : null);
  const doc = stage.ownerDocument;
  const root = doc.createElement("div");
  root.id = "ledger-compass";
  root.hidden = true;
  if (route) root.classList.toggle("smash-route",true);
  if (adventure) root.classList.toggle("slide-to-wallet", true);
  root.setAttribute("role", "img");
  const needle = doc.createElement("i");
  const label = doc.createElement("span");
  root.append(needle, label);
  stage.append(root);

  let enabled = true, version = -1, cue = null, waypoint, storage;
  let updateKey = null, remaining = expandedMs, lastVisible = null, compact = false;
  try {
    storage = doc.defaultView?.localStorage;
    enabled = storage?.getItem(preference) !== "off";
  } catch { /* optional */ }
  const win = doc.defaultView;
  const reduced = (route || adventure) && win?.matchMedia?.("(prefers-reduced-motion: reduce)");
  let slide;
  function settle() {
    if (!slide) return;
    slide.cancel();
    slide = null;
    win.removeEventListener("resize", settle);
    reduced.removeEventListener("change", settle);
  }
  function setCompact(value) {
    settle();
    compact = value;
    const wallet = compact && stage.querySelector(".wallet");
    // Measure the needle, not the label. Move only the outer icon so steering
    // continues independently while it slides into the wallet row.
    const from = wallet && reduced && !reduced.matches && root.animate && needle.getBoundingClientRect();
    root.classList.toggle("compact", compact);
    if (wallet) wallet.before(root);
    else stage.append(root);
    if (!from) return;
    const to = needle.getBoundingClientRect();
    const dx = from.left - to.left + (from.width - to.width) / 2;
    const dy = from.top - to.top + (from.height - to.height) / 2;
    slide = root.animate([
      { transform: `translate(${dx}px, ${dy}px)` },
      { transform: "none" }
    ], { duration: 250, easing: "ease-out" });
    win.addEventListener("resize", settle);
    reduced.addEventListener("change", settle);
    slide.onfinish = settle;
  }
  let journalPending = false, questLabel = "", previewStatus;
  return {
    journalClosed() {
      journalPending = true;
      lastVisible = null;
    },
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      remaining = expandedMs;
      lastVisible = null;
      try { storage?.setItem(preference, enabled ? "on" : "off"); } catch { /* optional */ }
    },
    draw(player, obscured, now = performance.now(), journalOpen = false) {
      const preview = campaign && !route && journalOpen;
      const target = guidance?.(player);
      if (version !== story.version || (guidance && target !== cue)) {
        version = story.version;
        const goal = guidance ? null : objective(false);
        cue = guidance ? target : objectiveCue(rooms, room, story, goal);
        // Adventure retains the cue key as its stage even when the route
        // becomes a local search. A mere lead or a completed pin has no side key.
        if (campaign && !route) {
          const side = (cue?.stage ?? cue?.key ?? "").startsWith("side:");
          root.classList.toggle("side-quest", side);
          questLabel = side ? "Side quest · " : "Main quest · ";
        }
        waypoint = goal?.questPicker && !room.plan?.wild && cue && !cue.search && state?.gates.length
          ? questWaypoint(state, cue) : null;
        // An objective may advance without changing rooms.
        // Ignore incidental story writes and the needle turning as Jack walks.
        const picker = goal?.questPicker;
        const active = picker?.active && picker.choices.find(q => q.trackingId === picker.active);
        // A new bend in a corridor should rotate the needle without reopening the label.
        const next = guidance && cue ? cue.stage : picker && cue ? JSON.stringify([cue.key, cue.label, cue.room, cue.x, cue.y,
          active ? active.text : goal.text, active ? active.stage : goal.local]) : null;
        if (next !== updateKey) {
          updateKey = next;
          remaining = expandedMs;
          lastVisible = null;
          root.classList.toggle("collapsible", !!next);
        }
        if (!cue) {
          root.removeAttribute("aria-label");
          previewStatus = null;
        }
        if (label.textContent !== (cue?.label || "")) label.textContent = cue?.label || "";
      }
      // Preview the same route above the journal, even with the field HUD off.
      // Do not spend the post-journal timer while the player is reading.
      if (campaign && !route) root.classList.toggle("journal-preview", preview);
      const hidden = !!player.defeated || (!preview && (!enabled || !cue || !!obscured));
      if (root.hidden !== hidden) root.hidden = hidden;
      if (root.hidden) {
        settle();
        lastVisible = null;
        return;
      }
      if (preview) {
        lastVisible = null;
        if (compact) setCompact(false);
        if (!cue) {
          if (!previewStatus) {
            const picker = objective(false)?.questPicker;
            const pinned = picker?.choices.some(q => q.trackingId === picker.active);
            previewStatus = pinned ? "No bearing available" : "No quest tracked";
            label.textContent = previewStatus;
            root.setAttribute("aria-label", previewStatus);
            needle.classList.toggle("local", true);
            needle.style.transform = "";
          }
          return;
        }
      } else if (journalPending) {
        journalPending = false;
        remaining = 5000;
        lastVisible = null;
      }
      if (updateKey && !preview) {
        if (lastVisible !== null) remaining -= now - lastVisible;
        lastVisible = now;
        if (compact !== (remaining <= 0)) setCompact(remaining <= 0);
      }
      const point = waypoint ? waypoint(player) : cue;
      const local = !point || cue.search || (player.x === point.x && player.y === point.y);
      needle.classList.toggle("local", local);
      let description = route ? "No bearing" : "Search this area";
      if (!local) {
        const angle = Math.atan2(point.y - player.y, point.x - player.x);
        needle.style.transform = "rotate(" + angle + "rad)";
        description = "Head " + directions[(Math.round(angle * 4 / Math.PI) + 8) % 8];
      } else needle.style.transform = "";
      const name = questLabel + cue.label + " · " + description;
      if (root.getAttribute("aria-label") !== name) root.setAttribute("aria-label", name);
    }
  };
}
