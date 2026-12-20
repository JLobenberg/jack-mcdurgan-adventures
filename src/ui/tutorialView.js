import { iconHtml } from "./inventoryView.js";
import { ICON_FOR, iconCell } from "../data/inventory_icons.js";

export const lessonIcon = (id) => (id ? iconHtml(iconCell(ICON_FOR, id)) : "");

export function createTutorialView(root, { skip, practice, openPack, openJournal, openMenu, brew, drink }) {
  const card = document.createElement("aside"),
    shortcuts = document.createElement("nav");
  card.id = "lesson";
  card.setAttribute("aria-live", "polite");
  shortcuts.id = "shortcuts";
  const actions = [
    ["M", "Start", "Menu", openMenu],
    ["I", null, "Backpack", openPack],
    ["Tab", "View", "Journal", openJournal],
    ["R", "LT", "Brew", brew],
    ["Q", "Y", "Drink", drink]
  ];
  let shortcutMode;
  function showShortcuts(pad, canSwitch) {
    const mode = pad + ":" + canSwitch;
    if (mode === shortcutMode) return;
    shortcutMode = mode;
    shortcuts.replaceChildren();
    actions.forEach(([key, buttonName, label, action]) => {
      if (pad && !buttonName) return;
      if (label === "Drink" && !canSwitch) return;
      const button = document.createElement("button");
      const text = pad && label === "Menu" ? "Menu / Inventory" : label;
      button.innerHTML = `<b>${pad ? buttonName : key}</b> ${text}`;
      button.onclick = () => {
        button.blur();
        action();
      };
      shortcuts.append(button);
    });
  }
  shortcuts.hidden = card.hidden = true;
  root.append(card, shortcuts);
  card.onclick = (e) => {
    if (e.target.closest("[data-skip]")) skip();
    if (e.target.closest("[data-practice]")) practice();
    if (e.target.closest("[data-pack]")) openPack();
  };
  let last = "",
    target = null,
    timer;
  return {
    get visible() {
      return !card.hidden;
    },
    confirm(n) {
      const hearts = root.querySelector("#hearts");
      hearts.dataset.restore = "+" + n + " " + (n === 1 ? "heart" : "hearts");
      clearTimeout(timer);
      timer = setTimeout(() => delete hearts.dataset.restore, 2100);
    },
    draw(lesson, device, inventory, canOpen, slot, wrong, canSwitch) {
      if (canOpen) showShortcuts(device === "pad", canSwitch);
      shortcuts.hidden = !canOpen;
      const next =
        lesson && root.querySelector(lesson.target === "item" ? '[data-slot="' + slot + '"]' : lesson.target);
      if (target !== next) {
        target?.classList.remove("guided");
        next?.classList.add("guided");
        target = next;
      }
      const sig = JSON.stringify([lesson, device, inventory, wrong]);
      if (sig === last) return;
      last = sig;
      card.hidden = !lesson;
      if (!lesson) return;
      card.classList.toggle("beside", inventory);
      card.classList.toggle("below", !!lesson.below);
      const cancel = device === "pad" ? "B" : device === "mouse" ? "Clear pick" : "Esc";
      const text =
        wrong && lesson.target === "item" ? "Choose " + cancel + " to clear the current pick first." : lesson.text;
      const key = device === "pad" ? "R3 · " : device === "mouse" ? "" : "K · ";
      const button = lesson.move
        ? "<button data-practice>Practice</button>"
        : inventory || (lesson.id === "refill" && lesson.position === 1)
          ? ""
          : "<button data-pack>Backpack</button>";
      card.innerHTML = `<strong>${lesson.title} · ${lesson.position + "/" + lesson.total}</strong>
        <div>${lessonIcon(lesson.item)}${text}</div>
        ${button} <button data-skip>${key}Skip</button>`;
    }
  };
}
