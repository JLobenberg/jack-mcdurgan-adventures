// Combat previews are a campaign property, not a room or a save flag.
// Adventure and Development can legitimately open the very same authored room.
export const TEST_BATTLE = Object.freeze({
  eightWayTankard:true, aimPractice:true, decanterRangeScale:1.2, brewhandReceiverPad:.125
});
export const combatProfileFor = campaign =>
  campaign?.development === true && campaign.id !== "adventure" ? TEST_BATTLE : null;

export function roomForCombatProfile(room,profile) {
  if (!profile) return room;
  const {brewhandReceiverPad,...mechanics}=profile;
  const enemy = e => e.kind === "brewhand" && !e.practiceTarget
    ? {...e,duel:true,tankardReceiverPad:brewhandReceiverPad}
    : {...e};
  return {
    ...room,
    ...mechanics,
    // Intentionally leave the wider Foam Splash radius exclusive to
    // 4-Axis Combat while its wall behavior is a separate test.
    enemies:(room.enemies || []).map(enemy),
    ...(room.waves && {waves:room.waves.map(w=>({...w,enemies:w.enemies.map(enemy)}))}),
    ...(room.ordinary && {ordinary:{...room.ordinary,members:room.ordinary.members.map(enemy)}})
  };
}
