/** Confidential complaints, from a customer about their booking or from anyone
 * a Protector's work touched, without an account. The person's own words
 * (`body`) never leave Operations; the Protector sees only
 * `summaryForProtector`. */
import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { bookings } from "./bookings";
import { protectors } from "./people";
import { complaintCategory, complaintStatus, createdAt } from "./shared";

export const complaints = pgTable(
  "complaints",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Null until Operations finds which job a public complaint is about. */
    bookingId: uuid("booking_id").references(() => bookings.id),
    /** Null when it came from the public page. */
    customerSub: text("customer_sub"),
    /** Public complaints: when and where it was, in the person's words. */
    circumstances: text("circumstances"),
    /** Public complaints: how to reach them, if they chose to say. */
    contact: text("contact"),
    /** Public complaints: the hash of the address where they read the answer. */
    followHash: text("follow_hash").unique(),
    /** The Protector on the booking when the complaint was made, if any. */
    protectorId: uuid("protector_id").references(() => protectors.id),
    category: complaintCategory("category").notNull(),
    body: text("body").notNull(),
    status: complaintStatus("status").notNull().default("RECEIVED"),
    summaryForProtector: text("summary_for_protector"),
    protectorResponse: text("protector_response"),
    appeal: text("appeal"),
    /** What Operations tells the person who complained. */
    answer: text("answer"),
    /** Operations' reasoning. Operations-only. */
    decisionNote: text("decision_note"),
    decidedBy: text("decided_by"),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    index("complaints_status_idx").on(t.status),
    index("complaints_protector_idx").on(t.protectorId),
    index("complaints_booking_idx").on(t.bookingId),
  ],
);
