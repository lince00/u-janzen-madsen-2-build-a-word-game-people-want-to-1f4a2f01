// Ladderlight — tuning and constants. One job: the numbers every other
// module reads (timer, scoring, ladder sizes, letter values).
export const LADDER_SECONDS = 90;
export const LADDERS_PER_GAME = 3;
export const STREAK_WINDOW_S = 10;
export const STREAK_BONUS = 10;
export const SPARK_BONUS = 50;
export const TIME_BONUS_PER_SECOND = 5;
export const RUNG_POINTS_PER_VALUE = 10;

// Scrabble-style letter values: rare letters pay more, so a rung through
// J, Q, X or Z is worth chasing even when the ladder does not need it.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

export const WORD_LEN = 4;
export const MAX_CHAIN_SHOWN = 9;

// The example ladder on the how-to-play screen.
export const EXAMPLE_LADDER = {
  start: 'COLD',
  target: 'WARM',
  path: ['COLD', 'CORD', 'WORD', 'WORM', 'WARM'],
};
