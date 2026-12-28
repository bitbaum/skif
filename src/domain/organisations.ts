/**
 * What an organisation's page works out from what was counted there. Pure.
 */
import { z } from "zod";
import { COUNTED_BY, HOW_OFTEN, ORG_LIMITS, ORG_STAGES, PLACE_KINDS, PLACE_NUMBER_KEYS, type CountedBy, type HowOften, type PlaceNumber } from "@/config/organisations";
import { isPlaceMeasure } from "@/config/place-measures";
import { LOCALES } from "@/i18n/locales";
import { compare, type Comparison, type Counted, type Forecast } from "./forecast";

const DAY = 86_400_000;
const text = (max: number) => z.string().trim().max(max);
const day = z.iso.date();
const measures = z.array(z.string()).transform((keys) => [...new Set(keys.filter(isPlaceMeasure))]);

/** From the public form. Anything a browser could forge is dropped or refused here. */
export const organisationRequestInput = z.object({
  kind: z.enum(PLACE_KINDS),
  name: text(ORG_LIMITS.field).min(1),
  person: text(ORG_LIMITS.field).min(1),
  email: z.email().max(ORG_LIMITS.field),
  message: text(ORG_LIMITS.message).default(""),
  locale: z.enum(LOCALES),
  today: measures.default([]),
  wanted: measures.default([]),
  howOften: z
    .enum(HOW_OFTEN.map((h) => h.key) as [HowOften, ...HowOften[]])
    .optional()
    .catch(undefined),
});
export type OrganisationRequest = z.infer<typeof organisationRequestInput>;

export const stageInput = z.object({ stage: z.enum(ORG_STAGES), note: text(ORG_LIMITS.message).default("") });

export const countInput = z
  .object({ number: z.enum(PLACE_NUMBER_KEYS), from: day, to: day, value: z.coerce.number().min(0).max(1e9), countedBy: z.enum(COUNTED_BY) })
  .refine((c) => c.from <= c.to, { path: ["to"] })
  .refine((c) => !PERCENT.includes(c.number) || c.value <= 100, { path: ["value"] });
export type CountInput = z.infer<typeof countInput>;

export const forecastInput = z
  .object({ measure: z.string().refine(isPlaceMeasure), number: z.enum(PLACE_NUMBER_KEYS), low: z.coerce.number().int().min(-100).max(500), high: z.coerce.number().int().min(-100).max(500), startsOn: day })
  .transform((f) => ({ ...f, low: Math.min(f.low, f.high), high: Math.max(f.low, f.high) }));
export type ForecastInput = z.infer<typeof forecastInput>;

/** Shares are read as they are; everything else is a total over the days counted. */
const PERCENT: readonly PlaceNumber[] = ["feltSafe", "putRight"];
export const isShare = (number: PlaceNumber) => PERCENT.includes(number);

export type Count = { number: PlaceNumber; from: string; to: string; value: number; countedBy: CountedBy };
export type Said = { measure: string; number: PlaceNumber; low: number; high: number; startsOn: string; createdAt: Date };

export function daysIn(count: Pick<Count, "from" | "to">): number {
  return Math.round((Date.parse(count.to) - Date.parse(count.from)) / DAY) + 1;
}

function total(counts: readonly Count[]): Counted {
  return { count: counts.reduce((n, c) => n + c.value, 0), days: counts.reduce((n, c) => n + daysIn(c), 0) };
}

/** What was counted before a day, and from it on. A count across the day belongs to neither. */
export function around(counts: readonly Count[], number: PlaceNumber, startsOn: string): { before: Count[]; after: Count[] } {
  const mine = counts.filter((c) => c.number === number);
  return { before: mine.filter((c) => c.to < startsOn), after: mine.filter((c) => c.from >= startsOn) };
}

export type Checked = Comparison & {
  /** Written down on or before the day it started? Later is not a forecast. */
  saidBefore: boolean;
  /** Another measure for the same number was started too: nobody can say which one did it. */
  shared: boolean;
  /** Anybody but us counted, before and after. */
  countedByOthers: boolean;
};

/** One forecast against what was counted. Null for a share: those are shown, not judged. */
export function checkForecast(said: Said, all: readonly Said[], counts: readonly Count[]): Checked | null {
  if (isShare(said.number)) return null;
  const { before, after } = around(counts, said.number, said.startsOn);
  const forecast: Forecast = { from: said.low, to: said.high };
  return {
    ...compare(forecast, total(before), total(after)),
    saidBefore: said.createdAt.toISOString().slice(0, 10) <= said.startsOn,
    shared: all.some((other) => other !== said && other.number === said.number && other.measure !== said.measure),
    countedByOthers: [...before, ...after].length > 0 && [...before, ...after].every((c) => c.countedBy !== "us"),
  };
}

/** A number before the first measure and since: per 30 days, or the latest share. */
export function beforeAndSince(counts: readonly Count[], number: PlaceNumber, startsOn: string | null): { before: number | null; since: number | null } {
  const { before, after } = startsOn ? around(counts, number, startsOn) : { before: counts.filter((c) => c.number === number), after: [] };
  const read = (list: readonly Count[]) => {
    if (list.length === 0) return null;
    if (isShare(number)) return [...list].sort((a, b) => a.to.localeCompare(b.to)).at(-1)!.value;
    const { count, days } = total(list);
    return Math.round((count / days) * 300) / 10;
  };
  return { before: read(before), since: read(after) };
}
