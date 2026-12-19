# Dialogue: how to write it (story side) and how it works (engine side)

## For writers
All dialogue lives in **`assets/dialogue/dialogue.json`**. Edit the words freely; no code changes are needed.

```json
{
  "conversations": {
    "melvin-greeting": {
      "lines": [
        "Braaains... I mean, good morning.",
        "Don't mind the smell. It's cologne. Mostly.",
        { "speaker": "Jack", "text": "I'll just be on my way." }
      ]
    }
  }
}
```
- A **conversation** has an id (lowercase kebab-case) and a list of `lines`.
- A line is plain text, spoken by the NPC the player is talking to, or `{ "speaker": "Name", "text": "..." }` to give a line to someone else (e.g. Jack).
- **Max 220 characters per line.** The box shows about three lines of text; split anything longer into two lines.
- Each press of `E` / Space / Enter finishes the line that is typing, then moves to the next line. After the last line the box closes.
- Keep ids stable: rooms point at them. To change what an NPC says, edit the lines. To make an NPC say something new, add a conversation and ask the engine side to point the NPC at it (it is one field in the room data).
- The file's `"placeholder": true` flag marks the current words as stand-ins. Remove the flag when real dialogue replaces them.
- Run `npm run check-assets` after editing: it catches bad ids, empty or over-long lines.

## For the engine side
- NPCs in a room (`src/data/room01.js`) name a conversation with `dialogue: "<id>"`. The speaker label for plain lines is the NPC's `name`.
- The player can talk to an NPC when within 0.6 units (edge to edge) and facing within 60 degrees of it (`sim/interact.js`). An `E: talk to <name>` prompt shows when that is true.
- While a conversation is open the game sends **no movement** to the sim (Jack stands still), and the NPC turns to face Jack; both reset when it closes.
- The state machine is `src/dialogue/dialogue.js` (pure, tested); the box is DOM drawn inside the 16:9 `#stage` (`src/ui/dialogueView.js`, styles in `index.html`, sizes in multiples of the picture scale `--s`).
- Not built yet: choices/branching, conditions (what an NPC says depending on game state), per-character voices, portraits, touch input. Add them when a real scene needs them.
