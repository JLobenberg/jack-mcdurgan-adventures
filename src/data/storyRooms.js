import { adventureRoomsFor } from "./cellarRoutes.js";
import { buildLastRound } from "./lastRound.js";
import { ROOMS } from "./rooms.js";
import { LAST_ROUND } from "../save/slots.js";

// Continue validation and gameplay must agree on the room graph. The
// original story includes pre-Company saves and its own cellar migration.
export function storyRooms(route, save) {
  return route === LAST_ROUND ? buildLastRound() : { ...ROOMS, ...adventureRoomsFor(save) };
}
