// DOM for the dialogue box and the "E: talk" prompt. Lives inside #stage so it sits on
// the 16:9 picture and scales with it (sizes are multiples of --s, see index.html).
// Only touches the DOM when something actually changed.

// options.measure(string) -> width in picture px (only when the art skin is on). It lets long
// speaker names shrink to fit the nameplate instead of being clipped. options.nameWidth is
// the room inside the nameplate in picture px.
export function createDialogueView(stage, { measure = null, nameWidth = 0 } = {}) {
  const box = document.createElement("div");
  box.id = "dialogue";
  box.innerHTML = '<div class="name"><span></span></div><div class="text"></div><div class="more"></div>';
  const prompt = document.createElement("div");
  prompt.id = "prompt";
  stage.append(box, prompt);

  const nameEl = box.querySelector(".name");
  const nameText = nameEl.querySelector("span");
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
        nameText.textContent = view.speaker || "";
        const w = measure && view.speaker ? measure(view.speaker) : 0;
        nameText.style.transform = w > nameWidth && nameWidth > 0 ? `scale(${(nameWidth / w).toFixed(3)})` : "";
        nameEl.style.display = view.speaker ? "block" : "none";
        textEl.textContent = view.text;
        moreEl.style.visibility = view.complete ? "visible" : "hidden";
        moreEl.className = "more " + (view.hasMore ? "arrow" : "end");
        moreEl.textContent = view.hasMore ? "\u25bc" : "\u25a0"; // glyph fallback; a skin hides it and draws the icon
      }
      prompt.classList.toggle("show", !view.open && !!promptText);
      prompt.textContent = promptText || "";
    }
  };
}
