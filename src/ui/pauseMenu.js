// In-game menu logic (pure: no DOM). Screens: "main" (Resume / Save Game / Controls / Exit to Main
// Menu), "controls", "confirm-exit" (unsaved changes), "summary" (pilot / dungeon cleared), "defeat" (0 hp: Retry Room / Return to Main Menu).
// pick() returns an action for main.js: "resume" | "save" | "music" | "fullscreen" | "display" | "vibration" | "exit" | "save-exit" | "retry" | null.
import { controlsHeading, controlRows } from "./controls.js";

const onOff = (v) => (v ? "On" : "Off");

// `getOptions()` -> { music, fullscreen, display } supplies the live settings for the Music / Fullscreen / Screen lines.
export function createPauseMenu({ getOptions = () => ({ music: true, fullscreen: false, display: "auto" }) } = {}) {
  let screen = "main", returnScreen = "main";
  let selected = 0;
  let notice = "";
  let summary = [], summaryTitle = "Pilot Complete";
  const items = () => ({
    main: (() => {
      const o = getOptions();
      return [{ id: "resume", label: "Resume" }, { id: "inventory", label: "Inventory" }, { id: "save", label: "Save Game" },
        { id: "music", label: `Music: ${onOff(o.music)}` }, { id: "fullscreen", label: `Fullscreen: ${onOff(o.fullscreen)}` },
        { id: "display", label: `Screen: ${o.display === "stretch" ? "Stretch to fill" : "Auto"}` },
        { id: "vibration", label: `Vibration: ${onOff(o.vibration !== false)}` },
        { id: "controls", label: "Controls" }, { id: "tutorials", label: "Tutorials" }, { id: "exit", label: "Exit to Main Menu" }];
    })(),
    controls: [{ id: "back", label: "Back" }],
    "confirm-exit": [{ id: "save-exit", label: "Save and exit" }, { id: "exit-now", label: "Exit without saving" }, { id: "back", label: "Cancel" }],
    summary: [{ id: "resume", label: "Keep exploring" }, { id: "exit", label: "Exit to Main Menu" }],
    defeat: [{ id: "retry", label: "Retry Room" }, { id: "exit", label: "Return to Main Menu" }]
  })[screen];
  const go = (s, sel = 0) => { screen = s; selected = sel; notice = ""; };
  const api = {
    open() { go("main"); },
    openSummary(lines, title = "Pilot Complete") { summary = lines; summaryTitle = title; go("summary"); },
    openDefeat() { go("defeat"); }, // 0 hp in a room that waits for a choice: Retry Room / Return to Main Menu
    // Shows a one-line message ("Game saved") until the next move.
    setNotice(text) { notice = text; },
    move(delta) { const n = items().length; selected = (selected + delta + n) % n; },
    select(i) { if (Number.isInteger(i) && i >= 0 && i < items().length) selected = i; },
    pick(i = selected) {
      api.select(i);
      const id = items()[selected].id;
      if (id === "controls") { go("controls"); return null; }
      if (id === "back") { const exit = screen === "confirm-exit"; go(exit ? returnScreen : "main"); selected = items().findIndex(x => x.id === (exit ? "exit" : "controls")); return null; }
      if (id === "exit") {
        returnScreen = screen; go("confirm-exit"); return null;
      }
      if (id === "exit-now") return "exit";
      if (id === "save") return "save";
      return id; // resume | save-exit | music | fullscreen | display (the toggles keep the menu open)
    },
    back() { if (screen === "controls" || screen === "confirm-exit") api.pick(items().length - 1); },
    view() {
      const v = {
        main: { small: "", big: "Paused", heading: notice, lines: [] },
        controls: { small: "", big: "Controls", heading: controlsHeading(), lines: controlRows(), scroll: true },
        "confirm-exit": { small: "", big: "Save before leaving?", heading: notice || (returnScreen === "defeat" ? "Save the last checkpoint before defeat?" : "Leaving without saving discards changes since your last save."), lines: [] },
        summary: { small: "", big: summaryTitle, heading: "", lines: summary },
        defeat: { small: "", big: "Defeated", heading: "The cellar wins this round.", lines: [] }
      }[screen];
      return { screen, ...v, items: items().map((x) => x.label), selected };
    }
  };
  return api;
}
