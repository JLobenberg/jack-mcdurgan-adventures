// DOM for the title screen. Lives inside #stage so it scales with the picture (see index.html).
// onPick(i) is called when a row is clicked. Redraws only when the view data changes.
export function createTitleView(stage, { onPick = () => {} } = {}) {
  const el = document.createElement("div");
  el.id = "title";
  el.innerHTML = '<div class="logo"><div class="small">The Adventures of</div><div class="big">Jack McDurgan</div></div>' +
    '<div class="note"></div><div class="menu"></div><div class="keys">Up / Down: choose &nbsp; E, Space or Enter: confirm</div>';
  stage.append(el);
  const menu = el.querySelector(".menu");
  const note = el.querySelector(".note");
  let last = "";
  return {
    show(view) {
      const key = JSON.stringify(view);
      el.classList.add("show");
      if (key === last) return;
      last = key;
      note.textContent = view.heading;
      menu.replaceChildren(...view.items.map((text, i) => {
        const row = document.createElement("div");
        row.className = "opt" + (i === view.selected ? " sel" : "");
        const icon = document.createElement("i");
        const label = document.createElement("span");
        label.textContent = text;
        row.append(icon, label);
        row.addEventListener("click", () => onPick(i));
        return row;
      }));
    },
    hide() { el.classList.remove("show"); last = ""; }
  };
}
