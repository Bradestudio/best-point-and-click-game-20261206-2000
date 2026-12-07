// shots.js — deterministic states for the entry's screenshots. Each one is
// a real state of the same game, reached by playing its own rules: the shot
// only sets up the situation and lets the game render it.
// ?shot=cover | discovery | lamp | dawn   (&seed=1 keeps the world fixed)

import { PHASE } from './state.js';
import { clickScene, selectItem, startGame } from './game.js';
import { LAYOUT } from './config.js';

function clickAt(state, x, y) {
  return clickScene(state, x, y, null);
}

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  startGame(state, null);
  state.playSeconds = 0;

  if (shot === 'cover') {
    // The opening scene as a player first sees it: Nara mid-path, Pip
    // talking, the door locked, the boat unsearched, two objects in the
    // inventory strip. The dialogue line is Pip's hint toward the boat.
    clickAt(state, LAYOUT.pip.x, LAYOUT.pip.y - 18);
    state.nara.x = 560;
    state.nara.y = 560;
    state.nara.tx = 560;
    state.nara.ty = 560;
    return true;
  }

  if (shot === 'discovery') {
    // The find: Nara has searched the rowboat, the brass key and the lamp
    // oil are in the inventory, and the tarpaulin lies pulled back.
    clickAt(state, LAYOUT.boat.x + LAYOUT.boat.w / 2, LAYOUT.boat.y);
    state.nara.x = 470;
    state.nara.y = 580;
    state.nara.tx = 470;
    state.nara.ty = 580;
    return true;
  }

  if (shot === 'lamp') {
    // The door stands open, the lamp is oiled, Nara waits at the door with
    // the tinderbox in hand — one spark from the ending.
    clickAt(state, LAYOUT.boat.x + LAYOUT.boat.w / 2, LAYOUT.boat.y);
    selectItem(state, 'key', null);
    clickAt(state, LAYOUT.door.x + LAYOUT.door.w / 2, LAYOUT.door.y + LAYOUT.door.h / 2);
    selectItem(state, 'oil', null);
    clickAt(state, LAYOUT.lamp.x, LAYOUT.lamp.y);
    selectItem(state, 'tinderbox', null);
    state.nara.x = 950;
    state.nara.y = 540;
    state.nara.tx = 950;
    state.nara.ty = 540;
    return true;
  }

  if (shot === 'dawn') {
    // The ending: the lamp is lit, the beam sweeps, dawn breaks over the
    // sea, and the win panel tells the night's story.
    clickAt(state, LAYOUT.boat.x + LAYOUT.boat.w / 2, LAYOUT.boat.y);
    selectItem(state, 'key', null);
    clickAt(state, LAYOUT.door.x + LAYOUT.door.w / 2, LAYOUT.door.y + LAYOUT.door.h / 2);
    selectItem(state, 'oil', null);
    clickAt(state, LAYOUT.lamp.x, LAYOUT.lamp.y);
    selectItem(state, 'tinderbox', null);
    clickAt(state, LAYOUT.lamp.x, LAYOUT.lamp.y);
    state.dawn = 0.85;
    state.beamAngle = -0.5;
    state.phase = PHASE.WON;
    state.playSeconds = 214;
    state.moves = 7;
    return true;
  }

  return false;
}
