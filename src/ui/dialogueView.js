import { setPortrait } from "./portraits.js";

// DOM for the dialogue box and the "E: talk" prompt. Lives inside #stage so it sits on
// the 16:9 picture and scales with it (sizes are multiples of --s, see index.html).
// Only touches the DOM when something actually changed.

// options.measure(string) -> width in picture px (only when the art skin is on). It lets long
// speaker names shrink to fit the nameplate instead of being clipped. options.nameWidth is
// the room inside the nameplate in picture px.
export function createDialogueView(stage, { onAdvance, portraitFor, measure = null, nameWidth = 0, optionPad = 0 } = {}) {
  const box = document.createElement("div");
  box.id = "dialogue";
  box.innerHTML = '<div class="portrait" aria-hidden="true"><img alt=""></div><div class="name"><span></span></div><div class="text"></div><div class="more"></div><div class="choices"></div>';
  const prompt = document.createElement("div");
  prompt.id = "prompt";
  stage.append(box, prompt);
  box.addEventListener("click", event => {
    const option = event.target.closest(".opt");
    onAdvance?.(option ? Number(option.dataset.index) : undefined);
  });

  const nameEl = box.querySelector(".name");
  const nameText = nameEl.querySelector("span");
  const textEl = box.querySelector(".text");
  const moreEl = box.querySelector(".more");
  const choicesEl = box.querySelector(".choices");
  const image = box.querySelector(".portrait img");
  let currentPortrait;
  let last = "";

  return {
    // view: dialogue.view(); promptText: string or null (shown only while no dialogue is open)
    render(view, promptText) {
      const key = JSON.stringify([view, promptText]);
      if (key === last) return;
      last = key;
      box.style.display = view.open ? "block" : "none";
      const portrait = view.open ? portraitFor?.(view.speaker) : undefined;
      if (portrait !== currentPortrait) {
        currentPortrait = portrait;
        box.classList.toggle("illustrated", !!portrait);
        if (portrait) setPortrait(image, portrait);
        else image.removeAttribute("src");
      }
      if (view.open) {
        box.dataset.voice = view.speaker === "Jack" || view.speaker === "Jack McDurgan" ? "jack" : "other";
        nameText.textContent = view.speaker || "";
        const w = measure && view.speaker ? measure(view.speaker) : 0;
        nameText.style.transform = w > nameWidth && nameWidth > 0 ? `scale(${(nameWidth / w).toFixed(3)})` : "";
        nameEl.style.display = view.speaker ? "block" : "none";
        textEl.textContent = view.text;
        moreEl.style.visibility = view.complete && !view.choices ? "visible" : "hidden";
        moreEl.className = "more " + (view.hasMore ? "arrow" : "end");
        moreEl.textContent = view.hasMore ? "\u25bc" : "\u25a0"; // glyph fallback; a skin hides it and draws the icon
        const ch = view.choices;
        choicesEl.classList.toggle("show", !!ch);
        choicesEl.replaceChildren();
        if (ch) {
          ch.options.forEach((text, i) => {
            const row = document.createElement("div");
            row.dataset.index = i;
            row.className = "opt" + (i === ch.selected ? " sel" : "");
            const icon = document.createElement("i");
            const label = document.createElement("span");
            label.textContent = text;
            row.append(icon, label);
            choicesEl.append(row);
          });
          // Skinned: size the panel to the longest option (picture px; 0 = let CSS size it).
          if (measure) {
            const w = Math.max(...ch.options.map((t) => measure(t))) + optionPad;
            choicesEl.style.width = `calc(var(--u) * ${Math.ceil(Math.max(64, w))})`;
            choicesEl.style.height = `calc(var(--u) * ${14 + 10 * ch.options.length})`;
          }
        }
      }
      prompt.classList.toggle("show", !view.open && !!promptText);
      prompt.textContent = promptText || "";
    }
  };
}
