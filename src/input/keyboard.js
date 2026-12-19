// Keyboard -> intent. Knows nothing about the simulation or the renderer.
// Intent: { moveX: -1|0|1, moveY: -1|0|1, attack: boolean }  (up/north is moveY = -1)

const LEFT = ["KeyA", "ArrowLeft"];
const RIGHT = ["KeyD", "ArrowRight"];
const UP = ["KeyW", "ArrowUp"];
const DOWN = ["KeyS", "ArrowDown"];
const ATTACK = ["KeyJ", "KeyX"]; // Space/E/Enter are for talking
const GAME_KEYS = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN, ...ATTACK]);

const anyDown = (down, codes) => codes.some((c) => down.has(c));

// Pure helper (testable in Node). Opposing keys cancel out.
export function intentFromKeys(down) {
  return {
    moveX: (anyDown(down, RIGHT) ? 1 : 0) - (anyDown(down, LEFT) ? 1 : 0),
    moveY: (anyDown(down, DOWN) ? 1 : 0) - (anyDown(down, UP) ? 1 : 0),
    attack: anyDown(down, ATTACK)
  };
}

export function createKeyboard(target = window) {
  const down = new Set();
  let tapped = false; // a press that began and ended between two frames still counts once
  const onKeyDown = (e) => {
    if (!GAME_KEYS.has(e.code)) return;
    e.preventDefault(); // stop arrow keys scrolling the page
    if (ATTACK.includes(e.code) && !down.has(e.code)) tapped = true;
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
      return intent;
    },
    dispose() {
      target.removeEventListener("keydown", onKeyDown);
      target.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    }
  };
}
