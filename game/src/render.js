// render.js — paints the whole scene on one canvas, from procedural shapes
// only: dusk sky, sea, cliffs, cottage, lighthouse, rowboat, Pip and Nara.
// One job: turn the state into a picture. No images, no network.

import { VIEW, PALETTE, LAYOUT, CONFIG } from './config.js';
import { scatter, mulberry32 } from './random.js';
import { activeHotspots } from './world.js';

const STARS = scatter(7, 140, 0, 0, VIEW.width, 380);
const FIREFLIES = scatter(21, 16, 60, 470, 900, 640);
const GULLS = [
  { x: 200, y: 120, speed: 14, phase: 0 },
  { x: 520, y: 90, speed: 11, phase: 2 },
  { x: 820, y: 150, speed: 17, phase: 4 },
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return `rgb(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))})`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
}

function glowDot(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// --- sky ---------------------------------------------------------------------
function drawSky(ctx, state, time) {
  const dawn = state.dawn;
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.horizonY);
  g.addColorStop(0, mix(PALETTE.skyTop, PALETTE.skyDawnTop, dawn));
  g.addColorStop(0.55, mix(PALETTE.skyMid, '#7a7fb0', dawn));
  g.addColorStop(1, mix(PALETTE.skyHorizon, PALETTE.skyDawnHorizon, dawn));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, LAYOUT.horizonY + 2);

  // Stars, fading as dawn comes.
  const starAlpha = 1 - dawn;
  if (starAlpha > 0.02) {
    for (const s of STARS) {
      const tw = 0.55 + 0.45 * Math.sin(time * 1.7 + s.twinkle);
      ctx.globalAlpha = starAlpha * tw;
      ctx.fillStyle = '#f4ead0';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Moon with a soft halo.
  glowDot(ctx, 220, 110, 90, 'rgba(244,232,200,0.35)', 0.8 * (1 - dawn * 0.6));
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(220, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,180,140,0.5)';
  ctx.beginPath();
  ctx.arc(208, 100, 7, 0, Math.PI * 2);
  ctx.arc(232, 122, 5, 0, Math.PI * 2);
  ctx.arc(228, 96, 4, 0, Math.PI * 2);
  ctx.fill();

  // Slow clouds: soft puffs of overlapping ellipses, lit amber underneath
  // at dusk, pink at dawn.
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 430 + time * 6) % 1500) - 120;
    const cy = 170 + i * 58;
    ctx.fillStyle = dawn > 0.5 ? 'rgba(255,200,160,0.16)' : 'rgba(96,102,150,0.28)';
    ellipse(ctx, cx, cy, 120, 16);
    ctx.fill();
    ellipse(ctx, cx + 80, cy + 6, 90, 13);
    ctx.fill();
    ellipse(ctx, cx - 70, cy + 8, 80, 12);
    ctx.fill();
    ctx.fillStyle = dawn > 0.5 ? 'rgba(255,220,180,0.10)' : 'rgba(150,140,180,0.14)';
    ellipse(ctx, cx + 10, cy + 12, 130, 8);
    ctx.fill();
  }

  // Gulls crossing the dusk.
  ctx.strokeStyle = 'rgba(20,22,40,0.8)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const gull of GULLS) {
    const gx = ((gull.x + time * gull.speed) % 1400) - 60;
    const flap = Math.sin(time * 5 + gull.phase) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 10, gull.y + flap);
    ctx.quadraticCurveTo(gx - 3, gull.y - 3, gx, gull.y);
    ctx.quadraticCurveTo(gx + 3, gull.y - 3, gx + 10, gull.y + flap);
    ctx.stroke();
  }
}

// --- sea ---------------------------------------------------------------------
function drawSea(ctx, state, time) {
  const dawn = state.dawn;
  const g = ctx.createLinearGradient(0, LAYOUT.horizonY, 0, 620);
  g.addColorStop(0, mix(PALETTE.seaShallow, '#5a8ab0', dawn));
  g.addColorStop(1, mix(PALETTE.seaDeep, '#2a4a6a', dawn));
  ctx.fillStyle = g;
  ctx.fillRect(0, LAYOUT.horizonY, VIEW.width, 190);

  // Moonlight path on the water.
  ctx.fillStyle = `rgba(244,232,200,${0.16 * (1 - dawn)})`;
  for (let i = 0; i < 9; i++) {
    const y = LAYOUT.horizonY + 12 + i * 16;
    const w = 26 + i * 9 + Math.sin(time * 2 + i) * 6;
    ctx.fillRect(220 - w / 2, y, w, 3);
  }

  // Wave strokes, drifting.
  ctx.strokeStyle = 'rgba(180,210,235,0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row++) {
    const y = 452 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const yy = y + Math.sin(x * 0.012 + time * 1.4 + row * 2.1) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // Two distant ships, waiting for the light.
  drawShip(ctx, 620 + Math.sin(time * 0.05) * 8, 448, 1);
  drawShip(ctx, 180, 442, 0.7);
}

function drawShip(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#10182e';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(26, 10);
  ctx.lineTo(-26, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-2, -22, 3, 22);
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath();
  ctx.arc(14, -4, 2.4, 0, Math.PI * 2);
  ctx.arc(-18, -4, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- land: cliffs, cottage, lighthouse, boat ---------------------------------
function drawHeadland(ctx, state, time) {
  // Left headland the cottage stands on.
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(120, 350, 300, 400);
  ctx.quadraticCurveTo(360, 420, 380, 470);
  ctx.lineTo(380, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  // Grassy top edge.
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(120, 350, 300, 400);
  ctx.quadraticCurveTo(330, 408, 350, 430);
  ctx.lineTo(340, 448);
  ctx.quadraticCurveTo(180, 400, 0, 492);
  ctx.closePath();
  ctx.fill();
  // Cliff face shading.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 470);
  ctx.lineTo(90, 540);
  ctx.moveTo(200, 430);
  ctx.lineTo(230, 520);
  ctx.stroke();

  // Right rock the lighthouse stands on.
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(930, 560);
  ctx.quadraticCurveTo(960, 420, 1060, 400);
  ctx.quadraticCurveTo(1160, 420, 1180, 560);
  ctx.lineTo(1180, 620);
  ctx.lineTo(930, 620);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffEdge;
  ctx.beginPath();
  ctx.moveTo(930, 560);
  ctx.quadraticCurveTo(960, 420, 1060, 400);
  ctx.quadraticCurveTo(1100, 408, 1130, 440);
  ctx.lineTo(1100, 470);
  ctx.quadraticCurveTo(1020, 450, 960, 520);
  ctx.closePath();
  ctx.fill();
}

function drawCottage(ctx, state, time) {
  const c = LAYOUT.cottage;
  // Warm window glow spilling onto the grass.
  glowDot(ctx, c.x + 52, c.y + 66, 60, 'rgba(255,201,120,0.35)', 0.9);
  // Walls.
  ctx.fillStyle = PALETTE.cottage;
  roundRect(ctx, c.x, c.y + 34, c.w, c.h - 34, 6);
  ctx.fill();
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(c.x + 6, c.y + 34 + i * 20);
    ctx.lineTo(c.x + c.w - 6, c.y + 34 + i * 20);
    ctx.stroke();
  }
  // Roof.
  ctx.fillStyle = PALETTE.cottageRoof;
  ctx.beginPath();
  ctx.moveTo(c.x - 12, c.y + 38);
  ctx.lineTo(c.x + c.w / 2, c.y - 6);
  ctx.lineTo(c.x + c.w + 12, c.y + 38);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Chimney + smoke.
  ctx.fillStyle = '#5a4030';
  ctx.fillRect(c.x + c.w - 52, c.y - 2, 20, 34);
  ctx.fillStyle = 'rgba(220,220,230,0.35)';
  for (let i = 0; i < 3; i++) {
    const t = ((time * 0.25 + i / 3) % 1);
    const sx = c.x + c.w - 42 + t * 26;
    const sy = c.y - 8 - t * 60;
    ctx.globalAlpha = 0.35 * (1 - t);
    ctx.beginPath();
    ctx.arc(sx, sy, 6 + t * 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Door.
  ctx.fillStyle = '#3a2a1a';
  roundRect(ctx, c.x + 118, c.y + 66, 34, 54, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(c.x + 144, c.y + 94, 3, 0, Math.PI * 2);
  ctx.fill();
  // Lit window with cross frame.
  ctx.fillStyle = PALETTE.windowWarm;
  roundRect(ctx, c.x + 26, c.y + 52, 52, 44, 4);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(c.x + 52, c.y + 52);
  ctx.lineTo(c.x + 52, c.y + 96);
  ctx.moveTo(c.x + 26, c.y + 74);
  ctx.lineTo(c.x + 78, c.y + 74);
  ctx.stroke();
}

function drawLighthouse(ctx, state, time) {
  const L = LAYOUT.lighthouse;
  const lit = state.lampLit;
  // Tower: tapered, white with red bands.
  ctx.fillStyle = PALETTE.lighthouse;
  ctx.beginPath();
  ctx.moveTo(L.x, L.y);
  ctx.lineTo(L.x + 14, L.y - L.h);
  ctx.lineTo(L.x + L.w - 14, L.y - L.h);
  ctx.lineTo(L.x + L.w, L.y);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(L.x + 4, L.y - 96);
  ctx.lineTo(L.x + 10, L.y - 150);
  ctx.lineTo(L.x + L.w - 10, L.y - 150);
  ctx.lineTo(L.x + L.w - 4, L.y - 96);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L.x + 9, L.y - 210);
  ctx.lineTo(L.x + 13, L.y - 256);
  ctx.lineTo(L.x + L.w - 13, L.y - 256);
  ctx.lineTo(L.x + L.w - 9, L.y - 210);
  ctx.closePath();
  ctx.fill();
  // Shading on the tower's dark side.
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.beginPath();
  ctx.moveTo(L.x + L.w - 26, L.y - L.h);
  ctx.lineTo(L.x + L.w - 14, L.y - L.h);
  ctx.lineTo(L.x + L.w, L.y);
  ctx.lineTo(L.x + L.w - 18, L.y);
  ctx.closePath();
  ctx.fill();

  // Door: arched, closed or open.
  const d = LAYOUT.door;
  if (state.doorOpen) {
    ctx.fillStyle = '#120c08';
    ctx.beginPath();
    ctx.moveTo(d.x + 18, d.y + d.h);
    ctx.lineTo(d.x + 18, d.y + 26);
    ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 6, d.x + d.w - 18, d.y + 26);
    ctx.lineTo(d.x + d.w - 18, d.y + d.h);
    ctx.closePath();
    ctx.fill();
    // Warm light spilling from the open door.
    glowDot(ctx, d.x + d.w / 2, d.y + d.h, 70, 'rgba(255,201,120,0.4)', 0.9);
    ctx.fillStyle = '#ffb85c';
    ctx.beginPath();
    ctx.moveTo(d.x + 18, d.y + d.h);
    ctx.lineTo(d.x + 34, d.y + d.h);
    ctx.lineTo(d.x + 30, d.y + 40);
    ctx.lineTo(d.x + 22, d.y + 40);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath();
    ctx.moveTo(d.x + 18, d.y + d.h);
    ctx.lineTo(d.x + 18, d.y + 26);
    ctx.quadraticCurveTo(d.x + d.w / 2, d.y - 6, d.x + d.w - 18, d.y + 26);
    ctx.lineTo(d.x + d.w - 18, d.y + d.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(d.x + d.w / 2, d.y + 18);
    ctx.lineTo(d.x + d.w / 2, d.y + d.h);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(d.x + d.w / 2 + 12, d.y + 66, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gallery + lamp room.
  const lamp = LAYOUT.lamp;
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(L.x + 6, L.y - L.h - 12, L.w - 12, 12);
  // Lamp glass: dark until lit, then blazing.
  if (lit) {
    const flicker = 0.9 + Math.sin(time * 9) * 0.05 + Math.sin(time * 23) * 0.03;
    glowDot(ctx, lamp.x, lamp.y, 150 * flicker, 'rgba(255,214,120,0.55)', 0.9);
    glowDot(ctx, lamp.x, lamp.y, 60, 'rgba(255,240,190,0.9)', 1);
  }
  ctx.fillStyle = lit ? '#ffe9a8' : '#20242e';
  roundRect(ctx, lamp.x - 26, lamp.y - 26, 52, 52, 6);
  ctx.fill();
  ctx.strokeStyle = '#1c1a16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lamp.x, lamp.y - 26);
  ctx.lineTo(lamp.x, lamp.y + 26);
  ctx.moveTo(lamp.x - 26, lamp.y);
  ctx.lineTo(lamp.x + 26, lamp.y);
  ctx.stroke();
  // Dome roof.
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(lamp.x - 32, lamp.y - 26);
  ctx.quadraticCurveTo(lamp.x, lamp.y - 58, lamp.x + 32, lamp.y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(lamp.x, lamp.y - 56, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawBeam(ctx, state) {
  if (!state.lampLit) return;
  const lamp = LAYOUT.lamp;
  const angle = state.beamAngle;
  const len = 1400;
  const spread = 0.16;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createLinearGradient(lamp.x, lamp.y, lamp.x + Math.cos(angle) * len, lamp.y + Math.sin(angle) * len);
  grad.addColorStop(0, 'rgba(255,230,150,0.5)');
  grad.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(lamp.x, lamp.y);
  ctx.lineTo(lamp.x + Math.cos(angle - spread) * len, lamp.y + Math.sin(angle - spread) * len);
  ctx.lineTo(lamp.x + Math.cos(angle + spread) * len, lamp.y + Math.sin(angle + spread) * len);
  ctx.closePath();
  ctx.fill();
  // The opposite beam, fainter.
  const grad2 = ctx.createLinearGradient(lamp.x, lamp.y, lamp.x - Math.cos(angle) * len, lamp.y - Math.sin(angle) * len);
  grad2.addColorStop(0, 'rgba(255,230,150,0.28)');
  grad2.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = grad2;
  ctx.beginPath();
  ctx.moveTo(lamp.x, lamp.y);
  ctx.lineTo(lamp.x - Math.cos(angle - spread) * len, lamp.y - Math.sin(angle - spread) * len);
  ctx.lineTo(lamp.x - Math.cos(angle + spread) * len, lamp.y - Math.sin(angle + spread) * len);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBoat(ctx, state, time) {
  const b = LAYOUT.boat;
  const bob = Math.sin(time * 1.2) * 2;
  ctx.save();
  ctx.translate(0, bob);
  // Hull.
  ctx.fillStyle = PALETTE.boat;
  ctx.beginPath();
  ctx.moveTo(b.x, b.y);
  ctx.quadraticCurveTo(b.x + b.w / 2, b.y + 44, b.x + b.w, b.y);
  ctx.lineTo(b.x + b.w - 12, b.y - 18);
  ctx.lineTo(b.x + 12, b.y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5e3a1e';
  ctx.beginPath();
  ctx.moveTo(b.x + 8, b.y - 18);
  ctx.lineTo(b.x + b.w - 8, b.y - 18);
  ctx.lineTo(b.x + b.w - 16, b.y - 8);
  ctx.lineTo(b.x + 16, b.y - 8);
  ctx.closePath();
  ctx.fill();
  // Sunlit rim along the hull's top edge.
  ctx.strokeStyle = 'rgba(255,205,140,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(b.x + 12, b.y - 18);
  ctx.lineTo(b.x + b.w - 12, b.y - 18);
  ctx.stroke();
  // Tarpaulin: draped while unsearched, pulled back once searched.
  if (!state.boatSearched) {
    ctx.fillStyle = '#7a6a4a';
    ctx.beginPath();
    ctx.moveTo(b.x + 26, b.y - 16);
    ctx.quadraticCurveTo(b.x + b.w / 2, b.y - 44, b.x + b.w - 26, b.y - 16);
    ctx.quadraticCurveTo(b.x + b.w / 2, b.y - 4, b.x + 26, b.y - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(b.x + 60, b.y - 30);
    ctx.quadraticCurveTo(b.x + 80, b.y - 18, b.x + 100, b.y - 28);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#7a6a4a';
    ctx.beginPath();
    ctx.moveTo(b.x + 96, b.y - 14);
    ctx.quadraticCurveTo(b.x + 130, b.y - 30, b.x + b.w - 10, b.y - 14);
    ctx.quadraticCurveTo(b.x + 130, b.y - 6, b.x + 96, b.y - 14);
    ctx.closePath();
    ctx.fill();
    // The empty spot where the key and oil were.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ellipse(ctx, b.x + 55, b.y - 12, 22, 5);
    ctx.fill();
  }
  // Oar leaning on the hull.
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.x + b.w - 4, b.y - 30);
  ctx.lineTo(b.x + b.w + 26, b.y + 22);
  ctx.stroke();
  ctx.restore();
}

function drawPip(ctx, state, time) {
  const p = LAYOUT.pip;
  // Barrel he sits on.
  ctx.fillStyle = '#6b4a2f';
  roundRect(ctx, p.x - 26, p.y - 6, 52, 34, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x - 26, p.y + 6);
  ctx.lineTo(p.x + 26, p.y + 6);
  ctx.moveTo(p.x - 26, p.y + 20);
  ctx.lineTo(p.x + 26, p.y + 20);
  ctx.stroke();
  // Sitting cat: body, head, ears, tail.
  ctx.fillStyle = PALETTE.pipFur;
  ellipse(ctx, p.x, p.y - 22, 16, 20);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x, p.y - 46, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(p.x - 11, p.y - 54);
  ctx.lineTo(p.x - 8, p.y - 66);
  ctx.lineTo(p.x - 2, p.y - 55);
  ctx.closePath();
  ctx.moveTo(p.x + 11, p.y - 54);
  ctx.lineTo(p.x + 8, p.y - 66);
  ctx.lineTo(p.x + 2, p.y - 55);
  ctx.closePath();
  ctx.fill();
  // Tail curling around the barrel, swaying slowly.
  ctx.strokeStyle = PALETTE.pipFur;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const wag = Math.sin(time * 1.6) * 4;
  ctx.beginPath();
  ctx.moveTo(p.x + 12, p.y - 8);
  ctx.quadraticCurveTo(p.x + 34, p.y - 2, p.x + 30 + wag, p.y - 20);
  ctx.stroke();
  // Amber eyes — blinking now and then.
  const blink = (time % 4) < 0.15 ? 0.2 : 1;
  ctx.fillStyle = PALETTE.pipEyes;
  ellipse(ctx, p.x - 5, p.y - 47, 2.6, 2.6 * blink);
  ctx.fill();
  ellipse(ctx, p.x + 5, p.y - 47, 2.6, 2.6 * blink);
  ctx.fill();
  // Whiskers.
  ctx.strokeStyle = 'rgba(230,230,230,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(p.x - 10, p.y - 42);
  ctx.lineTo(p.x - 20, p.y - 44);
  ctx.moveTo(p.x + 10, p.y - 42);
  ctx.lineTo(p.x + 20, p.y - 44);
  ctx.stroke();
}

function drawNara(ctx, state, time) {
  const n = state.nara;
  const bob = n.walking ? Math.sin(time * 11) * 2.5 : Math.sin(time * 2) * 0.8;
  const x = n.x;
  const y = n.y + bob * 0.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(n.facing, 1);
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ellipse(ctx, 0, 2, 18, 5);
  ctx.fill();
  // Legs.
  const legSwing = n.walking ? Math.sin(time * 11) * 6 : 0;
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, -26);
  ctx.lineTo(-3 + legSwing, 0);
  ctx.moveTo(3, -26);
  ctx.lineTo(3 - legSwing, 0);
  ctx.stroke();
  // Red coat.
  ctx.fillStyle = PALETTE.naraCoat;
  ctx.beginPath();
  ctx.moveTo(-11, -52);
  ctx.quadraticCurveTo(0, -58, 11, -52);
  ctx.lineTo(15, -24);
  ctx.quadraticCurveTo(0, -19, -15, -24);
  ctx.closePath();
  ctx.fill();
  // Coat trim + belt.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, -28);
  ctx.lineTo(13, -28);
  ctx.stroke();
  // Arm holding her little lantern forward.
  ctx.strokeStyle = PALETTE.naraCoat;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -48);
  ctx.lineTo(20, -38);
  ctx.stroke();
  // Her brass lantern, glowing faintly.
  glowDot(ctx, 24, -34, 16, 'rgba(255,201,120,0.5)', 0.9);
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, 19, -42, 10, 14, 2);
  ctx.fill();
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : '#3a2e1c';
  ctx.fillRect(21, -39, 6, 8);
  // Head, hair bun, scarf.
  ctx.fillStyle = PALETTE.naraSkin;
  ctx.beginPath();
  ctx.arc(0, -62, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.naraHair;
  ctx.beginPath();
  ctx.arc(0, -66, 10, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2, -74, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.fillRect(-10, -54, 20, 4);
  ctx.restore();
}

// --- foreground, hotspots, atmosphere -----------------------------------------
function drawForeground(ctx, state, time) {
  // Sandy-grassy foreground the player walks on.
  const g = ctx.createLinearGradient(0, 520, 0, VIEW.height);
  g.addColorStop(0, '#4a5a3a');
  g.addColorStop(0.35, '#5d6b40');
  g.addColorStop(1, '#3a3f2e');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(320, 492, 640, 512);
  ctx.quadraticCurveTo(960, 532, VIEW.width, 502);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  // Path stones from the cottage to the lighthouse.
  ctx.fillStyle = 'rgba(200,190,160,0.35)';
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const sx = 330 + t * 620;
    const sy = 540 + Math.sin(t * 3) * 14 + t * 20;
    ellipse(ctx, sx, sy, 16, 6);
    ctx.fill();
  }
  // Grass tufts.
  ctx.strokeStyle = 'rgba(30,50,25,0.7)';
  ctx.lineWidth = 2;
  const rand = mulberry32(99);
  for (let i = 0; i < 26; i++) {
    const gx = rand() * VIEW.width;
    const gy = 580 + rand() * 120;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 3, gy - 9);
    ctx.moveTo(gx + 3, gy);
    ctx.lineTo(gx + 4, gy - 10);
    ctx.stroke();
  }
  // Fireflies drifting over the grass.
  for (const f of FIREFLIES) {
    const fx = f.x + Math.sin(time * 0.5 + f.twinkle) * 12;
    const fy = f.y + Math.cos(time * 0.4 + f.twinkle) * 8;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.3 + f.twinkle));
    glowDot(ctx, fx, fy, 7, 'rgba(255,220,120,0.9)', a * (1 - state.dawn));
  }
}

function drawHotspotGlows(ctx, state, time) {
  if (state.phase !== 'playing') return;
  const pulse = 0.55 + 0.35 * Math.sin(time * CONFIG.pulseSpeed);
  for (const h of activeHotspots(state)) {
    const isHover = state.hovered === h.id;
    const alpha = isHover ? 0.95 : pulse * 0.7;
    ctx.strokeStyle = `rgba(255,205,92,${alpha})`;
    ctx.lineWidth = isHover ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(h.glow.x, h.glow.y, h.glow.r * (isHover ? 1.06 : 1), 0, Math.PI * 2);
    ctx.stroke();
    // Four-point sparkle above the ring.
    const sx = h.glow.x;
    const sy = h.glow.y - h.glow.r - 8 + Math.sin(time * 2 + h.glow.x) * 3;
    ctx.fillStyle = `rgba(255,220,130,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7);
    ctx.quadraticCurveTo(sx + 2, sy - 2, sx + 7, sy);
    ctx.quadraticCurveTo(sx + 2, sy + 2, sx, sy + 7);
    ctx.quadraticCurveTo(sx - 2, sy + 2, sx - 7, sy);
    ctx.quadraticCurveTo(sx - 2, sy - 2, sx, sy - 7);
    ctx.fill();
    if (isHover) {
      glowDot(ctx, h.glow.x, h.glow.y, h.glow.r + 14, 'rgba(255,205,92,0.25)', 0.8);
    }
  }
}

function drawDawnWash(ctx, state) {
  if (state.dawn <= 0) return;
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, `rgba(255,190,110,${0.22 * state.dawn})`);
  g.addColorStop(0.6, `rgba(255,210,140,${0.10 * state.dawn})`);
  g.addColorStop(1, 'rgba(255,210,140,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 380, 640, 360, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8,8,20,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

// --- the frame -----------------------------------------------------------------
export function renderScene(ctx, state, time) {
  drawSky(ctx, state, time);
  drawSea(ctx, state, time);
  drawHeadland(ctx, state, time);
  drawCottage(ctx, state, time);
  drawLighthouse(ctx, state, time);
  drawBeam(ctx, state);
  drawForeground(ctx, state, time);
  drawBoat(ctx, state, time);
  drawPip(ctx, state, time);
  drawNara(ctx, state, time);
  drawHotspotGlows(ctx, state, time);
  drawDawnWash(ctx, state);
  drawVignette(ctx);
}

// --- inventory icons -----------------------------------------------------------
// Each item's icon is drawn on a small canvas in the inventory strip.
export function drawItemIcon(ctx, icon, size) {
  const s = size;
  ctx.clearRect(0, 0, s, s);
  ctx.save();
  ctx.translate(s / 2, s / 2);
  if (icon === 'lantern') {
    ctx.fillStyle = '#d8a94e';
    ctx.beginPath();
    ctx.arc(0, -14, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-2, -18, 4, 4);
    ctx.strokeStyle = '#d8a94e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -10);
    ctx.quadraticCurveTo(0, -20, 8, -10);
    ctx.stroke();
    ctx.fillStyle = '#8a6a2a';
    roundRect(ctx, -12, -10, 24, 26, 4);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(-8, -5, 16, 16);
    ctx.strokeStyle = '#5a4020';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 11);
    ctx.stroke();
  } else if (icon === 'tinderbox') {
    ctx.fillStyle = '#7a5a34';
    roundRect(ctx, -16, -6, 32, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#a8845a';
    ctx.fillRect(-16, -6, 32, 6);
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -16);
    ctx.lineTo(6, -22);
    ctx.stroke();
    ctx.fillStyle = '#ffcf5c';
    ctx.beginPath();
    ctx.moveTo(10, -24);
    ctx.quadraticCurveTo(16, -18, 10, -12);
    ctx.quadraticCurveTo(6, -18, 10, -24);
    ctx.fill();
  } else if (icon === 'key') {
    ctx.strokeStyle = '#d8a94e';
    ctx.fillStyle = '#d8a94e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -6, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(16, 16);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.lineTo(16, 4);
    ctx.moveTo(14, 14);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (icon === 'oil') {
    ctx.fillStyle = '#3f6a8a';
    roundRect(ctx, -10, -8, 20, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#2a4a62';
    ctx.fillRect(-5, -16, 10, 10);
    ctx.fillStyle = '#d8a94e';
    ctx.fillRect(-7, -18, 14, 4);
    ctx.fillStyle = 'rgba(255,220,130,0.85)';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(7, 4, 0, 12);
    ctx.quadraticCurveTo(-7, 4, 0, -4);
    ctx.fill();
  }
  ctx.restore();
}
