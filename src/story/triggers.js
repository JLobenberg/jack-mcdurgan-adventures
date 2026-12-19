// Room triggers: story effects that fire from what happens in the world, not from a conversation.
// Plain data in the room file:
//   triggers: [ { id: "patrol", whenDefeated: ["chicken-1", "shambler-1"], set: { woods_patrol_cleared: true } } ]
// evaluateTriggers() applies `set` once every listed enemy is dead. Safe to call every frame:
// it only acts while the effect is not already in place. Pure (no DOM, no sim writes).

export function evaluateTriggers(triggers, enemies, story) {
  let fired = 0;
  for (const t of triggers || []) {
    if (!Array.isArray(t.whenDefeated) || t.whenDefeated.length === 0) continue;
    const dead = t.whenDefeated.every((id) => {
      const e = enemies.find((x) => x.id === id);
      return e && e.hp <= 0;
    });
    if (!dead) continue;
    for (const v of Object.values(t.set || {})) if (typeof v === "object") throw new Error(`trigger "${t.id}": set must use plain true/false/number values (an { add } would repeat every frame)`);
    const already = Object.entries(t.set || {}).every(([k, v]) => story.get(k) === v);
    if (already) continue;
    story.apply(t.set);
    fired += 1;
  }
  return fired;
}
