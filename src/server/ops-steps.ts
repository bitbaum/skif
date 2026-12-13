import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import { featureOn } from "@/config/features";
import { OPS_STEPS, type OpsStepKey } from "@/config/ops-checklist";
import { auditEvents } from "@/db/schema";
import type { Db } from "@/db/types";
import { audit } from "./audit";

/** Record a step, once per booking. False while the switch is off. */
export async function recordOpsStep(db: Db, actorSub: string, bookingId: string, key: OpsStepKey, env: Record<string, string | undefined> = process.env): Promise<boolean> {
  if (!featureOn("loanerDevice", env)) return false;
  if ((await listOpsSteps(db, bookingId)).some((s) => s.key === key && s.done)) return true;
  await audit(db, actorSub, OPS_STEPS.find((s) => s.key === key)!.action, { type: "BOOKING", id: bookingId });
  return true;
}

export async function listOpsSteps(db: Db, bookingId: string) {
  const events = await db
    .select()
    .from(auditEvents)
    .where(and(eq(auditEvents.subjectType, "BOOKING"), eq(auditEvents.subjectId, bookingId), inArray(auditEvents.action, OPS_STEPS.map((s) => s.action))))
    .orderBy(asc(auditEvents.at));
  return OPS_STEPS.map((step) => ({ ...step, done: events.find((e) => e.action === step.action) ?? null }));
}
