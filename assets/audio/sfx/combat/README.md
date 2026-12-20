# Combat sound effects — Batch 1

Twelve original Suno-generated sound effects, staged for the engine-side integration pass. Existing `../beer-swing.wav` and `../beer-hit.wav` are intentionally unchanged; this folder is not automatically loaded.

Each file is mono 16-bit PCM WAV at 22.05 kHz, matching current SFX assets. Selected takes were trimmed to a substantial event, given short edge fades, and peak-normalized to -3 dBFS. These are candidate production assets; audition and adjust per-effect playback gain and timing in-game. No music or engine files changed.

| File | Suggested simulation event |
| --- | --- |
| `tankard-swing.wav` | Tankard Smack starts; once per swing |
| `tankard-light-hit.wav` | Confirmed normal melee damage |
| `tankard-heavy-hit.wav` | Existing strong/critical melee damage, if applicable; do not invent a mechanic solely for the audio |
| `beer-blast-launch.wav` | Beer Blast projectile spawned |
| `beer-blast-impact.wav` | Beer Blast projectile impact/splash |
| `foam-splash.wav` | Foam Splash activates successfully |
| `dodge.wav` | Dodge starts successfully |
| `block.wav` | Guard absorbs an incoming attack (not on holding the button) |
| `guard-break.wav` | Guard is depleted/broken |
| `player-hurt.wav` | Player takes actual damage (not an invulnerable contact) |
| `player-defeat.wav` | Player enters defeated state, once |
| `player-heal.wav` | Actual HP restoration (not mug refill alone) |

Use the existing audio mute and volume behavior. Prevent frame-by-frame retriggers and duplicate impact cues. Suggested initial playback gain 0.45–0.6, then audition in context; preserve music headroom and adjust to fit. These are independent assets; code integration is left to the engine-side contributor.
