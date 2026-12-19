// In-game menu logic (pure: no DOM). Screens: "main" (Resume / Save Game / Controls / Exit to Main
// Menu), "controls", "confirm-exit" (unsaved changes), "summary" (the pilot-complete screen).
// pick() returns an action for main.js: "resume" | "save" | "exit" | "save-exit" | null.
import { controlsLines } from "./controls.js";

export function createPauseMenu() {
  let screen = "main";
  let selected = 0;
  let notice = "";
  let summary = [];
  const items = () => ({
    main: [{ id: "resume", label: "Resume" }, { id: "save", label: "Save Game" }, { id: "controls", label: "Controls" }, { id: "exit", label: "Exit to Main Menu" }],
    controls: [{ id: "back", label: "Back" }],
    "confirm-exit": [{ id: "save-exit", label: "Save and exit" }, { id: "exit-now", label: "Exit without saving" }, { id: "back", label: "Cancel" }],
    summary: [{ id: "resume", label: "Keep exploring" }, { id: "exit", label: "Exit to Main Menu" }]
  })[screen];
  const go = (s, sel = 0) => { screen = s; selected = sel; notice = ""; };
  const api = {
    open() { go("main"); },
    openSummary(lines) { summary = lines; go("summary"); },
    // Shows a one-line message ("Game saved") until the next move.
    setNotice(text) { notice = text; },
    move(delta) { const n = items().length; selected = (selected + delta + n) % n; },
    select(i) { if (Number.isInteger(i) && i >= 0 && i < items().length) selected = i; },
    // `dirty`: there is progress that is not saved (exit then asks first).
    pick(i = selected, { dirty = false } = {}) {
      api.select(i);
      const id = items()[selected].id;
      if (id === "controls") { go("controls"); return null; }
      if (id === "back") { go("main", screen === "confirm-exit" ? 3 : 2); return null; }
      if (id === "exit") {
        if (dirty && screen === "main") { go("confirm-exit"); return null; }
        return "exit";
      }
      if (id === "exit-now") return "exit";
      if (id === "save") return "save";
      return id; // resume | save-exit
    },
    back() { if (screen === "controls" || screen === "confirm-exit") api.pick(items().length - 1); },
    view() {
      const v = {
        main: { small: "", big: "Paused", heading: notice, lines: [] },
        controls: { small: "", big: "Controls", heading: "Up / Down to scroll", lines: controlsLines(), scroll: true },
        "confirm-exit": { small: "", big: "Unsaved progress", heading: "You have changes since your last save.", lines: [] },
        summary: { small: "", big: "Pilot Complete", heading: "", lines: summary }
      }[screen];
      return { screen, ...v, items: items().map((x) => x.label), selected };
    }
  };
  return api;
}
