// Keyboard -> intent. Knows nothing about the simulation or the renderer.
// Intent: { moveX: -1|0|1, moveY: -1|0|1 }  (up/north is moveY = -1)

const LEFT = ["KeyA", "ArrowLeft"];
const RIGHT = ["KeyD", "ArrowRight"];
const UP = ["KeyW", "ArrowUp"];
const DOWN = ["KeyS", "ArrowDown"];
const GAME_KEYS = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN]);

const anyDown = (down, codes) => codes.some((c) => down.has(c));

// Pure helper (testable in Node). Opposing keys cancel out.
export function intentFromKeys(down) {
  return {
    moveX: (anyDown(down, RIGHT) ? 1 : 0) - (anyDown(down, LEFT) ? 1 : 0),
    moveY: (anyDown(down, DOWN) ? 1 : 0) - (anyDown(down, UP) ? 1 : 0)
  };
}

export function createKeyboard(target = window) {
  const down = new Set();
  const onKeyDown = (e) => {
    if (!GAME_KEYS.has(e.code)) return;
    e.preventDefault(); // stop arrow keys scrolling the page
    down.add(e.code);
  };
  const onKeyUp = (e) => down.delete(e.code);
  const onBlur = () => down.clear(); // avoid "stuck" keys after alt-tab

  target.addEventListener("keydown", onKeyDown);
  target.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  return {
    getIntent: () => intentFromKeys(down),
    dispose() {
      target.removeEventListener("keydown", onKeyDown);
      target.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    }
  };
}
