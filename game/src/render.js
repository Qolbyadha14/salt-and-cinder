// Rendering: every screen is an HTML string built from game state.
// main.js owns the state and the clicks (data-action attributes).

import { resolveCard, describeCard } from './cards.js';
import { RELICS, FLASKS } from './relics.js';
import { NODE_META, reachableNodes } from './run.js';
import { intentText, livingFoes } from './combat.js';
import { foeArt, keeperArt } from './art.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (ch) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

export function topBar(run, { inCombat = false } = {}) {
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</span>`).join('');
  const flasks = run.flasks.map((id, i) =>
    `<button class="flask-chip" data-action="flask" data-idx="${i}" ${inCombat ? '' : 'disabled'}
       title="${esc(FLASKS[id].name)} — ${esc(FLASKS[id].text)}${inCombat ? ' (click to drink)' : ''}">${FLASKS[id].icon}</button>`).join('');
  return `<header class="topbar">
    <span class="brand">🧂 Salt &amp; Cinder</span>
    <span class="stat" title="Health">❤️ ${run.hp}/${run.maxHp}
      <span class="hpbar"><div style="width:${hpPct}%"></div></span></span>
    <span class="stat" title="Gold">🪙 ${run.gold}</span>
    <span class="stat" title="Floor">🗼 Floor ${Math.max(1, run.floor)}/15</span>
    <span class="relic-row">${relics}</span>
    <span class="relic-row">${flasks}</span>
    <span class="spacer"></span>
    <button class="icon-btn" data-action="view-deck" title="View your deck">🂠 Deck ${run.deck.length}</button>
    <button class="icon-btn" data-action="help" title="How to play (H)">? Help</button>
    <button class="icon-btn" data-action="mute" title="Sound (M)">🔊</button>
  </header>`;
}

export function cardHtml(entry, opts = {}) {
  const c = resolveCard(entry);
  const classes = ['card', c.type, c.rarity === 'rare' ? 'rare' : '',
    opts.playable === true ? 'playable' : opts.playable === false ? 'unplayable' : '',
    opts.selected ? 'selected' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-idx="${opts.idx ?? ''}"` : '';
  const tag = opts.action ? 'button' : 'div';
  return `<${tag} class="${classes}"${style}${action} title="${esc(c.name)}${c.up ? ' (upgraded)' : ''}">
    <span class="cost">${c.cost}</span>
    <div class="card-name">${esc(c.name)}${c.up ? ' +' : ''}</div>
    <div class="card-type">${c.type} · ${c.rarity}</div>
    <div class="card-art">${c.icon}</div>
    <div class="card-text">${describeCard(entry)}</div>
    <div class="card-flavour">${esc(c.flavour)}</div>
    ${opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : ''}
  </${tag}>`;
}

function statusChips(e, isPlayer = false) {
  const chips = [];
  if (e.block > 0) chips.push(`<span class="status-chip good" title="Ward absorbs damage">🛡️ Ward ${e.block}</span>`);
  if (e.might > 0) chips.push(`<span class="status-chip good" title="Might: +damage on every hit">💪 Might ${e.might}</span>`);
  if (e.torn > 0) chips.push(`<span class="status-chip bad" title="Torn: takes 50% more damage">🎯 Torn ${e.torn}</span>`);
  if (e.dim > 0) chips.push(`<span class="status-chip bad" title="Dim: deals 25% less damage">🌫️ Dim ${e.dim}</span>`);
  if (e.brine > 0) chips.push(`<span class="status-chip bad" title="Brine: loses HP each turn">💧 Brine ${e.brine}</span>`);
  if (isPlayer && e.regen > 0) chips.push(`<span class="status-chip good" title="Regen: heal each turn">🌿 Regen ${e.regen}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

export function titleScreen(seed) {
  return `<section class="screen title-screen">
    <div class="kicker">A TIDEBOUND ROGUELIKE DECKBUILDER</div>
    <h1>Salt <span class="amp">&amp;</span> Cinder</h1>
    <p class="sub">You are the last keeper of a drowned causeway. Cross <b>15 floors</b> of
      flooded chapels and wreck-strewn flats, <b>build your deck</b> card by card, ride the
      turning <b>Tide</b> — and silence <b>Vesskar, the Drowned Choir</b>.</p>
    <div class="howto">
      <div><b>🌊 Ride the Tide</b>The Tide flips every turn. <b>High Tide</b> cards surge;
        <b>Low Tide</b> cards dig in. Plan two turns ahead.</div>
      <div><b>⚔️ Read the intent</b>Every enemy shows its next move — damage, block, buffs.
        Spend your 3 Energy and 5-card hand to answer it.</div>
      <div><b>🗺️ Choose the road</b>Elites pay relics, shops sell power, rests heal or upgrade.
        The map is the strategy. One life. No take-backs.</div>
    </div>
    <button class="btn" data-action="start" style="font-size:23px;padding:16px 44px">🗼 Begin the Crossing</button>
    <div class="seed-line">Seed <input id="seed-input" value="${esc(seed)}" maxlength="24" aria-label="Run seed">
      · same seed, same causeway · mouse or keys 1–9, E ends turn</div>
  </section>`;
}

function mapGeometry(run) {
  const pos = (node) => ({ x: 76 + node.lane * 122, y: 536 - (node.floor - 1) * 36.5 });
  return { pos };
}

export function mapSvg(run, { interactive = true } = {}) {
  const { pos } = mapGeometry(run);
  const reachable = new Set(reachableNodes(run).map(({ idx }) => `${run.floor + 1}:${idx}`));
  let edges = '';
  let nodes = '';
  run.map.forEach((row, r) => {
    row.forEach((node, idx) => {
      const p = pos(node);
      for (const nextIdx of node.next) {
        const q = pos(run.map[r + 1][nextIdx]);
        const walked = run.visited.includes(`${node.floor}:${idx}`) &&
          run.visited.includes(`${node.floor + 1}:${nextIdx}`);
        edges += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"
          stroke="${walked ? '#e9c46a' : 'rgba(185,196,201,.34)'}" stroke-width="${walked ? 3.5 : 2}" stroke-dasharray="${walked ? '' : '5 5'}"/>`;
      }
    });
  });
  run.map.forEach((row) => {
    row.forEach((node, idx) => {
      const p = pos(node);
      const meta = NODE_META[node.type];
      const isHere = run.floor === node.floor && run.nodeIndex === idx;
      const isReach = interactive && reachable.has(`${node.floor}:${idx}`);
      const visited = run.visited.includes(`${node.floor}:${idx}`);
      const r = node.type === 'boss' ? 25 : 16.5;
      nodes += `<g class="map-node ${isReach ? 'reachable' : ''}" ${isReach ? `data-action="travel" data-idx="${idx}"` : ''}>
        <title>Floor ${node.floor} — ${meta.label}${isReach ? ' (click to travel)' : ''}</title>
        ${isHere ? `<circle cx="${p.x}" cy="${p.y}" r="${r + 8}" fill="none" stroke="#ffb703" stroke-width="3"/>` : ''}
        <circle class="ring" cx="${p.x}" cy="${p.y}" r="${r}"
          fill="${visited ? '#3d5a66' : isReach ? '#7a4a12' : '#0d2a36'}"
          stroke="${isReach ? '#ffb703' : meta.colour}" stroke-width="2.5"/>
        <text x="${p.x}" y="${p.y + (node.type === 'boss' ? 8 : 6)}" text-anchor="middle"
          font-size="${node.type === 'boss' ? 24 : 16}">${meta.icon}</text>
        ${node.type === 'boss' ? `<text x="${p.x}" y="${p.y - 34}" text-anchor="middle" font-size="15"
          font-weight="800" fill="#ff8fa3" letter-spacing="2">VESSKAR</text>` : ''}
      </g>`;
    });
  });
  let floorNums = '';
  for (let f = 1; f <= 15; f += 2) {
    floorNums += `<text x="18" y="${536 - (f - 1) * 36.5 + 5}" font-size="13" fill="#8fa6ad" font-weight="700">${f}</text>`;
  }
  return `<svg class="map-svg" viewBox="0 0 880 566" role="img" aria-label="Causeway map">${edges}${floorNums}${nodes}</svg>`;
}

export function mapScreen(run) {
  const counts = {};
  for (const e of run.deck) counts[resolveCard(e).type] = (counts[resolveCard(e).type] || 0) + 1;
  const legend = Object.values(NODE_META).map((m) => `<span>${m.icon} ${m.label}</span>`).join('');
  return `<section class="screen"><div class="map-wrap">
    <div class="panel map-board">
      <h2>The Drowned Causeway</h2>
      <div class="map-sub">${run.floor === 0 ? 'Choose where the crossing begins — a glowing node is a road you can take.'
        : `Floor ${run.floor} cleared. The tide is coming in — choose the next road.`}</div>
      ${mapSvg(run)}
    </div>
    <aside class="panel map-side">
      <h3>🗺️ The road ahead</h3>
      <div class="legend">${legend}</div>
      <h3>🂠 Your deck (${run.deck.length})</h3>
      <div class="deck-summary">${counts.attack || 0} attacks · ${counts.skill || 0} skills · ${counts.power || 0} powers<br>
        ${run.deck.filter((e) => e.up).length} upgraded · ${run.relics.length} relics · ${run.flasks.length} flasks</div>
      <div class="deck-summary">Elites guard relics. Rests heal 30% or upgrade a card.
        The floor-14 rest is your last breath before Vesskar.</div>
      <button class="icon-btn" data-action="view-deck">Inspect deck</button>
    </aside>
  </div></section>`;
}

function routeRail(run, combat) {
  const dots = [];
  for (let f = 15; f >= 1; f--) {
    const row = run.map[f - 1];
    const here = run.floor === f;
    const types = row.map((n) => NODE_META[n.type].icon).join(' ');
    dots.push(`<div style="font-size:${here ? 17 : 12}px;opacity:${f < run.floor ? .32 : 1};${here ? 'background:rgba(255,183,3,.22);border-radius:8px;padding:1px 5px' : ''}"
      title="Floor ${f}">${f === 15 ? '🐙' : types}</div>`);
  }
  const high = combat.tide === 'high';
  return `<aside class="panel route-rail">
    <h4>ROUTE</h4>${dots.join('')}
    <div class="tide-gauge ${combat.tide}">
      <div class="tide-word">${high ? '🌊 HIGH TIDE' : '🏖️ LOW TIDE'}</div>
      <div class="tide-note">${high ? 'Tide cards surge. Flips next turn.' : 'Ember cards dig in. Flips next turn.'}</div>
    </div>
  </aside>`;
}

function foeHtml(combat, foe, targetable) {
  const dead = foe.hp <= 0;
  const intent = foe.intent;
  const hostile = intent && intent.atk;
  return `<div class="foe ${dead ? 'dead' : ''} ${targetable && !dead ? 'targetable' : ''}"
      data-foe="${foe.uid}" ${targetable && !dead ? `data-action="target" data-idx="${foe.uid}"` : ''}>
    ${dead ? '<span class="intent calm">🌊 taken by the sea</span>' : `
    <span class="intent ${hostile ? '' : 'calm'}" title="Next move: ${esc(intent.label)}">${esc(intentText(combat, foe))}</span>
    <span class="intent-label">${esc(intent.label.toUpperCase())}</span>`}
    ${foeArt(foe, foe.boss ? 140 : foe.elite ? 138 : 120)}
    <div class="foe-name">${foe.elite ? '<span class="elite-tag">★ ELITE ★</span>' : ''}${esc(foe.name)}</div>
    <div class="foe-hp"><div class="bar"><div style="width:${Math.max(0, (foe.hp / foe.maxHp) * 100)}%"></div></div>
      <div class="nums">❤️ ${foe.hp}/${foe.maxHp}${foe.block > 0 ? ` · 🛡️ ${foe.block}` : ''}</div></div>
    ${statusChips(foe)}
  </div>`;
}

export function combatScreen(run, combat, selectedIdx) {
  const p = combat.player;
  const targeting = selectedIdx !== null && selectedIdx !== undefined;
  const mid = (combat.hand.length - 1) / 2;
  const hand = combat.hand.map((entry, i) => {
    const c = resolveCard(entry);
    const playable = !combat.over && c.cost <= combat.energy;
    const rot = (i - mid) * 2.4;
    const lift = Math.abs(i - mid) * 5;
    return cardHtml(entry, {
      playable, selected: i === selectedIdx, action: 'card', idx: i,
      keyHint: i + 1, style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${i + 1}`,
    });
  }).join('');
  const powers = [];
  if (combat.powers.wardTurn) powers.push(`🧥 Ward/turn ${combat.powers.wardTurn}`);
  if (combat.powers.brineOnHit) powers.push(`💧 Brine on hit ${combat.powers.brineOnHit}`);
  if (combat.powers.choir) powers.push(`🎶 Choir ${combat.powers.choir}`);
  if (combat.powers.lamp) powers.push(`🗼 Draw +${combat.powers.lamp}`);
  if (combat.powers.storm) powers.push(`⛈️ Storm ${combat.powers.storm}`);
  const log = combat.log.slice(-2).map((l) => `<div>${esc(l)}</div>`).join('');
  return `<div class="combat">
    ${routeRail(run, combat)}
    <div class="arena">
      <div class="foe-row">${combat.foes.map((f) => foeHtml(combat, f, targeting)).join('')}</div>
      <div class="prompt-line">${combat.over ? '' : targeting
        ? `🎯 Choose a target for ${esc(resolveCard(combat.hand[selectedIdx]).name)} — or press Esc`
        : `Turn ${combat.turn} · ${combat.tide === 'high' ? '🌊 High Tide' : '🏖️ Low Tide'} · click a card (keys 1–9), E ends the turn`}</div>
      <div class="keeper-zone">
        <div class="keeper-card" data-foe="player">
          ${keeperArt(60)}
          <div class="foe-name">The Keeper</div>
          <div class="nums" style="font-weight:800">❤️ ${p.hp}/${p.maxHp}${p.block > 0 ? ` · 🛡️ ${p.block}` : ''}</div>
          ${statusChips(p, true)}
        </div>
        <div class="combat-log">${powers.length ? `<div>✨ ${powers.join(' · ')}</div>` : ''}${log}</div>
      </div>
      <div class="hand-zone">
        <div>
          <div class="energy-orb" title="Energy">${combat.energy}/${combat.maxEnergy}</div>
          <div class="pile clickable" data-action="view-draw" title="View draw pile">
            <div class="pile-box">${combat.drawPile.length}</div>🂠 DRAW</div>
        </div>
        <div class="hand">${hand || '<div style="color:var(--ink-dim);font-size:17px;padding-bottom:80px">Hand empty — end the turn.</div>'}</div>
        <div>
          <button class="btn end-turn" data-action="end-turn" ${combat.over ? 'disabled' : ''}>End Turn ⏭</button>
          <div class="pile clickable" data-action="view-discard" title="View discard pile" style="margin-top:8px">
            <div class="pile-box">${combat.discardPile.length}</div>🗑 DISCARD${combat.exhaustPile.length ? ` · ✦ ${combat.exhaustPile.length}` : ''}</div>
        </div>
      </div>
    </div>
  </div>`;
}

export function rewardScreen(run, reward, kind) {
  const chips = [`<span class="reward-chip">🪙 +${reward.gold} gold</span>`];
  if (reward.relic) chips.push(`<span class="reward-chip" title="${esc(RELICS[reward.relic].text)}">${RELICS[reward.relic].icon} ${esc(RELICS[reward.relic].name)}</span>`);
  if (reward.flask) chips.push(`<span class="reward-chip">${FLASKS[reward.flask].icon} ${esc(FLASKS[reward.flask].name)}</span>`);
  return `<section class="screen center-screen">
    <div class="event-icon">${kind === 'elite' ? '👑' : '🌅'}</div>
    <h2>${kind === 'elite' ? 'Elite Silenced' : 'The Way Is Clear'}</h2>
    <div class="reward-chips">${chips.join('')}</div>
    <p class="lede">The sea gives up its salvage. <b>Add one card to your deck</b> — or skip,
      because a lean deck draws its best cards more often.</p>
    <div class="draft-row">${reward.cards.map((entry, i) =>
      cardHtml(entry, { action: 'draft', idx: i, playable: true })).join('')}</div>
    <button class="btn secondary" data-action="skip-draft">Skip — keep the deck lean</button>
  </section>`;
}

export function shopScreen(run, shop) {
  const items = shop.cards.map((item, i) => `
    <div class="shop-item ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.entry, { action: item.sold ? null : 'buy-card', idx: i, playable: run.gold >= item.price })}
      <div class="price">🪙 ${item.price}${item.sold ? ' · SOLD' : ''}</div>
    </div>`).join('');
  const relic = shop.relic ? `<div class="shop-item ${shop.relic.sold ? 'sold' : ''}">
      <button class="choice" data-action="buy-relic" style="width:190px;text-align:center" ${shop.relic.sold ? 'disabled' : ''}>
        <span style="font-size:44px">${RELICS[shop.relic.id].icon}</span>
        <b>${esc(RELICS[shop.relic.id].name)}</b><span>${esc(RELICS[shop.relic.id].text)}</span></button>
      <div class="price">🪙 ${shop.relic.price}</div></div>` : '';
  const flask = `<div class="shop-item ${shop.flask.sold ? 'sold' : ''}">
      <button class="choice" data-action="buy-flask" style="width:170px;text-align:center" ${shop.flask.sold ? 'disabled' : ''}>
        <span style="font-size:44px">${FLASKS[shop.flask.id].icon}</span>
        <b>${esc(FLASKS[shop.flask.id].name)}</b><span>${esc(FLASKS[shop.flask.id].text)}</span></button>
      <div class="price">🪙 ${shop.flask.price}</div></div>`;
  return `<section class="screen center-screen" style="justify-content:flex-start;padding-top:8px">
    <h2 style="font-size:34px">🪙 The Wreckmonger’s Stall</h2>
    <p class="lede">“Everything washed up honest, keeper.” You hold <b>🪙 ${run.gold}</b>. Click to buy.</p>
    <div class="shop-grid">${items}${relic}${flask}</div>
    <div style="display:flex;gap:12px">
      <button class="btn secondary" data-action="remove-card" ${shop.removed || run.gold < shop.removePrice ? 'disabled' : ''}>
        ✂️ Remove a card — 🪙 ${shop.removePrice}</button>
      <button class="btn" data-action="leave">Leave the stall →</button>
    </div>
  </section>`;
}

export function eventScreen(run, event, resultMsg) {
  if (resultMsg) {
    return `<section class="screen center-screen">
      <div class="event-icon">${event.icon}</div><h2>${esc(event.title)}</h2>
      <p class="lede">${esc(resultMsg)}</p>
      <button class="btn" data-action="leave">Walk on →</button></section>`;
  }
  return `<section class="screen center-screen">
    <div class="event-icon">${event.icon}</div><h2>${esc(event.title)}</h2>
    <p class="lede">${esc(event.text)}</p>
    <div class="choice-list">${event.choices.map((ch, i) => `
      <button class="choice" data-action="event-choice" data-idx="${i}"><b>${esc(ch.label)}</b><span>${esc(ch.detail)}</span></button>`).join('')}
    </div></section>`;
}

export function restScreen(run) {
  const healAmt = Math.round(run.maxHp * (run.relics.includes('kelpRope') ? 0.4 : 0.3));
  const upgradable = run.deck.some((e) => !e.up);
  return `<section class="screen center-screen">
    <div class="event-icon">🔥</div><h2>A Dry Ledge</h2>
    <p class="lede">For once, the stone is above the waterline. The lantern steadies.
      You are at <b>❤️ ${run.hp}/${run.maxHp}</b> on floor ${run.floor}.</p>
    <div class="choice-list">
      <button class="choice" data-action="rest-heal"><b>🛌 Rest</b><span>Heal ${healAmt} HP (${run.relics.includes('kelpRope') ? '40' : '30'}% of max).</span></button>
      <button class="choice" data-action="rest-upgrade" ${upgradable ? '' : 'disabled'}><b>🔨 Sharpen</b>
        <span>Upgrade a card in your deck — bigger numbers, same cost.</span></button>
    </div></section>`;
}

export function treasureScreen(run, relicId, gold) {
  return `<section class="screen center-screen">
    <div class="event-icon">🧰</div><h2>A Drowned Strongbox</h2>
    <p class="lede">The lock gives to the harpoon, as locks do.</p>
    <div class="reward-chips">
      <span class="reward-chip">🪙 +${gold} gold</span>
      ${relicId ? `<span class="reward-chip" title="${esc(RELICS[relicId].text)}">${RELICS[relicId].icon} ${esc(RELICS[relicId].name)} — ${esc(RELICS[relicId].text)}</span>` : ''}
    </div>
    <button class="btn" data-action="leave">Take it and walk on →</button></section>`;
}

export function endScreen(run, won) {
  return `<section class="screen center-screen">
    <div class="big-keeper">${won ? keeperArt(190) : '<div class="event-icon">🌊</div>'}</div>
    <h2>${won ? '🌅 The Choir Is Silent' : 'The Sea Keeps the Keeper'}</h2>
    <p class="lede">${won
      ? 'Vesskar sinks beneath a causeway that is, for the first time in a century, only wet. You light the lamp. Ships you will never see turn for home.'
      : `The water closes over floor ${run.floor}. Somewhere above, a lantern goes out — and the next keeper is already lacing their boots.`}</p>
    <div class="end-stats">
      <span><b>${run.floor}/15</b>floors crossed</span>
      <span><b>${run.kills}</b>foes silenced</span>
      <span><b>${run.deck.length}</b>cards in deck</span>
      <span><b>${run.relics.length}</b>relics carried</span>
      <span><b>🪙 ${run.gold}</b>gold held</span>
    </div>
    <div style="display:flex;gap:14px">
      <button class="btn" data-action="restart">🗼 Cross Again (new seed)</button>
      <button class="btn secondary" data-action="restart-same">↻ Same seed: ${esc(run.seed)}</button>
    </div></section>`;
}

export function deckOverlay(title, entries, { action = null, hint = '' } = {}) {
  const sorted = entries.map((entry, i) => ({ entry, i }))
    .sort((a, b) => resolveCard(a.entry).cost - resolveCard(b.entry).cost ||
      resolveCard(a.entry).name.localeCompare(resolveCard(b.entry).name));
  return `<div class="overlay"><div class="panel sheet">
    <h2>${esc(title)} <span style="font-size:17px;color:var(--ink-dim)">(${entries.length} cards)</span></h2>
    ${hint ? `<p>${hint}</p>` : ''}
    <div class="deck-grid">${sorted.map(({ entry, i }) =>
      cardHtml(entry, action ? { action, idx: i, playable: true } : {})).join('') ||
      '<p>Empty.</p>'}</div>
    <div style="margin-top:18px"><button class="btn secondary" data-action="close-overlay">Close (Esc)</button></div>
  </div></div>`;
}

export function helpOverlay() {
  return `<div class="overlay"><div class="panel sheet">
    <h2>🗼 How to cross</h2>
    <p><b>The run.</b> 15 floors of branching causeway. Click a glowing node to travel.
      Fights pay gold and a choice of 3 cards; elites also pay a relic; the floor-15 boss,
      <b>Vesskar</b>, ends the run one way or the other. Death is permanent — start again, wiser.</p>
    <p><b>Combat.</b> Each turn: <b>3 Energy</b>, draw <b>5 cards</b>. Click a card to play it
      (attack cards then ask for a target when several enemies stand). <b>End Turn</b> (E) hands
      over: enemies act on the <b>intent</b> printed above them — read it before you spend.</p>
    <p><b>The Tide.</b> It flips every turn. Cards marked <b>High Tide</b> surge on high water;
      <b>Low Tide</b> cards dig in when the flats show. The gauge sits left of the arena.</p>
    <div class="glossary">
      <p><b>🛡️ Ward</b> — block; absorbs damage, fades next turn.</p>
      <p><b>💪 Might</b> — +damage on every hit you deal.</p>
      <p><b>🎯 Torn</b> — takes 50% more damage.</p>
      <p><b>🌫️ Dim</b> — deals 25% less damage.</p>
      <p><b>💧 Brine</b> — loses that much HP each turn, then fades.</p>
      <p><b>✦ Exhaust</b> — gone for the rest of the fight.</p>
    </div>
    <p><b>Keys.</b> 1–9 play cards · E end turn · Esc cancel/close · H help · M mute.
      Click the draw/discard piles to inspect them; click a flask in the top bar to drink it.</p>
    <button class="btn secondary" data-action="close-overlay">Back to the causeway (Esc)</button>
  </div></div>`;
}

export { livingFoes };
