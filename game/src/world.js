// world.js — the painted scene's hotspots and what each one says and does.
// One job: describe the three usable hotspots (door, boat, Pip) plus the
// lamp that appears once the door opens, with their shapes and labels.

import { LAYOUT } from './config.js';

// A hotspot: id, label shown on hover, shape for hit-testing and the glow,
// and the hint shown under the cursor when nothing is selected.
export const HOTSPOTS = [
  {
    id: 'door',
    label: 'Lighthouse Door',
    hint: 'The lighthouse door — locked, salt-swollen, older than Nara.',
    shape: { kind: 'rect', x: LAYOUT.door.x - 8, y: LAYOUT.door.y - 6, w: LAYOUT.door.w + 16, h: LAYOUT.door.h + 6 },
    glow: { x: LAYOUT.door.x + LAYOUT.door.w / 2, y: LAYOUT.door.y + LAYOUT.door.h / 2, r: 62 },
  },
  {
    id: 'boat',
    label: 'Old Rowboat',
    hint: 'The old rowboat, tarpaulin flapping. Something might be stowed in it.',
    shape: { kind: 'ellipse', cx: LAYOUT.boat.x + LAYOUT.boat.w / 2, cy: LAYOUT.boat.y + 6, rx: LAYOUT.boat.w / 2 + 14, ry: 34 },
    glow: { x: LAYOUT.boat.x + LAYOUT.boat.w / 2, y: LAYOUT.boat.y, r: 58 },
  },
  {
    id: 'pip',
    label: 'Pip the Cat',
    hint: 'Pip, the lighthouse cat. He has watched this rock for nine years.',
    shape: { kind: 'circle', cx: LAYOUT.pip.x, cy: LAYOUT.pip.y - 18, r: 34 },
    glow: { x: LAYOUT.pip.x, y: LAYOUT.pip.y - 18, r: 40 },
  },
  {
    // The great lamp itself: only usable once the door stands open.
    id: 'lamp',
    label: 'The Great Lamp',
    hint: 'The great lamp — dark glass, dry wick. It is waiting.',
    shape: { kind: 'circle', cx: LAYOUT.lamp.x, cy: LAYOUT.lamp.y, r: 42 },
    glow: { x: LAYOUT.lamp.x, y: LAYOUT.lamp.y, r: 48 },
    needsDoorOpen: true,
  },
];

// Hotspots the player can use right now (the lamp hides until the door opens).
export function activeHotspots(state) {
  return HOTSPOTS.filter((h) => !h.needsDoorOpen || state.doorOpen);
}

export function hotspotAt(state, x, y) {
  for (const h of activeHotspots(state)) {
    const s = h.shape;
    if (s.kind === 'rect' && x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return h;
    if (s.kind === 'circle' && Math.hypot(x - s.cx, y - s.cy) <= s.r) return h;
    if (s.kind === 'ellipse' && ((x - s.cx) ** 2) / s.rx ** 2 + ((y - s.cy) ** 2) / s.ry ** 2 <= 1) return h;
  }
  return null;
}

// Every line of dialogue in the game, written once here so the rules in
// game.js only pick which one to show.
export const LINES = {
  intro: {
    speaker: 'Nara',
    text: 'Three nights the lamp has been dark, and the ships still come. Tonight, I light it — or Gull Rock goes quiet for good.',
  },
  pipFirst: {
    speaker: 'Pip',
    text: "Three nights dark, Nara. The ships out there are waiting for your light. The old rowboat still keeps the keeper's things, you know.",
  },
  pipAgain: {
    speaker: 'Pip',
    text: 'Mrrp. The lamp wants oil first, then a spark. You know the order, keeper.',
  },
  pipLit: {
    speaker: 'Pip',
    text: 'There it is. There it is! The whole sea can see us again.',
  },
  boatFirst: {
    speaker: 'Nara',
    text: 'Under the tarpaulin — the brass key to the lighthouse, and a flask of lamp oil, still full. The old keeper planned for this night.',
  },
  boatAgain: {
    speaker: 'Nara',
    text: 'Only damp rope and a crab under the tarpaulin now. I took what matters.',
  },
  doorLocked: {
    speaker: 'Nara',
    text: 'Locked. The key is brass, heavy, stamped with a tiny lighthouse — the old keeper must have left it somewhere close.',
  },
  doorUnlocked: {
    speaker: 'Nara',
    text: 'The key turns — stiff, then smooth. The door swings open on its old hinges, and the great lamp waits inside, dark and patient.',
  },
  lampDry: {
    speaker: 'Nara',
    text: 'The great lamp is dry as bone. Oil first — then a spark.',
  },
  lampOiled: {
    speaker: 'Nara',
    text: 'Oil in the reservoir, wick trimmed. One spark from the tinderbox and the dark ends.',
  },
  lampLit: {
    speaker: 'Nara',
    text: 'Light! The beam is out over the water — dawn is coming, and Gull Rock is a lighthouse again.',
  },
  wrongItem: {
    speaker: 'Nara',
    text: "That won't work here. Think, Nara — what does this actually need?",
  },
  noItem: {
    speaker: 'Nara',
    text: 'I need the right thing for this. My hands are empty.',
  },
};
