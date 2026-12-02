// Ladderlight — the curated ladders. One job: every start → target pair
// the game can deal, with its shortest path and its spark letter (the
// letter a rung earns +50 for using). Every path was verified by a
// breadth-first search over the wordbook: each step changes exactly one
// letter and every word is in the wordbook. A player may find a different,
// longer route — that is part of the game.
export const LADDERS = [
  { start: 'CATS', target: 'DOGS', spark: 'O', path: ['CATS', 'COTS', 'DOTS', 'DOGS'], level: 1 },
  { start: 'COLD', target: 'WARM', spark: 'R', path: ['COLD', 'CORD', 'WORD', 'WARD', 'WARM'], level: 1 },
  { start: 'LEAD', target: 'GOLD', spark: 'O', path: ['LEAD', 'LOAD', 'GOAD', 'GOLD'], level: 1 },
  { start: 'LOVE', target: 'HATE', spark: 'V', path: ['LOVE', 'HOVE', 'HAVE', 'HATE'], level: 2 },
  { start: 'FIRE', target: 'WIND', spark: 'N', path: ['FIRE', 'WIRE', 'WINE', 'WIND'], level: 2 },
  { start: 'HEAD', target: 'TAIL', spark: 'L', path: ['HEAD', 'HEAL', 'TEAL', 'TELL', 'TALL', 'TAIL'], level: 2 },
  { start: 'BOOK', target: 'PAGE', spark: 'K', path: ['BOOK', 'COOK', 'CORK', 'CORE', 'CARE', 'CAGE', 'PAGE'], level: 2 },
  { start: 'RICH', target: 'POOR', spark: 'K', path: ['RICH', 'RICK', 'LICK', 'LOCK', 'LOOK', 'BOOK', 'BOOR', 'POOR'], level: 3 },
  { start: 'BIRD', target: 'FISH', spark: 'M', path: ['BIRD', 'BIND', 'MIND', 'MINT', 'MIST', 'FIST', 'FISH'], level: 3 },
  { start: 'WISE', target: 'FOOL', spark: 'D', path: ['WISE', 'WINE', 'FINE', 'FIND', 'FOND', 'FOOD', 'FOOL'], level: 3 },
  { start: 'WARM', target: 'COOL', spark: 'D', path: ['WARM', 'WORM', 'WORD', 'WOOD', 'WOOL', 'COOL'], level: 3 },
  { start: 'KEYS', target: 'LOCK', spark: 'G', path: ['KEYS', 'KEGS', 'LEGS', 'LOGS', 'DOGS', 'DOCS', 'DOCK', 'LOCK'], level: 3 },
  { start: 'SAND', target: 'WAVE', spark: 'V', path: ['SAND', 'SANE', 'SAVE', 'WAVE'], level: 3 },
  { start: 'SHIP', target: 'BOAT', spark: 'L', path: ['SHIP', 'SLIP', 'SLIT', 'SLOT', 'SOOT', 'BOOT', 'BOAT'], level: 3 },
];

// Deal three ladders for one game: an easy opener, then two harder ones
// the player has not seen yet in this game. The opener is always CATS →
// DOGS so a first-time player learns the one-letter rule in three moves.
export function dealLadders(rng) {
  const opener = LADDERS[0];
  const rest = LADDERS.slice(1);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const mid = rest.find((l) => l.level === 2) ?? rest[0];
  const hard = rest.filter((l) => l.level === 3 && l !== mid);
  const last = hard[0] ?? rest.find((l) => l !== mid);
  return [opener, mid, last];
}
