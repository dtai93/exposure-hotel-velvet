/** Deterministic mulberry32 stream. The same seed always yields the same shots. */
export function createSeededRandom(seed) {
  let state = (Number(seed) >>> 0) || 1;

  const next = () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    seed: (Number(seed) >>> 0) || 1,
    next,
    int(count) {
      return Math.floor(next() * count);
    },
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
  };
}
