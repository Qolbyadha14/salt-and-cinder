// Salt & Cinder — boot and state machine. Screens: title, map, combat,
// reward, shop, event, rest, treasure, end. Rules live in combat.js/run.js;
// this file only moves the keeper between rooms and plays the feedback.

import { makeRng } from './random.js';
import { resolveCard, draftCards } from './cards.js';
import { pickEncounter, ELITES } from './foes.js';
import { randomRelic, randomFlask } from './relics.js';
import { createCombat, playCard, endTurn, useFlask, drainEvents, cardNeedsTarget, livingFoes } from './combat.js';
import { createRun, reachableNodes, combatReward, shopStock, EVENTS } from './run.js';
import * as R from './render.js';
import { sfx, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const app = document.getElementById('app');
const floaters = document.getElementById('floaters');
const params = new URLSearchParams(location.search);

const S = {
  screen: 'title',
  seed: params.get('seed') || 'causeway-1',
  run: null, combat: null, selected: null,
  reward: null, rewardKind: 'combat', shop: null,
  event: null, eventMsg: null, treasure: null,
  overlay: null, // {kind:'deck'|'draw'|'discard'|'help'|'upgrade'|'remove', ...}
  busy: false,
};

function render() {
  let html = '';
  if (S.screen === 'title') html = R.titleScreen(S.seed);
  else {
    html = R.topBar(S.run, { inCombat: S.screen === 'combat' });
    if (S.screen === 'map') html += R.mapScreen(S.run);
    else if (S.screen === 'combat') html += R.combatScreen(S.run, S.combat, S.selected);
    else if (S.screen === 'reward') html += R.rewardScreen(S.run, S.reward, S.rewardKind);
    else if (S.screen === 'shop') html += R.shopScreen(S.run, S.shop);
    else if (S.screen === 'event') html += R.eventScreen(S.run, S.event, S.eventMsg);
    else if (S.screen === 'rest') html += R.restScreen(S.run);
    else if (S.screen === 'treasure') html += R.treasureScreen(S.run, S.treasure.relic, S.treasure.gold);
    else if (S.screen === 'end') html += R.endScreen(S.run, S.won);
  }
  if (S.overlay?.kind === 'help') html += R.helpOverlay();
  else if (S.overlay?.kind === 'deck') html += R.deckOverlay('Your deck', S.run.deck);
  else if (S.overlay?.kind === 'draw') html += R.deckOverlay('Draw pile (shuffled order hidden)', S.combat.drawPile);
  else if (S.overlay?.kind === 'discard') html += R.deckOverlay('Discard pile', S.combat.discardPile);
  else if (S.overlay?.kind === 'upgrade') html += R.deckOverlay('Choose a card to upgrade', S.run.deck,
    { action: 'pick-upgrade', hint: 'Upgraded cards keep their cost and hit harder. Click one.' });
  else if (S.overlay?.kind === 'remove') html += R.deckOverlay('Choose a card to remove', S.run.deck,
    { action: 'pick-remove', hint: 'Removed for the rest of the run. A lean deck is a strong deck.' });
  app.innerHTML = html;
}

function floater(who, text, cls = '') {
  const el = document.querySelector(`[data-foe="${who}"]`);
  const box = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  const div = document.createElement('div');
  div.className = `floater ${cls}`;
  div.textContent = text;
  div.style.left = `${box.left + box.width / 2 + (Math.random() * 44 - 22)}px`;
  div.style.top = `${box.top + 46}px`;
  floaters.appendChild(div);
  setTimeout(() => div.remove(), 1100);
  if (el && cls !== 'heal') {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }
}

function playEvents(events) {
  for (const ev of events) {
    if (ev.kind === 'hit') { floater(ev.who, `-${ev.amount}`, ev.who === 'player' ? 'hurt' : ''); sfx.hit(); }
    else if (ev.kind === 'blocked') { floater(ev.who, `🛡️ ${ev.blocked}`, 'blocked'); sfx.blocked(); }
    else if (ev.kind === 'heal') { floater(ev.who, `+${ev.amount}`, 'heal'); sfx.heal(); }
    else if (ev.kind === 'death') sfx.death();
    else if (ev.kind === 'tide') sfx.tide();
    else if (ev.kind === 'play') sfx.card();
  }
}

function newRun(seed) {
  S.seed = seed;
  S.run = createRun(seed, makeRng(seed));
  S.combat = null;
  S.selected = null;
  S.overlay = null;
  S.screen = 'map';
  render();
}

function enterNode(idx) {
  const run = S.run;
  const target = reachableNodes(run).find((r) => r.idx === idx);
  if (!target) return;
  run.floor = target.node.floor;
  run.nodeIndex = idx;
  run.visited.push(`${run.floor}:${idx}`);
  const type = target.node.type;
  sfx.click();
  if (type === 'combat' || type === 'elite' || type === 'boss') {
    const foes = type === 'boss' ? ['leviathan']
      : type === 'elite' ? [run.rng.pick(ELITES)]
      : pickEncounter(run.rng, run.floor);
    S.rewardKind = type;
    S.combat = createCombat(run, foes, run.floor, run.rng);
    run.combats += 1;
    S.selected = null;
    S.screen = 'combat';
    playEvents(drainEvents(S.combat));
  } else if (type === 'shop') {
    S.shop = shopStock(run);
    S.screen = 'shop';
  } else if (type === 'event') {
    S.event = run.rng.pick(EVENTS);
    S.eventMsg = null;
    S.screen = 'event';
  } else if (type === 'rest') {
    S.screen = 'rest';
  } else if (type === 'treasure') {
    const relic = randomRelic(run.rng, run.relics);
    const gold = run.rng.int(30, 55);
    if (relic) gainRelic(relic);
    run.gold += gold;
    S.treasure = { relic, gold };
    S.screen = 'treasure';
    sfx.coin();
  }
  render();
}

function gainRelic(id) {
  const run = S.run;
  run.relics.push(id);
  if (id === 'ironRation') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
}

function afterCombat() {
  const run = S.run;
  const combat = S.combat;
  run.hp = Math.max(0, combat.player.hp);
  run.gold += combat.goldEarned;
  run.kills += combat.foes.filter((f) => f.hp <= 0).length;
  if (combat.over === 'lose') {
    S.won = false;
    S.screen = 'end';
    sfx.lose();
    render();
    return;
  }
  if (run.relics.includes('saltHeart')) run.hp = Math.min(run.maxHp, run.hp + 3);
  if (S.rewardKind === 'boss') {
    S.won = true;
    S.screen = 'end';
    sfx.win();
    render();
    return;
  }
  S.reward = combatReward(run, S.rewardKind);
  run.gold += S.reward.gold;
  if (S.reward.relic) gainRelic(S.reward.relic);
  if (S.reward.flask && run.flasks.length < 2) run.flasks.push(S.reward.flask);
  S.screen = 'reward';
  sfx.coin();
  render();
}

function tryPlayCard(idx) {
  const combat = S.combat;
  if (!combat || combat.over || S.busy) return;
  const entry = combat.hand[idx];
  if (!entry) return;
  if (resolveCard(entry).cost > combat.energy) {
    sfx.error();
    floater('player', 'Not enough Energy', 'blocked');
    return;
  }
  if (cardNeedsTarget(entry) && livingFoes(combat).length > 1) {
    S.selected = S.selected === idx ? null : idx;
    sfx.click();
    render();
    return;
  }
  doPlay(idx, null);
}

function doPlay(idx, targetUid) {
  const result = playCard(S.combat, idx, targetUid);
  if (!result.ok) { sfx.error(); return; }
  S.run.cardsPlayed += 1;
  S.selected = null;
  playEvents(drainEvents(S.combat));
  render();
  if (S.combat.over) {
    S.busy = true;
    setTimeout(() => { S.busy = false; afterCombat(); }, 950);
  }
}

function doEndTurn() {
  if (!S.combat || S.combat.over || S.busy) return;
  S.selected = null;
  sfx.turn();
  endTurn(S.combat);
  playEvents(drainEvents(S.combat));
  render();
  if (S.combat.over) {
    S.busy = true;
    setTimeout(() => { S.busy = false; afterCombat(); }, 1100);
  }
}

function applyEventChoice(i) {
  const run = S.run;
  const outcome = S.event.choices[i].apply(run) || {};
  if (outcome.gold) run.gold = Math.max(0, run.gold + outcome.gold);
  if (outcome.hp) run.hp = Math.min(run.maxHp, Math.max(1, run.hp + outcome.hp));
  if (outcome.relic) {
    const id = randomRelic(run.rng, run.relics);
    if (id) gainRelic(id);
  }
  if (outcome.flask && run.flasks.length < 2) run.flasks.push(randomFlask(run.rng));
  if (outcome.upgradeRandom) {
    const n = outcome.upgradeRandom === true ? 1 : outcome.upgradeRandom;
    for (let k = 0; k < n; k++) {
      const pool = run.deck.filter((e) => !e.up);
      if (pool.length) run.rng.pick(pool).up = true;
    }
  }
  if (outcome.rareCard) {
    const rares = draftCards(run.rng, 3, 1).filter((e) => resolveCard(e).rarity === 'rare');
    run.deck.push(rares[0] || draftCards(run.rng, 1, 0.5)[0]);
  }
  if (outcome.removeStarter) {
    const i2 = run.deck.findIndex((e) => resolveCard(e).rarity === 'starter');
    if (i2 >= 0) run.deck.splice(i2, 1);
  }
  if (outcome.removeChoice) {
    S.eventMsg = outcome.msg;
    S.overlay = { kind: 'remove', after: 'event' };
    render();
    return;
  }
  S.eventMsg = outcome.msg || 'The causeway continues.';
  sfx.coin();
  render();
}

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    newRun((input?.value || S.seed).trim() || 'causeway-1');
  },
  restart() { newRun(`causeway-${Math.floor(Math.random() * 90000 + 10000)}`); },
  'restart-same'() { newRun(S.seed); },
  travel(el) { enterNode(Number(el.dataset.idx)); },
  card(el) { tryPlayCard(Number(el.dataset.idx)); },
  target(el) {
    if (S.selected !== null) doPlay(S.selected, Number(el.dataset.idx));
  },
  'end-turn'() { doEndTurn(); },
  flask(el) {
    if (S.screen !== 'combat' || !S.combat || S.combat.over) return;
    const idx = Number(el.dataset.idx);
    const id = S.run.flasks[idx];
    if (!id) return;
    S.run.flasks.splice(idx, 1);
    useFlask(S.combat, id);
    playEvents(drainEvents(S.combat));
    sfx.heal();
    render();
    if (S.combat.over) setTimeout(afterCombat, 800);
  },
  draft(el) {
    S.run.deck.push(S.reward.cards[Number(el.dataset.idx)]);
    sfx.card();
    S.screen = 'map';
    render();
  },
  'skip-draft'() { S.screen = 'map'; render(); },
  leave() { S.screen = 'map'; sfx.click(); render(); },
  'buy-card'(el) {
    const item = S.shop.cards[Number(el.dataset.idx)];
    if (!item || item.sold || S.run.gold < item.price) { sfx.error(); return; }
    S.run.gold -= item.price;
    item.sold = true;
    S.run.deck.push(item.entry);
    sfx.coin();
    render();
  },
  'buy-relic'() {
    const item = S.shop.relic;
    if (!item || item.sold || S.run.gold < item.price) { sfx.error(); return; }
    S.run.gold -= item.price;
    item.sold = true;
    gainRelic(item.id);
    sfx.coin();
    render();
  },
  'buy-flask'() {
    const item = S.shop.flask;
    if (!item || item.sold || S.run.gold < item.price || S.run.flasks.length >= 2) { sfx.error(); return; }
    S.run.gold -= item.price;
    item.sold = true;
    S.run.flasks.push(item.id);
    sfx.coin();
    render();
  },
  'remove-card'() {
    if (S.shop.removed || S.run.gold < S.shop.removePrice) { sfx.error(); return; }
    S.overlay = { kind: 'remove', after: 'shop' };
    render();
  },
  'event-choice'(el) { applyEventChoice(Number(el.dataset.idx)); },
  'rest-heal'() {
    const amt = Math.round(S.run.maxHp * (S.run.relics.includes('kelpRope') ? 0.4 : 0.3));
    S.run.hp = Math.min(S.run.maxHp, S.run.hp + amt);
    sfx.heal();
    S.screen = 'map';
    render();
  },
  'rest-upgrade'() { S.overlay = { kind: 'upgrade', after: 'rest' }; render(); },
  'pick-upgrade'(el) {
    const entry = S.run.deck[Number(el.dataset.idx)];
    if (entry && !entry.up) entry.up = true;
    S.overlay = null;
    sfx.coin();
    S.screen = 'map';
    render();
  },
  'pick-remove'(el) {
    const after = S.overlay?.after;
    S.run.deck.splice(Number(el.dataset.idx), 1);
    if (after === 'shop') {
      S.run.gold -= S.shop.removePrice;
      S.shop.removed = true;
    }
    S.overlay = null;
    sfx.card();
    render();
  },
  'view-deck'() { S.overlay = { kind: 'deck' }; render(); },
  'view-draw'() { if (S.combat) { S.overlay = { kind: 'draw' }; render(); } },
  'view-discard'() { if (S.combat) { S.overlay = { kind: 'discard' }; render(); } },
  help() { S.overlay = { kind: 'help' }; render(); },
  mute(el) { el.textContent = toggleMute() ? '🔇' : '🔊'; },
  'close-overlay'() { S.overlay = null; render(); },
};

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (S.overlay) { S.overlay = null; render(); }
    else if (S.selected !== null) { S.selected = null; render(); }
    return;
  }
  if (ev.target.tagName === 'INPUT') {
    if (ev.key === 'Enter') actions.start();
    return;
  }
  if (ev.key === 'h' || ev.key === 'H') { S.overlay = { kind: 'help' }; render(); return; }
  if (ev.key === 'm' || ev.key === 'M') { toggleMute(); return; }
  if (S.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { actions.start(); return; }
  if (S.screen !== 'combat' || S.overlay) return;
  if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') { ev.preventDefault(); doEndTurn(); return; }
  const n = Number(ev.key);
  if (n >= 1 && n <= 9) {
    if (S.selected !== null) {
      const foe = livingFoes(S.combat)[n - 1];
      if (foe) doPlay(S.selected, foe.uid);
    } else tryPlayCard(n - 1);
  }
});

// Boot: a staged screenshot state, or the title screen.
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, S.seed);
  Object.assign(S, staged);
  render();
  requestAnimationFrame(() => { window.__shotReady = true; });
} else {
  render();
}
