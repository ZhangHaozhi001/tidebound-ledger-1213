// The chart: a branching archipelago route for one act. Floors run from
// the harbour (bottom) to the boss (top). Every node links to one or two
// nodes on the floor above, and every node is reachable from the start,
// so the road ahead is always a real choice and never a dead end.

export const NODE_KINDS = {
  fight: { label: 'Fight', icon: 'sword', hint: 'A hostile stretch of water' },
  elite: { label: 'Elite', icon: 'skull', hint: 'Something big. Relic if you win' },
  event: { label: 'Mystery', icon: 'question', hint: 'An uncharted island' },
  shop: { label: 'Chandler', icon: 'coin', hint: 'Cards, relics and flasks for gold' },
  rest: { label: 'Safe Harbour', icon: 'anchor', hint: 'Mend the boat, or hone a card' },
  boss: { label: 'Boss', icon: 'bell', hint: 'The end of this chart' },
};

const FLOOR_PLAN = [
  // floor 0 is always a fair fight; the shape below guarantees a shop,
  // a harbour and an elite choice on every chart.
  ['fight'],
  ['fight', 'event'],
  ['fight', 'fight', 'shop'],
  ['event', 'fight', 'rest'],
  ['elite', 'fight', 'event'],
  ['fight', 'shop', 'fight'],
  ['rest', 'elite', 'fight'],
  ['fight', 'event', 'fight'],
  ['shop', 'fight', 'rest'],
  ['elite', 'fight'],
  ['rest'],
  ['boss'],
];

export function makeChart(rng, act) {
  const floors = FLOOR_PLAN.map((kinds, floor) => {
    const shuffled = floor === 0 || floor >= FLOOR_PLAN.length - 2
      ? kinds.slice()
      : shuffle(kinds.slice(), rng);
    return shuffled.map((kind, col) => ({
      id: `${act}-${floor}-${col}`,
      act, floor, col, kind,
      cols: shuffled.length,
      jitter: (rng() - 0.5) * 0.5,
      next: [],
      visited: false,
    }));
  });

  for (let floor = 0; floor < floors.length - 1; floor++) {
    const here = floors[floor];
    const above = floors[floor + 1];
    for (const node of here) {
      const span = above.length === 1 ? [0] : nearestCols(node, above);
      for (const col of span) node.next.push(above[col].id);
    }
    // Guarantee every node above has at least one road into it.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const donor = here.reduce((best, n) =>
          Math.abs(xOf(n) - xOf(up)) < Math.abs(xOf(best) - xOf(up)) ? n : best, here[0]);
        donor.next.push(up.id);
      }
    }
    for (const node of here) node.next = [...new Set(node.next)];
  }
  return { act, floors, nodes: Object.fromEntries(floors.flat().map((n) => [n.id, n])) };
}

function nearestCols(node, above) {
  const x = xOf(node);
  const ranked = above
    .map((n) => ({ col: n.col, dist: Math.abs(xOf(n) - x) }))
    .sort((a, b) => a.dist - b.dist);
  const picks = [ranked[0].col];
  if (ranked[1] && ranked[1].dist < 0.34) picks.push(ranked[1].col);
  return picks;
}

export function xOf(node) {
  if (node.cols === 1) return 0.5;
  if (node.cols === 2) return (node.col === 0 ? 0.3 : 0.7) + node.jitter * 0.05;
  return 0.17 + (node.col / (node.cols - 1)) * 0.66 + node.jitter * 0.05;
}

export function yOf(node, floorCount) {
  return 1 - node.floor / (floorCount - 1);
}

export function reachableFrom(chart, currentId) {
  if (!currentId) return chart.floors[0].map((n) => n.id);
  const current = chart.nodes[currentId];
  return current ? current.next.slice() : [];
}

export function shuffle(list, rng) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Deterministic seedable RNG (mulberry32) so a run seed replays exactly.
export function makeRng(seed) {
  let state = seed >>> 0;
  const rng = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.state = () => state;
  rng.restore = (value) => { state = value >>> 0; };
  return rng;
}

export function seedFromText(text) {
  let hash = 2166136261;
  for (const ch of String(text)) {
    hash ^= ch.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
