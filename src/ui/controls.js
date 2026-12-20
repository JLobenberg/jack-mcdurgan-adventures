// The control scheme, in one place: shown on the title screen, in the pause menu for the active input device. [what it does, keys]
export const CONTROLS = [
  ["Move", "Arrow keys"],
  ["Tankard Smack (melee)", "Z"],
  ["Beer Blast (ranged, unlimited)", "X"],
  ["Foam Splash (area, spends 2 drink)", "C"],
  ["Dodge (dash, brief invulnerability)", "Space"],
  ["Block (hold; absorbs hits from the front until the guard breaks)", "Shift"],
  ["Talk / inspect / continue", "E or Enter (Space also continues)"],
  ["Pick a dialogue choice", "Up / Down, then E or Enter; or 1-4"],
  ["Brew a top-up (1 hops + 1 water)", "R"],
  ["Switch drink (once unlocked)", "Q for next, or 1 - 4"],
  ["Backpack (combine items, use a brew)", "I"],
  ["Journal / Tabs", "Tab / Left or Right"],
  ["In pack: Help / Craft Help", "H / C"],
  ["Skip lesson", "K"],
  ["Tankard check", "T"],
  ["Menu (pause, save, exit)", "M (Esc also backs out of menus)"],
  ["Quick save", "F9"],
  ["Music and effects on / off", "O"],
  ["Fullscreen", "F"]
];

// The same actions on an Xbox-style pad. Shown instead of the keyboard list while a pad is the active input.
export const PAD_CONTROLS = [
  ["Move", "Left stick or D-pad"],
  ["Tankard Smack (melee)", "X"],
  ["Beer Blast (ranged, unlimited)", "RB"],
  ["Foam Splash (area, spends 2 drink)", "RT"],
  ["Talk / inspect / continue", "A"],
  ["Pick a dialogue choice", "Up / Down, then A"],
  ["Dodge (in play) / close a conversation, go back", "B"],
  ["Brew a top-up (1 hops + 1 water)", "LT"],
  ["Block (hold)", "LB"],
  ["Switch drink (once unlocked)", "Y"],
  ["Backpack (combine items, use a brew)", "Start menu > Inventory"],
  ["Journal / Tabs", "View / D-pad ← →"],
  ["In pack: Help / Craft Help", "Y / X"],
  ["Journal scroll / all lessons in Help", "LB or RB / A"],
  ["Tankard check", "L3"],
  ["Name cursor / change letter", "Left or Right / LB or RB"],
  ["Delete letter / space", "X / Y"],
  ["Skip lesson", "R3"],
  ["Menu (pause, save, exit)", "Start"]
];

// "keys" or "pad": which scheme the on-screen text shows. main.js flips it when the player switches device.
let mode = "keys";
export const setControlsMode = (m) => { mode = m === "pad" ? "pad" : "keys"; };
export const controlsMode = () => mode;
// The key to name in prompts: "E" with a keyboard, "A" with a pad.
export const talkKey = () => (mode === "pad" ? "A" : "E");

export const controlsLines = () => (mode === "pad" ? PAD_CONTROLS : CONTROLS).map(([what, keys]) => `${what}: ${keys}`);
