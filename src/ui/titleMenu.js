// Title screen menu logic (pure: no DOM). Screens: "main" (Continue / Play Pilot Campaign / Controls),
// "confirm" (shown when starting over would erase an existing save) and "controls".
// pick() returns what main.js should do: "continue" | "new" (start the pilot campaign fresh, nothing
// to erase) | "erase" (wipe the save, then start fresh) | null. view() is plain data for the DOM.
import { controlsLines } from "./controls.js";

const LOGO = { small: "The Adventures of", big: "Jack McDurgan" };

export function createTitleMenu({ hasSave = false } = {}) {
  let screen = "main";
  let selected = 0;
  const items = () => {
    if (screen === "confirm") return [{ id: "back", label: "Keep my progress" }, { id: "erase", label: "Erase and start over" }];
    if (screen === "controls") return [{ id: "back", label: "Back" }];
    return [...(hasSave ? [{ id: "continue", label: "Continue" }] : []),
      { id: "new", label: "Play Pilot Campaign" }, { id: "controls", label: "Controls" }];
  };
  const go = (s, sel) => { screen = s; selected = sel; };
  const api = {
    move(delta) { const n = items().length; selected = (selected + delta + n) % n; },
    select(i) { if (Number.isInteger(i) && i >= 0 && i < items().length) selected = i; },
    // Confirm the highlighted item (or item i).
    pick(i = selected) {
      api.select(i);
      const id = items()[selected].id;
      if (id === "new" && hasSave) { go("confirm", 0); return null; } // safe choice is pre-selected
      if (id === "back") { go("main", 0); return null; }
      if (id === "controls") { go("controls", 0); return null; }
      return id;
    },
    back() { if (screen !== "main") go("main", 0); },
    view() {
      const base = screen === "controls" ? { small: "", big: "Controls", heading: "", lines: controlsLines() }
        : screen === "confirm" ? { ...LOGO, heading: "Start over? Your saved progress will be erased.", lines: [] }
        : { ...LOGO, heading: "", lines: [] };
      return { screen, ...base, items: items().map((x) => x.label), selected };
    }
  };
  return api;
}
