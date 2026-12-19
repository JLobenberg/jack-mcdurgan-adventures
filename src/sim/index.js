// Public surface of the simulation layer.
export { createState } from "./state.js";
export { step } from "./step.js";
export { snapshot } from "./snapshot.js";
export { createAccumulator } from "./loop.js";
export { indexDefs, buildColliders, buildTriggers } from "./props.js";
export { buildNpcColliders, validateNpcs, npcBox, NPC_FOOTPRINT } from "./npcs.js";
export { ATTACKS, phaseAt, attackTotal } from "./attacks.js";
export { findInteractable } from "./interact.js";
