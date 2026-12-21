// Applied on every room entry, including restores. Keep the authored
// encounters immutable and the combat tuning out of save files.
export const BATTLE = Object.freeze({
  eightWayTankard:true, decanterAim:true, decanterRangeScale:1.2,
  foamSplashRadiusScale:1.2, brewhandReceiverPad:.125
});

export function roomForCombatProfile(room, { testDungeon = false } = {}) {
  const {brewhandReceiverPad,...mechanics}=BATTLE;
  const enemy = e => e.kind === "brewhand" && !e.practiceTarget
    ? {...e,duel:true,tankardReceiverPad:brewhandReceiverPad}
    : {...e};
  return {
    ...room,
    ...mechanics,
    eightWayTankard: mechanics.eightWayTankard && (testDungeon || !room.plan?.wild),
    enemies:(room.enemies || []).map(enemy),
    ...(room.waves && {waves:room.waves.map(w=>({...w,enemies:w.enemies.map(enemy)}))}),
    ...(room.ordinary && {ordinary:{...room.ordinary,members:room.ordinary.members.map(enemy)}})
  };
}
