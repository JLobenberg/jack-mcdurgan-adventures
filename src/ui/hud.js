// Hearts (health) and the "defeated" message. Pure DOM, redraws only when something changes.
// Placeholder look: the art side can replace the heart with real art later.

const HEART = `<svg viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path fill="HEARTCOLOR" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>`;

export function createHud(stage) {
  const hearts = document.createElement("div");
  hearts.id = "hearts";
  const banner = document.createElement("div");
  banner.id = "defeat";
  banner.textContent = "Defeated... get back up!";
  stage.append(hearts, banner);
  let last = "";
  return {
    render(player) {
      const key = `${player.hp}/${player.maxHp}/${player.defeated}`;
      if (key === last) return;
      last = key;
      hearts.innerHTML = Array.from({ length: player.maxHp }, (_, i) =>
        `<span class="heart">${HEART.replace("HEARTCOLOR", i < player.hp ? "#e0304a" : "#3a2a2e")}</span>`).join("");
      banner.classList.toggle("show", !!player.defeated);
    }
  };
}
