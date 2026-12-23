import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { and, eq, isNull, lt, lte, or } from "drizzle-orm";
import { z } from "zod";
import { CHECKIN_KEEP_AFTER_FIRE_MS, CHECKIN_MAX_AHEAD_MS, CHECKIN_MAX_CONTACTS, CHECKIN_RETRY_MS } from "@/config/checkin";
import { checkins, checkinSubscriptions } from "@/db/schema";
import type { Db } from "@/db/types";
import { brand } from "@/config/brand";
import { osmLink } from "@/lib/alert/compose";
import { isPushEndpoint, type Sent, type Subscription } from "./push";

const token = () => randomBytes(24).toString("base64url");
const hash = (secret: string) => createHash("sha256").update(secret).digest("hex");

export const newCheckin = (now: Date) =>
  z.object({
    deadline: z.iso
      .datetime()
      .transform((v) => new Date(v))
      .refine((d) => d > now && d.getTime() - now.getTime() <= CHECKIN_MAX_AHEAD_MS),
    place: z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) }).optional(),
  });

export const joining = z.object({
  invite: z.string().min(1).max(100),
  subscription: z.object({
    endpoint: z.string().max(1000).refine(isPushEndpoint),
    keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
  }),
});

export async function createCheckin(db: Db, input: z.infer<ReturnType<typeof newCheckin>>) {
  const [id, secret, invite] = [token(), token(), token()];
  await db.insert(checkins).values({
    id,
    secretHash: hash(secret),
    invite,
    deadline: input.deadline,
    placeLat: input.place?.lat,
    placeLon: input.place?.lon,
  });
  return { id, secret, invite };
}

async function owned(db: Db, id: string, secret: string) {
  const [row] = await db.select().from(checkins).where(eq(checkins.id, id));
  return row && timingSafeEqual(Buffer.from(row.secretHash, "hex"), Buffer.from(hash(secret), "hex")) ? row : null;
}

const subscriptionsOf = (db: Db, id: string) => db.select().from(checkinSubscriptions).where(eq(checkinSubscriptions.checkinId, id));

/** How many contacts have subscribed; null when the id or secret is wrong. */
export async function contactCount(db: Db, id: string, secret: string): Promise<number | null> {
  return (await owned(db, id, secret)) ? (await subscriptionsOf(db, id)).length : null;
}

/** Check-in: everything about it is deleted at once. */
export async function cancelCheckin(db: Db, id: string, secret: string): Promise<boolean> {
  if (!(await owned(db, id, secret))) return false;
  await db.delete(checkins).where(eq(checkins.id, id));
  return true;
}

export async function joinCheckin(db: Db, input: z.infer<typeof joining>): Promise<boolean> {
  const [row] = await db
    .select()
    .from(checkins)
    .where(and(eq(checkins.invite, input.invite), isNull(checkins.firedAt)));
  if (!row) return false;
  const { endpoint, keys } = input.subscription;
  const current = await subscriptionsOf(db, row.id);
  if (!current.some((s) => s.endpoint === endpoint) && current.length >= CHECKIN_MAX_CONTACTS) return false;
  await db
    .insert(checkinSubscriptions)
    .values({ checkinId: row.id, endpoint, p256dh: keys.p256dh, auth: keys.auth })
    .onConflictDoNothing();
  return true;
}

/** Fixed, so that no words of the person's are kept on the server. */
const WARNING = "Someone you are a check-in contact for has not checked in. Please try to reach them.\nEine Person, deren Rückmeldekontakt du bist, hat sich nicht gemeldet. Bitte versuch, sie zu erreichen.";

export type Send = (to: Subscription, payload: string) => Promise<Sent>;

/** One pass: delete what is past keeping, then warn for what has run out. A
 * warning that reached nobody is retried for an hour. */
export async function runCheckins(db: Db, send: Send, now: Date): Promise<void> {
  const ago = (ms: number) => new Date(now.getTime() - ms);
  await db
    .delete(checkins)
    .where(or(lt(checkins.firedAt, ago(CHECKIN_KEEP_AFTER_FIRE_MS)), lt(checkins.deadline, ago(CHECKIN_KEEP_AFTER_FIRE_MS + CHECKIN_RETRY_MS))));
  const due = await db
    .select()
    .from(checkins)
    .where(and(isNull(checkins.firedAt), lte(checkins.deadline, now)));
  for (const row of due) {
    const place = row.placeLat !== null && row.placeLon !== null ? osmLink({ lat: row.placeLat, lon: row.placeLon }) : null;
    const payload = JSON.stringify({ title: `${brand.name} check-in`, body: place ? `${WARNING}\n${place}` : WARNING, url: place ?? "/for-a-friend" });
    const subscriptions = await subscriptionsOf(db, row.id);
    let delivered = 0;
    let failed = 0;
    for (const s of subscriptions) {
      const sent = await send(s, payload);
      if (sent === "sent") delivered++;
      else if (sent === "failed") failed++;
      else await db.delete(checkinSubscriptions).where(and(eq(checkinSubscriptions.checkinId, row.id), eq(checkinSubscriptions.endpoint, s.endpoint)));
    }
    if (delivered > 0 || failed === 0 || row.deadline < ago(CHECKIN_RETRY_MS)) {
      await db.update(checkins).set({ firedAt: now }).where(eq(checkins.id, row.id));
    }
  }
}
