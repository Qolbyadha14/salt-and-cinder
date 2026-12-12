// Relics and flasks: run-long rules that bend the deck around them.
// combat.js / run.js check these ids at the moments named in the text.

export const RELICS = {
  brassKey:   { name: 'Brass Causeway Key', icon: '🗝️', text: 'Start each combat with 6 Ward.' },
  stormLantern:{ name: 'Storm Lantern', icon: '🏮', text: 'Draw 1 extra card on your first turn.' },
  saltHeart:  { name: 'Salt Heart', icon: '🧂', text: 'Heal 3 HP after each combat.' },
  gildedHook: { name: 'Gilded Hook', icon: '🪝', text: 'Gain 25% more gold from combat.' },
  eelSkin:    { name: 'Eel-Skin Gloves', icon: '🧤', text: 'Start each combat with 1 Might.' },
  tideStone:  { name: 'Tide Stone', icon: '🪨', text: 'The Tide starts High, and High Tide bonuses are +2 stronger.' },
  ironRation: { name: 'Iron Ration', icon: '🍞', text: 'Gain 12 Max HP. Heal 12.' },
  cinderVial: { name: 'Cinder Vial', icon: '🧪', text: 'At the start of combat, apply 4 Brine to ALL enemies.' },
  anchorCharm:{ name: 'Anchor Charm', icon: '⚓', text: 'Keep up to 6 Ward between turns.' },
  choirShell: { name: 'Choir Shell', icon: '🐚', text: 'Every 3rd card you play each turn gains 1 Energy.' },
  wreckMap:   { name: 'Wreck Map', icon: '🗺️', text: 'Shops are 20% cheaper. Card removal is free.' },
  emberCrown: { name: 'Ember Crown', icon: '👑', text: 'Gain 1 Energy on your first turn of combat.' },
  glassEye:   { name: 'Glass Eye', icon: '👁️', text: 'Card rewards offer 4 cards instead of 3.' },
  kelpRope:   { name: 'Kelp Rope', icon: '🪢', text: 'Resting heals 40% instead of 30%.' },
};

export const FLASKS = {
  heal:   { name: 'Ember Draught', icon: '🧴', text: 'Heal 18 HP.' },
  ward:   { name: 'Ward Tonic', icon: '🫧', text: 'Gain 14 Ward.' },
  surge:  { name: 'Surge Phial', icon: '⚡', text: 'Gain 2 Energy. Draw 2 cards.' },
  brine:  { name: 'Brine Bomb', icon: '💣', text: 'Apply 8 Brine to ALL enemies.' },
  might:  { name: 'Cinder Salts', icon: '🌶️', text: 'Gain 2 Might.' },
};

export function randomRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}
export function randomFlask(rng) {
  return rng.pick(Object.keys(FLASKS));
}
