// The control scheme, in one place: shown on the title screen, in the pause menu and (shortened)
// in the hint line. [what it does, keys]
export const CONTROLS = [
  ["Move", "WASD or arrow keys"],
  ["Attack (swing the tankard)", "J or X"],
  ["Talk / inspect / continue", "E, Space or Enter"],
  ["Pick a dialogue choice", "Up / Down (or W / S), then E; or 1-4"],
  ["Brew a top-up (1 hops + 1 water)", "R"],
  ["Switch drink (once unlocked)", "1 - 4"],
  ["Journal", "Q"],
  ["Tankard check", "C"],
  ["Menu (pause, save, exit)", "M (Esc also backs out of menus)"],
  ["Quick save", "F9"],
  ["Music on / off", "O"],
  ["Fullscreen", "F"],
  ["Gamepad: move", "Left stick or D-pad"],
  ["Gamepad: talk / advance / confirm", "A"],
  ["Gamepad: close dialogue / back", "B"],
  ["Gamepad: swing", "X or RT"],
  ["Gamepad: brew / switch drink", "Y / LB and RB"],
  ["Gamepad: menu / journal", "Start / View"]
];

// The same actions on an Xbox-style pad. Shown instead of the keyboard list while a pad is the active input.
export const PAD_CONTROLS = [
  ["Move", "Left stick or D-pad"],
  ["Attack (swing the tankard)", "X or RT"],
  ["Talk / inspect / continue", "A"],
  ["Pick a dialogue choice", "Up / Down, then A"],
  ["Close a conversation / go back", "B"],
  ["Brew a top-up (1 hops + 1 water)", "Y"],
  ["Switch drink (once unlocked)", "LB / RB"],
  ["Journal", "View"],
  ["Menu (pause, save, exit)", "Start"],
  ["Quick save", "F9 (keyboard)"]
];

// "keys" or "pad": which scheme the on-screen text shows. main.js flips it when the player switches device.
let mode = "keys";
export const setControlsMode = (m) => { mode = m === "pad" ? "pad" : "keys"; };
export const controlsMode = () => mode;
// The key to name in prompts: "E" with a keyboard, "A" with a pad.
export const talkKey = () => (mode === "pad" ? "A" : "E");

export const controlsLines = () => (mode === "pad" ? PAD_CONTROLS : CONTROLS).map(([what, keys]) => `${what}: ${keys}`);
