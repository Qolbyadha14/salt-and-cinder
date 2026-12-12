// Seeded randomness: one seed rebuilds the same map, drafts and fights,
// so a run can be shared, replayed and tested deterministically.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text || 'salt-and-cinder');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedText) {
  let state = hashSeed(seedText) || 1;
  const next = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    weighted(entries) {
      let total = 0;
      for (const e of entries) total += e.w;
      let roll = next() * total;
      for (const e of entries) {
        roll -= e.w;
        if (roll <= 0) return e;
      }
      return entries[entries.length - 1];
    },
  };
}
