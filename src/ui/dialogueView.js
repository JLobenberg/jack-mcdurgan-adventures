// DOM for the dialogue box and the "E: talk" prompt. Lives inside #stage so it sits on
// the 16:9 picture and scales with it (sizes are multiples of --s, see index.html).
// Only touches the DOM when something actually changed.

export function createDialogueView(stage) {
  const box = document.createElement("div");
  box.id = "dialogue";
  box.innerHTML = '<div class="name"></div><div class="text"></div><div class="more"></div>';
  const prompt = document.createElement("div");
  prompt.id = "prompt";
  stage.append(box, prompt);

  const nameEl = box.querySelector(".name");
  const textEl = box.querySelector(".text");
  const moreEl = box.querySelector(".more");
  let last = "";

  return {
    // view: dialogue.view(); promptText: string or null (shown only while no dialogue is open)
    render(view, promptText) {
      const key = JSON.stringify([view, promptText]);
      if (key === last) return;
      last = key;
      box.style.display = view.open ? "block" : "none";
      if (view.open) {
        nameEl.textContent = view.speaker || "";
        nameEl.style.display = view.speaker ? "block" : "none";
        textEl.textContent = view.text;
        moreEl.style.visibility = view.complete ? "visible" : "hidden";
        moreEl.className = "more " + (view.hasMore ? "arrow" : "end");
        moreEl.textContent = view.hasMore ? "\u25bc" : "\u25a0"; // glyph fallback; a skin hides it and draws the icon
      }
      prompt.style.display = !view.open && promptText ? "block" : "none";
      prompt.textContent = promptText || "";
    }
  };
}
