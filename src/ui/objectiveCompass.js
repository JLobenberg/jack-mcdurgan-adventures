import { objectiveCue } from "../story/ledgerCompass.js";

const preference = "jack.compass.enabled";
const directions = ["east", "southeast", "south", "southwest", "west", "northwest", "north", "northeast"];

export function createObjectiveCompass(stage, rooms, room, story, objective) {
  const doc = stage.ownerDocument;
  const root = doc.createElement("div");
  root.id = "ledger-compass";
  root.hidden = true;
  root.setAttribute("role", "img");
  const needle = doc.createElement("i");
  const label = doc.createElement("span");
  root.append(needle, label);
  stage.append(root);

  let enabled = true, version = -1, cue = null, storage;
  try {
    storage = doc.defaultView?.localStorage;
    enabled = storage?.getItem(preference) !== "off";
  } catch { /* optional */ }
  return {
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      try { storage?.setItem(preference, enabled ? "on" : "off"); } catch { /* optional */ }
    },
    draw(player, obscured) {
      if (version !== story.version) {
        version = story.version;
        cue = objectiveCue(rooms, room, story, objective(false));
        if (!cue) root.removeAttribute("aria-label");
        label.textContent = cue?.label || "";
      }
      root.hidden = !enabled || !cue || obscured || player.defeated;
      if (root.hidden) return;
      const local = cue.search || (player.x === cue.x && player.y === cue.y);
      needle.classList.toggle("local", local);
      let description = "Search this area";
      if (!local) {
        const angle = Math.atan2(cue.y - player.y, cue.x - player.x);
        needle.style.transform = "rotate(" + angle + "rad)";
        description = "Head " + directions[(Math.round(angle * 4 / Math.PI) + 8) % 8];
      } else needle.style.transform = "";
      const name = cue.label + " · " + description;
      if (root.getAttribute("aria-label") !== name) root.setAttribute("aria-label", name);
    }
  };
}
