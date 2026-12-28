/**
 * Said beforehand, compared afterwards. Pure.
 *
 * Skif writes down what a measure will do to a number BEFORE it starts, as a
 * range ("20 to 40 % fewer people hurt"), and compares it with what was
 * counted. The answer has to survive small numbers: three people hurt one
 * month and two the next is not "33 % fewer", it is chance. So counts are
 * compared as rates with their uncertainty, and "too early to say" is an
 * answer.
 */

/** A count over a length of time: 14 people hurt in 60 days. */
export type Counted = { count: number; days: number };

/** What was said beforehand, as a change in percent: -40 to -20. */
export type Forecast = { from: number; to: number };

export type Verdict = "KEPT" | "BETTER" | "MISSED" | "TOO_EARLY";

export type Comparison = {
  /** The change in percent, and the range it lies in with 95 % certainty. */
  change: number | null;
  low: number | null;
  high: number | null;
  verdict: Verdict;
};

const Z95 = 1.96;
const percent = (ratio: number) => Math.round((ratio - 1) * 100);

/** The change from before to after, and its range. Null when either side has nothing counted. */
export function change(before: Counted, after: Counted): { ratio: number; low: number; high: number } | null {
  if (before.count <= 0 || after.count <= 0 || before.days <= 0 || after.days <= 0) return null;
  const ratio = after.count / after.days / (before.count / before.days);
  const spread = Math.exp(Z95 * Math.sqrt(1 / before.count + 1 / after.count));
  return { ratio, low: ratio / spread, high: ratio * spread };
}

/**
 * For a number that should fall. The forecast is KEPT when a fall is certain
 * and fits what was said, BETTER when even the weakest reading beats it,
 * MISSED when even the strongest reading stays short of it. Everything else
 * is too early to say.
 */
export function compare(forecast: Forecast, before: Counted, after: Counted): Comparison {
  const c = change(before, after);
  if (!c) return { change: null, low: null, high: null, verdict: "TOO_EARLY" };
  const strongest = 1 + Math.min(forecast.from, forecast.to) / 100;
  const weakest = 1 + Math.max(forecast.from, forecast.to) / 100;
  const verdict: Verdict = c.high < strongest ? "BETTER" : c.low > weakest ? "MISSED" : c.high < 1 ? "KEPT" : "TOO_EARLY";
  return { change: percent(c.ratio), low: percent(c.low), high: percent(c.high), verdict };
}

/**
 * How many people must have been hurt before, and how long the same time
 * after must be, to show a fall of `fall` (0.3 is 30 %) with 5 % error and
 * 80 % power: two counts compared.
 */
export function casesNeeded(fall: number): number {
  const z = 1.96 + 0.8416;
  return Math.ceil((z * z * (2 - fall)) / (fall * fall));
}

/** Months of counting before, and the same again after. */
export function monthsToKnow(perMonth: number, fall: number): number {
  return Math.ceil(casesNeeded(fall) / perMonth);
}
