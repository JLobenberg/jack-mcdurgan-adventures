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

export const controlsLines = () => CONTROLS.map(([what, keys]) => `${what}: ${keys}`);
