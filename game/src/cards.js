// Card pool for Tidebound Ledger. Every card is plain data; the engine in
// engine.js interprets the `ops` list, so a new card is a new row here and
// never a new branch in the combat code.
//
// Op vocabulary (amounts are read after upgrades are folded in):
//   hit        deal amount damage to the chosen foe, `times` times
//   hitAll     deal amount damage to every foe
//   shelter    gain amount Shelter (block that lasts until your next turn)
//   draw       draw amount cards
//   oil        gain amount Lantern Oil (energy) this turn
//   soak       apply amount Soaked (takes 50% more damage) to the chosen foe
//   soakAll    apply amount Soaked to every foe
//   dim        apply amount Dimmed (deals 25% less damage) to the chosen foe
//   ember      apply amount Ember (burns for that much at its turn start)
//   might      gain amount Might (every hit you deal gains that much)
//   barnacles  gain amount Barnacles (attackers take that much back)
//   mend       heal amount HP
//   salvage    gain amount gold
//   discardDraw discard your hand, then draw amount cards
//   nextOil    gain amount extra Oil at the start of next turn
//   shelterPerCard gain amount Shelter for each card in hand
//   hitPerEmber deal damage equal to amount times the foe's Ember
//
// `spent: true` means the card leaves the fight when played (exhaust).
// `power: true` means it stays lit for the rest of the fight.

export const CARD_POOL = [
  // ---- starter kit -------------------------------------------------------
  { id: 'breaker', name: 'Breaker Strike', cost: 1, kind: 'attack', rarity: 'starter', hue: 205,
    text: 'Deal 6 damage.', upText: 'Deal 9 damage.',
    ops: [{ op: 'hit', amount: 6 }], up: [{ op: 'hit', amount: 9 }] },
  { id: 'canvas', name: 'Canvas Guard', cost: 1, kind: 'skill', rarity: 'starter', hue: 150,
    text: 'Gain 5 Shelter.', upText: 'Gain 8 Shelter.',
    ops: [{ op: 'shelter', amount: 5 }], up: [{ op: 'shelter', amount: 8 }] },
  { id: 'flare', name: 'Flare Shot', cost: 2, kind: 'attack', rarity: 'starter', hue: 28,
    text: 'Deal 9 damage. Apply 1 Dimmed.', upText: 'Deal 12 damage. Apply 2 Dimmed.',
    ops: [{ op: 'hit', amount: 9 }, { op: 'dim', amount: 1 }],
    up: [{ op: 'hit', amount: 12 }, { op: 'dim', amount: 2 }] },
  { id: 'tidecall', name: 'Tidecall', cost: 1, kind: 'skill', rarity: 'starter', hue: 190,
    text: 'Apply 2 Soaked.', upText: 'Apply 3 Soaked. Draw 1 card.',
    ops: [{ op: 'soak', amount: 2 }],
    up: [{ op: 'soak', amount: 3 }, { op: 'draw', amount: 1 }] },

  // ---- commons -----------------------------------------------------------
  { id: 'gullwing', name: 'Gullwing Slash', cost: 1, kind: 'attack', rarity: 'common', hue: 200,
    text: 'Deal 4 damage twice.', upText: 'Deal 6 damage twice.',
    ops: [{ op: 'hit', amount: 4, times: 2 }], up: [{ op: 'hit', amount: 6, times: 2 }] },
  { id: 'harpoon', name: 'Harpoon Line', cost: 1, kind: 'attack', rarity: 'common', hue: 215,
    text: 'Deal 7 damage. Draw 1 card.', upText: 'Deal 10 damage. Draw 1 card.',
    ops: [{ op: 'hit', amount: 7 }, { op: 'draw', amount: 1 }],
    up: [{ op: 'hit', amount: 10 }, { op: 'draw', amount: 1 }] },
  { id: 'reefwall', name: 'Reef Wall', cost: 1, kind: 'skill', rarity: 'common', hue: 160,
    text: 'Gain 7 Shelter.', upText: 'Gain 10 Shelter.',
    ops: [{ op: 'shelter', amount: 7 }], up: [{ op: 'shelter', amount: 10 }] },
  { id: 'saltspray', name: 'Salt Spray', cost: 1, kind: 'attack', rarity: 'common', hue: 185,
    text: 'Deal 4 damage to ALL foes.', upText: 'Deal 6 damage to ALL foes.',
    ops: [{ op: 'hitAll', amount: 4 }], up: [{ op: 'hitAll', amount: 6 }] },
  { id: 'kindling', name: 'Kindling', cost: 0, kind: 'attack', rarity: 'common', hue: 18,
    text: 'Apply 3 Ember.', upText: 'Apply 5 Ember.',
    ops: [{ op: 'ember', amount: 3 }], up: [{ op: 'ember', amount: 5 }] },
  { id: 'oilrag', name: 'Oiled Rag', cost: 0, kind: 'skill', rarity: 'common', hue: 45,
    text: 'Gain 1 Oil. Spent.', upText: 'Gain 2 Oil. Spent.',
    ops: [{ op: 'oil', amount: 1 }], up: [{ op: 'oil', amount: 2 }], spent: true },
  { id: 'logbook', name: 'Logbook Page', cost: 1, kind: 'skill', rarity: 'common', hue: 265,
    text: 'Draw 2 cards.', upText: 'Draw 3 cards.',
    ops: [{ op: 'draw', amount: 2 }], up: [{ op: 'draw', amount: 3 }] },
  { id: 'anchor', name: 'Drop Anchor', cost: 2, kind: 'attack', rarity: 'common', hue: 220,
    text: 'Deal 13 damage.', upText: 'Deal 18 damage.',
    ops: [{ op: 'hit', amount: 13 }], up: [{ op: 'hit', amount: 18 }] },
  { id: 'foghorn', name: 'Foghorn Blast', cost: 1, kind: 'skill', rarity: 'common', hue: 175,
    text: 'Apply 1 Dimmed to ALL foes. Gain 4 Shelter.',
    upText: 'Apply 2 Dimmed to ALL foes. Gain 6 Shelter.',
    ops: [{ op: 'dimAll', amount: 1 }, { op: 'shelter', amount: 4 }],
    up: [{ op: 'dimAll', amount: 2 }, { op: 'shelter', amount: 6 }] },
  { id: 'driftwood', name: 'Driftwood Club', cost: 1, kind: 'attack', rarity: 'common', hue: 95,
    text: 'Deal 8 damage. Spent.', upText: 'Deal 12 damage. Spent.',
    ops: [{ op: 'hit', amount: 8 }], up: [{ op: 'hit', amount: 12 }], spent: true },
  { id: 'netmending', name: 'Net Mending', cost: 1, kind: 'skill', rarity: 'common', hue: 140,
    text: 'Gain 5 Shelter. Draw 1 card.', upText: 'Gain 7 Shelter. Draw 1 card.',
    ops: [{ op: 'shelter', amount: 5 }, { op: 'draw', amount: 1 }],
    up: [{ op: 'shelter', amount: 7 }, { op: 'draw', amount: 1 }] },
  { id: 'undertow', name: 'Undertow', cost: 1, kind: 'attack', rarity: 'common', hue: 195,
    text: 'Deal 5 damage. Apply 1 Soaked.', upText: 'Deal 7 damage. Apply 2 Soaked.',
    ops: [{ op: 'hit', amount: 5 }, { op: 'soak', amount: 1 }],
    up: [{ op: 'hit', amount: 7 }, { op: 'soak', amount: 2 }] },

  // ---- uncommons ---------------------------------------------------------
  { id: 'stormlantern', name: 'Storm Lantern', cost: 1, kind: 'power', rarity: 'uncommon', hue: 40,
    text: 'Gain 1 Might.', upText: 'Gain 2 Might.',
    ops: [{ op: 'might', amount: 1 }], up: [{ op: 'might', amount: 2 }], power: true },
  { id: 'barnaclecoat', name: 'Barnacle Coat', cost: 1, kind: 'power', rarity: 'uncommon', hue: 130,
    text: 'Gain 3 Barnacles.', upText: 'Gain 5 Barnacles.',
    ops: [{ op: 'barnacles', amount: 3 }], up: [{ op: 'barnacles', amount: 5 }], power: true },
  { id: 'maelstrom', name: 'Maelstrom', cost: 2, kind: 'attack', rarity: 'uncommon', hue: 210,
    text: 'Deal 8 damage to ALL foes. Apply 1 Soaked to ALL foes.',
    upText: 'Deal 11 damage to ALL foes. Apply 2 Soaked to ALL foes.',
    ops: [{ op: 'hitAll', amount: 8 }, { op: 'soakAll', amount: 1 }],
    up: [{ op: 'hitAll', amount: 11 }, { op: 'soakAll', amount: 2 }] },
  { id: 'secondwind', name: 'Second Wind', cost: 1, kind: 'skill', rarity: 'uncommon', hue: 155,
    text: 'Discard your hand. Draw 5 cards.', upText: 'Discard your hand. Draw 6 cards.',
    ops: [{ op: 'discardDraw', amount: 5 }], up: [{ op: 'discardDraw', amount: 6 }] },
  { id: 'phosphor', name: 'Phosphor Wake', cost: 1, kind: 'attack', rarity: 'uncommon', hue: 120,
    text: 'Deal 3 damage. Apply 4 Ember.', upText: 'Deal 5 damage. Apply 6 Ember.',
    ops: [{ op: 'hit', amount: 3 }, { op: 'ember', amount: 4 }],
    up: [{ op: 'hit', amount: 5 }, { op: 'ember', amount: 6 }] },
  { id: 'keeperstance', name: "Keeper's Stance", cost: 2, kind: 'skill', rarity: 'uncommon', hue: 165,
    text: 'Gain 11 Shelter. Gain 1 Oil next turn.',
    upText: 'Gain 14 Shelter. Gain 1 Oil next turn.',
    ops: [{ op: 'shelter', amount: 11 }, { op: 'nextOil', amount: 1 }],
    up: [{ op: 'shelter', amount: 14 }, { op: 'nextOil', amount: 1 }] },
  { id: 'riptide', name: 'Riptide', cost: 0, kind: 'attack', rarity: 'uncommon', hue: 188,
    text: 'Deal 5 damage. Draw 1 card. Spent.', upText: 'Deal 8 damage. Draw 1 card. Spent.',
    ops: [{ op: 'hit', amount: 5 }, { op: 'draw', amount: 1 }],
    up: [{ op: 'hit', amount: 8 }, { op: 'draw', amount: 1 }], spent: true },
  { id: 'salvager', name: 'Salvage Dive', cost: 1, kind: 'skill', rarity: 'uncommon', hue: 52,
    text: 'Gain 4 Shelter. Gain 12 gold.', upText: 'Gain 6 Shelter. Gain 18 gold.',
    ops: [{ op: 'shelter', amount: 4 }, { op: 'salvage', amount: 12 }],
    up: [{ op: 'shelter', amount: 6 }, { op: 'salvage', amount: 18 }] },
  { id: 'glassbuoy', name: 'Glass Buoy', cost: 1, kind: 'skill', rarity: 'uncommon', hue: 172,
    text: 'Gain 3 Shelter for each card in your hand.',
    upText: 'Gain 4 Shelter for each card in your hand.',
    ops: [{ op: 'shelterPerCard', amount: 3 }], up: [{ op: 'shelterPerCard', amount: 4 }] },
  { id: 'widowbell', name: "Widow's Bell", cost: 2, kind: 'attack', rarity: 'uncommon', hue: 280,
    text: 'Deal damage equal to 3 times the foe\'s Ember.',
    upText: 'Deal damage equal to 4 times the foe\'s Ember.',
    ops: [{ op: 'hitPerEmber', amount: 3 }], up: [{ op: 'hitPerEmber', amount: 4 }] },
  { id: 'hardtack', name: 'Hardtack', cost: 1, kind: 'skill', rarity: 'uncommon', hue: 35,
    text: 'Heal 6 HP. Spent.', upText: 'Heal 10 HP. Spent.',
    ops: [{ op: 'mend', amount: 6 }], up: [{ op: 'mend', amount: 10 }], spent: true },
  { id: 'crosscurrent', name: 'Crosscurrent', cost: 1, kind: 'attack', rarity: 'uncommon', hue: 202,
    text: 'Deal 6 damage. Gain 1 Oil.', upText: 'Deal 9 damage. Gain 1 Oil.',
    ops: [{ op: 'hit', amount: 6 }, { op: 'oil', amount: 1 }],
    up: [{ op: 'hit', amount: 9 }, { op: 'oil', amount: 1 }] },

  // ---- rares -------------------------------------------------------------
  { id: 'firstlight', name: 'First Light', cost: 3, kind: 'attack', rarity: 'rare', hue: 48,
    text: 'Deal 24 damage. Apply 2 Soaked.', upText: 'Deal 32 damage. Apply 3 Soaked.',
    ops: [{ op: 'hit', amount: 24 }, { op: 'soak', amount: 2 }],
    up: [{ op: 'hit', amount: 32 }, { op: 'soak', amount: 3 }] },
  { id: 'leviathan', name: 'Leviathan Wake', cost: 3, kind: 'attack', rarity: 'rare', hue: 225,
    text: 'Deal 16 damage to ALL foes.', upText: 'Deal 22 damage to ALL foes.',
    ops: [{ op: 'hitAll', amount: 16 }], up: [{ op: 'hitAll', amount: 22 }] },
  { id: 'everburning', name: 'Everburning Wick', cost: 2, kind: 'power', rarity: 'rare', hue: 22,
    text: 'Gain 2 Might. Gain 2 Barnacles.', upText: 'Gain 3 Might. Gain 3 Barnacles.',
    ops: [{ op: 'might', amount: 2 }, { op: 'barnacles', amount: 2 }],
    up: [{ op: 'might', amount: 3 }, { op: 'barnacles', amount: 3 }], power: true },
  { id: 'stillwater', name: 'Still Water', cost: 2, kind: 'skill', rarity: 'rare', hue: 178,
    text: 'Gain 16 Shelter. Draw 2 cards.', upText: 'Gain 20 Shelter. Draw 2 cards.',
    ops: [{ op: 'shelter', amount: 16 }, { op: 'draw', amount: 2 }],
    up: [{ op: 'shelter', amount: 20 }, { op: 'draw', amount: 2 }] },
  { id: 'dawnchorus', name: 'Dawn Chorus', cost: 1, kind: 'skill', rarity: 'rare', hue: 58,
    text: 'Gain 2 Oil. Draw 2 cards. Spent.', upText: 'Gain 2 Oil. Draw 3 cards. Spent.',
    ops: [{ op: 'oil', amount: 2 }, { op: 'draw', amount: 2 }],
    up: [{ op: 'oil', amount: 2 }, { op: 'draw', amount: 3 }], spent: true },
  { id: 'siren', name: "Siren's Ledger", cost: 2, kind: 'skill', rarity: 'rare', hue: 300,
    text: 'Apply 3 Soaked and 2 Dimmed to ALL foes.',
    upText: 'Apply 4 Soaked and 3 Dimmed to ALL foes.',
    ops: [{ op: 'soakAll', amount: 3 }, { op: 'dimAll', amount: 2 }],
    up: [{ op: 'soakAll', amount: 4 }, { op: 'dimAll', amount: 3 }] },
  { id: 'tidalengine', name: 'Tidal Engine', cost: 2, kind: 'power', rarity: 'rare', hue: 168,
    text: 'Gain 1 Oil at the start of each turn.', upText: 'Gain 1 Oil and draw 1 extra card each turn.',
    ops: [{ op: 'engineOil', amount: 1 }],
    up: [{ op: 'engineOil', amount: 1 }, { op: 'engineDraw', amount: 1 }], power: true },
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

export function starterDeckIds() {
  return [
    'breaker', 'breaker', 'breaker', 'breaker', 'breaker',
    'canvas', 'canvas', 'canvas', 'canvas',
    'flare', 'tidecall', 'logbook',
  ];
}

export function cardView(card) {
  const base = CARD_BY_ID[card.id];
  const up = card.upgraded;
  return {
    ...base,
    uid: card.uid,
    upgraded: up,
    name: base.name + (up ? '+' : ''),
    text: up ? base.upText : base.text,
    ops: up ? base.up : base.ops,
  };
}

export function needsTarget(view) {
  return view.ops.some((o) => ['hit', 'soak', 'dim', 'ember', 'hitPerEmber'].includes(o.op));
}

export function rewardChoices(rng, act, count = 3) {
  const pool = CARD_POOL.filter((c) => c.rarity !== 'starter');
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng();
    const rarity = roll < 0.06 + act * 0.03 ? 'rare' : roll < 0.38 ? 'uncommon' : 'common';
    const tier = pool.filter((c) => c.rarity === rarity && !picks.includes(c.id));
    if (!tier.length) continue;
    picks.push(tier[Math.floor(rng() * tier.length)].id);
  }
  return picks;
}

export function shopPrice(cardId, rng) {
  const rarity = CARD_BY_ID[cardId].rarity;
  const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 75 : 45;
  return Math.round(base * (0.9 + rng() * 0.25));
}
