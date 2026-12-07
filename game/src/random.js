// random.js — a tiny seeded RNG so the starfield, gulls and fireflies are
// the same on every load (screenshots stay deterministic).

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick `count` points inside a rectangle, deterministic for a seed.
export function scatter(seed, count, x0, y0, x1, y1) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({
      x: x0 + rand() * (x1 - x0),
      y: y0 + rand() * (y1 - y0),
      r: 0.6 + rand() * 1.6,
      twinkle: rand() * Math.PI * 2,
    });
  }
  return points;
}
