// Ladderlight — scoring. One job: turn a rung into points.
// A rung pays its letters' values, a rung that uses the ladder's spark
// letter pays a flat bonus, and rungs climbed quickly in a row build a
// streak that pays a growing bonus. Finishing a ladder pays the seconds
// left on the clock.
import {
  LETTER_VALUES,
  RUNG_POINTS_PER_VALUE,
  SPARK_BONUS,
  STREAK_BONUS,
  TIME_BONUS_PER_SECOND,
} from './config.js';

export function letterValueSum(word) {
  let sum = 0;
  for (const ch of word) sum += LETTER_VALUES[ch] ?? 1;
  return sum;
}

export function rungPoints(word, spark, streak) {
  const base = letterValueSum(word) * RUNG_POINTS_PER_VALUE;
  const sparkBonus = word.includes(spark) ? SPARK_BONUS : 0;
  const streakBonus = streak > 1 ? STREAK_BONUS * (streak - 1) : 0;
  return { base, sparkBonus, streakBonus, total: base + sparkBonus + streakBonus };
}

export function timeBonus(secondsLeft) {
  return Math.max(0, Math.floor(secondsLeft)) * TIME_BONUS_PER_SECOND;
}
