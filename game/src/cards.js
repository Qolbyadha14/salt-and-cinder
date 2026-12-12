// The card pool. Every card is plain data; combat.js interprets the fields,
// so the printed text (describeCard) can never disagree with the effect.
// Fields: dmg/hits, block, draw, energy, heal, gold, aoe, exhaust, retain,
// tide ('high'|'low' bonus), apply {torn,dim,brine} to the target,
// self {might,ward,regen,focus}, power (a lasting combat rule).

export const STARTER_DECK = [
  'jab', 'jab', 'jab', 'jab', 'jab',
  'guard', 'guard', 'guard', 'guard',
  'tidecall',
];

export const CARDS = {
  // ---- starter ----
  jab:      { name: 'Harpoon Jab', cost: 1, type: 'attack', rarity: 'starter', icon: '🪝', dmg: 7, up: { dmg: 10 },
              flavour: 'The causeway provides.' },
  guard:    { name: 'Driftwood Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '🪵', block: 6, up: { block: 9 },
              flavour: 'Salt-cured and stubborn.' },
  tidecall: { name: 'Tidecall', cost: 1, type: 'skill', rarity: 'starter', icon: '🌊', draw: 2, tide: 'high', tideDraw: 1,
              up: { draw: 3 }, flavour: 'Ask the water what it carried in.' },

  // ---- common ----
  slash:    { name: 'Gaff Slash', cost: 1, type: 'attack', rarity: 'common', icon: '⚓', dmg: 8, up: { dmg: 11 },
              flavour: 'Hook, haul, done.' },
  twin:     { name: 'Twin Hooks', cost: 1, type: 'attack', rarity: 'common', icon: '🪝', dmg: 4, hits: 2, up: { dmg: 5 },
              flavour: 'One for each hand.' },
  brineJar: { name: 'Brine Jar', cost: 1, type: 'skill', rarity: 'common', icon: '🫙', apply: { brine: 4 }, up: { apply: { brine: 6 } },
              flavour: 'It keeps working while you watch.' },
  brace:    { name: 'Brace for Surf', cost: 1, type: 'skill', rarity: 'common', icon: '🦵', block: 7, tide: 'low', tideBlock: 4,
              up: { block: 10 }, flavour: 'Feet wide. Chin down.' },
  lantern:  { name: 'Raise the Lantern', cost: 0, type: 'skill', rarity: 'common', icon: '🏮', draw: 1, exhaust: true,
              up: { draw: 2 }, flavour: 'See the next step, at least.' },
  cinder:   { name: 'Cinder Toss', cost: 0, type: 'attack', rarity: 'common', icon: '🔥', dmg: 4, tide: 'low', tideDmg: 3,
              up: { dmg: 6 }, flavour: 'Dry hands throw farther.' },
  net:      { name: 'Throw the Net', cost: 1, type: 'skill', rarity: 'common', icon: '🕸️', apply: { dim: 2 }, block: 3,
              up: { apply: { dim: 3 }, block: 5 }, flavour: 'Everything struggles slower wet.' },
  mend:     { name: 'Mend the Coat', cost: 1, type: 'skill', rarity: 'common', icon: '🧵', heal: 4, exhaust: true,
              up: { heal: 7 }, flavour: 'Every stitch is a small argument.' },
  surge:    { name: 'Surge', cost: 2, type: 'attack', rarity: 'common', icon: '🌊', dmg: 10, tide: 'high', tideDmg: 6,
              up: { dmg: 13 }, flavour: 'The whole sea leans in.' },
  parry:    { name: 'Salt Parry', cost: 1, type: 'skill', rarity: 'common', icon: '🧂', block: 5, apply: { torn: 1 },
              up: { block: 7, apply: { torn: 2 } }, flavour: 'It stings where it lands.' },
  glean:    { name: 'Glean the Wreck', cost: 1, type: 'skill', rarity: 'common', icon: '🐚', gold: 12, draw: 1, exhaust: true,
              up: { gold: 20, draw: 2 }, flavour: 'The tide pays its debts.' },
  shove:    { name: 'Shove Off', cost: 1, type: 'attack', rarity: 'common', icon: '🚣', dmg: 5, block: 5, up: { dmg: 7, block: 7 },
              flavour: 'Distance is a kind of armour.' },

  // ---- uncommon ----
  harpoon:  { name: 'Whaler’s Harpoon', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🎯', dmg: 16, up: { dmg: 21 },
              flavour: 'Aim where the song stops.' },
  riptide:  { name: 'Riptide', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🌀', dmg: 5, aoe: true, tide: 'high', tideDmg: 4,
              up: { dmg: 7 }, flavour: 'It takes the whole shore at once.' },
  bell:     { name: 'Drowned Bell', cost: 2, type: 'attack', rarity: 'uncommon', icon: '🔔', dmg: 9, aoe: true, apply: { dim: 1 },
              up: { dmg: 12 }, flavour: 'Everything hears it. Everything flinches.' },
  oilskin:  { name: 'Oilskin Coat', cost: 1, type: 'power', rarity: 'uncommon', icon: '🧥', power: 'wardTurn', powerAmt: 3,
              up: { powerAmt: 4 }, flavour: 'Rain becomes weather, not a weapon.' },
  whet:     { name: 'Whet the Hook', cost: 1, type: 'power', rarity: 'uncommon', icon: '🪨', power: 'might', powerAmt: 2,
              up: { powerAmt: 3 }, flavour: 'Sharper every tide.' },
  brineCoat:{ name: 'Brine-Coated', cost: 1, type: 'power', rarity: 'uncommon', icon: '💧', power: 'brineOnHit', powerAmt: 2,
              up: { powerAmt: 3 }, flavour: 'Every cut leaves the sea inside.' },
  secondWind:{ name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: '💨', energy: 2, exhaust: true,
              up: { energy: 3 }, flavour: 'The keeper does not sit down.' },
  deepBreath:{ name: 'Deep Breath', cost: 0, type: 'skill', rarity: 'uncommon', icon: '🫁', draw: 2, discardRandom: 1,
              up: { draw: 3 }, flavour: 'In with the salt, out with the fear.' },
  bulwark:  { name: 'Breakwater', cost: 2, type: 'skill', rarity: 'uncommon', icon: '🧱', block: 14, up: { block: 18 },
              flavour: 'Built to be leaned on by the sea.' },
  riposte:  { name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🤺', dmg: 6, blockFromBlock: true,
              up: { dmg: 9 }, flavour: 'Your wall has a door, and it swings.' },
  anchorDrop:{ name: 'Drop Anchor', cost: 2, type: 'skill', rarity: 'uncommon', icon: '⚓', block: 10, self: { ward: 2 },
              up: { block: 13, self: { ward: 3 } }, flavour: 'Stay. Whatever comes, stay.' },
  bloodBrine:{ name: 'Blood & Brine', cost: 1, type: 'attack', rarity: 'uncommon', icon: '🩸', dmg: 7, apply: { brine: 3 },
              up: { dmg: 9, apply: { brine: 4 } }, flavour: 'The sea remembers every wound.' },
  flare:    { name: 'Signal Flare', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🎆', apply: { torn: 2 }, draw: 1,
              up: { apply: { torn: 3 }, draw: 2 }, flavour: 'Now everyone can see the weak seam.' },
  lowTide:  { name: 'Walk the Low Tide', cost: 1, type: 'skill', rarity: 'uncommon', icon: '🦀', energy: 1, draw: 1, tide: 'low', tideEnergy: 1,
              up: { draw: 2 }, flavour: 'The flats give up their shortcuts.' },

  // ---- rare ----
  leviathan:{ name: 'Leviathan’s Due', cost: 3, type: 'attack', rarity: 'rare', icon: '🐋', dmg: 24, apply: { torn: 2 },
              up: { dmg: 30 }, flavour: 'Something below collects.' },
  choir:    { name: 'The Drowned Choir', cost: 2, type: 'power', rarity: 'rare', icon: '🎶', power: 'choir', powerAmt: 4,
              up: { powerAmt: 6 }, flavour: 'They sing the tide in and out.' },
  lighthouse:{ name: 'Light the Lamp', cost: 2, type: 'power', rarity: 'rare', icon: '🗼', power: 'lamp', powerAmt: 1,
              up: { cost: 1 }, flavour: 'While it burns, you see farther.' },
  stormGlass:{ name: 'Storm Glass', cost: 1, type: 'power', rarity: 'rare', icon: '⛈️', power: 'storm', powerAmt: 3,
              up: { powerAmt: 5 }, flavour: 'It knows before the sky does.' },
  fullSail: { name: 'Full Sail', cost: 2, type: 'skill', rarity: 'rare', icon: '⛵', draw: 4, energy: 1, exhaust: true,
              up: { draw: 5, energy: 2 }, flavour: 'Catch everything the wind offers.' },
  undertow: { name: 'Undertow', cost: 2, type: 'attack', rarity: 'rare', icon: '🌑', dmg: 8, hits: 3, up: { dmg: 10 },
              flavour: 'Three pulls. No surface.' },
  aegis:    { name: 'Aegis of Wrecks', cost: 2, type: 'skill', rarity: 'rare', icon: '🛡️', block: 12, self: { regen: 3 },
              up: { block: 16, self: { regen: 4 } }, flavour: 'Every lost ship lends a plank.' },
  heartOfTide:{ name: 'Heart of the Tide', cost: 0, type: 'skill', rarity: 'rare', icon: '💙', flipTide: true, draw: 2, exhaust: true,
              up: { draw: 3 }, flavour: 'Turn the sea around. Once.' },
};

export const DRAFT_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A deck entry is {id, up}; resolve it to the effective printed card.
export function resolveCard(entry) {
  const base = CARDS[entry.id];
  if (!base) throw new Error(`unknown card ${entry.id}`);
  if (!entry.up) return { ...base, id: entry.id, up: false };
  return { ...base, ...(base.up || {}), id: entry.id, up: true };
}

const STATUS_WORDS = { torn: 'Torn', dim: 'Dim', brine: 'Brine' };

export function describeCard(entry) {
  const c = resolveCard(entry);
  const parts = [];
  if (c.dmg) parts.push(`Deal ${c.dmg}${c.hits > 1 ? ` × ${c.hits}` : ''} damage${c.aoe ? ' to ALL enemies' : ''}.`);
  if (c.blockFromBlock) parts.push('Deal damage equal to your Ward.');
  if (c.block) parts.push(`Gain ${c.block} Ward.`);
  if (c.apply) for (const [k, v] of Object.entries(c.apply)) {
    parts.push(`Apply ${v} ${STATUS_WORDS[k]}${c.aoe ? ' to ALL' : ''}.`);
  }
  if (c.self?.might) parts.push(`Gain ${c.self.might} Might.`);
  if (c.self?.ward) parts.push(`Gain ${c.self.ward} Ward every turn.`);
  if (c.self?.regen) parts.push(`Gain ${c.self.regen} Regen.`);
  if (c.draw) parts.push(`Draw ${c.draw} card${c.draw > 1 ? 's' : ''}.`);
  if (c.energy) parts.push(`Gain ${c.energy} Energy.`);
  if (c.heal) parts.push(`Heal ${c.heal} HP.`);
  if (c.gold) parts.push(`Gain ${c.gold} gold.`);
  if (c.discardRandom) parts.push(`Discard ${c.discardRandom} random card.`);
  if (c.flipTide) parts.push('Flip the Tide now.');
  if (c.power === 'might') parts.push(`Gain ${c.powerAmt} Might.`);
  if (c.power === 'wardTurn') parts.push(`At the start of your turn, gain ${c.powerAmt} Ward.`);
  if (c.power === 'brineOnHit') parts.push(`Your attacks apply ${c.powerAmt} Brine.`);
  if (c.power === 'choir') parts.push(`When the Tide flips, deal ${c.powerAmt} damage to ALL enemies.`);
  if (c.power === 'lamp') parts.push(`Draw ${c.powerAmt} extra card each turn.`);
  if (c.power === 'storm') parts.push(`At the end of your turn, deal ${c.powerAmt} damage to a random enemy.`);
  if (c.tide === 'high') parts.push(`<b>High Tide:</b> ${c.tideDmg ? `+${c.tideDmg} damage` : c.tideDraw ? `draw ${c.tideDraw} more` : 'stronger'}.`);
  if (c.tide === 'low') parts.push(`<b>Low Tide:</b> ${c.tideDmg ? `+${c.tideDmg} damage` : c.tideBlock ? `+${c.tideBlock} Ward` : c.tideEnergy ? `+${c.tideEnergy} Energy` : 'stronger'}.`);
  if (c.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}

export function cardPrice(entry) {
  const r = CARDS[entry.id].rarity;
  return r === 'rare' ? 150 : r === 'uncommon' ? 75 : 45;
}

// Draft three distinct cards; rarer cards appear more after elites/boss.
export function draftCards(rng, count = 3, rareBoost = 0) {
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < 0.08 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const pool = DRAFT_POOL.filter((id) => CARDS[id].rarity === rarity && !seen.has(id));
    if (!pool.length) continue;
    const id = rng.pick(pool);
    seen.add(id);
    out.push({ id, up: false });
  }
  return out;
}
