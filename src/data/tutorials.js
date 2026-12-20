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
    id: "smack",
    title: "Tankard Smack",
    category: "combat",
    trigger: (c) => c.meadow && c.awake && !c.chicken,
    available: (c) => !c.pack,
    steps: [
      {
        practice: "attack",
        target: "#abilities",
        done: (c) => c.strike === "attack",
        keys: "Face the chicken with the arrows. When it gets close, swing with Z. Try a practice swing now.",
        pad: "Aim with the stick or D-pad. Press X to swing at close range. Try it now.",
        mouse: "Swing when the chicken gets close. Click Practice or press Z to try it now."
      }
    ]
  },
  {
    id: "blast",
    title: "Beer Blast",
    category: "drinks",
    trigger: (c) => c.gravy || c.blast,
    available: (c) => !c.pack && c.canShoot,
    steps: [
      {
        practice: "ranged",
        target: "#abilities",
        done: (c) => c.strike === "ranged",
        keys: "Aim with the arrows and press X to shoot. Beer Blast uses no drink charges. Take a practice shot.",
        pad: "Aim with the stick or D-pad and press RB to shoot. Beer Blast uses no drink charges.",
        mouse: "Click Practice or press X to shoot straight ahead. Beer Blast uses no drink charges."
      }
    ]
  },
  {
    id: "foam",
    title: "Foam Splash",
    category: "drinks",
    trigger: (c) => c.company || c.foam,
    available: (c) => !c.pack && c.canSplash,
    steps: [
      {
        practice: "splash",
        target: "#mug",
        done: (c) => c.strike === "splash",
        keys: "Press C to splash enemies all around you. It costs two drink charges. Pick up hops and water to brew a refill.",
        pad: "Press RT to splash nearby enemies for two drink charges. Pick up hops and water to brew a refill.",
        mouse: "Click Practice or press C to splash nearby enemies for two drink charges. Hops and water make a refill."
      }
    ]
  },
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
        pad: "Press Start, then choose Inventory with A. Combine Hops and Water to make a Fresh Foam Refill.",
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
