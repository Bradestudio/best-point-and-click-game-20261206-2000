// state.js — the game's state: flags, inventory, dialogue, score.
// One job: hold what is true about the playthrough; the rules in game.js
// change it, render.js draws it.

export const PHASE = {
  TITLE: 'title',
  PLAYING: 'playing',
  WON: 'won',
};

// Item definitions: id, display name, short blurb, and a draw key the
// inventory strip uses to paint the item's icon on a canvas.
export const ITEMS = {
  lantern: {
    id: 'lantern',
    name: 'Brass Lantern',
    blurb: 'Your lantern. Dark, cold — it has not been lit in three nights.',
    icon: 'lantern',
  },
  tinderbox: {
    id: 'tinderbox',
    name: 'Tinderbox',
    blurb: 'Flint, steel and dry tinder. One good spark is all it takes.',
    icon: 'tinderbox',
  },
  key: {
    id: 'key',
    name: 'Brass Key',
    blurb: 'Heavy, salt-stained, stamped with a tiny lighthouse.',
    icon: 'key',
  },
  oil: {
    id: 'oil',
    name: 'Lamp Oil',
    blurb: 'A flask of lamp oil, still full. It smells of whale and wick.',
    icon: 'oil',
  },
};

export function createState() {
  return {
    phase: PHASE.TITLE,
    // Puzzle flags, in the order the player meets them.
    boatSearched: false,
    doorUnlocked: false,
    doorOpen: false,
    lampOiled: false,
    lampLit: false,
    metPip: false,
    // Inventory: item ids in strip order. The game starts with two objects.
    inventory: ['lantern', 'tinderbox'],
    selectedItem: null, // id of the inventory item held by the cursor, or null
    // Dialogue: { speaker, text } shown in the dialogue box, or null.
    dialogue: null,
    // Nara's position on the scene; she walks to the hotspot she uses.
    nara: { x: 640, y: 560, tx: 640, ty: 560, facing: 1 },
    // Hovered hotspot id (for the label + cursor), set by input each frame.
    hovered: null,
    // Lamp beam angle once lit (radians), and dawn progress 0..1.
    beamAngle: -Math.PI / 2,
    dawn: 0,
    // Score: moves made, and seconds since the mission began.
    moves: 0,
    playSeconds: 0,
    // Log of what happened, newest first (shown in the side journal).
    journal: [],
  };
}

export function addJournal(state, text) {
  state.journal.unshift(text);
  if (state.journal.length > 8) state.journal.length = 8;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
}
