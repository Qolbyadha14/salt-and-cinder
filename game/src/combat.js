// Combat engine: pure rules, no DOM. The screen renders this state and
// plays the events it emits (damage numbers, shakes, tide flips).
// Statuses — Torn: takes 50% more damage. Dim: deals 25% less damage.
// Brine: loses that much HP at the start of its turn, then fades by 1.
// Ward: block that absorbs damage. Might: +damage on every hit.

import { resolveCard } from './cards.js';
import { FOES, makeFoe } from './foes.js';

let foeUid = 1;

export function createCombat(run, foeIds, floor, rng) {
  const combat = {
    rng, floor, turn: 0, over: null, events: [],
    tide: run.relics.includes('tideStone') ? 'high' : 'low',
    player: {
      hp: run.hp, maxHp: run.maxHp, block: 0, might: 0,
      torn: 0, dim: 0, brine: 0, regen: 0,
    },
    foes: foeIds.map((id) => ({ ...makeFoe(rng, id, floor), uid: foeUid++ })),
    drawPile: rng.shuffle(run.deck.map((e) => ({ ...e }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, cardsThisTurn: 0,
    powers: { wardTurn: 0, brineOnHit: 0, choir: 0, lamp: 0, storm: 0 },
    goldEarned: 0, relics: run.relics.slice(),
    log: [],
  };
  if (combat.relics.includes('brassKey')) combat.player.block += 6;
  if (combat.relics.includes('eelSkin')) combat.player.might += 1;
  if (combat.relics.includes('cinderVial')) {
    for (const f of combat.foes) f.brine += 4;
  }
  for (const foe of combat.foes) chooseIntent(combat, foe);
  startPlayerTurn(combat, true);
  return combat;
}

function emit(combat, ev) { combat.events.push(ev); }
export function drainEvents(combat) {
  const evs = combat.events;
  combat.events = [];
  return evs;
}
function say(combat, text) {
  combat.log.push(text);
  if (combat.log.length > 40) combat.log.shift();
}

export function chooseIntent(combat, foe) {
  const def = FOES[foe.id];
  const options = def.moves
    .filter((m) => !(m.once && foe.usedOnce.has(m.id)))
    .filter((m) => !(m.noRepeat && foe.lastMove === m.id))
    .filter((m) => !(m.summon && combat.foes.filter((f) => f.hp > 0).length >= 3))
    .map((m) => ({ ...m, w: m.w }));
  foe.intent = combat.rng.weighted(options.length ? options : def.moves.map((m) => ({ ...m })));
  return foe.intent;
}

// What the intent pill prints: the real numbers, might and scaling included.
export function intentText(combat, foe) {
  const m = foe.intent;
  if (!m) return '';
  const parts = [];
  if (m.atk) parts.push(`⚔ ${scaledAtk(combat, foe, m)}${m.hits > 1 ? `×${m.hits}` : ''}`);
  if (m.block) parts.push(`🛡 ${m.block}`);
  if (m.buff?.might) parts.push(`💪 +${m.buff.might} Might`);
  if (m.debuff?.torn) parts.push(`🎯 Torn ${m.debuff.torn}`);
  if (m.debuff?.dim) parts.push(`🌫 Dim ${m.debuff.dim}`);
  if (m.debuff?.brine) parts.push(`💧 Brine ${m.debuff.brine}`);
  if (m.summon) parts.push('✚ Summon');
  if (m.heal) parts.push(`✚ Heal ${m.heal}`);
  return parts.join(' · ');
}

function scaledAtk(combat, foe, move) {
  const base = Math.round(move.atk * foe.dmgScale) + foe.might;
  return Math.max(0, Math.floor(base * (foe.dim > 0 ? 0.75 : 1)));
}

function damage(combat, target, raw, sourceLabel) {
  let amount = raw;
  if (target.torn > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const dealt = amount - blocked;
  target.hp = Math.max(0, target.hp - dealt);
  const who = target === combat.player ? 'player' : `foe${target.uid}`;
  emit(combat, { kind: dealt > 0 ? 'hit' : 'blocked', who, amount: dealt, blocked, label: sourceLabel });
  if (target.hp <= 0 && target !== combat.player) {
    emit(combat, { kind: 'death', who, name: target.name });
    say(combat, `${target.name} goes under.`);
  }
  return dealt;
}

function drawCards(combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      emit(combat, { kind: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function flipTide(combat) {
  combat.tide = combat.tide === 'high' ? 'low' : 'high';
  emit(combat, { kind: 'tide', tide: combat.tide });
  say(combat, `The tide turns ${combat.tide === 'high' ? 'HIGH 🌊' : 'LOW 🏖'}.`);
  if (combat.powers.choir > 0) {
    for (const foe of livingFoes(combat)) damage(combat, foe, combat.powers.choir, 'Choir');
  }
}

export function livingFoes(combat) { return combat.foes.filter((f) => f.hp > 0); }

function startPlayerTurn(combat, first = false) {
  combat.turn += 1;
  combat.cardsThisTurn = 0;
  const p = combat.player;
  if (!first) {
    flipTide(combat);
    const keep = combat.relics.includes('anchorCharm') ? Math.min(6, p.block) : 0;
    p.block = keep;
  }
  if (p.regen > 0) {
    p.hp = Math.min(p.maxHp, p.hp + p.regen);
    emit(combat, { kind: 'heal', who: 'player', amount: p.regen });
  }
  if (combat.powers.wardTurn > 0) p.block += combat.powers.wardTurn;
  combat.energy = combat.maxEnergy +
    (first && combat.relics.includes('emberCrown') ? 1 : 0);
  const drawN = 5 + combat.powers.lamp +
    (first && combat.relics.includes('stormLantern') ? 1 : 0);
  drawCards(combat, drawN);
  checkOver(combat);
}

function checkOver(combat) {
  if (combat.over) return combat.over;
  if (combat.player.hp <= 0) combat.over = 'lose';
  else if (!livingFoes(combat).length) combat.over = 'win';
  if (combat.over) emit(combat, { kind: 'over', result: combat.over });
  return combat.over;
}

export function cardNeedsTarget(entry) {
  const c = resolveCard(entry);
  return !c.aoe && (c.dmg > 0 || c.blockFromBlock || c.apply);
}

export function canPlay(combat, handIdx) {
  if (combat.over) return false;
  const entry = combat.hand[handIdx];
  if (!entry) return false;
  return resolveCard(entry).cost <= combat.energy;
}

export function playCard(combat, handIdx, targetUid = null) {
  if (!canPlay(combat, handIdx)) return { ok: false, reason: 'energy' };
  const entry = combat.hand[handIdx];
  const c = resolveCard(entry);
  const living = livingFoes(combat);
  let target = living.find((f) => f.uid === targetUid) || null;
  if (cardNeedsTarget(entry) && !target) {
    if (living.length === 1) target = living[0];
    else return { ok: false, reason: 'target' };
  }
  combat.hand.splice(handIdx, 1);
  combat.energy -= c.cost;
  combat.cardsThisTurn += 1;
  const p = combat.player;
  const tideOn = c.tide && c.tide === combat.tide;
  const tideBoost = tideOn && combat.relics.includes('tideStone') && c.tide === 'high' ? 2 : 0;
  say(combat, `You play ${c.name}${target ? ` on ${target.name}` : ''}.`);
  emit(combat, { kind: 'play', name: c.name, icon: c.icon });

  const targets = c.aoe ? livingFoes(combat) : target ? [target] : [];
  if (c.dmg || c.blockFromBlock) {
    const hits = c.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const foe of targets) {
        if (foe.hp <= 0) continue;
        let raw = c.blockFromBlock ? p.block : c.dmg + p.might;
        if (tideOn && c.tideDmg) raw += c.tideDmg + tideBoost;
        if (p.dim > 0) raw = Math.floor(raw * 0.75);
        damage(combat, foe, raw, c.name);
        if (combat.powers.brineOnHit > 0 && foe.hp > 0) foe.brine += combat.powers.brineOnHit;
      }
    }
  }
  if (c.apply) {
    for (const foe of targets) {
      if (foe.hp <= 0) continue;
      for (const [k, v] of Object.entries(c.apply)) foe[k] += v;
      emit(combat, { kind: 'status', who: `foe${foe.uid}`, label: Object.keys(c.apply).join('/') });
    }
  }
  if (c.block) p.block += c.block + (tideOn && c.tideBlock ? c.tideBlock + tideBoost : 0);
  if (c.self?.might) p.might += c.self.might;
  if (c.self?.ward) combat.powers.wardTurn += c.self.ward;
  if (c.self?.regen) p.regen += c.self.regen;
  if (c.heal) {
    p.hp = Math.min(p.maxHp, p.hp + c.heal);
    emit(combat, { kind: 'heal', who: 'player', amount: c.heal });
  }
  if (c.gold) combat.goldEarned += c.gold;
  if (c.energy) combat.energy += c.energy;
  if (tideOn && c.tideEnergy) combat.energy += c.tideEnergy;
  if (c.flipTide) flipTide(combat);
  if (c.power) {
    if (c.power === 'might') p.might += c.powerAmt;
    else combat.powers[c.power] += c.powerAmt;
    emit(combat, { kind: 'power', name: c.name });
  }
  if (c.draw) drawCards(combat, c.draw + (tideOn && c.tideDraw ? c.tideDraw : 0));
  if (c.discardRandom && combat.hand.length) {
    const i = combat.rng.int(0, combat.hand.length - 1);
    combat.discardPile.push(combat.hand.splice(i, 1)[0]);
  }
  if (combat.relics.includes('choirShell') && combat.cardsThisTurn % 3 === 0) {
    combat.energy += 1;
    say(combat, 'The Choir Shell rings: +1 Energy.');
  }
  if (c.exhaust || c.type === 'power') combat.exhaustPile.push(entry);
  else combat.discardPile.push(entry);
  checkOver(combat);
  return { ok: true };
}

export function useFlask(combat, flaskId) {
  if (combat.over) return { ok: false };
  const p = combat.player;
  if (flaskId === 'heal') { p.hp = Math.min(p.maxHp, p.hp + 18); emit(combat, { kind: 'heal', who: 'player', amount: 18 }); }
  if (flaskId === 'ward') p.block += 14;
  if (flaskId === 'surge') { combat.energy += 2; drawCards(combat, 2); }
  if (flaskId === 'might') p.might += 2;
  if (flaskId === 'brine') for (const f of livingFoes(combat)) f.brine += 8;
  emit(combat, { kind: 'flask', id: flaskId });
  say(combat, 'You uncork a flask.');
  return { ok: true };
}

export function endTurn(combat) {
  if (combat.over) return { ok: false };
  const p = combat.player;
  if (combat.powers.storm > 0 && livingFoes(combat).length) {
    damage(combat, combat.rng.pick(livingFoes(combat)), combat.powers.storm, 'Storm Glass');
    if (checkOver(combat)) return { ok: true };
  }
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  if (p.dim > 0) p.dim -= 1;

  // Enemy phase.
  for (const foe of combat.foes) {
    if (foe.hp <= 0) continue;
    if (foe.brine > 0) {
      foe.hp = Math.max(0, foe.hp - foe.brine);
      emit(combat, { kind: 'hit', who: `foe${foe.uid}`, amount: foe.brine, label: 'Brine' });
      say(combat, `Brine eats ${foe.name}.`);
      foe.brine -= 1;
      if (foe.hp <= 0) { emit(combat, { kind: 'death', who: `foe${foe.uid}`, name: foe.name }); continue; }
    }
    foe.block = 0;
    const m = foe.intent;
    foe.lastMove = m.id;
    if (m.once) foe.usedOnce.add(m.id);
    say(combat, `${foe.name}: ${m.label}.`);
    emit(combat, { kind: 'foeAct', who: `foe${foe.uid}`, label: m.label });
    if (m.atk) {
      const per = scaledAtk(combat, foe, m);
      for (let h = 0; h < (m.hits || 1); h++) {
        damage(combat, p, per, m.label);
        if (p.hp <= 0) break;
      }
    }
    if (m.block) foe.block += m.block;
    if (m.heal) foe.hp = Math.min(foe.maxHp, foe.hp + m.heal);
    if (m.buff?.might) foe.might += m.buff.might;
    if (m.debuff) for (const [k, v] of Object.entries(m.debuff)) p[k] += v;
    if (m.summon && livingFoes(combat).length < 3) {
      const baby = { ...makeFoe(combat.rng, m.summon, combat.floor), uid: foeUid++ };
      combat.foes.push(baby);
      chooseIntent(combat, baby);
      emit(combat, { kind: 'summon', name: baby.name });
      say(combat, `${baby.name} answers the call.`);
    }
    if (foe.torn > 0) foe.torn -= 1;
    if (foe.dim > 0) foe.dim -= 1;
    if (checkOver(combat)) return { ok: true };
    chooseIntent(combat, foe);
  }
  if (p.torn > 0) p.torn -= 1;
  if (p.brine > 0) {
    p.hp = Math.max(0, p.hp - p.brine);
    emit(combat, { kind: 'hit', who: 'player', amount: p.brine, label: 'Brine' });
    p.brine -= 1;
    if (checkOver(combat)) return { ok: true };
  }
  startPlayerTurn(combat);
  return { ok: true };
}
