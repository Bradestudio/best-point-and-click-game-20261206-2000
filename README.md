# THE LAST LIGHT — Nara & the Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bradestudio/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bradestudio/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point and click adventure, built for the
[make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
Gull Rock's lighthouse has stood dark for three nights, and the ships still
come. You are **Nara**, the new keeper. Search the shore, find what the old
keeper left behind, and light the great lamp before dawn — while **Pip**, the
lighthouse cat, watches every move you make.

## How to play

- **Mouse** — click a glowing hotspot (the lighthouse door, the old rowboat,
  Pip the cat). Click an inventory item, then a hotspot, to use it there.
- **TAB** — cycle the hotspots · **ENTER / SPACE** — use the hovered hotspot
- **1–6** — pick an inventory item · **ESC** — put it away · **M** — mute
- **R** — play again after the lamp is lit

The night, in order: talk to Pip (he hints at the rowboat), search the
rowboat (a brass key and a flask of lamp oil), unlock the lighthouse door
with the key, oil the great lamp, then strike it alight with the tinderbox.
The beam sweeps out, dawn breaks, and every ship out there turns for home.

## Run it

Static files, no build step, no network:

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots live in `screenshots/` (the first by name is the cover): the
opening scene, the discovery in the rowboat, the lamp oiled with the
tinderbox in hand, and the dawn after the light returns. The game source is
split by job under `game/src/`: `config.js` (numbers, palette, layout),
`random.js` (seeded RNG), `state.js` (flags, inventory, dialogue),
`world.js` (hotspots and every line of dialogue), `game.js` (the puzzle
rules), `render.js` (the painted scene), `input.js` (keyboard and mouse),
`audio.js` (procedural WebAudio sounds), `shots.js` (screenshot states),
`main.js` (boot, loop and overlays).

All art is drawn procedurally on canvas and all sound is synthesized with
WebAudio — no borrowed assets, no network requests.

## License

MIT — see [LICENSE](LICENSE).
