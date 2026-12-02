// Ladderlight — the game state. One job: own the rules (one letter per
// rung, real word, beat the clock) and every number the screens show.
// It knows nothing about the DOM; render.js reads it, input.js feeds it.
import {
  LADDER_SECONDS,
  LADDERS_PER_GAME,
  STREAK_WINDOW_S,
  WORD_LEN,
} from './config.js';
import { WORDS } from './words.js';
import { dealLadders } from './ladders.js';
import { rungPoints, timeBonus } from './scoring.js';

export function changedPositions(a, b) {
  const out = [];
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) out.push(i);
  return out;
}

export function checkGuess(word, current) {
  if (word.length !== WORD_LEN) return { ok: false, reason: `A rung is ${WORD_LEN} letters — type ${WORD_LEN}.` };
  if (word === current) return { ok: false, reason: 'That is the word you are standing on — change a letter.' };
  if (!WORDS.has(word)) return { ok: false, reason: `${word} is not in the wordbook — try another word.` };
  const changed = changedPositions(word, current);
  if (changed.length !== 1) {
    return {
      ok: false,
      reason: `Change exactly ONE letter — ${word} changes ${changed.length}.`,
    };
  }
  return { ok: true, changed };
}

export class LadderGame {
  constructor(rng) {
    this.rng = rng;
    this.screen = 'title';
    this.ladders = [];
    this.ladderIndex = 0;
    this.chain = [];
    this.input = '';
    this.score = 0;
    this.secondsLeft = LADDER_SECONDS;
    this.streak = 0;
    this.bestStreak = 0;
    this.rungsTotal = 0;
    this.bestRung = 0;
    this.laddersDone = 0;
    this.ladderResults = [];
    this.lastRungAt = 0;
    this.elapsed = 0;
    this.feedback = { text: 'Type a word, then press Enter.', kind: 'info' };
    this.lastRungPoints = null;
    this.lastTimeBonus = 0;
    this.timedOut = false;
  }

  get ladder() {
    return this.ladders[this.ladderIndex];
  }

  get currentWord() {
    return this.chain[this.chain.length - 1];
  }

  get rungsInLadder() {
    return this.chain.length - 1;
  }

  get par() {
    return this.ladder ? this.ladder.path.length - 1 : 0;
  }

  startGame() {
    this.ladders = dealLadders(this.rng);
    this.ladderIndex = 0;
    this.score = 0;
    this.rungsTotal = 0;
    this.bestStreak = 0;
    this.bestRung = 0;
    this.laddersDone = 0;
    this.ladderResults = [];
    this.elapsed = 0;
    this.startLadder();
  }

  startLadder() {
    this.chain = [this.ladder.start];
    this.input = '';
    this.secondsLeft = LADDER_SECONDS;
    this.streak = 0;
    this.lastRungAt = 0;
    this.timedOut = false;
    this.lastRungPoints = null;
    this.lastTimeBonus = 0;
    this.screen = 'playing';
    this.feedback = {
      text: `Climb from ${this.ladder.start} to ${this.ladder.target} — change one letter at a time.`,
      kind: 'info',
    };
  }

  // The clock. Called with real seconds; returns 'timeout' once, else null.
  tick(dt) {
    if (this.screen !== 'playing') return null;
    this.elapsed += dt;
    this.secondsLeft -= dt;
    if (this.secondsLeft <= 0) {
      this.secondsLeft = 0;
      this.onTimeout();
      return 'timeout';
    }
    return null;
  }

  onTimeout() {
    this.timedOut = true;
    this.finishLadder(false);
  }

  submitWord(raw) {
    if (this.screen !== 'playing') return null;
    const word = raw.toUpperCase().replace(/[^A-Z]/g, '');
    const verdict = checkGuess(word, this.currentWord);
    if (!verdict.ok) {
      this.feedback = { text: verdict.reason, kind: 'bad' };
      return { accepted: false, reason: verdict.reason };
    }
    const fast = this.lastRungAt > 0 && this.elapsed - this.lastRungAt <= STREAK_WINDOW_S;
    this.streak = fast ? this.streak + 1 : 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const points = rungPoints(word, this.ladder.spark, this.streak);
    this.score += points.total;
    this.bestRung = Math.max(this.bestRung, points.total);
    this.chain.push(word);
    this.rungsTotal += 1;
    this.lastRungAt = this.elapsed;
    this.lastRungPoints = { word, changed: verdict.changed, ...points, streak: this.streak };
    this.input = '';
    if (word === this.ladder.target) {
      this.lastTimeBonus = timeBonus(this.secondsLeft);
      this.score += this.lastTimeBonus;
      this.finishLadder(true);
      return { accepted: true, finished: true, points };
    }
    const sparkNote = word.includes(this.ladder.spark) ? ' Spark letter! +50.' : '';
    const left = this.par - this.rungsInLadder;
    this.feedback = {
      text: `+${points.total} — ${word} climbs the ladder.${sparkNote} ${left > 0 ? `${left} rung${left === 1 ? '' : 's'} to par.` : 'On par — the target is one rung away!'}`,
      kind: 'good',
    };
    return { accepted: true, finished: false, points };
  }

  finishLadder(won) {
    if (won) this.laddersDone += 1;
    this.ladderResults.push({
      start: this.ladder.start,
      target: this.ladder.target,
      won,
      rungs: this.rungsInLadder,
      par: this.par,
      timedOut: this.timedOut,
    });
    this.screen = 'ladderDone';
  }

  continueAfterLadder() {
    if (this.ladderIndex + 1 < LADDERS_PER_GAME) {
      this.ladderIndex += 1;
      this.startLadder();
    } else {
      this.screen = 'over';
    }
  }

  backToTitle() {
    this.screen = 'title';
    this.input = '';
    this.feedback = { text: 'Type a word, then press Enter.', kind: 'info' };
  }
}
