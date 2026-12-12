// Enemies of the drowned causeway. Each foe is data: a body (hp, art kind),
// and a move table the combat engine draws intents from. Moves: atk (dmg x
// hits), block, buff (might/ward), debuff (torn/dim/brine on the keeper),
// summon, heal. `once` moves fire a single time; `noRepeat` bars back-to-back.

export const FOES = {
  gull:      { name: 'Knife Gull', kind: 'gull', hue: 200, hp: [24, 30], moves: [
                 { id: 'peck', label: 'Peck', w: 3, atk: 5 },
                 { id: 'dive', label: 'Dive', w: 2, atk: 4, hits: 2 },
                 { id: 'screech', label: 'Screech', w: 1, debuff: { dim: 1 } } ] },
  crab:      { name: 'Cinder Crab', kind: 'crab', hue: 18, hp: [34, 42], moves: [
                 { id: 'snap', label: 'Snap', w: 3, atk: 7 },
                 { id: 'shell', label: 'Shell Up', w: 2, block: 9 },
                 { id: 'ember', label: 'Ember Spit', w: 1, atk: 4, debuff: { brine: 2 } } ] },
  eel:       { name: 'Lantern Eel', kind: 'eel', hue: 160, hp: [28, 36], moves: [
                 { id: 'lash', label: 'Lash', w: 3, atk: 6 },
                 { id: 'glow', label: 'False Light', w: 2, debuff: { torn: 1 } },
                 { id: 'coil', label: 'Coil', w: 1, buff: { might: 2 } } ] },
  wreck:     { name: 'Wreck Revenant', kind: 'wreck', hue: 260, hp: [40, 48], moves: [
                 { id: 'timber', label: 'Timber Swing', w: 3, atk: 9 },
                 { id: 'nails', label: 'Nail Rain', w: 2, atk: 3, hits: 3 },
                 { id: 'mend', label: 'Re-nail', w: 1, block: 8, heal: 4 } ] },
  jelly:     { name: 'Choir Jelly', kind: 'jelly', hue: 310, hp: [30, 38], moves: [
                 { id: 'sting', label: 'Sting', w: 3, atk: 5, debuff: { brine: 2 } },
                 { id: 'hum', label: 'Hum', w: 2, buff: { might: 1 }, block: 5 },
                 { id: 'pulse', label: 'Pulse', w: 1, atk: 11 } ] },
  keeper:    { name: 'Ash Keeper', kind: 'keeper', hue: 32, hp: [46, 56], moves: [
                 { id: 'rake', label: 'Ash Rake', w: 3, atk: 10 },
                 { id: 'stoke', label: 'Stoke', w: 2, buff: { might: 2 } },
                 { id: 'smoke', label: 'Smoke Veil', w: 1, block: 10, debuff: { dim: 1 } } ] },
  siren:     { name: 'Silt Siren', kind: 'siren', hue: 185, hp: [38, 46], moves: [
                 { id: 'song', label: 'Silt Song', w: 2, debuff: { torn: 2 } },
                 { id: 'claw', label: 'Claw', w: 3, atk: 8 },
                 { id: 'wave', label: 'Wave', w: 2, atk: 6, hits: 2 } ] },
  barnacle:  { name: 'Barnacle Knight', kind: 'knight', hue: 95, hp: [52, 62], moves: [
                 { id: 'lance', label: 'Coral Lance', w: 3, atk: 11 },
                 { id: 'aegis', label: 'Barnacle Aegis', w: 2, block: 13 },
                 { id: 'charge', label: 'Charge', w: 1, atk: 16, noRepeat: true } ] },
  // ---- elites ----
  admiral:   { name: 'The Sunken Admiral', kind: 'admiral', hue: 225, hp: [82, 94], elite: true, moves: [
                 { id: 'broadside', label: 'Broadside', w: 3, atk: 7, hits: 2 },
                 { id: 'orders', label: 'Last Orders', w: 2, buff: { might: 2 }, block: 8 },
                 { id: 'ram', label: 'Ram', w: 2, atk: 15, noRepeat: true },
                 { id: 'call', label: 'Call the Crew', w: 1, summon: 'gull', once: true } ] },
  mother:    { name: 'Mother of Eels', kind: 'mother', hue: 140, hp: [76, 88], elite: true, moves: [
                 { id: 'bite', label: 'Bite', w: 3, atk: 10 },
                 { id: 'spawn', label: 'Spawn', w: 2, summon: 'eel' },
                 { id: 'flood', label: 'Flood', w: 2, atk: 8, debuff: { brine: 3 } } ] },
  pyre:      { name: 'The Pyre Saint', kind: 'pyre', hue: 8, hp: [80, 92], elite: true, moves: [
                 { id: 'brand', label: 'Brand', w: 3, atk: 11 },
                 { id: 'immolate', label: 'Immolate', w: 2, atk: 6, hits: 3 },
                 { id: 'sermon', label: 'Sermon', w: 1, buff: { might: 3 }, debuff: { torn: 1 } } ] },
  // ---- boss ----
  leviathan: { name: 'VESSKAR, THE DROWNED CHOIR', kind: 'boss', hue: 275, hp: [160, 160], boss: true, moves: [
                 { id: 'hymn', label: 'First Hymn', w: 2, debuff: { torn: 2 }, block: 12 },
                 { id: 'maw', label: 'Maw', w: 3, atk: 14 },
                 { id: 'chorus', label: 'Chorus', w: 2, atk: 6, hits: 3 },
                 { id: 'swell', label: 'Swell', w: 2, buff: { might: 1 }, heal: 6 },
                 { id: 'finale', label: 'Finale', w: 1, atk: 20, noRepeat: true } ] },
};

// Encounter tables by act (floor thirds). Each entry is a list of foe ids.
export const ENCOUNTERS = [
  [['gull'], ['crab'], ['gull', 'gull'], ['eel'], ['jelly'], ['crab', 'gull']],
  [['wreck'], ['siren'], ['keeper'], ['jelly', 'eel'], ['crab', 'crab'], ['siren', 'gull']],
  [['barnacle'], ['keeper', 'jelly'], ['wreck', 'siren'], ['barnacle', 'eel'], ['keeper', 'keeper']],
];
export const ELITES = ['admiral', 'mother', 'pyre'];

export function actOf(floor) { return floor <= 5 ? 0 : floor <= 10 ? 1 : 2; }

export function makeFoe(rng, id, floor) {
  const def = FOES[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.028;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * (def.boss ? 1 : scale));
  return {
    id, name: def.name, kind: def.kind, hue: def.hue,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0,
    might: 0, torn: 0, dim: 0, brine: 0,
    intent: null, lastMove: null, usedOnce: new Set(),
    dmgScale: 1 + Math.max(0, floor - 1) * 0.018,
  };
}

export function pickEncounter(rng, floor) {
  return rng.pick(ENCOUNTERS[actOf(floor)]).slice();
}
