// Title screen menu logic (pure: no DOM). Screens: "main" (Continue? / Start Adventure / Options /
// How to Play), "confirm" (starting over would erase a save), "controls" (How to Play) and "options".
// pick() returns what main.js should do: "continue" | "new" (start the pilot campaign fresh, nothing
// to erase) | "erase" (wipe the save, then start fresh) | "music" / "fullscreen" (toggle, stay on the
// options screen) | null. view() is plain data for the DOM (title layout: the logo on the left over the art).
// `getOptions()` -> { music: bool, fullscreen: bool } supplies the current settings for the labels.
import { controlsLines } from "./controls.js";

const SMALL = "The Adventures of";
const FOOTER = "Up / Down  Navigate   \u2022   Enter  Select";

export function createTitleMenu({ hasSave = false, getOptions = () => ({ music: true, fullscreen: false }) } = {}) {
  let screen = "main";
  let selected = 0;
  const onOff = (v) => (v ? "On" : "Off");
  const items = () => {
    if (screen === "confirm") return [{ id: "back", label: "Keep my progress" }, { id: "erase", label: "Erase and start over" }];
    if (screen === "controls") return [{ id: "back", label: "Back" }];
    if (screen === "options") {
      const o = getOptions();
      return [{ id: "music", label: `Music: ${onOff(o.music)}` }, { id: "fullscreen", label: `Fullscreen: ${onOff(o.fullscreen)}` }, { id: "back", label: "Back" }];
    }
    return [...(hasSave ? [{ id: "continue", label: "Continue" }] : []),
      { id: "new", label: "Start Adventure" }, { id: "options", label: "Options" }, { id: "controls", label: "How to Play" }];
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
      if (id === "options") { go("options", 0); return null; }
      return id;
    },
    back() { if (screen !== "main") go("main", 0); },
    view() {
      const base = screen === "main" ? { layout: "left", small: SMALL, big: "Jack\nMcDurgan", heading: "", lines: [], footer: FOOTER }
        : screen === "controls" ? { layout: "center", small: "", big: "How to Play", heading: "Up / Down to scroll", lines: controlsLines(), scroll: true }
        : screen === "options" ? { layout: "center", small: "", big: "Options", heading: "", lines: [] }
        : { layout: "center", small: SMALL, big: "Jack McDurgan", heading: "Start over? Your saved progress will be erased.", lines: [] };
      return { screen, ...base, items: items().map((x) => x.label), selected };
    }
  };
  return api;
}
