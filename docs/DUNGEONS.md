# Dungeon testing

Open **Development → Dungeon Sandbox**. The existing Test Campaign and Combat
Test are in the same menu. Adventure uses its original named slots. The sandbox
uses `jack-mcdurgan.save.v1.sandbox` and a separate tab session. Use Save Game,
F9 or Save and exit for durable progress. Travel checkpoints alone are temporary.

## Play route

Use arrows or the left stick to walk. Melee, guard and Beer Blast face north,
south, east or west. Diagonals keep the previous aim axis. Walking and dodging
can still travel diagonally. Use E, Enter or controller A while facing an object.

- At preparation, interact with the bench or open Pause (M or Start) and choose
  Developer panel. Cycle all five weapons and four drinks. Restore refills
  hearts, mug charges and cooldowns. Beer Blast has unlimited shots. Stock
  backpack tops up supplies without deleting existing items.
- Go north to the hub. West leads to a single opponent and a mixed wave.
  Clear both to test the optional Guardian. Return east.
- North leads to the pressure puzzle. Interact with the cask four times,
  following it east. Stand on the gold plate. Pull the lever and take the
  key from the stump. Green plates stay latched. The north vault opens.
- East leads to vents. Red warns before a steam burst. Green pools hurt
  immediately. The south edge is safe. The east valve disables both local
  hazards. The puzzle lever independently disables steam from another room.
- The left hub sign leads to exploration. Inspect the northeast stone,
  go through the northwest passage and unbolt the shortcut in the cache.
- The right sign leads directly to Last Orders. Clear both waves, claim the
  north chest and take the east shortcut. The south retreat is always open.

The panel can display live collision bounds, inspect flags, toggle immunity
and reset this room. A room reset keeps inventory, player settings and other
rooms' flags, including remote overrides. It resets local mechanisms, loot
and combat. **Reset sandbox** asks before erasing only the sandbox run.

## Authoring

Start with the site helpers in [WORLD.md](WORLD.md) and see
`src/data/world/sandbox.js` for working data. Register production sites in
their own campaign. Give each room a safe playerStart checkpoint for retries.
Use unique lower-case snake_case flag and enemy names. Declare the following
fields on dungeon rooms as needed.

| Field | Meaning |
| --- | --- |
| interactables[].device | Optional when conditions, flag, extra set effects, message, item or to destination. Successful items latch only after insertion. A chest prop references the same flag. |
| blocks | id stores the number of steps along a unit dx,dy rail from x,y. Push with the interaction button. The collision box follows the cask. |
| plates | x,y, flag and requires of player or block. Contact latches the flag. |
| rules | when is a story condition. Each rule sets its flag once and emits a message. Pair with gate and the exit condition. |
| emitters | kind, x,y, r, damage, optional period, offset, delay and life in simulation ticks. Omit period for continuous pools. off and remote name independent shutdown flags. |
| keepEncounter | Carry spawned enemies' HP and wave progress through retreats. Health is saved per room and enemy. Enemies return to their posts. Omit to restart unfinished fights on reentry. |
| resetFlags | Explicit ownership for chamber resets. Include placed pickup got_ flags, keys, rules, device states and the victory flag. |

Install mechanisms before restoring player collision. Tick them before combat
at 60 Hz. Use the regular story conditions, wave triggers, inventory, snapshot
and save pipeline. Only the sandbox injects the developer panel. Run
`npm test` for mechanism, combat, navigation and storage tests.
