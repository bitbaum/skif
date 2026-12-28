import "server-only";
import { conventionalFrom, fromAddress, isMailConfigured, sendMail } from "@bitbaum/mail-kit";
import { createHash } from "node:crypto";
import { and, asc, desc, eq, gte, inArray, lt } from "drizzle-orm";
import { ORG_KEPT_DAYS, ORG_LIMITS } from "@/config/organisations";
import { OPS_ALERT_SENDER_NAME } from "@/config/ops-alerts";
import { measureTitles, organisationWords } from "@/config/text/organisations";
import { organisationCounts, organisationForecasts, organisations } from "@/db/schema";
import type { Db } from "@/db/types";
import type { CountInput, ForecastInput, OrganisationRequest } from "@/domain/organisations";
import { isLocale } from "@/i18n/locales";
import { skifAddress } from "./mail";

/** Organisations that asked for Skif. Every reader and writer but
 * `saveRequest` is for somebody who runs Skif: check `caller()` first. */
export type Organisation = typeof organisations.$inferSelect;
export type OrganisationCount = typeof organisationCounts.$inferSelect;
export type OrganisationForecast = typeof organisationForecasts.$inferSelect;

export async function saveRequest(db: Db, request: OrganisationRequest): Promise<string> {
  const [row] = await db.insert(organisations).values({ ...request, howOften: request.howOften ?? null }).returning({ id: organisations.id });
  return row!.id;
}

/** A closed request that led to nothing goes after ORG_KEPT_DAYS, as the page
 * promises. Pilots and customers stay until somebody deletes them. */
export async function purgeOldRequests(db: Db, now: Date = new Date()): Promise<void> {
  const cutoff = new Date(now.getTime() - ORG_KEPT_DAYS * 86_400_000);
  await db.delete(organisations).where(and(lt(organisations.closedAt, cutoff), inArray(organisations.stage, ["ASKED", "TALKING", "ENDED"])));
}

/** Newest first; the ones still waiting for an answer before the rest. */
export async function listOrganisations(db: Db): Promise<Organisation[]> {
  await purgeOldRequests(db);
  const rows = await db.select().from(organisations).orderBy(desc(organisations.createdAt));
  return [...rows.filter((o) => !o.closedAt), ...rows.filter((o) => o.closedAt)];
}

export async function getOrganisation(db: Db, id: string) {
  const [organisation] = await db.select().from(organisations).where(eq(organisations.id, id));
  if (!organisation) return null;
  const [counts, forecasts] = await Promise.all([
    db.select().from(organisationCounts).where(eq(organisationCounts.organisationId, id)).orderBy(asc(organisationCounts.from)),
    db.select().from(organisationForecasts).where(eq(organisationForecasts.organisationId, id)).orderBy(asc(organisationForecasts.startsOn)),
  ]);
  return { organisation, counts, forecasts };
}

export async function setStage(db: Db, id: string, change: Pick<Organisation, "stage" | "note">): Promise<void> {
  await db.update(organisations).set(change).where(eq(organisations.id, id));
}

export async function setClosed(db: Db, id: string, closed: boolean): Promise<void> {
  await db.update(organisations).set({ closedAt: closed ? new Date() : null }).where(eq(organisations.id, id));
}

export async function addCount(db: Db, organisationId: string, input: CountInput): Promise<void> {
  await db.insert(organisationCounts).values({ organisationId, ...input });
}

/**
 * Write a forecast down. It can be changed until the day its measure starts,
 * and never after: what is said once the numbers come in is not a forecast.
 */
export async function addForecast(db: Db, organisationId: string, input: ForecastInput): Promise<"SAID" | "STARTED" | "FIXED"> {
  const today = new Date().toISOString().slice(0, 10);
  if (input.startsOn < today) return "STARTED";
  const { low, high, startsOn } = input;
  const said = await db
    .insert(organisationForecasts)
    .values({ organisationId, ...input })
    .onConflictDoUpdate({
      target: [organisationForecasts.organisationId, organisationForecasts.measure, organisationForecasts.number],
      set: { low, high, startsOn, createdAt: new Date() },
      setWhere: gte(organisationForecasts.startsOn, today),
    })
    .returning({ id: organisationForecasts.id });
  return said.length > 0 ? "SAID" : "FIXED";
}

/** Take back a count typed wrongly. A forecast is never deleted: it was said. */
export async function removeCount(db: Db, organisationId: string, id: string): Promise<void> {
  const [row] = await db.select().from(organisationCounts).where(eq(organisationCounts.id, id));
  if (row?.organisationId === organisationId) await db.delete(organisationCounts).where(eq(organisationCounts.id, id));
}

/** Remove an organisation and everything counted there: theirs to ask for at any time. */
export async function deleteOrganisation(db: Db, id: string): Promise<void> {
  await db.delete(organisations).where(eq(organisations.id, id));
}

/** The answer already written, in the language they wrote in. */
export function replyDraft(o: Organisation): string {
  const locale = isLocale(o.locale) ? o.locale : "en";
  return organisationWords(locale).replyText({ person: o.person, organisation: o.name, wanted: measureTitles(o.wanted, locale) });
}

type Env = Record<string, string | undefined>;

/** Send the answer; the request is closed only when the mail went. */
export async function replyToOrganisation(db: Db, id: string, body: string, deps: { send?: typeof sendMail; env?: Env } = {}): Promise<boolean> {
  const env = deps.env ?? process.env;
  const text = body.trim().slice(0, ORG_LIMITS.reply);
  const found = await getOrganisation(db, id);
  if (!found || !text || !isMailConfigured(env)) return false;
  const { organisation: o } = found;
  try {
    const result = await (deps.send ?? sendMail)(
      {
        to: o.email,
        subject: organisationWords(isLocale(o.locale) ? o.locale : "en").replySubject,
        text,
        from: fromAddress(env) ?? conventionalFrom(OPS_ALERT_SENDER_NAME),
        replyTo: skifAddress(env),
      },
      { env, idempotencyKey: `organisation-${createHash("sha256").update(`${o.id}\n${text}`).digest("hex").slice(0, 32)}` },
    );
    if (!result.sent) {
      console.warn("organisation reply not sent", { id: o.id, error: result.error, status: result.status });
      return false;
    }
  } catch (error) {
    console.warn("organisation reply not sent", { id: o.id, error: error instanceof Error ? error.name : "unknown" });
    return false;
  }
  const now = new Date();
  await db
    .update(organisations)
    .set({ reply: text, repliedAt: now, closedAt: now, stage: o.stage === "ASKED" ? "TALKING" : o.stage })
    .where(eq(organisations.id, id));
  return true;
}
