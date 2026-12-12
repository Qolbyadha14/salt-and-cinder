# Salt & Cinder — a tidebound roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qolbyadha14/salt-and-cinder/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qolbyadha14/salt-and-cinder/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for [make.fun](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600) —
"Make the best roguelike deckbuilder game", free entry, $100 shared by the top 50.

You are the last keeper of a drowned causeway. Cross 15 floors of flooded
chapels and wreck-strewn flats, build your deck card by card, ride the
turning Tide — and silence Vesskar, the Drowned Choir, who sings from the
floor-15 deep.

## The game

- **Ride the Tide.** The Tide flips every turn, and the gauge never lies:
  High Tide cards surge on high water, Low Tide cards dig in when the flats
  show. One rare card flips the sea around. Plan two turns ahead.
- **Read the intent.** Every enemy prints its next move above its head —
  damage, block, buffs, summons. Spend 3 Energy and a 5-card hand to answer
  it: block the rake, burn the jelly, or race the clock.
- **A deck that becomes yours.** 37 cards across attacks, skills and powers —
  Brine that eats from inside, Ward that swings back, a Choir that punishes
  every tide-turn. Draft 1 of 3 after every fight, upgrade at rests, remove
  the dead weight at the Wreckmonger's stall. Skipping is a strategy.
- **Choose the road.** A branching 15-floor map: fights, elites guarding
  14 relics, mystery rooms with real prices, shops, rests, strongboxes —
  and a guaranteed last rest before Vesskar. The map is the strategy.
- **One life, seeded runs.** Death is permanent; the same seed rebuilds the
  same causeway, so a run can be shared and re-crossed. A full crossing
  takes about 15–25 minutes.
- **Feel.** Cards fan, lift and snap; damage numbers land; the sea swells
  under a synthesised WebAudio soundscape (M mutes). Mouse, or keys 1–9
  with E to end the turn. H opens the full glossary.

## Controls

| Input | Action |
| --- | --- |
| Click a glowing node | Travel the causeway |
| Click a card (or keys 1–9) | Play it; click an enemy to target |
| E / End Turn button | End your turn |
| Click a flask (top bar) | Drink it mid-fight |
| Click draw / discard piles | Inspect them |
| H help · M mute · Esc cancel | — |

## Run it

Static files, no build step, no network: serve `game/` with any static
server, or

```sh
node serve.ts        # http://localhost:8080
```

`main.ts` (Node 22, standard library only) hands the game in: it copies
`game/` and `screenshots/` to `/output` and writes `dossier.json` with the
kit's vendored `vendor/makefun-game.ts`. Locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

A seed rebuilds the same run (`?seed=your-seed`); screenshots are staged
from real play with `?shot=cover|map|boss|reward`.

## Layout

- `game/src/cards.js` — the 37-card pool, printed text generated from effects
- `game/src/combat.js` — pure combat rules: tide, statuses, intents, events
- `game/src/run.js` — the 15-floor branching map, rewards, shops, events
- `game/src/foes.js` · `relics.js` — enemies, elites, boss; relics and flasks
- `game/src/render.js` — every screen as HTML from state
- `game/src/main.js` — boot and state machine · `input` via clicks and keys
- `game/src/art.js` · `audio.js` · `random.js` · `shots.js` — SVG creatures,
  synthesised sound, seeded RNG, staged screenshot states
- `main.ts` — the hand-in; `vendor/makefun-game.ts` — the kit library, unchanged

MIT licensed. Original idea, art, names and sounds.
