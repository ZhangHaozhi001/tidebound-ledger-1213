// Screen rendering. Every function returns an HTML string for one
// screen; main.js owns state and input, and clicks arrive back through
// data-action attributes. Keeping render pure makes the staged
// screenshot states (?shot=...) trivially reproducible.

import { cardView } from './cards.js';
import { intentText, intentIcon } from './foes.js';
import { NODE_KINDS, xOf, yOf } from './chart.js';
import { RELIC_BY_ID, FLASK_BY_ID } from './relics.js';
import { icon, foeArt, cardArt, lighthouseScene } from './art.js';

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function topBar(run, meta) {
  const relics = run.relics.map((id) => {
    const relic = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${esc(relic.name)}: ${esc(relic.text)}">${icon(relic.icon, 17)}</span>`;
  }).join('');
  return `<header class="topbar">
    <div class="brand">${icon('lamp', 20)}<strong>Tidebound Ledger</strong>
      <span class="act-label">${run.act === 1 ? 'Act I · The Shallows' : 'Act II · The Deep'}</span></div>
    <div class="top-stats">
      <span class="stat hp" title="Keeper health">${icon('heart', 16)} ${run.hp}/${run.maxHp}</span>
      <span class="stat gold" title="Gold">${icon('coin', 16)} ${run.gold}</span>
      <button class="stat deck-btn" data-action="view-deck" title="View your deck (D)">${icon('chart', 16)} Deck ${run.deck.length}</button>
      <span class="stat seed" title="Run seed">Seed ${esc(run.seedText)}</span>
      ${run.storm ? `<span class="stat storm" title="Storm level">Storm ${run.storm}</span>` : ''}
    </div>
    <div class="relic-row">${relics || '<span class="relic-none">no relics yet</span>'}</div>
    <button class="icon-btn" data-action="toggle-mute" title="Sound on/off">${icon(meta.muted ? 'moon' : 'bell', 18)}</button>
  </header>`;
}

export function titleScreen(meta, saved) {
  return `<main class="screen title-screen">
    ${lighthouseScene(1)}
    <section class="title-card">
      <p class="eyebrow">A lighthouse roguelike deckbuilder</p>
      <h1>Tidebound<br>Ledger</h1>
      <p class="lede">You keep the last light on a drowning coast. Chart a course
        through two acts of hostile water, build a deck of tides and lampfire,
        read every foe's intent, and silence the Drowned Bell.</p>
      <div class="title-actions">
        <button class="big-btn primary" data-action="new-run">Begin a new run</button>
        ${saved ? '<button class="big-btn" data-action="continue-run">Continue the voyage</button>' : ''}
        <button class="big-btn" data-action="daily-run">Daily tide</button>
      </div>
      <div class="title-row">
        <label>Seed <input id="seed-input" maxlength="24" placeholder="any words"></label>
        <label>Storm
          <select id="storm-select">
            ${[0, 1, 2, 3].map((n) => `<option value="${n}" ${n > meta.stormUnlocked ? 'disabled' : ''}>${n}${n > meta.stormUnlocked ? ' (win to unlock)' : ''}</option>`).join('')}
          </select></label>
      </div>
      <p class="meta-line">${meta.runs} voyages · ${meta.wins} bells silenced · best score ${meta.best}</p>
      <details class="howto"><summary>How to play</summary>
        <p>Each turn you have <b>3 Lantern Oil</b> and draw <b>5 cards</b>. Click a card,
        then click a foe if it needs a target. Foes telegraph their <b>intent</b> above
        their heads: sword is damage coming, shield is Shelter, moon dims your hits.
        <b>Soaked</b> foes take 50% more damage, <b>Dimmed</b> foes deal 25% less,
        <b>Ember</b> burns at the start of a foe's turn. Win fights to draft cards,
        spend gold at the chandler, rest at harbours, and reach the boss at the
        top of the chart. Death ends the run; the ledger remembers.</p>
        <p>Keys: 1-9 select a card, E end turn, D view deck, Esc close.</p>
      </details>
    </section>
  </main>`;
}

export function mapScreen(run, reachable) {
  const chart = run.chart;
  const floorCount = chart.floors.length;
  const edges = [];
  for (const node of chart.floors.flat()) {
    for (const nextId of node.next) {
      const up = chart.nodes[nextId];
      const done = node.visited && up.visited;
      const open = reachable.includes(nextId) && (run.currentNodeId === node.id || !run.currentNodeId);
      edges.push(`<line x1="${xOf(node) * 100}" y1="${4 + yOf(node, floorCount) * 92}"
        x2="${xOf(up) * 100}" y2="${4 + yOf(up, floorCount) * 92}"
        class="edge ${done ? 'edge-done' : open ? 'edge-open' : ''}"/>`);
    }
  }
  const nodes = chart.floors.flat().map((node) => {
    const kind = NODE_KINDS[node.kind];
    const isHere = run.currentNodeId === node.id;
    const canGo = reachable.includes(node.id);
    const cls = ['map-node', `kind-${node.kind}`,
      node.visited ? 'visited' : '', isHere ? 'here' : '', canGo ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${xOf(node) * 100}%;top:${4 + yOf(node, floorCount) * 92}%"
      ${canGo ? `data-action="travel" data-arg="${node.id}"` : 'disabled'}
      title="${kind.label}: ${kind.hint}">
      <span class="node-icon">${icon(kind.icon, node.kind === 'boss' ? 30 : 22)}</span>
      ${canGo || isHere || node.kind === 'boss' ? `<span class="node-label">${kind.label}</span>` : ''}
    </button>`;
  }).join('');
  return `<main class="screen map-screen">
    ${lighthouseScene(run.act)}
    <section class="map-panel">
      <h2>${run.act === 1 ? 'Chart of the Shallows' : 'Chart of the Deep'}</h2>
      <p class="map-sub">Choose your next anchorage. Every road ends at
        ${run.act === 1 ? 'the Drowned Bell' : 'the Heart of the Maelstrom'}.</p>
      <div class="map-board">
        <svg class="map-edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges.join('')}</svg>
        ${nodes}
      </div>
      <div class="map-legend">
        ${Object.values(NODE_KINDS).map((k) => `<span>${icon(k.icon, 14)} ${k.label}</span>`).join('')}
      </div>
    </section>
  </main>`;
}

export function cardHtml(card, opts = {}) {
  const view = cardView(card);
  const cls = ['card', `kind-${view.kind}`, `rarity-${view.rarity}`,
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : '',
    opts.small ? 'card-small' : ''].join(' ');
  const action = opts.action ? `data-action="${opts.action}" data-arg="${opts.arg ?? card.uid}"` : '';
  const price = opts.price != null ? `<span class="card-price">${icon('coin', 13)} ${opts.price}</span>` : '';
  const key = opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : '';
  return `<button class="${cls}" ${action} ${opts.disabled ? 'disabled' : ''}
      style="--hue:${view.hue}" title="${esc(view.name)}">
    <span class="card-cost" title="Oil cost">${view.cost}</span>${key}
    <span class="card-name">${esc(view.name)}</span>
    ${cardArt(view)}
    <span class="card-kind">${view.kind}${view.spent ? ' · spent' : ''}</span>
    <span class="card-text">${esc(view.text)}</span>
    ${price}
  </button>`;
}

function statusChips(foe) {
  const chips = [];
  if (foe.shelter > 0) chips.push(`<span class="chip shelter">${icon('shield', 12)} ${foe.shelter}</span>`);
  if (foe.soaked > 0) chips.push(`<span class="chip soaked">${icon('drop', 12)} Soaked ${foe.soaked}</span>`);
  if (foe.dimmed > 0) chips.push(`<span class="chip dimmed">${icon('moon', 12)} Dimmed ${foe.dimmed}</span>`);
  if (foe.ember > 0) chips.push(`<span class="chip ember">${icon('flame', 12)} Ember ${foe.ember}</span>`);
  if (foe.might > 0) chips.push(`<span class="chip might">${icon('swell', 12)} Might ${foe.might}</span>`);
  return chips.join('');
}

export function foeHtml(foe, index, targeting) {
  const pct = Math.max(0, Math.round((foe.hp / foe.maxHp) * 100));
  const intent = foe.intent;
  const danger = intent && (intent.kind === 'strike' || intent.kind === 'douse' || intent.kind === 'charge');
  return `<div class="foe ${foe.hp <= 0 ? 'foe-down' : ''} ${targeting ? 'targetable' : ''}"
      data-action="target-foe" data-arg="${index}" role="button" tabindex="0"
      title="${esc(foe.name)}: ${esc(foe.blurb)}">
    <div class="intent ${danger ? 'intent-danger' : ''}" title="Intent: ${esc(intent ? intent.label : '')}">
      ${icon(intentIcon(intent), 18)}<span>${esc(intentText(intent, foe))}</span>
      <small>${esc(intent ? intent.label : '')}</small>
    </div>
    ${foeArt(foe.shape, foe.hue)}
    <div class="foe-name">${esc(foe.name)}${foe.elite ? ' · Elite' : foe.boss ? ' · Boss' : ''}</div>
    <div class="hp-bar"><div class="hp-fill" style="width:${pct}%"></div>
      <span>${Math.max(0, foe.hp)} / ${foe.maxHp}</span></div>
    <div class="chip-row">${statusChips(foe)}</div>
    <div class="float-layer" id="float-${index}"></div>
  </div>`;
}

export function combatScreen(run, fight, ui) {
  const hand = fight.hand.map((card, i) => cardHtml(card, {
    action: 'select-card',
    selected: ui.selectedUid === card.uid,
    unplayable: cardView(card).cost > fight.oil,
    keyHint: i === 9 ? 0 : i + 1,
  })).join('');
  const flasks = run.flasks.map((id, i) => {
    const flask = FLASK_BY_ID[id];
    return `<button class="flask ${ui.selectedFlask === i ? 'selected' : ''}"
      data-action="use-flask" data-arg="${i}" title="${esc(flask.name)}: ${esc(flask.text)}">
      ${icon(flask.icon, 18)}<small>${esc(flask.name.split(' ')[0])}</small></button>`;
  }).join('');
  const keeperChips = [
    fight.shelter > 0 ? `<span class="chip shelter">${icon('shield', 12)} Shelter ${fight.shelter}</span>` : '',
    fight.might > 0 ? `<span class="chip might">${icon('swell', 12)} Might ${fight.might}</span>` : '',
    fight.barnacles > 0 ? `<span class="chip barnacle">${icon('burst', 12)} Barnacles ${fight.barnacles}</span>` : '',
    fight.dimmed > 0 ? `<span class="chip dimmed">${icon('moon', 12)} Dimmed ${fight.dimmed}</span>` : '',
  ].join('');
  const targeting = ui.selectedUid != null || ui.selectedFlask != null;
  return `<main class="screen combat-screen">
    ${lighthouseScene(run.act)}
    <section class="arena">
      <div class="foe-row">${fight.foes.map((foe, i) => foeHtml(foe, i, targeting)).join('')}</div>
      <div class="keeper-row">
        <div class="keeper">
          <div class="keeper-lamp">${icon('lamp', 30)}</div>
          <div>
            <div class="keeper-name">The Keeper · Turn ${fight.turn}</div>
            <div class="hp-bar keeper-hp"><div class="hp-fill" style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></div>
              <span>${Math.max(0, run.hp)} / ${run.maxHp}</span></div>
            <div class="chip-row">${keeperChips}</div>
          </div>
          <div class="float-layer" id="float-keeper"></div>
        </div>
        <div class="combat-log" id="combat-log">${ui.log.slice(-4).map((line) => `<p>${esc(line)}</p>`).join('')}</div>
      </div>
    </section>
    <section class="hand-zone">
      <div class="pile-col">
        <button class="pile" data-action="view-pile" data-arg="draw" title="Draw pile">
          ${icon('chart', 20)}<b>${fight.drawPile.length}</b><small>draw</small></button>
        <button class="pile" data-action="view-pile" data-arg="discard" title="Discard pile">
          ${icon('wave', 20)}<b>${fight.discard.length}</b><small>discard</small></button>
        <div class="flask-row">${flasks}</div>
      </div>
      <div class="oil-orb" title="Lantern Oil: energy for cards">
        <span class="oil-num">${fight.oil}</span><small>Oil</small>
        <span class="oil-pips">${Array.from({ length: Math.max(fight.maxOil, fight.oil) }, (_, i) =>
          `<i class="${i < fight.oil ? 'lit' : ''}"></i>`).join('')}</span>
      </div>
      <div class="hand">${hand || '<p class="empty-hand">No cards in hand.</p>'}</div>
      <div class="turn-col">
        <button class="end-turn" data-action="end-turn">End turn<span>E</span></button>
        <p class="hint">${targeting ? 'Now choose a foe.' : 'Click a card to play it.'}</p>
      </div>
    </section>
  </main>`;
}

export function rewardScreen(run, reward) {
  const cards = reward.choices.map((id) =>
    cardHtml({ uid: 0, id, upgraded: false }, { action: 'take-card', arg: id })).join('');
  const relic = reward.relic ? RELIC_BY_ID[reward.relic] : null;
  return `<main class="screen panel-screen">
    ${lighthouseScene(run.act)}
    <section class="panel">
      <h2>${reward.boss ? 'The bell falls silent' : 'The water settles'}</h2>
      <p class="panel-sub">Salvage: <b>${icon('coin', 15)} ${reward.gold} gold</b>
        ${relic ? ` · Relic claimed: <b>${esc(relic.name)}</b> (${esc(relic.text)})` : ''}
        ${reward.flask ? ` · Flask: <b>${esc(FLASK_BY_ID[reward.flask].name)}</b>` : ''}</p>
      <h3>Draft one card into your ledger</h3>
      <div class="choice-row">${cards}</div>
      <button class="big-btn" data-action="skip-card">Skip — a lean deck draws true</button>
    </section>
  </main>`;
}

export function shopScreen(run, shop) {
  const cards = shop.cards.map((item, i) => item.sold
    ? '<div class="sold-slot">sold</div>'
    : cardHtml({ uid: 0, id: item.id, upgraded: false },
        { action: 'buy-card', arg: i, price: item.price, disabled: run.gold < item.price })).join('');
  const relic = shop.relic && !shop.relicSold ? RELIC_BY_ID[shop.relic] : null;
  const flasks = shop.flasks.map((item, i) => item.sold ? '' : `
    <button class="shop-item" data-action="buy-flask" data-arg="${i}" ${run.gold < item.price || run.flasks.length >= 2 ? 'disabled' : ''}>
      ${icon(FLASK_BY_ID[item.id].icon, 20)} ${esc(FLASK_BY_ID[item.id].name)}
      <small>${esc(FLASK_BY_ID[item.id].text)}</small><b>${icon('coin', 13)} ${item.price}</b></button>`).join('');
  return `<main class="screen panel-screen">
    ${lighthouseScene(run.act)}
    <section class="panel wide">
      <h2>The Chandler's Barge</h2>
      <p class="panel-sub">"Oil, rope, and other people's luck. Gold first, keeper."</p>
      <div class="choice-row">${cards}</div>
      <div class="shop-row">
        ${relic ? `<button class="shop-item" data-action="buy-relic" ${run.gold < shop.relicPrice ? 'disabled' : ''}>
          ${icon(relic.icon, 20)} ${esc(relic.name)}<small>${esc(relic.text)}</small>
          <b>${icon('coin', 13)} ${shop.relicPrice}</b></button>` : ''}
        ${flasks}
        <button class="shop-item" data-action="buy-removal" ${run.gold < shop.removalPrice || shop.removalUsed ? 'disabled' : ''}>
          ${icon('skull', 20)} Burn a card<small>Remove one card from your deck for good</small>
          <b>${icon('coin', 13)} ${shop.removalPrice}</b></button>
      </div>
      ${shop.removing ? `<h3>Choose a card to burn</h3>
        <button class="big-btn" data-action="cancel-removal">Keep my cards</button><div class="deck-grid">
        ${run.deck.map((card) => cardHtml(card, { action: 'confirm-removal', small: true })).join('')}</div>` : ''}
      <button class="big-btn primary" data-action="leave-shop">Sail on</button>
    </section>
  </main>`;
}

export function restScreen(run, rest) {
  const heal = Math.round(run.maxHp * 0.3);
  return `<main class="screen panel-screen">
    ${lighthouseScene(run.act)}
    <section class="panel wide">
      <h2>Safe Harbour</h2>
      <p class="panel-sub">Gulls, tar, and a kettle that is always on. One choice before the tide turns.</p>
      ${rest.mode === 'choose' ? `<div class="choice-row two">
        <button class="big-choice" data-action="rest-heal">${icon('cross', 26)}
          <b>Mend and rest</b><small>Heal ${heal} HP</small></button>
        <button class="big-choice" data-action="rest-upgrade"
          ${run.deck.some((c) => !c.upgraded) ? '' : 'disabled'}>${icon('flame', 26)}
          <b>Hone a card</b><small>${run.deck.some((c) => !c.upgraded)
            ? 'Upgrade one card permanently' : 'Every card already shines'}</small></button>
      </div>` : `<h3>Choose a card to hone</h3><div class="deck-grid">
        ${run.deck.filter((c) => !c.upgraded).map((card) =>
          cardHtml(card, { action: 'confirm-upgrade', small: true })).join('') ||
          '<p>Every card already shines.</p>'}</div>`}
    </section>
  </main>`;
}

export function eventScreen(run, event, result) {
  return `<main class="screen panel-screen">
    ${lighthouseScene(run.act)}
    <section class="panel">
      <p class="eyebrow">Uncharted island</p>
      <h2>${esc(event.title)}</h2>
      <p class="event-body">${esc(event.body)}</p>
      ${result ? `<p class="event-result">${esc(result)}</p>
        <button class="big-btn primary" data-action="event-done">Back to the chart</button>`
      : `<div class="event-choices">${event.choices.map((choice, i) => {
          const cost = Math.max(0, ...[...(choice.effects || []), ...(choice.loseEffects || [])]
            .map((e) => (e.gold && e.gold < 0 ? -e.gold : 0)));
          const afford = run.gold >= cost;
          return `<button class="big-choice wide-choice" data-action="event-choice" data-arg="${i}"
            ${afford ? '' : 'disabled'}>
            <b>${esc(choice.label)}</b>${choice.odds ? `<small>${Math.round(choice.odds * 100)}% chance</small>` : ''}
            ${afford ? '' : `<small>Needs ${cost} gold</small>`}
          </button>`;
        }).join('')}</div>`}
    </section>
  </main>`;
}

export function endScreen(run, won, score) {
  return `<main class="screen panel-screen">
    ${lighthouseScene(run.act)}
    <section class="panel">
      <p class="eyebrow">${won ? 'The coast is lit' : 'The light goes out'}</p>
      <h2>${won ? 'Dawn over a quiet sea' : 'The ledger closes'}</h2>
      <p class="event-body">${won
        ? 'Both bells are silent, the chart is inked edge to edge, and ships you will never meet come home safe because you kept the light.'
        : 'The tide takes the boat, the cards, and the careful handwriting. Somewhere, a new keeper is already winding the lamp.'}</p>
      <div class="score-grid">
        <span>Score<b>${score}</b></span>
        <span>Fights won<b>${run.stats.fights}</b></span>
        <span>Elites felled<b>${run.stats.elites}</b></span>
        <span>Cards drafted<b>${run.stats.drafted}</b></span>
        <span>Gold salvaged<b>${run.stats.gold}</b></span>
        <span>Deck size<b>${run.deck.length}</b></span>
      </div>
      <button class="big-btn primary" data-action="new-run">Begin a new run</button>
      <button class="big-btn" data-action="to-title">Title screen</button>
    </section>
  </main>`;
}

export function deckModal(title, cards) {
  return `<div class="modal-backdrop" data-action="close-modal">
    <section class="modal" role="dialog" aria-label="${esc(title)}">
      <h3>${esc(title)} (${cards.length})</h3>
      <div class="deck-grid">${cards.map((card) => cardHtml(card, { small: true })).join('') ||
        '<p>Empty.</p>'}</div>
      <button class="big-btn" data-action="close-modal">Close (Esc)</button>
    </section>
  </div>`;
}
