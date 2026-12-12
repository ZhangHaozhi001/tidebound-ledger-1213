// Headless balance simulator: a greedy bot plays whole runs through the
// real engine and chart code. Asserts the card-zone invariant after
// every action and reports how often the bot silences both bosses.
// Run: node tests/simulate.mjs [runs]

import { starterDeckIds, rewardChoices, cardView, needsTarget } from '../game/src/cards.js';
import { pickEncounter } from '../game/src/foes.js';
import { makeChart, reachableFrom, makeRng, seedFromText } from '../game/src/chart.js';
import { freshCard, startFight, beginTurn, playCard, endTurn, zoneAudit } from '../game/src/engine.js';

function botTurn(run, fight, rng) {
  let guard = 0;
  while (!fight.over && guard++ < 40) {
    const playable = fight.hand
      .map((card) => ({ card, view: cardView(card) }))
      .filter(({ view }) => view.cost <= fight.oil)
      .sort((a, b) => cardScore(b.view, fight) - cardScore(a.view, fight));
    if (!playable.length) break;
    const { card, view } = playable[0];
    let target = null;
    if (needsTarget(view)) {
      const alive = fight.foes.map((foe, i) => ({ foe, i })).filter(({ foe }) => foe.hp > 0);
      if (!alive.length) break;
      alive.sort((a, b) => a.foe.hp - b.foe.hp);
      target = alive[0].i;
    }
    playCard(run, fight, card.uid, target, rng);
    const audit = zoneAudit(fight);
    if (!audit.ok) throw new Error(`zone invariant broken: ${audit.why}`);
    if (audit.total !== run.deck.length) {
      throw new Error(`card count drift: zones hold ${audit.total}, deck has ${run.deck.length}`);
    }
  }
}

function cardScore(view, fight) {
  let score = view.cost * 2;
  const incoming = fight.foes.filter((f) => f.hp > 0 && f.intent && f.intent.kind === 'strike')
    .reduce((sum, f) => sum + f.intent.amount * (f.intent.times || 1), 0);
  const shelterNeed = Math.max(0, incoming - fight.shelter);
  for (const op of view.ops) {
    if (op.op === 'hit') score += op.amount * (op.times || 1);
    if (op.op === 'hitAll') score += op.amount * fight.foes.filter((f) => f.hp > 0).length;
    if (op.op === 'shelter') score += Math.min(op.amount, shelterNeed) * 1.6 + op.amount * 0.2;
    if (op.op === 'draw') score += op.amount * 3;
    if (op.op === 'oil') score += op.amount * 4;
    if (op.op === 'might' || op.op === 'barnacles') score += 9;
    if (op.op === 'soak' || op.op === 'dim' || op.op === 'ember') score += op.amount * 2.5;
    if (op.op === 'mend') score += op.amount * 0.7;
  }
  return score;
}

function simulateRun(seedText) {
  const rng = makeRng(seedFromText(seedText));
  const run = {
    act: 1, hp: 80, maxHp: 80, gold: 99, storm: 0,
    deck: starterDeckIds().map((id) => freshCard(id)),
    relics: [], flasks: [],
  };
  let fights = 0;
  for (let act = 1; act <= 2; act++) {
    run.act = act;
    const chart = makeChart(rng, act);
    let current = null;
    for (let step = 0; step < 20; step++) {
      const options = reachableFrom(chart, current);
      if (!options.length) break;
      // Bot prefers fights and harbours when hurt, avoids elites early.
      const nodes = options.map((id) => chart.nodes[id]);
      nodes.sort((a, b) => nodeScore(b, run) - nodeScore(a, run));
      const node = nodes[0];
      current = node.id;
      if (node.kind === 'rest') {
        if (run.hp < run.maxHp * 0.65) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
        else {
          const plain = run.deck.find((c) => !c.upgraded);
          if (plain) plain.upgraded = true;
        }
        continue;
      }
      if (node.kind === 'shop' || node.kind === 'event') {
        run.gold += 30;
        continue;
      }
      const foes = pickEncounter(rng, act, node.kind, node.floor);
      const fight = startFight(run, foes, rng);
      const events = [];
      beginTurn(run, fight, rng, events);
      let turns = 0;
      while (!fight.over && turns++ < 60) {
        botTurn(run, fight, rng);
        if (!fight.over) endTurn(run, fight, rng);
      }
      if (turns >= 60) throw new Error(`fight did not end (${seedText} act ${act} floor ${node.floor})`);
      if (!fight.won) return { won: false, act, floor: node.floor, fights, hp: run.hp };
      fights += 1;
      run.hp = Math.min(run.maxHp, run.hp + 3);
      run.gold += 30;
      const choices = rewardChoices(rng, act, 3);
      const best = choices
        .map((id) => ({ id, view: cardView({ uid: 0, id, upgraded: false }) }))
        .sort((a, b) => cardScore(b.view, fight) - cardScore(a.view, fight))[0];
      if (best && run.deck.length < 26) run.deck.push(freshCard(best.id));
      if (node.kind === 'boss') break;
    }
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
  }
  return { won: true, act: 2, floor: 11, fights, hp: run.hp };
}

function nodeScore(node, run) {
  if (node.kind === 'boss') return 100;
  if (node.kind === 'rest') return run.hp < run.maxHp * 0.6 ? 60 : 25;
  if (node.kind === 'elite') return run.hp > run.maxHp * 0.75 ? 45 : 5;
  if (node.kind === 'shop') return run.gold > 120 ? 40 : 15;
  if (node.kind === 'event') return 30;
  return 35;
}

const runs = Number(process.argv[2] || 200);
let wins = 0;
let totalFights = 0;
const deaths = {};
for (let i = 0; i < runs; i++) {
  const result = simulateRun(`sim-${i}`);
  totalFights += result.fights;
  if (result.won) wins += 1;
  else {
    const key = `act ${result.act} floor ${result.floor}`;
    deaths[key] = (deaths[key] || 0) + 1;
  }
}
console.log(`runs ${runs} · bot wins ${wins} (${Math.round(wins / runs * 100)}%) · avg fights won ${(totalFights / runs).toFixed(1)}`);
console.log('death floors:', deaths);

// Determinism: same seed, same outcome.
const a = simulateRun('ledger-cover');
const b = simulateRun('ledger-cover');
if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error('same seed diverged');
console.log('determinism ok:', a);
