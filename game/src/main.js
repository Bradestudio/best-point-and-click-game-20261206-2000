// main.js — boots THE LAST LIGHT: canvas, loop, overlays, inventory strip,
// dialogue box, journal and the tooltip. It wires the modules together and
// owns nothing else.

import { VIEW, CONFIG } from './config.js';
import { PHASE, createState, ITEMS } from './state.js';
import { clickScene, selectItem, startGame, updateGame } from './game.js';
import { renderScene, drawItemIcon } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { hotspotAt, activeHotspots } from './world.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const state = createState();
const input = createInput(canvas);
const audio = createAudio();

// --- DOM pieces ---------------------------------------------------------------
const titleOverlay = document.getElementById('title-screen');
const winOverlay = document.getElementById('win-screen');
const winStats = document.getElementById('win-stats');
const dialogueBox = document.getElementById('dialogue');
const dialogueSpeaker = document.getElementById('dialogue-speaker');
const dialogueText = document.getElementById('dialogue-text');
const tooltip = document.getElementById('tooltip');
const inventoryEl = document.getElementById('inventory');
const journalEl = document.getElementById('journal');
const movesEl = document.getElementById('moves-text');
const timeEl = document.getElementById('time-text');
const muteButton = document.getElementById('mute-button');
const objectiveEl = document.getElementById('objective-text');

// --- inventory strip ------------------------------------------------------------
const slotCanvases = new Map();
function buildInventory() {
  inventoryEl.innerHTML = '';
  slotCanvases.clear();
  for (const id of state.inventory) {
    const item = ITEMS[id];
    const slot = document.createElement('button');
    slot.className = 'slot';
    slot.dataset.item = id;
    slot.title = `${item.name} — ${item.blurb}`;
    const icon = document.createElement('canvas');
    icon.width = 56;
    icon.height = 56;
    drawItemIcon(icon.getContext('2d'), item.icon, 56);
    const name = document.createElement('span');
    name.textContent = item.name;
    slot.append(icon, name);
    slot.addEventListener('click', () => {
      selectItem(state, id, audio);
      refreshInventory();
    });
    inventoryEl.appendChild(slot);
    slotCanvases.set(id, slot);
  }
  refreshInventory();
}

function refreshInventory() {
  // Rebuild when the set of items changed (a pickup or a use).
  const current = [...inventoryEl.querySelectorAll('.slot')].map((s) => s.dataset.item);
  if (current.join(',') !== state.inventory.join(',')) buildInventory();
  for (const slot of inventoryEl.querySelectorAll('.slot')) {
    slot.classList.toggle('selected', slot.dataset.item === state.selectedItem);
  }
}

// --- dialogue + journal ---------------------------------------------------------
let lastDialogue = null;
function refreshDialogue() {
  const d = state.dialogue;
  if (!d) {
    dialogueBox.classList.add('hidden');
    lastDialogue = null;
    return;
  }
  if (lastDialogue !== d) {
    dialogueSpeaker.textContent = d.speaker;
    dialogueText.textContent = d.text;
    dialogueBox.classList.remove('hidden');
    lastDialogue = d;
  }
}

let lastJournal = '';
function refreshJournal() {
  const text = state.journal.join('\n');
  if (text === lastJournal) return;
  lastJournal = text;
  journalEl.innerHTML = '';
  for (const entry of state.journal) {
    const li = document.createElement('li');
    li.textContent = entry;
    journalEl.appendChild(li);
  }
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function refreshHud() {
  movesEl.textContent = String(state.moves);
  timeEl.textContent = formatTime(state.playSeconds);
  objectiveEl.textContent = state.lampLit
    ? 'The light is home.'
    : state.doorOpen
      ? 'Oil the lamp, then strike a spark.'
      : state.boatSearched
        ? 'Unlock the lighthouse door.'
        : 'Search the shore. Find what the keeper left.';
}

// --- overlays ---------------------------------------------------------------------
function showTitle() {
  titleOverlay.classList.remove('hidden');
  winOverlay.classList.add('hidden');
}

function showWin() {
  const minutes = Math.floor(state.playSeconds / 60);
  const seconds = Math.floor(state.playSeconds % 60);
  winStats.innerHTML =
    `<div>Moves taken <b>${state.moves}</b></div>` +
    `<div>Time to light the lamp <b>${minutes}:${String(seconds).padStart(2, '0')}</b></div>` +
    `<div>Ships guided home <b>every one of them</b></div>`;
  winOverlay.classList.remove('hidden');
  titleOverlay.classList.add('hidden');
}

document.getElementById('begin-button').addEventListener('click', () => {
  if (state.phase !== PHASE.TITLE) return;
  titleOverlay.classList.add('hidden');
  startGame(state, audio);
  buildInventory();
});
document.getElementById('again-button').addEventListener('click', () => {
  window.location.search = '';
  window.location.reload();
});
muteButton.addEventListener('click', () => {
  const muted = audio.toggleMute();
  muteButton.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
});

// --- controls -----------------------------------------------------------------------
input.onClick((x, y) => {
  if (state.phase !== PHASE.PLAYING) return;
  clickScene(state, x, y, audio);
  refreshInventory();
});

input.onKey((key) => {
  if (key === 'enter' && state.phase === PHASE.TITLE) {
    document.getElementById('begin-button').click();
    return;
  }
  if (key === 'r' && state.phase === PHASE.WON) {
    window.location.search = '';
    window.location.reload();
    return;
  }
  if (state.phase !== PHASE.PLAYING) return;
  if (key === 'm') {
    muteButton.click();
    return;
  }
  if (key === 'escape') {
    state.selectedItem = null;
    refreshInventory();
    return;
  }
  if (key === 'tab') {
    // Cycle the hotspots: Tab moves the hover from one to the next.
    const spots = activeHotspots(state);
    if (spots.length === 0) return;
    const at = spots.findIndex((h) => h.id === state.hovered);
    const next = spots[(at + 1) % spots.length];
    state.hovered = next.id;
    return;
  }
  if (key === 'enter' || key === ' ') {
    // Activate the hovered hotspot (or the one Tab picked).
    if (state.hovered) {
      const h = activeHotspots(state).find((s) => s.id === state.hovered);
      if (h) {
        clickScene(state, h.glow.x, h.glow.y, audio);
        refreshInventory();
      }
    }
    return;
  }
  // Number keys 1..6 select an inventory item.
  const n = Number.parseInt(key, 10);
  if (n >= 1 && n <= state.inventory.length) {
    selectItem(state, state.inventory[n - 1], audio);
    refreshInventory();
  }
});

// --- screenshot states (?shot=...) ----------------------------------------------------
const params = new URLSearchParams(window.location.search);
const shotMode = applyShot(state, params);
if (shotMode) {
  titleOverlay.classList.add('hidden');
  if (state.phase === PHASE.WON) showWin();
  buildInventory();
  refreshInventory();
} else if (state.phase === PHASE.TITLE) {
  showTitle();
  buildInventory();
}

// --- main loop ------------------------------------------------------------------------
let lastTime = performance.now();
let viewTime = 0;
let winShown = state.phase === PHASE.WON;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  viewTime += dt;

  if (state.phase === PHASE.PLAYING) updateGame(state, dt);
  else if (state.phase === PHASE.WON) updateGame(state, dt);
  if (state.phase === PHASE.WON && !winShown) {
    winShown = true;
    showWin();
  }

  // Hover follows the mouse over a hotspot; the tooltip names it.
  if (input.mouse.inside && state.phase === PHASE.PLAYING) {
    const hot = hotspotAt(state, input.mouse.x, input.mouse.y);
    state.hovered = hot ? hot.id : null;
    if (hot) {
      canvas.style.cursor = state.selectedItem ? 'pointer' : 'pointer';
      tooltip.textContent = state.selectedItem
        ? `Use ${ITEMS[state.selectedItem].name} on ${hot.label}`
        : `${hot.label} — ${hot.hint}`;
      tooltip.style.left = `${input.mouse.x + 18}px`;
      tooltip.style.top = `${input.mouse.y + 14}px`;
      tooltip.classList.remove('hidden');
    } else {
      canvas.style.cursor = state.selectedItem ? 'crosshair' : 'default';
      tooltip.classList.add('hidden');
    }
  } else {
    if (state.phase !== PHASE.PLAYING || !input.mouse.inside) {
      // Tab cycling keeps its hover; mouse-leave clears it.
      if (!input.mouse.inside) state.hovered = null;
    }
    tooltip.classList.add('hidden');
  }

  renderScene(ctx, state, viewTime);
  refreshDialogue();
  refreshJournal();
  refreshHud();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
