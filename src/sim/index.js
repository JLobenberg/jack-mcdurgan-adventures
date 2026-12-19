// Public surface of the simulation layer.
export { createState } from "./state.js";
export { step } from "./step.js";
export { snapshot } from "./snapshot.js";
export { createAccumulator } from "./loop.js";
export { indexDefs, buildColliders, buildTriggers } from "./props.js";
export { buildNpcColliders, validateNpcs, NPC_FOOTPRINT } from "./npcs.js";
