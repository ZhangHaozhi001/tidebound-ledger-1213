# Tidebound Ledger

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ZhangHaozhi001/tidebound-ledger-1213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ZhangHaozhi001/tidebound-ledger-1213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A lighthouse roguelike deckbuilder for the
[make.fun "best roguelike deckbuilder game" bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

You keep the last light on a drowning coast. Chart a branching course
through two acts of hostile water — fights, elites, mysteries, a
chandler's barge, safe harbours — draft a deck of tides and lampfire
from 34 cards, collect 14 relics and one-shot flasks, and read every
foe's telegraphed intent before it lands. Silence the Drowned Bell,
then the Heart of the Maelstrom. Death ends the run; the ledger
remembers your best score and unlocks harder Storm levels.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```
node serve.ts
# then visit http://localhost:8123/
```

No build step, no network requests, no dependencies: every sprite is
inline SVG drawn by `game/src/art.js` and every sound is synthesised
with WebAudio in `game/src/audio.js`.

Controls: click a card, then a foe if it needs a target. Keys 1-9
select cards, E ends the turn, D views the deck, Esc closes panels.
Runs are seeded (type your own seed, or take the daily tide) and a
voyage in progress can be resumed from the title screen.

## How it is built

- `game/src/cards.js` — the card pool as data; one op interpreter plays them all
- `game/src/foes.js` — foe bodies, telegraphed moves, encounter tables
- `game/src/chart.js` — seeded archipelago map generation and the run RNG
- `game/src/engine.js` — combat: zones, Oil, Shelter, Soaked/Dimmed/Ember, intents
- `game/src/relics.js` — relics, flasks and uncharted-island events
- `game/src/art.js` — all SVG art: foes, cards, icons, the lighthouse
- `game/src/audio.js` — synthesised waves, bells and card snaps
- `game/src/screens.js` — pure HTML rendering for every screen
- `game/src/main.js` — run state, input, persistence, screenshot staging
- `tests/simulate.mjs` — a greedy bot plays whole runs headlessly and
  asserts the card-zone invariant after every action (`node tests/simulate.mjs 300`)
- `main.ts` — hands `game/` and `screenshots/` to the grader with the dossier

## License

MIT. See `LICENSE`.
