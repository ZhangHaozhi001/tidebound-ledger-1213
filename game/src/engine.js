// Combat engine. Zones are explicit lists (draw pile, hand, discard,
// spent, lit powers) and every card instance carries a unique uid, so a
// card can never be in two places at once. The engine emits an event
// list for every action; the screen layer turns those into animation,
// damage numbers and sound, and the simulator in tests/ reads the same
// events to verify whole runs headlessly.

import { CARD_BY_ID, cardView, needsTarget } from './cards.js';
import { FOES } from './foes.js';
import { shuffle } from './chart.js';

let uidCounter = 1;
export function freshCard(id, upgraded = false) {
  return { uid: uidCounter++, id, upgraded };
}
export function setUidFloor(value) {
  uidCounter = Math.max(uidCounter, value);
}

export function makeFoe(foeId, rng, act, storm) {
  const base = FOES[foeId];
  const span = base.hp[1] - base.hp[0];
  const actScale = base.elite && act === 1 ? 0.85 : 1;
  const hp = Math.round((base.hp[0] + Math.floor(rng() * (span + 1))) * (1 + storm * 0.08) * actScale);
  return {
    foeId, name: base.name, shape: base.shape, hue: base.hue,
    blurb: base.blurb, elite: !!base.elite, boss: !!base.boss,
    hp, maxHp: hp, shelter: 0, might: 0,
    soaked: 0, dimmed: 0, ember: 0,
    intent: null, forcedNext: null, lastKind: null,
    act,
  };
}

export function startFight(run, foeIds, rng) {
  const fight = {
    foes: foeIds.map((id) => makeFoe(id, rng, run.act, run.storm)),
    drawPile: shuffle(run.deck.map((c) => ({ ...c })), rng),
    hand: [], discard: [], spent: [], lit: [],
    oil: 0, maxOil: 3, turn: 0,
    shelter: 0, might: 0, barnacles: 0, dimmed: 0,
    nextOil: 0, engineOil: 0, engineDraw: 0,
    firstAttackDone: false, bellUsed: false,
    over: false, won: false,
    log: [],
  };
  const hooks = run.relics;
  if (hooks.includes('ironkeel')) fight.shelter += 8;
  if (hooks.includes('stormglass')) fight.might += 1;
  if (hooks.includes('barnacleheart')) fight.barnacles += 3;
  for (const foe of fight.foes) rollIntent(foe, rng);
  return fight;
}

export function rollIntent(foe, rng) {
  if (foe.forcedNext) {
    foe.intent = foe.forcedNext;
    foe.forcedNext = null;
    return foe.intent;
  }
  const moves = FOES[foe.foeId].moves;
  let pool = moves.filter((m) => !(m.kind === 'charge' && foe.lastKind === 'charge'));
  if (foe.hp < foe.maxHp * 0.35) {
    const aggressive = pool.filter((m) => m.kind === 'strike' || m.kind === 'douse');
    if (aggressive.length && rng() < 0.7) pool = aggressive;
  }
  const total = pool.reduce((sum, m) => sum + (m.weight || 1), 0);
  let roll = rng() * total;
  let picked = pool[0];
  for (const move of pool) {
    roll -= move.weight || 1;
    if (roll <= 0) { picked = move; break; }
  }
  foe.intent = picked;
  return picked;
}

export function beginTurn(run, fight, rng, events) {
  fight.turn += 1;
  fight.firstAttackDone = false;
  if (fight.turn > 1) fight.shelter = 0;
  fight.bellWard = false;
  fight.oil = fight.maxOil + fight.engineOil + fight.nextOil;
  fight.nextOil = 0;
  if (fight.turn === 1 && run.relics.includes('brasskey')) fight.oil += 1;
  if (run.relics.includes('lighthouseoil')) fight.oil += 1;
  if (run.relics.includes('oilskin')) fight.shelter += 4;
  let drawCount = 5 + fight.engineDraw;
  if (fight.turn === 1 && run.relics.includes('seaglass')) drawCount += 1;
  drawCards(fight, drawCount, rng, events);
  events.push({ type: 'turnStart', turn: fight.turn });
}

export function drawCards(fight, count, rng, events) {
  for (let i = 0; i < count; i++) {
    if (!fight.drawPile.length) {
      if (!fight.discard.length) return;
      fight.drawPile = shuffle(fight.discard, rng);
      fight.discard = [];
      events.push({ type: 'reshuffle' });
    }
    const card = fight.drawPile.pop();
    if (fight.hand.length >= 10) {
      fight.discard.push(card);
      events.push({ type: 'burned', card: cardView(card).name });
    } else {
      fight.hand.push(card);
    }
  }
}

export function playable(fight, card) {
  return !fight.over && cardView(card).cost <= fight.oil;
}

export function playCard(run, fight, uid, targetIndex, rng) {
  const events = [];
  const index = fight.hand.findIndex((c) => c.uid === uid);
  if (index < 0 || fight.over) return events;
  const card = fight.hand[index];
  const view = cardView(card);
  if (view.cost > fight.oil) {
    events.push({ type: 'refused', why: 'Not enough Oil' });
    return events;
  }
  if (needsTarget(view) && (targetIndex == null || !fight.foes[targetIndex] || fight.foes[targetIndex].hp <= 0)) {
    events.push({ type: 'refused', why: 'Choose a foe' });
    return events;
  }
  fight.oil -= view.cost;
  fight.hand.splice(index, 1);
  events.push({ type: 'played', name: view.name, kind: view.kind });
  applyOps(run, fight, view.ops, targetIndex, rng, events, view);
  if (view.power) fight.lit.push(card);
  else if (view.spent) fight.spent.push(card);
  else fight.discard.push(card);
  checkFightEnd(run, fight, rng, events);
  return events;
}

export function applyOps(run, fight, ops, targetIndex, rng, events, sourceView = null) {
  for (const op of ops) {
    const target = targetIndex != null ? fight.foes[targetIndex] : null;
    switch (op.op) {
      case 'hit':
        for (let i = 0; i < (op.times || 1); i++) {
          if (target && target.hp > 0) strikeFoe(run, fight, target, op.amount, events);
        }
        break;
      case 'hitAll':
        for (const foe of fight.foes) if (foe.hp > 0) strikeFoe(run, fight, foe, op.amount, events);
        break;
      case 'hitPerEmber':
        if (target) strikeFoe(run, fight, target, op.amount * target.ember, events, true);
        break;
      case 'shelter': fight.shelter += op.amount; events.push({ type: 'shelter', amount: op.amount }); break;
      case 'shelterPerCard': {
        const gained = op.amount * fight.hand.length;
        fight.shelter += gained;
        events.push({ type: 'shelter', amount: gained });
        break;
      }
      case 'draw': drawCards(fight, op.amount, rng, events); break;
      case 'discardDraw': {
        fight.discard.push(...fight.hand);
        fight.hand = [];
        drawCards(fight, op.amount, rng, events);
        break;
      }
      case 'oil': fight.oil += op.amount; events.push({ type: 'oil', amount: op.amount }); break;
      case 'nextOil': fight.nextOil += op.amount; break;
      case 'soak': if (target) { target.soaked += op.amount; events.push({ type: 'status', foe: target.name, status: 'Soaked', amount: op.amount }); } break;
      case 'soakAll': for (const foe of fight.foes) if (foe.hp > 0) foe.soaked += op.amount; break;
      case 'dim': if (target) { target.dimmed += op.amount; events.push({ type: 'status', foe: target.name, status: 'Dimmed', amount: op.amount }); } break;
      case 'dimAll': for (const foe of fight.foes) if (foe.hp > 0) foe.dimmed += op.amount; break;
      case 'ember': if (target) { target.ember += op.amount; events.push({ type: 'status', foe: target.name, status: 'Ember', amount: op.amount }); } break;
      case 'might': fight.might += op.amount; events.push({ type: 'might', amount: op.amount }); break;
      case 'barnacles': fight.barnacles += op.amount; break;
      case 'mend': healKeeper(run, op.amount, events); break;
      case 'salvage': run.gold += op.amount; events.push({ type: 'gold', amount: op.amount }); break;
      case 'engineOil': fight.engineOil += op.amount; break;
      case 'engineDraw': fight.engineDraw += op.amount; break;
      default: break;
    }
    if (sourceView && sourceView.kind === 'attack' && !fight.firstAttackDone) {
      fight.firstAttackDone = true;
      if (run.relics.includes('emberbox')) {
        const marked = target && target.hp > 0 ? [target]
          : fight.foes.filter((foe) => foe.hp > 0);
        for (const foe of marked) {
          foe.ember += 2;
          events.push({ type: 'status', foe: foe.name, status: 'Ember', amount: 2 });
        }
      }
    }
  }
}

function strikeFoe(run, fight, foe, base, events, raw = false) {
  let amount = raw ? base : base + fight.might;
  if (fight.dimmed > 0 && !raw) amount = Math.floor(amount * 0.75);
  if (foe.soaked > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(foe.shelter, amount);
  foe.shelter -= blocked;
  const dealt = amount - blocked;
  foe.hp -= dealt;
  events.push({ type: 'damage', foe: foe.name, amount: dealt, blocked, foeIndex: fight.foes.indexOf(foe) });
  if (foe.hp <= 0 && !foe.countedDead) {
    foe.countedDead = true;
    events.push({ type: 'foeDown', foe: foe.name, foeIndex: fight.foes.indexOf(foe) });
    if (run.relics.includes('widowcoin')) events.push({ type: 'drawOnKill' });
  }
}

export function healKeeper(run, amount, events) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  run.hp += healed;
  if (healed > 0) events.push({ type: 'heal', amount: healed });
  return healed;
}

export function endTurn(run, fight, rng) {
  const events = [];
  if (fight.over) return events;
  if (fight.dimmed > 0) fight.dimmed -= 1;
  fight.discard.push(...fight.hand);
  fight.hand = [];
  for (const foe of fight.foes) {
    if (foe.hp <= 0) continue;
    foe.shelter = 0;
    if (foe.ember > 0) {
      foe.hp -= foe.ember;
      events.push({ type: 'emberTick', foe: foe.name, amount: foe.ember, foeIndex: fight.foes.indexOf(foe) });
      foe.ember = Math.max(0, foe.ember - 1);
      if (foe.hp <= 0 && !foe.countedDead) {
        foe.countedDead = true;
        events.push({ type: 'foeDown', foe: foe.name, foeIndex: fight.foes.indexOf(foe) });
      }
      if (foe.hp <= 0) continue;
    }
    foeAct(run, fight, foe, rng, events);
    if (run.hp <= 0) break;
  }
  for (const foe of fight.foes) {
    if (foe.soaked > 0) foe.soaked -= 1;
    if (foe.dimmed > 0) foe.dimmed -= 1;
    if (foe.hp > 0) rollIntent(foe, rng);
  }
  checkFightEnd(run, fight, rng, events);
  if (!fight.over) beginTurn(run, fight, rng, events);
  return events;
}

function foeAct(run, fight, foe, rng, events) {
  const move = foe.intent;
  foe.lastKind = move.kind;
  events.push({ type: 'foeMove', foe: foe.name, label: move.label, kind: move.kind, foeIndex: fight.foes.indexOf(foe) });
  switch (move.kind) {
    case 'strike':
      for (let i = 0; i < (move.times || 1); i++) {
        if (run.hp > 0) hitKeeper(run, fight, foe, move.amount + foe.might, events);
      }
      break;
    case 'guard': foe.shelter += move.amount; break;
    case 'swell': foe.might += move.amount; break;
    case 'curse': fight.dimmed += move.amount; events.push({ type: 'keeperDimmed', amount: move.amount }); break;
    case 'douse': {
      const washed = fight.shelter;
      fight.shelter = 0;
      events.push({ type: 'doused', amount: washed });
      hitKeeper(run, fight, foe, move.amount + foe.might, events);
      break;
    }
    case 'mend': foe.hp = Math.min(foe.maxHp, foe.hp + move.amount); break;
    case 'charge': foe.forcedNext = move.then; break;
    default: break;
  }
}

function hitKeeper(run, fight, foe, base, events) {
  if (fight.bellWard) {
    events.push({ type: 'keeperDamage', foe: foe.name, amount: 0, blocked: base, foeIndex: fight.foes.indexOf(foe) });
    return;
  }
  let amount = base;
  if (foe.dimmed > 0) amount = Math.floor(amount * 0.75);
  const blocked = Math.min(fight.shelter, amount);
  fight.shelter -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  events.push({ type: 'keeperDamage', foe: foe.name, amount: dealt, blocked, foeIndex: fight.foes.indexOf(foe) });
  if (fight.barnacles > 0 && foe.hp > 0) {
    foe.hp -= fight.barnacles;
    events.push({ type: 'barnacleDamage', foe: foe.name, amount: fight.barnacles, foeIndex: fight.foes.indexOf(foe) });
    if (foe.hp <= 0 && !foe.countedDead) {
      foe.countedDead = true;
      events.push({ type: 'foeDown', foe: foe.name, foeIndex: fight.foes.indexOf(foe) });
    }
  }
  if (run.hp <= 0 && run.relics.includes('secondbell') && !fight.bellUsed) {
    fight.bellUsed = true;
    fight.bellWard = true;
    run.hp = 1;
    events.push({ type: 'secondBell' });
  }
}

export function checkFightEnd(run, fight, rng, events) {
  if (fight.over) return;
  if (run.hp <= 0) {
    fight.over = true;
    fight.won = false;
    events.push({ type: 'defeat' });
  } else if (fight.foes.every((f) => f.hp <= 0)) {
    fight.over = true;
    fight.won = true;
    events.push({ type: 'victory' });
  }
}

export function zoneAudit(fight) {
  const seen = new Map();
  const zones = {
    drawPile: fight.drawPile, hand: fight.hand, discard: fight.discard,
    spent: fight.spent, lit: fight.lit,
  };
  for (const [zone, cards] of Object.entries(zones)) {
    for (const card of cards) {
      if (seen.has(card.uid)) return { ok: false, why: `card ${card.uid} in ${seen.get(card.uid)} and ${zone}` };
      if (!CARD_BY_ID[card.id]) return { ok: false, why: `unknown card ${card.id}` };
      seen.set(card.uid, zone);
    }
  }
  return { ok: true, total: seen.size };
}
