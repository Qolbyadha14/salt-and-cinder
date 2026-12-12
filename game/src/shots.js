// Staged screenshot states: real runs, real combat, arranged at the
// moments that show the game most completely (?shot=cover|map|boss|reward).

import { makeRng } from './random.js';
import { createRun } from './run.js';
import { createCombat } from './combat.js';
import { FOES } from './foes.js';

function stagedRun(seed) {
  const rng = makeRng(seed);
  const run = createRun(seed, rng);
  run.deck = [
    { id: 'jab', up: true }, { id: 'jab', up: false }, { id: 'guard', up: true },
    { id: 'guard', up: false }, { id: 'tidecall', up: false }, { id: 'slash', up: false },
    { id: 'brineJar', up: true }, { id: 'riptide', up: false }, { id: 'whet', up: false },
    { id: 'bulwark', up: false }, { id: 'bloodBrine', up: false }, { id: 'surge', up: true },
    { id: 'flare', up: false }, { id: 'choir', up: false }, { id: 'secondWind', up: false },
  ];
  run.relics = ['brassKey', 'stormLantern', 'cinderVial', 'choirShell'];
  run.flasks = ['heal', 'brine'];
  run.gold = 143;
  return run;
}

function walkTo(run, floor) {
  let idx = 0;
  run.visited = [];
  for (let f = 1; f <= floor; f++) {
    run.visited.push(`${f}:${idx}`);
    if (f < floor) idx = run.map[f - 1][idx].next[0] ?? 0;
  }
  run.floor = floor;
  run.nodeIndex = idx;
}

function setIntent(foe, moveId) {
  foe.intent = FOES[foe.id].moves.find((m) => m.id === moveId) || foe.intent;
}

export function stageShot(name, seed) {
  const run = stagedRun(seed);
  if (name === 'map') {
    walkTo(run, 6);
    run.hp = 51;
    return { screen: 'map', run };
  }
  if (name === 'reward') {
    walkTo(run, 9);
    run.hp = 44;
    return {
      screen: 'reward', run, rewardKind: 'elite',
      reward: {
        gold: 47, relic: 'emberCrown', flask: 'surge',
        cards: [{ id: 'leviathan', up: false }, { id: 'lighthouse', up: false }, { id: 'undertow', up: false }],
      },
    };
  }
  if (name === 'boss') {
    walkTo(run, 15);
    run.hp = 58; run.maxHp = 84;
    run.relics.push('emberCrown', 'anchorCharm', 'saltHeart');
    const combat = createCombat(run, ['leviathan'], 15, run.rng);
    combat.turn = 4;
    combat.tide = 'low';
    combat.energy = 3;
    combat.player.block = 11;
    combat.player.might = 3;
    combat.player.regen = 3;
    combat.powers.choir = 4;
    combat.powers.wardTurn = 3;
    combat.foes[0].hp = 121;
    combat.foes[0].brine = 6;
    combat.foes[0].torn = 2;
    setIntent(combat.foes[0], 'chorus');
    combat.hand = [
      { id: 'undertow', up: true }, { id: 'bulwark', up: false },
      { id: 'heartOfTide', up: false }, { id: 'bloodBrine', up: true },
      { id: 'cinder', up: false },
    ];
    combat.discardPile = run.deck.slice(0, 6);
    combat.log = ['The tide turns LOW 🏖.', 'You play Whet the Hook.', 'VESSKAR: Chorus next — brace or burn it down.'];
    return { screen: 'combat', run, combat };
  }
  // cover: mid-run fight that shows hand, energy, intents, tide, route, relics
  walkTo(run, 8);
  run.hp = 54;
  const combat = createCombat(run, ['keeper', 'jelly'], 8, run.rng);
  combat.turn = 3;
  combat.tide = 'high';
  combat.energy = 2;
  combat.player.block = 8;
  combat.player.might = 2;
  combat.foes[0].hp = 34;
  combat.foes[0].brine = 5;
  combat.foes[0].torn = 1;
  setIntent(combat.foes[0], 'rake');
  combat.foes[1].hp = 27;
  setIntent(combat.foes[1], 'sting');
  combat.hand = [
    { id: 'surge', up: true }, { id: 'riptide', up: false },
    { id: 'choir', up: false }, { id: 'guard', up: true },
    { id: 'flare', up: false },
  ];
  combat.discardPile = run.deck.slice(0, 5);
  combat.log = ['The tide turns HIGH 🌊.', 'You play Brine Jar on Ash Keeper.', 'Ash Keeper: Ash Rake next — 11 incoming.'];
  return { screen: 'combat', run, combat };
}
