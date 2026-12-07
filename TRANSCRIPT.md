# TRANSCRIPT.md — THE LAST LIGHT: Nara & the Keeper's Last Night

Build notes for the make.fun bounty "Make the best point and click game"
(slug `best-point-and-click-game-20261206-2000`). Built from scratch in a
session started after the competition opened (6 Dec 2026 20:00 WIB). No code
was copied from the kit's starter game; the starter was read only to learn
the hand-in layout (main.ts / vendor / screenshots), and main.ts was written
fresh for this entry. vendor/makefun-game.ts is the kit's copy, unchanged.

## What was built

An original point and click adventure, painted procedurally on canvas. Nara,
the new keeper of Gull Rock lighthouse, must light the great lamp before
dawn. Pip, the lighthouse cat, keeps her company — and drops the hint that
starts the night.

- **Three hotspots, all visibly usable:** the lighthouse door (locked), the
  old rowboat (tarpaulin flapping), and Pip the cat — each with a pulsing
  gold ring, a sparkle, a hover label and a tooltip. The great lamp itself
  becomes a fourth hotspot once the door stands open.
- **The puzzle, in order:** talk to Pip → search the rowboat (brass key +
  lamp oil join the inventory) → unlock the door with the key → oil the
  lamp → strike it alight with the tinderbox. Wrong items get a "that won't
  work here" line; the locked door, the dry lamp and the empty boat each
  answer in their own words.
- **A dialogue line in every shot:** Pip's hint, the discovery under the
  tarpaulin, the oiled lamp, the lit lamp — shown in a parchment dialogue
  box with the speaker's name.
- **Inventory strip with two objects from the start:** the brass lantern
  and the tinderbox; the key and the oil join it as the night goes on.
  Click an item to hold it, click a hotspot to use it; keys 1–6, TAB and
  ENTER work too.
- **A complete game, not a demo:** Nara walks to what she uses, the lamp
  lights, the beam sweeps, dawn breaks over the sea, and the win panel
  tells the night's story with moves and time. R plays again.
- **The scene is alive:** twinkling stars, drifting clouds, gulls, a moonlit
  sea with two waiting ships, chimney smoke, a blinking cat with a swaying
  tail, fireflies, and a rotating beam once the lamp is lit.
- **Sound is procedural WebAudio** (clicks, pickup chime, unlock clunk,
  pour, ignition, meow, win arpeggio) — no audio files, no network.

## Source layout (game/src/, one job per file)

| File | Job |
| --- | --- |
| `config.js` | Numbers, palette, layout |
| `random.js` | Seeded RNG for stars and fireflies |
| `state.js` | Flags, inventory, dialogue, journal |
| `world.js` | Hotspots, hit shapes, every dialogue line |
| `game.js` | The puzzle rules: clicks, items, winning |
| `render.js` | The painted scene (canvas only) |
| `input.js` | Keyboard and mouse |
| `audio.js` | Procedural WebAudio sounds |
| `shots.js` | Screenshot states (?shot=...) |
| `main.js` | Boot, loop, overlays, inventory strip |

## Verification done in this session

- `node playtest.mjs` — 29 checks, all passed: the full walkthrough
  (locked door → wrong item → Pip's hint → boat search → unlock → oil →
  light → win), beam sweep and dawn rise after the win, no clicks after
  the win, Nara walking.
- Screenshots taken in headless Chrome from the game's own `?shot=`
  states (real renders, four states: cover / discovery / lamp / dawn),
  each checked by eye: scene, character, three hotspot rings, dialogue
  line and inventory strip all visible. Two visual bugs found and fixed
  in-session (the rowboat hidden behind the foreground; Nara standing in
  the sea) and re-shot.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — dossier builds clean (see
  `out/dossier.json`).
- No network requests: every file the game loads is under game/; all art
  is canvas-drawn and all sound is WebAudio.
