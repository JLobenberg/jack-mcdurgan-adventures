import { iconHtml } from "./inventoryView.js";
import { ICON_FOR, iconCell } from "../data/inventory_icons.js";

export const lessonIcon = (id) => (id ? iconHtml(iconCell(ICON_FOR, id)) : "");

export function createTutorialView(root, { skip, openPack, openJournal }) {
  const card = document.createElement("aside"),
    shortcuts = document.createElement("nav");
  card.id = "lesson";
  card.setAttribute("aria-live", "polite");
  shortcuts.id = "shortcuts";
  shortcuts.innerHTML = "<button>Backpack</button><button>Journal</button>";
  shortcuts.children[0].onclick = openPack;
  shortcuts.children[1].onclick = openJournal;
  shortcuts.hidden = card.hidden = true;
  root.append(card, shortcuts);
  card.onclick = (e) => {
    if (e.target.closest("[data-skip]")) skip();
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
    draw(lesson, device, inventory, canOpen, slot, wrong) {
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
      const cancel = device === "pad" ? "B" : device === "mouse" ? "Clear pick" : "Esc";
      const text = wrong ? "Choose " + cancel + " to clear the current pick first." : lesson.text;
      const key = device === "pad" ? "R3 · " : device === "mouse" ? "" : "K · ";
      card.innerHTML = `<strong>${lesson.title} · ${lesson.position}/${lesson.total}</strong>
        <div>${lessonIcon(lesson.item)}${text}</div>
        ${inventory ? "" : "<button data-pack>Backpack</button>"} <button data-skip>${key}Skip</button>`;
    }
  };
}
