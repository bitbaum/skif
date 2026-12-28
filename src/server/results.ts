import "server-only";
import { count, eq, isNotNull } from "drizzle-orm";
import { ORG_STAGES, OWN_NUMBERS, type OwnNumber } from "@/config/organisations";
import { assessments, bookings, complaints, inboundMail, organisationCounts, organisationForecasts, organisations, stepOutcomes } from "@/db/schema";
import type { Db } from "@/db/types";
import { beforeAndSince, checkForecast } from "@/domain/organisations";

/**
 * How well Skif does what it says, from rows it keeps anyway: the seven
 * numbers of src/config/organisations.ts. A share of nothing is not 0 %: it is
 * "nothing to show yet", and `of` says how much a figure rests on.
 */
export type Result = { key: OwnNumber; n: number | null; of: number };

const HOUR = 3_600_000;

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

export async function ownResults(db: Db): Promise<Result[]> {
  const [counts, forecasts, asked, mails, plans, steps, [done], [upheld]] = await Promise.all([
    db.select().from(organisationCounts),
    db.select().from(organisationForecasts),
    db.select({ at: organisations.createdAt, answered: organisations.repliedAt }).from(organisations).where(isNotNull(organisations.repliedAt)),
    db.select({ at: inboundMail.receivedAt, answered: inboundMail.repliedAt }).from(inboundMail).where(isNotNull(inboundMail.repliedAt)),
    db.select({ plan: assessments.plan }).from(assessments),
    db.select({ helped: stepOutcomes.helped }).from(stepOutcomes).where(isNotNull(stepOutcomes.helped)),
    db.select({ n: count() }).from(bookings).where(eq(bookings.status, "COMPLETED")),
    db.select({ n: count() }).from(complaints).where(eq(complaints.status, "UPHELD")),
  ]);

  const places = Map.groupBy(forecasts, (f) => f.organisationId);
  const checked = [...places].map(([id, said]) => {
    const here = counts.filter((c) => c.organisationId === id);
    const start = said.map((f) => f.startsOn).sort()[0]!;
    return { here, start, results: said.map((f) => ({ number: f.number, check: checkForecast(f, said, here) })) };
  });
  // Written down afterwards is not a forecast, whatever it says.
  const judged = checked.flatMap((p) => p.results).filter((r) => r.check && r.check.saidBefore && r.check.verdict !== "TOO_EARLY");
  const right = judged.filter((r) => r.check!.verdict !== "MISSED");
  const hurt = checked.map((p) => p.results.find((r) => r.number === "hurt")?.check).filter((c) => c != null && c.verdict !== "TOO_EARLY");
  const cost = checked
    .map((p) => (["givenUp", "watched"] as const).map((n) => beforeAndSince(p.here, n, p.start)).filter((x) => x.before !== null && x.since !== null))
    .filter((x) => x.length > 0);
  const waits = [...asked, ...mails].map((r) => (r.answered!.getTime() - r.at.getTime()) / HOUR);

  const found: Record<OwnNumber, Omit<Result, "key">> = {
    forecast: { n: judged.length ? right.length : null, of: judged.length },
    hurt: { n: hurt.length ? hurt.filter((c) => c!.high !== null && c!.high < 0).length : null, of: hurt.length },
    cost: { n: cost.length ? cost.filter((x) => x.some((v) => v.since! > v.before!)).length : null, of: cost.length },
    answer: { n: median(waits), of: waits.length },
    nothingSold: { n: plans.length ? plans.filter((p) => p.plan.nothingToBuy).length : null, of: plans.length },
    helped: { n: steps.length ? steps.filter((s) => s.helped !== "NO").length : null, of: steps.length },
    harmByUs: { n: done!.n || upheld!.n ? upheld!.n : null, of: done!.n },
  };
  return OWN_NUMBERS.map((key) => ({ key, ...found[key] }));
}

/** How many organisations are at each stage. */
export async function stageCounts(db: Db): Promise<Record<(typeof ORG_STAGES)[number], number>> {
  const rows = await db.select({ stage: organisations.stage, n: count() }).from(organisations).groupBy(organisations.stage);
  return Object.fromEntries(ORG_STAGES.map((s) => [s, rows.find((r) => r.stage === s)?.n ?? 0])) as Record<(typeof ORG_STAGES)[number], number>;
}
