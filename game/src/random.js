// Gobble Run — seeded random numbers (mulberry32).
// One job: deterministic randomness, so the screenshot scenes and any seeded
// run play out the same way every time.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick one entry from `list` using `random`. */
export function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}

/** A number in [min, max) from `random`. */
export function range(random, min, max) {
  return min + random() * (max - min);
}
