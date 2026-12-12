// Foes of the Shallows and the Deep. Each foe is data: a body, a set of
// moves it can telegraph, and a simple rule for picking the next one.
// Intents are always shown before they land, so a turn is a planning
// puzzle rather than a guess.
//
// Move kinds the engine understands:
//   strike  hit the keeper for `amount`, `times` times
//   guard   gain `amount` Shelter
//   swell   gain `amount` Might (its strikes grow)
//   curse   apply `amount` Dimmed to the keeper (keeper hits softer)
//   douse   remove the keeper's Shelter, then strike for `amount`
//   mend    heal `amount` HP
//   charge  do nothing this turn; next turn is forced to `then`

export const FOES = {
  gull: {
    name: 'Knife Gull', hp: [20, 26], hue: 200, shape: 'gull',
    blurb: 'It wants your hardtack and your eyes, in that order.',
    moves: [
      { kind: 'strike', amount: 5, times: 2, weight: 3, label: 'Peck Peck' },
      { kind: 'strike', amount: 8, weight: 2, label: 'Dive' },
      { kind: 'guard', amount: 6, weight: 1, label: 'Ruffle' },
    ],
  },
  crab: {
    name: 'Ledger Crab', hp: [29, 36], hue: 16, shape: 'crab',
    blurb: 'Every debt on this coast is tallied somewhere under its shell.',
    moves: [
      { kind: 'strike', amount: 7, weight: 3, label: 'Snap' },
      { kind: 'guard', amount: 10, weight: 2, label: 'Shell Up' },
      { kind: 'swell', amount: 2, weight: 1, label: 'Sharpen' },
    ],
  },
  jelly: {
    name: 'Pale Jelly', hp: [22, 28], hue: 285, shape: 'jelly',
    blurb: 'It drifts where the current files its paperwork.',
    moves: [
      { kind: 'strike', amount: 6, weight: 2, label: 'Sting' },
      { kind: 'curse', amount: 1, weight: 2, label: 'Numb Haze' },
      { kind: 'mend', amount: 7, weight: 1, label: 'Regrow' },
    ],
  },
  eel: {
    name: 'Copper Eel', hp: [26, 32], hue: 38, shape: 'eel',
    blurb: 'Sparks run down its spine like a struck match.',
    moves: [
      { kind: 'strike', amount: 4, times: 3, weight: 3, label: 'Arc Coil' },
      { kind: 'strike', amount: 10, weight: 2, label: 'Lunge' },
    ],
  },
  wreck: {
    name: 'Wreck Revenant', hp: [39, 47], hue: 215, shape: 'wreck',
    blurb: 'A drowned hull that still remembers its route home.',
    moves: [
      { kind: 'strike', amount: 10, weight: 3, label: 'Keel Slam' },
      { kind: 'douse', amount: 6, weight: 1, label: 'Swamp' },
      { kind: 'guard', amount: 12, weight: 1, label: 'Ballast' },
    ],
  },
  siren: {
    name: 'Choir Siren', hp: [33, 41], hue: 318, shape: 'siren',
    blurb: 'She sings the names of keepers who stopped listening.',
    moves: [
      { kind: 'curse', amount: 2, weight: 2, label: 'Lullaby' },
      { kind: 'strike', amount: 9, weight: 3, label: 'High Note' },
      { kind: 'swell', amount: 2, weight: 1, label: 'Crescendo' },
    ],
  },
  urchin: {
    name: 'Iron Urchin', hp: [35, 43], hue: 250, shape: 'urchin',
    blurb: 'A mine that grew opinions about passing ships.',
    moves: [
      { kind: 'guard', amount: 14, weight: 2, label: 'Bristle' },
      { kind: 'strike', amount: 6, times: 2, weight: 3, label: 'Spine Volley' },
    ],
  },
  lanternfish: {
    name: 'False Lantern', hp: [42, 50], hue: 55, shape: 'angler',
    blurb: 'It mimics your light to lead ships onto the rocks.',
    moves: [
      { kind: 'strike', amount: 11, weight: 3, label: 'Jaw Trap' },
      { kind: 'curse', amount: 1, weight: 1, label: 'False Dawn' },
      { kind: 'charge', then: { kind: 'strike', amount: 19, label: 'Devour' }, weight: 1, label: 'Gathering Dark' },
    ],
  },
  // ---- elites ------------------------------------------------------------
  kraken: {
    name: 'Young Kraken', hp: [74, 86], hue: 265, shape: 'kraken', elite: true,
    blurb: 'Young, for a kraken. The chart marks this water in red ink.',
    moves: [
      { kind: 'strike', amount: 6, times: 3, weight: 3, label: 'Three Arms' },
      { kind: 'douse', amount: 8, weight: 2, label: 'Drag Under' },
      { kind: 'swell', amount: 2, weight: 1, label: 'Ink and Fury' },
    ],
  },
  admiral: {
    name: 'The Sunken Admiral', hp: [68, 80], hue: 190, shape: 'admiral', elite: true,
    blurb: 'He still inspects the fleet. The fleet is the sea floor.',
    moves: [
      { kind: 'strike', amount: 14, weight: 3, label: 'Broadside' },
      { kind: 'guard', amount: 16, weight: 1, label: 'Form Line' },
      { kind: 'curse', amount: 2, weight: 2, label: 'Orders in Fog' },
    ],
  },
  // ---- bosses ------------------------------------------------------------
  bell: {
    name: 'The Drowned Bell', hp: [102, 102], hue: 45, shape: 'bell', boss: true,
    blurb: 'It tolls for ships that have not sunk yet.',
    moves: [
      { kind: 'strike', amount: 12, weight: 3, label: 'Toll' },
      { kind: 'strike', amount: 5, times: 3, weight: 2, label: 'Peal' },
      { kind: 'charge', then: { kind: 'strike', amount: 20, label: 'Funeral Toll' }, weight: 1, label: 'Drawing Breath' },
      { kind: 'guard', amount: 18, weight: 1, label: 'Bronze Skin' },
    ],
  },
  heart: {
    name: 'Heart of the Maelstrom', hp: [146, 146], hue: 205, shape: 'heart', boss: true,
    blurb: 'Every current on the chart bends toward this slow, wet drum.',
    moves: [
      { kind: 'strike', amount: 15, weight: 3, label: 'Surge' },
      { kind: 'douse', amount: 10, weight: 2, label: 'Swallow Light' },
      { kind: 'swell', amount: 3, weight: 1, label: 'Deepening' },
      { kind: 'charge', then: { kind: 'strike', amount: 33, label: 'The Ninth Wave' }, weight: 1, label: 'The Sea Holds Still' },
    ],
  },
};

export const ACT_FOES = {
  1: { normal: ['gull', 'crab', 'jelly', 'eel'], elite: ['kraken'], boss: 'bell' },
  2: { normal: ['wreck', 'siren', 'urchin', 'lanternfish', 'eel', 'crab'], elite: ['admiral', 'kraken'], boss: 'heart' },
};

export function pickEncounter(rng, act, kind, floor) {
  const table = ACT_FOES[act] || ACT_FOES[2];
  if (kind === 'boss') return [table.boss];
  if (kind === 'elite') return [table.elite[Math.floor(rng() * table.elite.length)]];
  const roll = rng();
  const count = floor < 3 ? 1 : roll < 0.58 ? 1 : roll < 0.94 ? 2 : 3;
  const group = [];
  for (let i = 0; i < count; i++) {
    group.push(table.normal[Math.floor(rng() * table.normal.length)]);
  }
  return group;
}

export function intentText(move, foe = null) {
  if (!move) return '';
  const might = foe ? foe.might : 0;
  switch (move.kind) {
    case 'strike': {
      const each = move.amount + might;
      return move.times > 1 ? `${each} x ${move.times}` : `${each}`;
    }
    case 'guard': return `Shelter ${move.amount}`;
    case 'swell': return `Might +${move.amount}`;
    case 'curse': return `Dimmed ${move.amount}`;
    case 'douse': return `Douse + ${move.amount + might}`;
    case 'mend': return `Heal ${move.amount}`;
    case 'charge': return move.then ? `Charging ${move.then.amount + might}!` : 'Charging!';
    default: return move.label;
  }
}

export function intentIcon(move) {
  if (!move) return '?';
  return { strike: 'sword', guard: 'shield', swell: 'swell', curse: 'moon',
           douse: 'wave', mend: 'cross', charge: 'bell' }[move.kind] || 'sword';
}
