// config.js — numbers, palette and layout for THE LAST LIGHT.
// One job: every tunable value of the game lives here, nothing else.

export const VIEW = { width: 1280, height: 720 };

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a3f6b',
  skyHorizon: '#c96f3f',
  skyDawnTop: '#2c4a7a',
  skyDawnHorizon: '#f2b25c',
  seaDeep: '#16263e',
  seaShallow: '#2e5a72',
  moon: '#f4e8c8',
  cliff: '#2b2f45',
  cliffEdge: '#4a5170',
  grass: '#3d5a3a',
  lighthouse: '#f2ead8',
  lighthouseBand: '#b8452f',
  cottage: '#6b4a2f',
  cottageRoof: '#8a3b2e',
  windowWarm: '#ffc978',
  boat: '#7a4a26',
  sand: '#8a7a58',
  naraCoat: '#c23b2e',
  naraSkin: '#e8b98a',
  naraHair: '#2e2118',
  pipFur: '#3a3a44',
  pipEyes: '#ffcf5c',
  brass: '#d8a94e',
  parchment: '#efe3c2',
  ink: '#2e2418',
  uiPanel: 'rgba(16, 20, 38, 0.82)',
  uiEdge: '#d8a94e',
};

export const CONFIG = {
  title: 'THE LAST LIGHT',
  subtitle: "Nara & the Keeper's Last Night",
  // Hotspot pulse speed (radians per second) and glow sizes.
  pulseSpeed: 2.4,
  hotspotRing: 26,
  // Lamp beam sweep: full turn in seconds once lit.
  beamPeriod: 9,
  // Dawn blend once the lamp is lit (seconds to full dawn).
  dawnSeconds: 6,
  // How long a dialogue line stays up before fading (seconds, 0 = stays).
  dialogueHold: 0,
  // Inventory slots shown in the strip (max).
  maxInventory: 6,
  // The night the game is set on, for the win screen.
  nightLabel: 'the third night of dark',
};

// Logical positions are in the 1280x720 view space. The canvas is drawn at
// this size and scaled by CSS; clicks are mapped back into view space.
export const LAYOUT = {
  // Sea horizon line.
  horizonY: 430,
  // Lighthouse tower: base x, base y, width, height.
  lighthouse: { x: 1010, y: 430, w: 96, h: 330 },
  // Lamp room centre (the lamp itself, once the door is open).
  lamp: { x: 1058, y: 86 },
  // Cottage on the left cliff.
  cottage: { x: 90, y: 330, w: 190, h: 120 },
  // Rowboat beached on the shore, lower left.
  boat: { x: 300, y: 560, w: 170, h: 56 },
  // Pip the cat, sitting on a barrel by the cottage path.
  pip: { x: 330, y: 452 },
  // Nara's standing spot (she walks to the hotspot she uses).
  naraHome: { x: 640, y: 560 },
  // The lighthouse door.
  door: { x: 1010, y: 330, w: 96, h: 100 },
  // Dialogue box and inventory strip (DOM overlays, in CSS pixels of the
  // 1280-wide stage; the canvas itself is 1280x720 and the strip sits below
  // it in the page, so these are page coordinates, not canvas ones).
  dialogue: { x: 40, y: 560, w: 1200, h: 86 },
};
