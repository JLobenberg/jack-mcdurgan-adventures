import { iconHtml } from "./inventoryView.js";
import { ICON_FOR, iconCell } from "../data/inventory_icons.js";

export const lessonIcon = (id) => (id ? iconHtml(iconCell(ICON_FOR, id)) : "");

export function createTutorialView(root, { upperHud, skip, practice, openPack, openJournal, openMenu, brew, drink }) {
  const card = document.createElement("aside"),
    shortcuts = document.createElement("nav");
  card.id = "lesson";
  card.setAttribute("aria-live", "polite");
  shortcuts.id = "shortcuts";
  const actions = [
    ["M", "Start", "Menu", openMenu],
    ["I", "R3", "Backpack", openPack],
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
      if (label === "Drink" && !canSwitch) return;
      const button = document.createElement("button");
      button.innerHTML = `<b>${pad ? buttonName : key}</b> ${label}`;
      button.onclick = () => {
        button.blur();
        action();
      };
      shortcuts.append(button);
    });
  }
  shortcuts.hidden = card.hidden = true;
  upperHud.append(card);
  root.append(shortcuts);
  card.onclick = (e) => {
    if (e.target.closest("[data-skip]")) skip();
    if (e.target.closest("[data-practice]")) practice();
    if (e.target.closest("[data-pack]")) openPack();
  };
  let selected = 0, stepKey = "";
  function highlight() {
    card.querySelectorAll("button").forEach((button, i) => {
      button.classList.toggle("pad-selected", i === selected);
      const label = button.hasAttribute("data-skip") ? "Skip" : button.hasAttribute("data-pack") ? "Backpack" : "Practice";
      button.textContent = (i === selected ? "A · " : i === 1 ? "B · " : "") + label;
    });
  }
  let last = "",
    target = null,
    timer;
  return {
    get visible() {
      return !card.hidden;
    },
    get hasButtons() {
      return !card.hidden && !!card.querySelector("[data-practice], [data-pack]");
    },
    navigate(direction) {
      selected = direction > 0 ? 1 : 0;
      highlight();
    },
    confirmButton() {
      if (selected) skip();
      else if (card.querySelector("[data-practice]")) practice();
      else openPack();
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
      const step = lesson ? lesson.id + ":" + lesson.position : "";
      if (step !== stepKey || device !== "pad") selected = 0;
      stepKey = step;
      if (!lesson) return;
      card.classList.toggle("beside", inventory);
      const cancel = device === "pad" ? "LB" : device === "mouse" ? "Clear pick" : "Esc";
      const text =
        wrong && lesson.target === "item" ? "Choose " + cancel + " to clear the current pick first." : lesson.text;
      const key = device === "pad" ? "B · " : device === "mouse" ? "" : "K · ";
      const button = lesson.move
        ? "<button data-practice>Practice</button>"
        : inventory || (lesson.id === "refill" && lesson.position === 1)
          ? ""
          : "<button data-pack>Backpack</button>";
      card.innerHTML = `<strong>${lesson.title} · ${lesson.position + "/" + lesson.total}</strong>
        <div>${lessonIcon(lesson.item)}${text}</div>
        ${button} <button data-skip>${key}Skip</button>`;
      if (device === "pad" && button) highlight();
    }
  };
}
