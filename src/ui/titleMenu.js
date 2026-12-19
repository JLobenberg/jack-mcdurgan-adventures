// Title screen menu logic (pure: no DOM). Screens: "main" (Continue / New Game) and "confirm"
// (shown when New Game would erase an existing save). pick() returns what main.js should do:
// "continue" | "new" (start fresh, nothing to erase) | "erase" (wipe the save, then start fresh) | null.

export function createTitleMenu({ hasSave = false } = {}) {
  let screen = "main";
  let selected = 0;
  const items = () => screen === "confirm"
    ? [{ id: "back", label: "Keep my progress" }, { id: "erase", label: "Erase and start over" }]
    : hasSave ? [{ id: "continue", label: "Continue" }, { id: "new", label: "New Game" }] : [{ id: "new", label: "New Game" }];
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
      return id;
    },
    back() { if (screen === "confirm") go("main", 0); },
    view() {
      return {
        screen,
        heading: screen === "confirm" ? "Start over? Your saved progress will be erased." : "",
        items: items().map((x) => x.label),
        selected
      };
    }
  };
  return api;
}
