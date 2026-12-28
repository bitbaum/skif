/**
 * What several measures together do to one number, in words and never as a
 * sum: no study was found of several together. Pure.
 */
import { costRank, type CostTier } from "@/config/assessment";
import type { PlaceNumber } from "@/config/organisations";
import { findPlaceMeasure, type Effect } from "@/config/place-measures";

export type Outlook = Effect | "unknown";

/** What is taken from people is not outweighed by something mild next to it:
 * the hardest measure decides (docs/DOCTRINE.md). */
const HARDEST_DECIDES: readonly PlaceNumber[] = ["givenUp", "watched"];

export function outlook(chosen: readonly string[], number: Exclude<PlaceNumber, "spent">): { outlook: Outlook; because: string[]; studied: boolean } {
  const found = chosen.flatMap((key) => {
    const measure = findPlaceMeasure(key);
    const effect = measure?.effects[number];
    return measure && effect ? [{ key, effect, studied: measure.studied.includes(number) }] : [];
  });
  const has = (effect: Effect) => found.some((f) => f.effect === effect);
  const because = (...effects: Effect[]) => {
    const those = found.filter((f) => effects.includes(f.effect));
    return { because: those.map((f) => f.key), studied: those.length > 0 && those.every((f) => f.studied) };
  };
  if (has("worse") && (HARDEST_DECIDES.includes(number) || !(has("better") || has("mixed")))) return { outlook: "worse", ...because("worse") };
  if (has("worse") || (has("mixed") && !has("better"))) return { outlook: "mixed", ...because("worse", "mixed", "better") };
  if (has("better")) return { outlook: "better", ...because("better") };
  if (has("none")) return { outlook: "none", ...because("none") };
  return { outlook: "unknown", because: [], studied: false };
}

/** The dearest measure sets the cost shown. Null when nothing is chosen. */
export function dearest(chosen: readonly string[]): CostTier | null {
  const costs = chosen.flatMap((key) => findPlaceMeasure(key)?.cost ?? []);
  return costs.sort((a, b) => costRank(b) - costRank(a))[0] ?? null;
}
