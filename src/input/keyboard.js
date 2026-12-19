// Keyboard -> intent. Knows nothing about the simulation or the renderer.
// Intent: { moveX: -1|0|1, moveY: -1|0|1, attack: boolean, ranged: boolean }  (up/north is moveY = -1)
// Arrow keys move; Q = tankard smack (melee), W = beer spill (ranged); E and R are reserved for future abilities.

const LEFT = ["ArrowLeft"];
const RIGHT = ["ArrowRight"];
const UP = ["ArrowUp"];
const DOWN = ["ArrowDown"];
const ATTACK = ["KeyQ"];  // tankard smack (Space / Enter are for talking)
const RANGED = ["KeyW"];  // beer spill
const GAME_KEYS = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN, ...ATTACK, ...RANGED]);

const anyDown = (down, codes) => codes.some((c) => down.has(c));

// Pure helper (testable in Node). Opposing keys cancel out.
export function intentFromKeys(down) {
  return {
    moveX: (anyDown(down, RIGHT) ? 1 : 0) - (anyDown(down, LEFT) ? 1 : 0),
    moveY: (anyDown(down, DOWN) ? 1 : 0) - (anyDown(down, UP) ? 1 : 0),
    attack: anyDown(down, ATTACK),
    ranged: anyDown(down, RANGED)
  };
}

export function createKeyboard(target = window) {
  const down = new Set();
  let tapped = false, tappedRanged = false; // a press that began and ended between two frames still counts once
  const onKeyDown = (e) => {
    if (!GAME_KEYS.has(e.code)) return;
    e.preventDefault(); // stop arrow keys scrolling the page
    if (ATTACK.includes(e.code) && !down.has(e.code)) tapped = true;
    if (RANGED.includes(e.code) && !down.has(e.code)) tappedRanged = true;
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
      return intent;
    },
    dispose() {
      target.removeEventListener("keydown", onKeyDown);
      target.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    }
  };
}
