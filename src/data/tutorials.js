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
        pad: "Consumables like pretzels restore hearts. Press Start and choose Inventory with A.",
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
        pad: "Choose Inventory from Start. Move with the D-pad and press A to pick an item. Press A again to use it. B backs out.",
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
    id: "blast",
    category: "drinks",
    title: "Beer Blast",
    reference: true,
    trigger: (c) => c.blast,
    steps: [
      {
        keys: "Press X to fire a ranged shot. Beer Blast costs no drink.",
        pad: "Press RB for a ranged shot. Beer Blast costs no drink."
      }
    ]
  },
  {
    id: "foam",
    category: "drinks",
    title: "Foam Splash",
    reference: true,
    trigger: (c) => c.foam,
    steps: [
      {
        keys: "Press C to splash nearby enemies. Each splash costs two drink.",
        pad: "Press RT to splash nearby enemies. Each splash costs two drink."
      }
    ]
  }
];
