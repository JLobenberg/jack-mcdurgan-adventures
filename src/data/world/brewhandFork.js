// Same authored Fork, approach and enemies as the campaign. Only this
// Development registry opts the original eastern Brewhand into the pilot.
import { companyRooms } from "../company.js";

export const BREWHAND_FORK = "brewhand-fork";
const source = companyRooms.wild_fork;
const fork = {
  ...source,
  // Do not travel or set a campaign clear flag from a repeatable practice room.
  cast:undefined, clearFlag:undefined, exits:[], triggers:[],
  retryOnDefeat:true,
  enemies:source.enemies.map(enemy =>
    enemy.id === "wild_hand" && enemy.kind === "brewhand" ? {...enemy,duel:true} : {...enemy})
};
export const brewhandForkRooms = { [fork.id]:fork };
