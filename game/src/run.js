// The run: a branching causeway of 15 floors, the keeper's persistent
// state (HP, gold, deck, relics, flasks), and the non-combat rooms.

import { STARTER_DECK, draftCards, cardPrice } from './cards.js';
import { randomRelic, randomFlask } from './relics.js';

export const FLOORS = 15;
export const NODE_META = {
  combat:   { icon: '⚔️', label: 'Fight', colour: '#e4572e' },
  elite:    { icon: '👹', label: 'Elite', colour: '#c1121f' },
  event:    { icon: '❓', label: 'Mystery', colour: '#7b2cbf' },
  shop:     { icon: '🪙', label: 'Shop', colour: '#e9c46a' },
  rest:     { icon: '🔥', label: 'Rest', colour: '#2a9d8f' },
  treasure: { icon: '🧰', label: 'Treasure', colour: '#f4a261' },
  boss:     { icon: '🐙', label: 'VESSKAR', colour: '#9d0208' },
};

// Rows of nodes on a 7-lane causeway; edges only step one lane sideways,
// so every route is walkable and the choice is which trouble to buy.
export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    if (floor === FLOORS) {
      rows.push([{ floor, lane: 3, type: 'boss', next: [] }]);
      continue;
    }
    const count = floor === 1 ? 3 : rng.int(3, 4);
    const lanes = rng.shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, count).sort((a, b) => a - b);
    rows.push(lanes.map((lane) => ({ floor, lane, type: nodeType(rng, floor), next: [] })));
  }
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const reach = rows[r + 1].filter((n) => Math.abs(n.lane - node.lane) <= 2);
      const targets = reach.length ? reach : [rows[r + 1][0]];
      node.next = targets.map((n) => rows[r + 1].indexOf(n));
    }
    // No orphan nodes: every node above has at least one way in.
    rows[r + 1].forEach((node, idx) => {
      if (!rows[r].some((n) => n.next.includes(idx))) {
        const nearest = rows[r].slice().sort((a, b) => Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane))[0];
        nearest.next.push(idx);
      }
    });
  }
  // Guarantees a fair run needs: a rest before the boss, a treasure mid-way.
  for (const node of rows[FLOORS - 2]) node.type = 'rest';
  const mid = rows[7];
  mid[rng.int(0, mid.length - 1)].type = 'treasure';
  return rows;
}

function nodeType(rng, floor) {
  if (floor === 1) return 'combat';
  const entries = [
    { w: 46, type: 'combat' },
    { w: floor >= 4 ? 12 : 0, type: 'elite' },
    { w: 15, type: 'event' },
    { w: 11, type: 'shop' },
    { w: floor >= 3 ? 16 : 5, type: 'rest' },
    { w: 4, type: 'treasure' },
  ].filter((e) => e.w > 0);
  return rng.weighted(entries).type;
}

export function createRun(seedText, rng) {
  return {
    seed: seedText, rng,
    hp: 82, maxHp: 82, gold: 70,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], flasks: ['heal'],
    map: generateMap(rng),
    floor: 0, nodeIndex: -1, visited: [],
    kills: 0, combats: 0, cardsPlayed: 0, startedAt: null,
  };
}

// Nodes the keeper may step to next: row 1 at the start, else the edges
// out of the node they stand on.
export function reachableNodes(run) {
  if (run.floor === 0) return run.map[0].map((node, idx) => ({ node, idx }));
  const here = run.map[run.floor - 1][run.nodeIndex];
  if (!here || run.floor >= FLOORS) return [];
  return here.next.map((idx) => ({ node: run.map[run.floor][idx], idx }));
}

export function combatReward(run, kind) {
  const rng = run.rng;
  let gold = kind === 'elite' ? rng.int(38, 55) : kind === 'boss' ? 0 : rng.int(14, 26);
  if (run.relics.includes('gildedHook')) gold = Math.round(gold * 1.25);
  const cards = draftCards(rng, run.relics.includes('glassEye') ? 4 : 3,
    kind === 'elite' ? 0.12 : kind === 'boss' ? 0.3 : 0);
  return {
    gold, cards,
    relic: kind === 'elite' || kind === 'boss' ? randomRelic(rng, run.relics) : null,
    flask: rng.chance(kind === 'elite' ? 0.6 : 0.3) && run.flasks.length < 2 ? randomFlask(rng) : null,
  };
}

export function shopStock(run) {
  const rng = run.rng;
  const discount = run.relics.includes('wreckMap') ? 0.8 : 1;
  const cards = draftCards(rng, 5, 0.05).map((entry) => ({
    entry, price: Math.round(cardPrice(entry) * discount), sold: false,
  }));
  const relicId = randomRelic(rng, run.relics);
  return {
    cards,
    relic: relicId ? { id: relicId, price: Math.round(160 * discount), sold: false } : null,
    flask: { id: randomFlask(rng), price: Math.round(45 * discount), sold: false },
    removePrice: run.relics.includes('wreckMap') ? 0 : 60,
    removed: false,
  };
}

// Mystery rooms: a short scene, two or three real choices with real prices.
export const EVENTS = [
  {
    id: 'shrine', icon: '⛩️', title: 'Shrine of the Ninth Wave',
    text: 'A shrine of ship ribs and candle stubs. The offering bowl is full of seawater that never spills, however the causeway tilts.',
    choices: [
      { label: 'Offer 10 HP', detail: 'Gain a random relic.', apply: (run) => ({ hp: -10, relic: true, msg: 'The water accepts. Something brass surfaces.' }) },
      { label: 'Drink deep', detail: 'Heal 14 HP.', apply: () => ({ hp: 14, msg: 'It tastes of iron and mornings.' }) },
      { label: 'Walk on', detail: 'Nothing happens.', apply: () => ({ msg: 'The candles lean as you pass.' }) },
    ],
  },
  {
    id: 'wreck', icon: '🚢', title: 'A Fresh Wreck',
    text: 'A brigantine still settling into the silt, cargo nets swaying. Something in the hold is knocking, politely, in threes.',
    choices: [
      { label: 'Haul the nets', detail: 'Gain 70 gold. Take 6 damage.', apply: () => ({ gold: 70, hp: -6, msg: 'Coin, rope-burn, and the knocking stops.' }) },
      { label: 'Knock back', detail: 'Upgrade a random card.', apply: () => ({ upgradeRandom: true, msg: 'A hatch sighs open. Your hook feels keener.' }) },
      { label: 'Leave it', detail: 'Nothing happens.', apply: () => ({ msg: 'Some doors are lids.' }) },
    ],
  },
  {
    id: 'gambler', icon: '🎲', title: 'The Tide Gambler',
    text: 'A heron in a waistcoat deals shells onto a barrel. "High or low, keeper? The sea has already decided. Have you?"',
    choices: [
      { label: 'Bet 40 gold', detail: '50%: win 100 gold. Else lose the bet.', apply: (run) => run.rng.chance(0.5)
          ? { gold: 60, msg: 'High. The heron bows like it lost on purpose.' }
          : { gold: -40, msg: 'Low. The heron was never worried.' } },
      { label: 'Buy a flask', detail: 'Pay 30 gold for a random flask.', apply: () => ({ gold: -30, flask: true, msg: 'It sloshes with intent.' }) },
      { label: 'Decline', detail: 'Nothing happens.', apply: () => ({ msg: '"The sea will keep your seat."' }) },
    ],
  },
  {
    id: 'choir', icon: '🎶', title: 'A Voice Below',
    text: 'Singing rises through the planks, one note below hearing. Your deck hums in sympathy, edges glowing faintly.',
    choices: [
      { label: 'Sing along', detail: 'Add a random rare card. Take 8 damage.', apply: () => ({ rareCard: true, hp: -8, msg: 'The harmony leaves a mark and a gift.' }) },
      { label: 'Cover your ears', detail: 'Remove a random starter card.', apply: () => ({ removeStarter: true, msg: 'Silence, and your pack feels lighter.' }) },
      { label: 'Listen quietly', detail: 'Heal 8 HP.', apply: () => ({ hp: 8, msg: 'The note resolves. So do you.' }) },
    ],
  },
  {
    id: 'forge', icon: '🔨', title: 'The Drowned Forge',
    text: 'A forge that burns underwater, blue flame bending with the current. The smith is a shadow that gestures at your deck.',
    choices: [
      { label: 'Reforge', detail: 'Upgrade 2 random cards.', apply: () => ({ upgradeRandom: 2, msg: 'Blue sparks. Sharper edges.' }) },
      { label: 'Melt down', detail: 'Remove a card, gain 50 gold.', apply: () => ({ removeChoice: true, gold: 50, msg: 'The shadow pays in old coin.' }) },
      { label: 'Warm your hands', detail: 'Heal 10 HP.', apply: () => ({ hp: 10, msg: 'Impossible warmth. Take it.' }) },
    ],
  },
];
