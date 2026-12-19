// Keyboard -> intent. Knows nothing about the simulation or the renderer.
// Intent: { moveX: -1|0|1, moveY: -1|0|1, attack, ranged, splash, dodge, block: boolean }  (up/north is moveY = -1)
// Arrow keys move (right hand); the left hand has the actions: Z = tankard smack (melee), X = beer spill (ranged),
// C = foam splash (area), Space = dodge, Shift (hold) = block.

const LEFT = ["ArrowLeft"];
const RIGHT = ["ArrowRight"];
const UP = ["ArrowUp"];
const DOWN = ["ArrowDown"];
const ATTACK = ["KeyZ"];  // tankard smack (E / Enter are for talking)
const RANGED = ["KeyX"];  // beer spill
const SPLASH = ["KeyC"];  // foam splash (area attack, costs drink)
const DODGE = ["Space"];  // dash with i-frames (Space also advances a conversation that is already open)
const BLOCK = ["ShiftLeft", "ShiftRight"]; // guard: held
const GAME_KEYS = new Set([...BLOCK, ...LEFT, ...RIGHT, ...UP, ...DOWN, ...ATTACK, ...RANGED, ...SPLASH, ...DODGE]);

const anyDown = (down, codes) => codes.some((c) => down.has(c));

// Pure helper (testable in Node). Opposing keys cancel out.
export function intentFromKeys(down) {
  return {
    moveX: (anyDown(down, RIGHT) ? 1 : 0) - (anyDown(down, LEFT) ? 1 : 0),
    moveY: (anyDown(down, DOWN) ? 1 : 0) - (anyDown(down, UP) ? 1 : 0),
    attack: anyDown(down, ATTACK),
    ranged: anyDown(down, RANGED),
    splash: anyDown(down, SPLASH),
    dodge: anyDown(down, DODGE),
    block: anyDown(down, BLOCK)
  };
}

export function createKeyboard(target = window) {
  const down = new Set();
  let tapped = false, tappedRanged = false, tappedSplash = false, tappedDodge = false; // a press that began and ended between two frames still counts once
  const onKeyDown = (e) => {
    if (!GAME_KEYS.has(e.code)) return;
    e.preventDefault(); // stop arrow keys scrolling the page
    if (ATTACK.includes(e.code) && !down.has(e.code)) tapped = true;
    if (RANGED.includes(e.code) && !down.has(e.code)) tappedRanged = true;
    if (SPLASH.includes(e.code) && !down.has(e.code)) tappedSplash = true;
    if (DODGE.includes(e.code) && !down.has(e.code)) tappedDodge = true;
    down.add(e.code);
  };
  const onKeyUp = (e) => down.delete(e.code);
  const onBlur = () => down.clear(); // avoid "stuck" keys after alt-tab

  target.addEventListener("keydown", onKeyDown);
  target.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  return {
    getIntent() {
      const intent = intentFromKeys(down);
      if (tapped) { intent.attack = true; tapped = false; }
      if (tappedRanged) { intent.ranged = true; tappedRanged = false; }
      if (tappedSplash) { intent.splash = true; tappedSplash = false; }
      if (tappedDodge) { intent.dodge = true; tappedDodge = false; }
      return intent;
    },
    dispose() {
      target.removeEventListener("keydown", onKeyDown);
      target.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    }
  };
}
