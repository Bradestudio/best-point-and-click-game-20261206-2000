// input.js — keyboard and mouse for the scene canvas.
// One job: turn browser events into view-space clicks and named keys.

import { VIEW } from './config.js';

export function createInput(canvas) {
  const input = {
    mouse: { x: 0, y: 0, inside: false },
    keys: new Set(),
  };
  const handlers = { click: [], key: [] };

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toView(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouse.inside = false;
  });
  canvas.addEventListener('click', (event) => {
    const p = toView(event);
    for (const fn of handlers.click) fn(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    input.keys.add(key);
    for (const fn of handlers.key) fn(key, event);
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });

  input.onClick = (fn) => handlers.click.push(fn);
  input.onKey = (fn) => handlers.key.push(fn);
  return input;
}
