import { tankardTip } from "./tutorials.js";
// Each pair is a short lesson. The journal reads the same text and bindings.
export function smashLessons(fighter, job, device) {
  const pad = device === "pad";
  const key = (keys, button) => pad ? button : keys;
  const use = key("E", "A"), journal = key("Tab", "View"), pack = key("I", "RS");
  const confirm = key("Enter", "A"), back = key("Esc", "B");
  const pages = [];
  function add(id, category, title, item, ...lines) {
    pages.push({id, category, title, item, lines, status:"Dungeon Smash"});
  }

  add("move", "movement", "Getting around", "master_tap_key",
    "Move with the " + key("arrow keys", "left stick or D-pad") + ". Face a person, chest or lever and press " + use + " when the prompt appears.",
    "Your first round lasts the whole run. Cider makes you faster. Stout gives you extra guard. Talk to other regulars along the way.");
  add("job", "movement", job.title, "mason_ledger",
    job.goal,
    "Follow the compass arrow. A ring marks the task room. Press " + journal + " for the Journal. Floor map shows only explored rooms. Yellow dots mark unfinished jobs.");
  add("gates", "movement", "Gates and traps", "uw_regulator_key",
    "Release the Hook in the west and the Wheel in the east. Cross the Twin Gate, beat the Warden and finish your job here to unlock the north chest.",
    "Step clear when a pipe starts to hiss. Boiler levers cut the steam. Downstairs, look for Dispatch to stop the carts and the Cistern to drain the poison.");
  add("puzzles", "movement", "Secrets and puzzles", "cellar_deed",
    "Smash barrels and walk over the loot. Read the bar tab at the landing for a clue to Nell’s reserve. Face the cask and press " + use + " to push it along the rail onto its plate.",
    "In the Siding, each lever also flips the tracks beside it. In the fairy ring, read the rhyme and wake the matching caps in order.");
  add("retry", "movement", "Death and new runs", "corkscrew_token",
    "If you fall, choose Return to go back one room with full hearts. Your job, dungeon layout and discoveries stay the same.",
    "Press " + key("M", "Start") + " for the menu. New Dungeon starts a fresh run. Review any of these lessons under Tutorials in your Journal.");
  add("attack", "combat", "Smack and Blast", "oak_stave",
    tankardTip(pad) + " Let the swing finish before attacking again.",
    "Press " + key("X", "RB") + " to fire a Beer Blast from a distance. Shots cost no beer. Watch the Blast bar for your next shot.");
  add("defense", "combat", "Block and dodge", "iron_band",
    "Face the attacker and hold " + key("Shift", "LB") + " to block. Release it between blows to recover guard before it breaks.",
    "Press " + key("Space", "B") + " to dodge. When the Warden marks the floor, move off the seal before the impact.");
  add("heal", "health", "Recover hearts", "pub_pretzel",
    "Press " + pack + " for the backpack. Highlight a Pub Pretzel with the " + key("arrows", "D-pad") + " and press " + confirm + " twice to heal up to two hearts.",
    "Look for a spring in the Canteen to restore your hearts. Check the lunchbox for a pretzel and a refill.");
  add("pack", "pack", "Using the backpack", "hops",
    "In the backpack, press " + confirm + " to pick an item. Confirm it again to use it. Press " + back + " to clear your pick or back out.",
    "To combine items, pick an ingredient, then select a blue partner. Choose a recipe if more than one matches.");
  add("craft", "craft", "Recipes and refills", "fresh_foam_refill",
    "Combine Hops and Water for a Fresh Foam Refill. Use it to restore two mug charges. If you find a Yeast Clump, combine it with Water to bake two pretzels.",
    "For a quick top-up, press " + key("R", "LT") + " with Hops and Water. It costs one of each and restores two charges directly.");
  add("upgrade", "craft", "Canteen upgrades", "brass_tap",
    "Clear all five guards in the lower Stores to claim eight coins. The railway puzzle and the fairy ring also pay four coins each.",
    "Spend eight coins at a Canteen. Hop Oil adds one damage to Beer Blast. Bog Oak adds two guard. Earn enough and you can fit both.");
  add("modes", "drinks", "Switching drinks", "stout_charge_flask",
    "Press " + key("Q", "Y") + " to cycle drinks. Check the mug display for the active brew. Lager knocks enemies back harder.",
    "Stout leaves puddles that slow enemies. IPA deals double damage to cursed and gassy foes.");
  add("special", "drinks", fighter.skill, "fresh_foam_refill",
    fighter.name + " · " + fighter.detail,
    "Press " + key("C", "RT") + " for " + fighter.skill + " when enemies close in. It costs two charges. Wait for the ability to recharge before using it again.");
  return pages;
}
