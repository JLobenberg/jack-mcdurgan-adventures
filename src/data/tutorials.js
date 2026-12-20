// Live hints and read-only journal pages use exactly the same steps.
export const categories = {
  movement: "Movement and exploration",
  combat: "Combat and defense",
  health: "Health and consumables",
  pack: "Inventory and equipment",
  craft: "Crafting and upgrades",
  drinks: "Drink modes and special abilities"
};
export const textFor = (step, device) => step[device] || step.keys;
export const defense = {
  keys: "Defend yourself! Z · Smack    Space · Dodge",
  pad: "Defend yourself! X · Smack    B · Dodge"
};

// Each demonstration needs a confirmed contact or evasion in the opening encounter.
export const drills = [
  {
    move: "attack", title: "Tankard Smack", target: "#abilities",
    mouse: "Click Practice when the bird comes close to swing your mug (Z). It cannot hurt you during practice.",
    keys: "Face the chicken with the arrows. When it comes close, press Z to hit it. Practice is safe.",
    pad: "Face the chicken with the left stick. Press X to hit it up close. Practice is safe."
  },
  {
    move: "ranged", title: "Beer Blast", target: "#abilities",
    mouse: "Click Practice to shoot straight at the bird (X). No beer spent. Let the Blast bar refill between shots.",
    keys: "Aim with the arrows and shoot with X. Shots cost no beer. Let the Blast bar refill between shots.",
    pad: "Aim with the left stick and shoot with RB. Shots cost no beer. Let the Blast bar refill."
  },
  {
    move: "block", title: "Block a peck", target: "#abilities",
    mouse: "Click Practice to face the bird and raise your mug (hold Shift). Lower it to recover guard.",
    keys: "Face the bird, then hold Shift to raise your mug. It blocks frontal hits. Release to recover guard.",
    pad: "Face the bird, then hold LB to raise your mug. It blocks frontal hits. Release to recover guard."
  },
  {
    move: "dodge", title: "Dodge", target: "#abilities",
    mouse: "An empty guard breaks. Click Practice when the bird turns yellow again to dodge (Space).",
    keys: "Release Shift. Your guard breaks at zero. Dodge with Space + an arrow when the bird turns yellow again.",
    pad: "Release LB. Press A on Practice to dodge when the bird turns yellow. In normal combat, use B + stick."
  },
  {
    move: "splash", title: "Foam Splash", target: "#mug",
    mouse: "Click Practice up close to splash all around you (C). Two charges. Hops and water make a refill.",
    keys: "Let it come close. Press C to shove enemies on all sides. Costs two charges. Brew more with hops and water.",
    pad: "Let it come close. Press RT to shove enemies on all sides. Costs two charges. Brew more with hops and water."
  }
].map((step, index) => ({ ...step, done: c => c.drill > index }));

// Reference entries record a mechanic already demonstrated in play.
// Guided entries remain queued until their conditions are satisfied.
export const tutorials = [
  {
    id: "heal",
    category: "health",
    title: "Recover hearts",
    item: "pub_pretzel",
    trigger: (c) => c.wounded && c.injured && c.victory,
    available: (c) => c.injured && c.hasFood,
    steps: [
      {
        target: "#hearts",
        done: (c) => c.pack,
        keys: "Consumables like pretzels restore hearts. Press I to open your backpack.",
        pad: "Consumables like pretzels restore hearts. Press A on Backpack or click the right stick (R3).",
        mouse: "Consumables like pretzels restore hearts. Click Backpack below."
      },
      {
        target: "item",
        done: (c) => c.picked === "pub_pretzel",
        keys: "Move to the Pub Pretzel with the arrows. Press Enter to pick it.",
        pad: "Move to the Pub Pretzel with the D-pad. Press A to pick it.",
        mouse: "Click the highlighted Pub Pretzel to pick it."
      },
      {
        target: "item",
        done: (c) => c.used === "pub_pretzel",
        keys: "Press Enter on the pretzel again to eat it. Restores up to two hearts.",
        pad: "Press A on the pretzel again to eat it. Restores up to two hearts.",
        mouse: "Click the pretzel again to eat it. Restores up to two hearts."
      }
    ]
  },
  {
    id: "move",
    category: "movement",
    title: "Getting around",
    reference: true,
    trigger: (c) => c.moved,
    steps: [
      {
        keys: "Move with the arrows. Face someone or something nearby and press E to interact.",
        pad: "Move with the stick or D-pad. Face someone or something nearby and press A to interact."
      }
    ]
  },
  {
    id: "defense",
    category: "combat",
    title: "Smack and dodge",
    reference: true,
    trigger: (c) => c.fought,
    steps: [
      defense,
      {
        keys: "Hold Shift facing an attacker to block. Lower your guard to let it recover.",
        pad: "Hold LB facing an attacker to block. Lower your guard to let it recover."
      }
    ]
  },
  {
    id: "pack",
    category: "pack",
    title: "Using the backpack",
    reference: true,
    trigger: (c) => c.pack,
    steps: [
      {
        keys: "Press I. Move with the arrows and press Enter to pick an item. Confirm again to use it. Esc backs out.",
        pad: "Press R3 to open the backpack. Move with the D-pad and press A to pick an item. Press A again to use it. B backs out.",
        mouse: "Click Backpack. Click an item to pick it, then click it again to use it. Click × to close."
      }
    ]
  },
  {
    id: "craft",
    category: "craft",
    title: "Combining items",
    reference: true,
    trigger: (c) => c.pack,
    steps: [
      {
        keys: "Pick an ingredient with Enter. Move to a blue partner and confirm to combine.",
        pad: "Pick an ingredient with A. Move to a blue partner and press A to combine.",
        mouse: "Click an ingredient, then a blue partner to combine them."
      },
      { keys: "When two recipes match, choose one. Pick a fitting upgrade part twice to improve your equipped mug." }
    ]
  },
  {
    id: "modes",
    category: "drinks",
    title: "Switching drinks",
    reference: true,
    trigger: (c) => c.modes,
    steps: [
      {
        keys: "Press Q to cycle through unlocked drinks or use their number keys. The mug display shows the active drink.",
        pad: "Press Y to cycle through unlocked drinks. Check the mug display for the active drink."
      }
    ]
  },
  {
    id: "sparring",
    title: "Chicken practice",
    category: "combat",
    trigger: c => c.training,
    available: c => c.training && !c.pack,
    steps: drills
  },
  // Keep previously discovered pages readable in older saves.
  ...[["smack", 0], ["blast", 1], ["foam", 4]].map(([id, index]) => ({
    id, title: drills[index].title, category: index ? "drinks" : "combat",
    reference: true, trigger: () => false, steps: [drills[index]]
  })),
  {
    id: "refill",
    title: "Brew a foam refill",
    category: "craft",
    trigger: (c) => c.brewLesson,
    available: (c) => (c.materials || c.hasRefill || c.supplies) && c.needsDrink,
    steps: [
      {
        item: "hops",
        target: "#mug",
        done: (c) => c.materials || c.hasRefill,
        keys: "Walk over the green hops and blue water bottle on the meadow’s north road. Enemies can drop them too."
      },
      {
        item: "hops",
        done: (c) => c.pack,
        keys: "Press I to open the backpack. Combine Hops and Water to make a Fresh Foam Refill.",
        pad: "Press A on Backpack or press R3. Combine Hops and Water to make a Fresh Foam Refill.",
        mouse: "Click Backpack. Combine Hops and Water to make a Fresh Foam Refill."
      },
      {
        item: "hops",
        target: "item",
        done: (c) => c.hasRefill || c.picked === "hops" || c.picked === "water",
        keys: "Move to Hops with the arrows. Press Enter to pick it.",
        pad: "Move to Hops with the D-pad. Press A to pick it.",
        mouse: "Click Hops to pick it."
      },
      {
        item: "water",
        target: "item",
        done: (c) => c.hasRefill,
        keys: "Select the blue partner and press Enter to combine the ingredients.",
        pad: "Move to the blue partner and press A to combine.",
        mouse: "Click the blue partner to combine."
      },
      {
        item: "fresh_foam_refill",
        target: "item",
        done: (c) => c.picked === "fresh_foam_refill",
        keys: "Pick Fresh Foam Refill with Enter.",
        pad: "Pick Fresh Foam Refill with A.",
        mouse: "Click Fresh Foam Refill."
      },
      {
        item: "fresh_foam_refill",
        target: "item",
        done: (c) => c.used === "fresh_foam_refill",
        keys: "Press Enter again to restore two drink charges. Close with I.",
        pad: "Press A again to restore two drink charges. Close with B.",
        mouse: "Click the refill again to restore two drink charges. Close with ×."
      }
    ]
  }
];
