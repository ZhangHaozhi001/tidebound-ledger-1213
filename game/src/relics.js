// Relics, flasks and chart events. Relic hooks are named flags the engine
// checks at fixed moments (fight start, turn start, card played, kill),
// which keeps every relic a data row instead of a special case.

export const RELICS = [
  { id: 'brasskey', name: 'Brass Winding Key', icon: 'key', price: 160,
    text: 'Gain 1 Oil on the first turn of each fight.', hook: 'firstTurnOil' },
  { id: 'seaglass', name: 'Sea-Glass Lens', icon: 'lens', price: 140,
    text: 'Draw 1 extra card on the first turn of each fight.', hook: 'firstTurnDraw' },
  { id: 'ironkeel', name: 'Iron Keel', icon: 'anchor', price: 150,
    text: 'Start each fight with 8 Shelter.', hook: 'startShelter' },
  { id: 'emberbox', name: 'Ember Box', icon: 'flame', price: 170,
    text: 'The first attack you play each turn applies 2 Ember.', hook: 'emberOnAttack' },
  { id: 'tidecoin', name: 'Tide Coin', icon: 'coin', price: 130,
    text: 'Gain 25% more gold from fights.', hook: 'goldBonus' },
  { id: 'gullfeather', name: 'Gull Feather', icon: 'feather', price: 145,
    text: 'Heal 3 HP after each fight.', hook: 'healAfterFight' },
  { id: 'deepchart', name: 'Deep Chart', icon: 'chart', price: 155,
    text: 'Card rewards offer 4 choices instead of 3.', hook: 'extraReward' },
  { id: 'stormglass', name: 'Storm Glass', icon: 'glass', price: 180,
    text: 'Start each fight with 1 Might.', hook: 'startMight' },
  { id: 'barnacleheart', name: 'Barnacle Heart', icon: 'heart', price: 165,
    text: 'Start each fight with 3 Barnacles.', hook: 'startBarnacles' },
  { id: 'oilskin', name: 'Oilskin Coat', icon: 'coat', price: 135,
    text: 'Gain 4 Shelter at the start of each turn.', hook: 'turnShelter' },
  { id: 'widowcoin', name: "Widow's Coin", icon: 'coin', price: 175,
    text: 'Whenever a foe dies, draw 1 card.', hook: 'drawOnKill' },
  { id: 'secondbell', name: 'Second Bell', icon: 'bell', price: 190,
    text: 'Once per fight, survive a killing blow at 1 HP.', hook: 'secondBell' },
  { id: 'lighthouseoil', name: 'Refined Lamp Oil', icon: 'lamp', price: 200,
    text: 'Gain 1 extra Oil every turn.', hook: 'extraOil' },
  { id: 'saltpouch', name: 'Salt Pouch', icon: 'pouch', price: 120,
    text: 'Heal 10 HP when you pick this up. Max HP +6.', hook: 'maxHp' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function unownedRelics(owned) {
  return RELICS.filter((r) => !owned.includes(r.id));
}

// Flasks are one-shot draughts carried in two belt loops.
export const FLASKS = [
  { id: 'emberflask', name: 'Ember Flask', icon: 'flame', price: 45,
    text: 'Apply 8 Ember to a foe.', target: true, ops: [{ op: 'ember', amount: 8 }] },
  { id: 'oilflask', name: 'Lamp Oil Flask', icon: 'lamp', price: 40,
    text: 'Gain 2 Oil.', target: false, ops: [{ op: 'oil', amount: 2 }] },
  { id: 'brineflask', name: 'Brine Flask', icon: 'wave', price: 40,
    text: 'Apply 3 Soaked to ALL foes.', target: false, ops: [{ op: 'soakAll', amount: 3 }] },
  { id: 'tonic', name: 'Keeper Tonic', icon: 'cross', price: 50,
    text: 'Heal 12 HP.', target: false, ops: [{ op: 'mend', amount: 12 }] },
  { id: 'inkflask', name: 'Squid Ink', icon: 'moon', price: 45,
    text: 'Apply 2 Dimmed to ALL foes.', target: false, ops: [{ op: 'dimAll', amount: 2 }] },
  { id: 'powder', name: 'Powder Keg', icon: 'burst', price: 55,
    text: 'Deal 14 damage to ALL foes.', target: false, ops: [{ op: 'hitAll', amount: 14 }] },
];

export const FLASK_BY_ID = Object.fromEntries(FLASKS.map((f) => [f.id, f]));

// Events are small two-or-three-way choices found on ? nodes. Each choice
// is a list of effects the run layer applies; `odds` choices roll openly.
export const EVENTS = [
  {
    id: 'wreckcache', title: 'The Wreck Cache',
    body: 'A tide pool holds a sailor\'s strongbox, green with age. Something inside knocks twice, politely.',
    choices: [
      { label: 'Pry it open', result: 'Coins, a flask, and a smell like low tide in a library.',
        effects: [{ gold: 70 }, { flask: 'random' }] },
      { label: 'Knock back, twice', result: 'A grateful ghost points at a chart tube wedged in the rocks.',
        effects: [{ relic: 'random' }] },
      { label: 'Leave it be', result: 'The knocking follows you for a while, then gives up.',
        effects: [{ heal: 6 }] },
    ],
  },
  {
    id: 'oldkeeper', title: 'The Previous Keeper',
    body: 'An old woman tends a fire that burns blue. "You keep the light now," she says. "Trade you a memory for a lesson."',
    choices: [
      { label: 'Trade a memory (lose 8 HP)', result: 'She teaches your hands a trick they will not forget.',
        effects: [{ hp: -8 }, { upgradeRandom: 2 }] },
      { label: 'Ask about the Bell', result: '"When it draws breath, hit it or hide. There is no third thing."',
        effects: [{ gold: 30 }] },
      { label: 'Share your hardtack', result: 'She laughs like a gull and mends your coat with sail thread.',
        effects: [{ heal: 14 }] },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of the Ninth Wave',
    body: 'Nine stones, nine bowls of seawater. The ninth bowl is always full, whatever the weather.',
    choices: [
      { label: 'Drink from the ninth bowl', result: 'It tastes of every storm you have ever survived.',
        effects: [{ maxHp: 7 }, { heal: 7 }] },
      { label: 'Leave an offering (50 gold)', result: 'The sea accepts, and the chart redraws itself kindly.',
        effects: [{ gold: -50 }, { relic: 'random' }] },
      { label: 'Walk on', result: 'The bowls ripple as you pass. Approval, probably.',
        effects: [] },
    ],
  },
  {
    id: 'gambler', title: 'The Gull Gambler',
    body: 'A gull in a tiny waistcoat deals cards with its beak. The stakes are written in chalk: double or nothing.',
    choices: [
      { label: 'Bet 60 gold', odds: 0.5, win: 'The gull bows. "Luck keeps the light," it says.',
        lose: 'The gull was palming a card under one wing. Obviously.',
        effects: [{ gold: 60 }], loseEffects: [{ gold: -60 }] },
      { label: 'Bet your blood instead', odds: 0.5, win: 'It pays in relics. Gulls hoard the strangest things.',
        lose: 'A peck, precisely placed. The gull keeps its winnings.',
        effects: [{ relic: 'random' }], loseEffects: [{ hp: -10 }] },
      { label: 'Decline politely', result: 'The gull shrugs with both wings and shuffles.',
        effects: [] },
    ],
  },
  {
    id: 'library', title: 'The Drowned Library',
    body: 'Shelves rise from black water. The books are dry. The librarian is a crab the size of a door.',
    choices: [
      { label: 'Read the tide tables', result: 'You memorise three currents you did not know existed.',
        effects: [{ cardChoice: true }] },
      { label: 'Ask to remove a page', result: 'The crab snips one card from your ledger with great ceremony.',
        effects: [{ removeCard: true }] },
      { label: 'Borrow quietly (steal)', odds: 0.6, win: 'You slip out with a brass key and no alarms.',
        lose: 'The crab was awake. The crab is always awake.',
        effects: [{ relic: 'random' }], loseEffects: [{ hp: -12 }] },
    ],
  },
  {
    id: 'beacon', title: 'A Second Light',
    body: 'Another lighthouse burns on an island that is not on your chart. Its keeper signals: S.O.S., or possibly S.O.U.P.',
    choices: [
      { label: 'Signal back and row over', result: 'It was soup. It was excellent soup.',
        effects: [{ heal: 18 }] },
      { label: 'Log it and sail on', result: 'Some lights are not yours to keep.',
        effects: [{ gold: 40 }] },
    ],
  },
];
