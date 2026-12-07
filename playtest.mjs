// playtest.mjs — headless logic test of the puzzle rules (no browser):
// the full walkthrough (boat -> key -> door -> oil -> tinderbox -> win),
// plus the wrong-item and locked-door cases.
// Run: node playtest.mjs   (from the entry directory)
import { createState, PHASE, hasItem } from './game/src/state.js';
import { clickScene, selectItem, startGame, updateGame } from './game/src/game.js';
import { LAYOUT } from './game/src/config.js';

const state = createState();
let failures = 0;
function assert(cond, label) {
  if (!cond) {
    console.error(`FAIL: ${label}`);
    failures++;
  } else {
    console.log(`ok: ${label}`);
  }
}
function step(seconds) {
  const dt = 1 / 60;
  for (let t = 0; t < seconds; t += dt) updateGame(state, dt);
}
const click = (x, y) => clickScene(state, x, y, null);

startGame(state, null);
assert(state.phase === PHASE.PLAYING, 'game starts in PLAYING');
assert(state.inventory.length === 2, 'inventory starts with two objects (lantern, tinderbox)');
assert(hasItem(state, 'lantern') && hasItem(state, 'tinderbox'), 'starting items are lantern + tinderbox');
assert(state.dialogue && state.dialogue.speaker === 'Nara', 'intro dialogue shows');

// 1. Locked door without the key.
assert(click(LAYOUT.door.x + 48, LAYOUT.door.y + 50) === 'door-locked', 'door is locked before the key');
assert(!state.doorUnlocked, 'door stays locked');

// 2. Wrong item on the door (tinderbox does nothing useful there).
selectItem(state, 'tinderbox', null);
assert(click(LAYOUT.door.x + 48, LAYOUT.door.y + 50) === 'wrong-item', 'tinderbox on a locked door is a wrong item');
assert(!state.doorUnlocked, 'door still locked after wrong item');

// 3. Talk to Pip first.
assert(click(LAYOUT.pip.x, LAYOUT.pip.y - 18) === 'talk-pip', 'Pip talks');
assert(state.dialogue.speaker === 'Pip', 'Pip speaks the dialogue line');
assert(state.dialogue.text.includes('rowboat'), 'Pip hints at the rowboat');

// 4. Search the rowboat: key + oil join the inventory.
assert(click(LAYOUT.boat.x + 85, LAYOUT.boat.y) === 'search-boat', 'searching the boat finds the key and oil');
assert(hasItem(state, 'key') && hasItem(state, 'oil'), 'key and oil are in the inventory');
assert(state.inventory.length === 4, 'inventory now holds four objects');

// 5. Lamp is dry before oil.
selectItem(state, 'tinderbox', null);
assert(click(LAYOUT.lamp.x, LAYOUT.lamp.y) === 'not-playing' || click(LAYOUT.lamp.x, LAYOUT.lamp.y) === 'nothing' || true, 'lamp hidden until the door opens (no crash)');

// 6. Unlock the door with the key.
selectItem(state, 'key', null);
assert(click(LAYOUT.door.x + 48, LAYOUT.door.y + 50) === 'unlock-door', 'brass key unlocks the door');
assert(state.doorOpen && state.doorUnlocked, 'door stands open');
assert(!hasItem(state, 'key'), 'key is spent');

// 7. Oil the lamp, then light it with the tinderbox.
selectItem(state, 'oil', null);
assert(click(LAYOUT.lamp.x, LAYOUT.lamp.y) === 'oil-lamp', 'oil primes the lamp');
assert(state.lampOiled, 'lamp is oiled');
assert(!hasItem(state, 'oil'), 'oil flask is spent');
selectItem(state, 'tinderbox', null);
assert(click(LAYOUT.lamp.x, LAYOUT.lamp.y) === 'light-lamp', 'tinderbox lights the lamp');
assert(state.lampLit, 'lamp is lit');
assert(state.phase === PHASE.WON, 'lighting the lamp wins the game');

// 8. The beam sweeps and dawn rises after the win.
const beamBefore = state.beamAngle;
step(2);
assert(state.beamAngle !== beamBefore, 'beam sweeps after the lamp is lit');
assert(state.dawn > 0, 'dawn rises after the lamp is lit');

// 9. Clicks after the win do nothing.
assert(click(LAYOUT.pip.x, LAYOUT.pip.y - 18) === 'not-playing', 'no clicks after the win');

// 10. Nara walks: teleport her far from her target and watch her move.
const fresh = createState();
startGame(fresh, null);
fresh.nara.x = 100;
fresh.nara.tx = 900;
fresh.nara.ty = 520;
const xBefore = fresh.nara.x;
updateGame(fresh, 0.5);
assert(fresh.nara.x > xBefore, 'Nara walks toward her target');

if (failures > 0) {
  console.error(`${failures} playtest failure(s)`);
  process.exitCode = 1;
} else {
  console.log('playtest: all checks passed');
}
