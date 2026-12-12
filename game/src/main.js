// Tidebound Ledger: run state, input and screen flow. Combat rules live
// in engine.js, rendering in screens.js; this file wires them together
// and owns persistence (meta progress + a resumable run in localStorage).

import { starterDeckIds, rewardChoices, shopPrice, cardView, needsTarget } from './cards.js';
import { pickEncounter } from './foes.js';
import { makeChart, reachableFrom, makeRng, seedFromText } from './chart.js';
import { RELICS, FLASKS, EVENTS, unownedRelics } from './relics.js';
import {
  freshCard, setUidFloor, startFight, beginTurn, playCard, endTurn,
  applyOps, healKeeper, checkFightEnd, drawCards,
} from './engine.js';
import {
  topBar, titleScreen, mapScreen, combatScreen, rewardScreen,
  shopScreen, restScreen, eventScreen, endScreen, deckModal,
} from './screens.js';
import { sfx, startAmbience, setMuted } from './audio.js';

const app = document.getElementById('app');
const META_KEY = 'tidebound-meta';
const SAVE_KEY = 'tidebound-save';

let meta = loadMeta();
let run = null;
let rng = makeRng(1);
let screen = 'title';
let fight = null;
let reward = null;
let shop = null;
let rest = null;
let event = null;
let eventResult = null;
let pendingScreen = null;
let modal = null;
let ui = { selectedUid: null, selectedFlask: null, log: [] };
let fightNode = null;

function loadMeta() {
  try {
    return { runs: 0, wins: 0, best: 0, stormUnlocked: 0, muted: false,
             ...JSON.parse(localStorage.getItem(META_KEY) || '{}') };
  } catch { return { runs: 0, wins: 0, best: 0, stormUnlocked: 0, muted: false }; }
}
function saveMeta() { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch { /* private mode */ } }

function newRun(seedText, storm) {
  const seed = seedFromText(seedText);
  rng = makeRng(seed);
  run = {
    seedText, seed, storm, act: 1,
    hp: 80, maxHp: 80, gold: 99,
    deck: starterDeckIds().map((id) => freshCard(id)),
    relics: [], flasks: ['tonic'],
    chart: null, currentNodeId: null,
    stats: { fights: 0, elites: 0, drafted: 0, gold: 0, events: 0 },
    removals: 0,
  };
  run.chart = makeChart(rng, 1);
  meta.runs += 1;
  saveMeta();
  screen = 'map';
  fight = null;
  saveRun();
  render();
}

function saveRun() {
  if (!run || screen === 'end') { localStorage.removeItem(SAVE_KEY); return; }
  if (screen !== 'map') return; // checkpoint is the map before a node
  const snapshot = {
    run: { ...run, chart: run.chart },
    rngState: rng.state(),
    screen: 'map',
    uidFloor: Math.max(...run.deck.map((c) => c.uid), 1) + 1,
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot)); } catch { /* full disk, sail on */ }
}

function loadSaved() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    const r = saved && saved.run;
    const valid = r && Array.isArray(r.deck) && Array.isArray(r.relics) &&
      r.chart && Array.isArray(r.chart.floors) && r.chart.nodes &&
      typeof r.hp === 'number' && typeof r.gold === 'number';
    if (!valid) { localStorage.removeItem(SAVE_KEY); return null; }
    return saved;
  } catch { return null; }
}

function continueRun() {
  const saved = loadSaved();
  if (!saved) return;
  run = saved.run;
  rng = makeRng(run.seed);
  rng.restore(saved.rngState);
  setUidFloor(saved.uidFloor || 1000);
  screen = 'map';
  render();
}

function scoreOf() {
  return run.stats.fights * 40 + run.stats.elites * 120 + run.stats.gold +
    run.deck.length * 5 + (run.act - 1) * 400 + Math.max(0, run.hp) * 2 +
    run.storm * 250;
}

function render() {
  setMuted(meta.muted);
  let body = '';
  if (screen === 'title') body = titleScreen(meta, !!loadSaved());
  else if (screen === 'map') body = mapScreen(run, reachableFrom(run.chart, run.currentNodeId));
  else if (screen === 'combat') body = combatScreen(run, fight, ui);
  else if (screen === 'reward') body = rewardScreen(run, reward);
  else if (screen === 'shop') body = shopScreen(run, shop);
  else if (screen === 'rest') body = restScreen(run, rest);
  else if (screen === 'event') body = eventScreen(run, event, eventResult);
  else if (screen === 'end') body = endScreen(run, run.hp > 0 && run.wonRun, scoreOf());
  app.innerHTML = (screen === 'title' ? '' : topBar(run, meta)) + body +
    (modal ? deckModal(modal.title, modal.cards) : '');
}

function logLine(text) {
  ui.log.push(text);
  if (ui.log.length > 30) ui.log.shift();
}

function floatText(target, text, cls) {
  const layer = document.getElementById(target === 'keeper' ? 'float-keeper' : `float-${target}`);
  if (!layer) return;
  const el = document.createElement('span');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${38 + Math.random() * 24}%`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

function playEvents(events) {
  for (const event of events) {
    switch (event.type) {
      case 'damage':
        floatText(event.foeIndex, event.blocked && !event.amount ? 'blocked' : `-${event.amount}`, 'dmg');
        if (event.amount > 0) sfx.hit(); else sfx.blocked();
        logLine(`${event.foe} takes ${event.amount}${event.blocked ? ` (${event.blocked} sheltered)` : ''}.`);
        break;
      case 'keeperDamage':
        floatText('keeper', event.amount ? `-${event.amount}` : 'blocked', 'hurt');
        if (event.amount > 0) sfx.hurt(); else sfx.blocked();
        logLine(`${event.foe} hits you for ${event.amount}.`);
        break;
      case 'emberTick':
        floatText(event.foeIndex, `-${event.amount} ember`, 'ember');
        logLine(`${event.foe} burns for ${event.amount}.`);
        break;
      case 'foeDown': logLine(`${event.foe} goes under.`); sfx.bell(); break;
      case 'foeMove': logLine(`${event.foe}: ${event.label}.`); break;
      case 'heal': floatText('keeper', `+${event.amount}`, 'heal'); sfx.heal(); break;
      case 'gold': logLine(`Salvaged ${event.amount} gold.`); sfx.coin(); break;
      case 'status': logLine(`${event.foe} gains ${event.amount} ${event.status}.`); break;
      case 'secondBell': logLine('The Second Bell tolls: you refuse to sink.'); sfx.bell(); break;
      case 'drawOnKill': break;
      case 'refused': logLine(event.why + '.'); sfx.refuse(); break;
      default: break;
    }
  }
  const logEl = document.getElementById('combat-log');
  if (logEl) logEl.innerHTML = ui.log.slice(-4).map((line) =>
    `<p>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('');
  const kills = run.relics.includes('widowcoin')
    ? events.filter((e) => e.type === 'foeDown').length : 0;
  if (kills && fight && !fight.over) {
    drawCards(fight, kills, rng, []);
    logLine('The Widow\'s Coin glints: draw a card.');
    render();
  }
}

function travel(nodeId) {
  const node = run.chart.nodes[nodeId];
  if (!node) return;
  node.visited = true;
  run.currentNodeId = nodeId;
  fightNode = node;
  startAmbience();
  if (node.kind === 'fight' || node.kind === 'elite' || node.kind === 'boss') {
    const foes = pickEncounter(rng, run.act, node.kind, node.floor);
    fight = startFight(run, foes, rng);
    ui = { selectedUid: null, selectedFlask: null, log: [] };
    const events = [];
    beginTurn(run, fight, rng, events);
    screen = 'combat';
    logLine(node.kind === 'boss' ? 'The water holds its breath.' : 'Hostile water ahead.');
    if (node.kind === 'boss') sfx.bell();
  } else if (node.kind === 'shop') {
    shop = makeShop();
    screen = 'shop';
  } else if (node.kind === 'rest') {
    rest = { mode: 'choose' };
    screen = 'rest';
  } else {
    event = EVENTS[Math.floor(rng() * EVENTS.length)];
    eventResult = null;
    screen = 'event';
  }
  saveRun();
  render();
}

function makeShop() {
  const ids = rewardChoices(rng, run.act, 5);
  const relicPool = unownedRelics(run.relics);
  const relic = relicPool.length ? relicPool[Math.floor(rng() * relicPool.length)] : null;
  return {
    cards: ids.map((id) => ({ id, price: shopPrice(id, rng), sold: false })),
    relic: relic ? relic.id : null,
    relicPrice: relic ? relic.price : 0,
    relicSold: false,
    flasks: [0, 1].map(() => {
      const flask = FLASKS[Math.floor(rng() * FLASKS.length)];
      return { id: flask.id, price: flask.price, sold: false };
    }),
    removalPrice: 75 + run.removals * 25,
    removalUsed: false,
    removing: false,
  };
}

function grantRelic(id) {
  if (!id || run.relics.includes(id)) return null;
  run.relics.push(id);
  if (id === 'saltpouch') { run.maxHp += 6; run.hp = Math.min(run.maxHp, run.hp + 10); }
  return id;
}

function randomRelic() {
  const pool = unownedRelics(run.relics);
  if (!pool.length) return null;
  return grantRelic(pool[Math.floor(rng() * pool.length)].id);
}

function afterFight() {
  const node = fightNode;
  run.stats.fights += 1;
  if (node.kind === 'elite') run.stats.elites += 1;
  run.hp = Math.min(run.maxHp, run.hp + 3 + (run.relics.includes('gullfeather') ? 3 : 0));
  let gold = node.kind === 'boss' ? 90 : node.kind === 'elite' ? 55 + Math.floor(rng() * 30)
    : 18 + Math.floor(rng() * 18) + run.act * 4;
  if (run.relics.includes('tidecoin')) gold = Math.round(gold * 1.25);
  run.gold += gold;
  run.stats.gold += gold;
  let relic = null;
  if (node.kind === 'elite' || node.kind === 'boss') relic = randomRelic();
  let flask = null;
  if (run.flasks.length < 2 && rng() < 0.35) {
    flask = FLASKS[Math.floor(rng() * FLASKS.length)].id;
    run.flasks.push(flask);
  }
  const choices = rewardChoices(rng, run.act, run.relics.includes('deepchart') ? 4 : 3);
  reward = { gold, choices, relic, flask, boss: node.kind === 'boss' };
  screen = 'reward';
  sfx.victory();
}

function finishReward() {
  reward = null;
  if (fightNode && fightNode.kind === 'boss') {
    if (run.act === 1) {
      run.act = 2;
      run.chart = makeChart(rng, 2);
      run.currentNodeId = null;
      run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
      screen = 'map';
      logLine('Act II: the Deep. The light must go further.');
    } else {
      run.wonRun = true;
      endRun(true);
      return;
    }
  } else {
    screen = 'map';
  }
  saveRun();
  render();
}

function endRun(won) {
  screen = 'end';
  if (won) {
    meta.wins += 1;
    meta.stormUnlocked = Math.max(meta.stormUnlocked, Math.min(3, run.storm + 1));
    sfx.victory();
  } else {
    sfx.defeat();
  }
  meta.best = Math.max(meta.best, scoreOf());
  saveMeta();
  localStorage.removeItem(SAVE_KEY);
  render();
}

function selectCard(uid) {
  if (!fight || fight.over) return;
  const card = fight.hand.find((c) => c.uid === uid);
  if (!card) return;
  const view = cardView(card);
  if (view.cost > fight.oil) { ui.selectedUid = null; logLine('Not enough Oil.'); sfx.refuse(); render(); return; }
  ui.selectedFlask = null;
  if (needsTarget(view)) {
    ui.selectedUid = ui.selectedUid === uid ? null : uid;
    sfx.select();
    render();
  } else {
    ui.selectedUid = null;
    const events = playCard(run, fight, uid, null, rng);
    sfx.card();
    render();
    playEvents(events);
    settleFight();
  }
}

function targetFoe(index) {
  if (screen !== 'combat' || fight.over) return;
  if (!fight.foes[index] || fight.foes[index].hp <= 0) {
    logLine('That foe is already under. Choose another.');
    sfx.refuse();
    render();
    return;
  }
  if (ui.selectedUid != null) {
    const uid = ui.selectedUid;
    ui.selectedUid = null;
    const events = playCard(run, fight, uid, index, rng);
    sfx.card();
    render();
    playEvents(events);
    settleFight();
  } else if (ui.selectedFlask != null) {
    useFlask(ui.selectedFlask, index);
  }
}

function useFlask(index, targetIndex = null) {
  if (!fight || fight.over) return;
  if (targetIndex != null && (!fight.foes[targetIndex] || fight.foes[targetIndex].hp <= 0)) return;
  const id = run.flasks[index];
  if (!id) return;
  const flask = FLASKS.find((f) => f.id === id);
  if (flask.target && targetIndex == null) {
    ui.selectedFlask = ui.selectedFlask === index ? null : index;
    ui.selectedUid = null;
    render();
    return;
  }
  run.flasks.splice(index, 1);
  ui.selectedFlask = null;
  const events = [{ type: 'played', name: flask.name, kind: 'skill' }];
  applyOps(run, fight, flask.ops, targetIndex, rng, events);
  checkFightEnd(run, fight, rng, events);
  sfx.card();
  render();
  playEvents(events);
  settleFight();
}

function settleFight() {
  if (!fight || !fight.over || fight.settled) return;
  fight.settled = true;
  const settledFight = fight;
  setTimeout(() => {
    if (fight !== settledFight) return;
    if (fight.won) afterFight();
    else { run.wonRun = false; endRun(false); return; }
    saveRun();
    render();
  }, 650);
}

function applyEventEffects(effects) {
  const notes = [];
  for (const effect of effects) {
    if (effect.gold) { run.gold = Math.max(0, run.gold + effect.gold); notes.push(`${effect.gold > 0 ? '+' : ''}${effect.gold} gold`); }
    if (effect.hp) { run.hp += effect.hp; notes.push(`${effect.hp} HP`); }
    if (effect.heal) { const healed = healKeeper(run, effect.heal, []); notes.push(`healed ${healed}`); }
    if (effect.maxHp) { run.maxHp += effect.maxHp; notes.push(`max HP +${effect.maxHp}`); }
    if (effect.relic) { const id = randomRelic(); if (id) notes.push('a relic'); }
    if (effect.flask && run.flasks.length < 2) {
      run.flasks.push(FLASKS[Math.floor(rng() * FLASKS.length)].id);
      notes.push('a flask');
    }
    if (effect.upgradeRandom) {
      const plain = run.deck.filter((c) => !c.upgraded);
      for (let i = 0; i < effect.upgradeRandom && plain.length; i++) {
        plain.splice(Math.floor(rng() * plain.length), 1)[0].upgraded = true;
      }
      notes.push('cards honed');
    }
    if (effect.cardChoice) {
      reward = { gold: 0, choices: rewardChoices(rng, run.act, 3), relic: null, flask: null, boss: false };
      fightNode = { kind: 'event' };
      pendingScreen = 'reward';
    }
    if (effect.removeCard) {
      shop = { cards: [], relic: null, relicSold: true, flasks: [], removalPrice: 0,
               removalUsed: false, removing: true, freeRemoval: true };
      pendingScreen = 'shop';
    }
  }
  return notes;
}

const actions = {
  'new-run': () => {
    const seedInput = document.getElementById('seed-input');
    const stormSelect = document.getElementById('storm-select');
    const seedText = seedInput && seedInput.value.trim()
      ? seedInput.value.trim()
      : `tide-${Math.floor(Math.random() * 99999)}`;
    newRun(seedText, stormSelect ? Number(stormSelect.value) : 0);
    startAmbience();
  },
  'daily-run': () => {
    const today = new Date();
    newRun(`daily-${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`, 0);
    startAmbience();
  },
  'continue-run': () => { continueRun(); startAmbience(); },
  'to-title': () => { screen = 'title'; render(); },
  'toggle-mute': () => { meta.muted = !meta.muted; saveMeta(); render(); },
  'travel': (arg) => travel(arg),
  'select-card': (arg) => selectCard(Number(arg)),
  'target-foe': (arg) => targetFoe(Number(arg)),
  'use-flask': (arg) => useFlask(Number(arg)),
  'end-turn': () => {
    if (screen !== 'combat' || fight.over) return;
    ui.selectedUid = null;
    ui.selectedFlask = null;
    const events = endTurn(run, fight, rng);
    sfx.turn();
    render();
    playEvents(events);
    settleFight();
  },
  'take-card': (arg) => {
    run.deck.push(freshCard(arg));
    run.stats.drafted += 1;
    sfx.card();
    finishReward();
  },
  'skip-card': () => finishReward(),
  'buy-card': (arg) => {
    const item = shop.cards[Number(arg)];
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(freshCard(item.id));
    run.stats.drafted += 1;
    sfx.coin();
    saveRun(); render();
  },
  'buy-relic': () => {
    if (!shop.relic || shop.relicSold || run.gold < shop.relicPrice) return;
    run.gold -= shop.relicPrice;
    grantRelic(shop.relic);
    shop.relicSold = true;
    sfx.coin();
    saveRun(); render();
  },
  'buy-flask': (arg) => {
    const item = shop.flasks[Number(arg)];
    if (!item || item.sold || run.gold < item.price || run.flasks.length >= 2) return;
    run.gold -= item.price;
    item.sold = true;
    run.flasks.push(item.id);
    sfx.coin();
    saveRun(); render();
  },
  'buy-removal': () => {
    if (shop.removalUsed || run.gold < shop.removalPrice) return;
    shop.removing = true;
    render();
  },
  'cancel-removal': () => { shop.removing = false; render(); },
  'confirm-removal': (arg) => {
    const uid = Number(arg);
    if (!shop.removing || shop.removalUsed) return;
    if (!run.deck.some((c) => c.uid === uid)) return;
    if (run.deck.length <= 5) { shop.removing = false; render(); return; }
    if (!shop.freeRemoval) {
      if (run.gold < shop.removalPrice) return;
      run.gold -= shop.removalPrice;
      run.removals += 1;
    }
    run.deck = run.deck.filter((c) => c.uid !== uid);
    shop.removing = false;
    shop.removalUsed = true;
    sfx.bell();
    if (shop.freeRemoval) { screen = 'map'; }
    saveRun(); render();
  },
  'leave-shop': () => { screen = 'map'; saveRun(); render(); },
  'rest-heal': () => {
    healKeeper(run, Math.round(run.maxHp * 0.3), []);
    sfx.heal();
    screen = 'map';
    saveRun(); render();
  },
  'rest-upgrade': () => { rest.mode = 'upgrade'; render(); },
  'confirm-upgrade': (arg) => {
    const card = run.deck.find((c) => c.uid === Number(arg));
    if (card) card.upgraded = true;
    sfx.victory();
    screen = 'map';
    saveRun(); render();
  },
  'event-choice': (arg) => {
    const choice = event.choices[Number(arg)];
    run.stats.events += 1;
    let notes = [];
    if (choice.odds != null) {
      const won = rng() < choice.odds;
      eventResult = won ? choice.win : choice.lose;
      notes = applyEventEffects(won ? choice.effects : choice.loseEffects || []);
    } else {
      eventResult = choice.result;
      notes = applyEventEffects(choice.effects);
    }
    if (notes.length) eventResult += ` (${notes.join(', ')})`;
    if (run.hp <= 0) { run.wonRun = false; endRun(false); return; }
    render();
  },
  'event-done': () => {
    screen = pendingScreen || 'map';
    pendingScreen = null;
    saveRun(); render();
  },
  'view-deck': () => {
    modal = { title: 'Your ledger (deck)', cards: [...run.deck].sort((a, b) => cardView(a).name.localeCompare(cardView(b).name)) };
    render();
  },
  'view-pile': (arg) => {
    if (!fight) return;
    modal = arg === 'draw'
      ? { title: 'Draw pile (order hidden)', cards: [...fight.drawPile].sort((a, b) => cardView(a).name.localeCompare(cardView(b).name)) }
      : { title: 'Discard pile', cards: fight.discard };
    render();
  },
  'close-modal': () => { modal = null; render(); },
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  if (el.classList.contains('modal-backdrop') && event.target !== el) return;
  const action = actions[el.dataset.action];
  if (action) action(el.dataset.arg, el);
});

document.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.key === 'Escape') {
    modal = null; ui.selectedUid = null; ui.selectedFlask = null; render(); return;
  }
  const foeEl = event.target.closest ? event.target.closest('.foe') : null;
  if (foeEl && (event.key === 'Enter' || event.key === ' ') &&
      (ui.selectedUid != null || ui.selectedFlask != null)) {
    event.preventDefault();
    targetFoe(Number(foeEl.dataset.arg));
    return;
  }
  if (screen !== 'combat' || modal) {
    if ((event.key === 'd' || event.key === 'D') && run && screen !== 'title') actions['view-deck']();
    return;
  }
  if (event.key === 'e' || event.key === 'E' || event.key === ' ') {
    event.preventDefault();
    actions['end-turn']();
  } else if (event.key === 'd' || event.key === 'D') {
    actions['view-deck']();
  } else {
    const n = event.key === '0' ? 10 : Number(event.key);
    if (n >= 1 && n <= fight.hand.length) selectCard(fight.hand[n - 1].uid);
  }
});

// Staged states for screenshots: real game states reached through the
// same code paths a player uses, seeded so the renders are stable.
function stageShot(kind) {
  newRun('ledger-cover', 0);
  meta.runs -= 1;
  if (kind === 'map') {
    run.relics = ['brasskey', 'seaglass'];
    run.gold = 164;
    const first = run.chart.floors[0][0];
    first.visited = true;
    run.currentNodeId = first.id;
    screen = 'map';
  } else if (kind === 'reward') {
    run.relics = ['emberbox', 'tidecoin'];
    run.gold = 212;
    reward = { gold: 64, choices: ['maelstrom', 'stormlantern', 'firstlight'],
               relic: 'stormglass', flask: 'powder', boss: false };
    grantRelic('stormglass');
    screen = 'reward';
  } else if (kind === 'boss') {
    run.act = 1;
    run.hp = 58;
    run.relics = ['brasskey', 'ironkeel', 'emberbox', 'widowcoin'];
    run.deck.push(freshCard('maelstrom'), freshCard('stormlantern', true), freshCard('gullwing'));
    fightNode = { kind: 'boss', floor: 11 };
    fight = startFight(run, ['bell'], rng);
    ui = { selectedUid: null, selectedFlask: null, log: ['The Drowned Bell draws breath.', 'Soaked foes take 50% more damage.'] };
    const events = [];
    beginTurn(run, fight, rng, events);
    fight.foes[0].soaked = 2;
    fight.foes[0].ember = 4;
    fight.foes[0].hp = 112;
    screen = 'combat';
  } else {
    // cover: a mid-fight moment with two foes, intents up, hand fanned
    run.hp = 61;
    run.gold = 137;
    run.relics = ['brasskey', 'seaglass', 'emberbox'];
    run.deck.push(freshCard('gullwing'), freshCard('maelstrom'), freshCard('kindling'));
    fightNode = { kind: 'fight', floor: 4 };
    fight = startFight(run, ['crab', 'jelly'], rng);
    ui = { selectedUid: null, selectedFlask: null,
           log: ['Ledger Crab: Snap.', 'You played Tidecall.'] };
    const events = [];
    beginTurn(run, fight, rng, events);
    fight.foes[0].soaked = 2;
    fight.foes[0].hp = 29;
    fight.foes[1].ember = 3;
    fight.shelter = 5;
    screen = 'combat';
  }
  render();
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(params.get('shot'));
else render();
