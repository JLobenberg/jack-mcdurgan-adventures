// All rooms by id. A save stores the room id; main.js picks the room from here.
import clearing from "./room01.js";
import woods from "./room02.js";

export const ROOMS = { [clearing.id]: clearing, [woods.id]: woods };
export const START_ROOM = clearing.id;
