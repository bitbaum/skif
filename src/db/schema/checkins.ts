/**
 * The server half of "check in by HH:MM" (SKIF_FEATURE_CHECKIN_PUSH). No
 * account, no name, no message: the contacts' push subscriptions, the deadline
 * that times them, and the last known place only if the person chose it.
 * Deleted on check-in, or 24 hours after the warning (src/server/checkin.ts).
 */
import { doublePrecision, index, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";
import { createdAt } from "./shared";

export const checkins = pgTable(
  "checkins",
  {
    id: text("id").primaryKey(),
    /** SHA-256 of the secret the person's phone keeps. */
    secretHash: text("secret_hash").notNull(),
    /** The token in the link a contact opens. */
    invite: text("invite").notNull().unique(),
    deadline: timestamp("deadline", { withTimezone: true }).notNull(),
    placeLat: doublePrecision("place_lat"),
    placeLon: doublePrecision("place_lon"),
    firedAt: timestamp("fired_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("checkins_deadline_idx").on(t.deadline)],
);

export const checkinSubscriptions = pgTable(
  "checkin_subscriptions",
  {
    checkinId: text("checkin_id")
      .notNull()
      .references(() => checkins.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
  },
  (t) => [primaryKey({ columns: [t.checkinId, t.endpoint] })],
);
