// game.js — the rules of THE LAST LIGHT: what a click does, what an item
// does to a hotspot, and when the night is won. One job: the puzzle logic.
// Rendering lives in render.js, dialogue text in world.js, state in state.js.

import { PHASE, ITEMS, hasItem, giveItem, takeItem, addJournal } from './state.js';
import { hotspotAt, LINES } from './world.js';
import { LAYOUT } from './config.js';

// Where Nara walks to when she uses each hotspot.
const WALK_TO = {
  door: { x: 950, y: 540 },
  boat: { x: 430, y: 590 },
  pip: { x: 410, y: 520 },
  lamp: { x: 950, y: 540 },
};

function say(state, line) {
  state.dialogue = { speaker: line.speaker, text: line.text };
}

function walkTo(state, hotspotId) {
  const spot = WALK_TO[hotspotId] ?? LAYOUT.naraHome;
  state.nara.tx = spot.x;
  state.nara.ty = spot.y;
  state.nara.facing = spot.x >= state.nara.x ? 1 : -1;
}

export function startGame(state, audio) {
  state.phase = PHASE.PLAYING;
  state.playSeconds = 0;
  say(state, LINES.intro);
  addJournal(state, 'Night falls on Gull Rock. Light the great lamp before dawn.');
  if (audio) audio.play('click');
}

// The heart of the game: a click on the scene (view coordinates).
// Returns a short tag describing what happened, for tests and the log.
export function clickScene(state, x, y, audio) {
  if (state.phase !== PHASE.PLAYING) return 'not-playing';
  const hotspot = hotspotAt(state, x, y);
  if (!hotspot) {
    // Clicking open ground: Nara walks there, nothing else happens.
    state.nara.tx = x;
    state.nara.ty = Math.min(y, 640);
    state.nara.facing = x >= state.nara.x ? 1 : -1;
    state.selectedItem = null;
    return 'walk';
  }

  walkTo(state, hotspot.id);
  state.moves += 1;
  const held = state.selectedItem;

  // --- Using an inventory item on a hotspot -------------------------------
  if (held) {
    state.selectedItem = null;
    if (hotspot.id === 'door' && held === 'key' && !state.doorUnlocked) {
      state.doorUnlocked = true;
      state.doorOpen = true;
      takeItem(state, 'key');
      say(state, LINES.doorUnlocked);
      addJournal(state, 'The lighthouse door swings open.');
      if (audio) audio.play('unlock');
      return 'unlock-door';
    }
    if (hotspot.id === 'lamp' && held === 'oil' && state.doorOpen && !state.lampOiled) {
      state.lampOiled = true;
      takeItem(state, 'oil');
      say(state, LINES.lampOiled);
      addJournal(state, 'The great lamp is primed with oil.');
      if (audio) audio.play('pour');
      return 'oil-lamp';
    }
    if (hotspot.id === 'lamp' && held === 'tinderbox' && state.lampOiled && !state.lampLit) {
      return lightLamp(state, audio);
    }
    if (audio) audio.play('wrong');
    say(state, LINES.wrongItem);
    return 'wrong-item';
  }

  // --- Plain click on a hotspot (no item held) ----------------------------
  if (hotspot.id === 'boat') {
    if (!state.boatSearched) {
      state.boatSearched = true;
      giveItem(state, 'key');
      giveItem(state, 'oil');
      say(state, LINES.boatFirst);
      addJournal(state, 'Found under the tarpaulin: a brass key and lamp oil.');
      if (audio) audio.play('pickup');
      return 'search-boat';
    }
    say(state, LINES.boatAgain);
    return 'boat-again';
  }

  if (hotspot.id === 'door') {
    if (!state.doorUnlocked) {
      say(state, LINES.doorLocked);
      if (audio) audio.play('wrong');
      return 'door-locked';
    }
    // Door already open: Nara looks up at the lamp instead.
    say(state, LINES.lampDry && state.lampOiled ? LINES.lampOiled : LINES.lampDry);
    return 'door-open';
  }

  if (hotspot.id === 'lamp') {
    if (!state.lampOiled) {
      say(state, LINES.lampDry);
      return 'lamp-dry';
    }
    say(state, LINES.lampOiled);
    return 'lamp-oiled';
  }

  if (hotspot.id === 'pip') {
    if (state.lampLit) {
      say(state, LINES.pipLit);
    } else if (!state.metPip) {
      state.metPip = true;
      say(state, LINES.pipFirst);
    } else {
      say(state, LINES.pipAgain);
    }
    if (audio) audio.play('meow');
    return 'talk-pip';
  }

  return 'nothing';
}

function lightLamp(state, audio) {
  state.lampLit = true;
  state.phase = PHASE.WON;
  say(state, LINES.lampLit);
  addJournal(state, 'The light is home. Gull Rock shines again.');
  if (audio) audio.play('ignite');
  if (audio) audio.play('win');
  return 'light-lamp';
}

// Inventory strip: select (or deselect) an item by id.
export function selectItem(state, id, audio) {
  if (state.phase !== PHASE.PLAYING) return 'not-playing';
  if (!hasItem(state, id)) return 'no-such-item';
  state.selectedItem = state.selectedItem === id ? null : id;
  if (audio) audio.play('click');
  return state.selectedItem ? 'selected' : 'deselected';
}

// Per-frame update: Nara walks toward her target; the beam sweeps and the
// dawn rises once the lamp is lit.
export function updateGame(state, dt) {
  if (state.phase === PHASE.PLAYING) state.playSeconds += dt;
  const n = state.nara;
  const dx = n.tx - n.x;
  const dy = n.ty - n.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) {
    const speed = 260;
    const step = Math.min(dist, speed * dt);
    n.x += (dx / dist) * step;
    n.y += (dy / dist) * step;
    n.facing = dx >= 0 ? 1 : -1;
    n.walking = true;
  } else {
    n.walking = false;
  }
  if (state.lampLit) {
    state.beamAngle += (Math.PI * 2 * dt) / 9;
    if (state.dawn < 1) state.dawn = Math.min(1, state.dawn + dt / 6);
  }
}

// Item icons, drawn by render.js into the inventory strip.
export { ITEMS };
