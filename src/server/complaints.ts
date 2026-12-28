import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, asc, count, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { bookings, complaints } from "@/db/schema";
import type { Db } from "@/db/types";
import {
  complainantStatus,
  customerStatusLabel,
  isOpen,
  nextComplaintStatus,
  COMPLAINT_STATUSES,
  type ComplainantStatus,
  type ComplaintAction,
  type ComplaintStatus,
} from "@/domain/complaints";
import type { ComplaintActionInput, ComplaintInput, PublicComplaintInput } from "@/domain/inputs";
import { fail, ok, type Result } from "@/domain/result";

export type Complaint = typeof complaints.$inferSelect;

/** A customer complains about one of their own bookings. The Protector on it
 * is recorded, but learns nothing until Operations decides to ask them. */
export async function fileComplaint(
  db: Db,
  customerSub: string,
  bookingId: string,
  input: ComplaintInput,
): Promise<Result<Complaint>> {
  const [booking] = await db.select().from(bookings).where(eq(bookings.id, bookingId));
  if (!booking || booking.customerSub !== customerSub) return fail("Booking not found");
  const [row] = await db
    .insert(complaints)
    .values({ bookingId, customerSub, protectorId: booking.protectorId, ...input })
    .returning();
  return ok(row!);
}

const followHash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Someone a Protector's work touched, who booked nothing and needs no
 * account. The token returned is the only way back to the answer; only its
 * hash is kept. */
export async function filePublicComplaint(db: Db, input: PublicComplaintInput): Promise<{ id: string; token: string }> {
  const token = randomBytes(24).toString("base64url");
  const [row] = await db
    .insert(complaints)
    .values({ ...input, contact: input.contact || null, followHash: followHash(token) })
    .returning({ id: complaints.id });
  return { id: row!.id, token };
}

export type PublicComplaintView = Pick<Complaint, "category" | "createdAt" | "answer"> & { status: ComplainantStatus };

/** What the holder of the address reads: where it stands, and the answer.
 * Not their words, their contact, the job or who it is about: an address can
 * be seen by somebody else. */
export async function readPublicComplaint(db: Db, token: string): Promise<PublicComplaintView | null> {
  const [row] = await db.select().from(complaints).where(eq(complaints.followHash, followHash(token)));
  return row
    ? { category: row.category, createdAt: row.createdAt, answer: row.answer, status: complainantStatus(row.status) }
    : null;
}

/** Operations' words to the person who complained; the last one counts. */
export async function answerComplaint(db: Db, id: string, answer: string): Promise<Result> {
  const rows = await db.update(complaints).set({ answer }).where(eq(complaints.id, id)).returning({ id: complaints.id });
  return rows.length ? ok(undefined) : fail("Complaint not found");
}

/** Operations found the job a public complaint is about, by its reference
 * (the start of the booking's id). From then on it runs like any other. */
export async function linkComplaint(db: Db, id: string, reference: string): Promise<Result> {
  const complaint = await getComplaint(db, id);
  if (!complaint) return fail("Complaint not found");
  if (complaint.bookingId) return fail("This complaint already belongs to a booking");
  const ref = reference.trim().toLowerCase();
  if (!/^[0-9a-f]{8}[0-9a-f-]*$/.test(ref)) return fail("Give the booking's reference: at least its first 8 characters");
  const found = await db
    .select({ id: bookings.id, protectorId: bookings.protectorId })
    .from(bookings)
    .where(sql`starts_with(${bookings.id}::text, ${ref})`)
    .limit(2);
  const [booking] = found;
  if (!booking) return fail("No booking has that reference");
  if (found.length > 1) return fail("More than one booking starts like that; give more of the reference");
  await db.update(complaints).set({ bookingId: booking.id, protectorId: booking.protectorId }).where(eq(complaints.id, id));
  return ok(undefined);
}

export type CustomerComplaintView = Pick<Complaint, "id" | "category" | "createdAt" | "answer"> & { status: string };

/** The customer sees their complaint and its outcome, not Operations' notes. */
export async function listCustomerComplaints(
  db: Db,
  customerSub: string,
  bookingId: string,
): Promise<CustomerComplaintView[]> {
  const rows = await db
    .select()
    .from(complaints)
    .where(and(eq(complaints.customerSub, customerSub), eq(complaints.bookingId, bookingId)))
    .orderBy(asc(complaints.createdAt));
  return rows.map((c) => ({ id: c.id, category: c.category, createdAt: c.createdAt, answer: c.answer, status: customerStatusLabel(c.status) }));
}

const OPEN_STATUSES = COMPLAINT_STATUSES.filter(isOpen);

export async function listOpenComplaints(db: Db): Promise<Complaint[]> {
  return db
    .select()
    .from(complaints)
    .where(inArray(complaints.status, OPEN_STATUSES))
    .orderBy(asc(complaints.createdAt));
}

export async function getComplaint(db: Db, id: string): Promise<Complaint | null> {
  const [row] = await db.select().from(complaints).where(eq(complaints.id, id));
  return row ?? null;
}

export async function listComplaintsForBooking(db: Db, bookingId: string): Promise<Complaint[]> {
  return db.select().from(complaints).where(eq(complaints.bookingId, bookingId)).orderBy(asc(complaints.createdAt));
}

/** What a Protector may see of a complaint: Operations' summary, never the
 * customer's words, and nothing until Operations has written that summary. */
export type ProtectorComplaintView = Pick<
  Complaint,
  "id" | "bookingId" | "category" | "status" | "summaryForProtector" | "protectorResponse" | "appeal" | "createdAt"
>;

export async function listComplaintsForProtector(db: Db, protectorId: string): Promise<ProtectorComplaintView[]> {
  return db
    .select({
      id: complaints.id,
      bookingId: complaints.bookingId,
      category: complaints.category,
      status: complaints.status,
      summaryForProtector: complaints.summaryForProtector,
      protectorResponse: complaints.protectorResponse,
      appeal: complaints.appeal,
      createdAt: complaints.createdAt,
    })
    .from(complaints)
    .where(and(eq(complaints.protectorId, protectorId), isNotNull(complaints.summaryForProtector)))
    .orderBy(desc(complaints.createdAt));
}

export async function countUpheld(db: Db, protectorId: string): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(complaints)
    .where(and(eq(complaints.protectorId, protectorId), eq(complaints.status, "UPHELD")));
  return row?.n ?? 0;
}

type ComplaintActor = { role: "OPS"; sub: string } | { role: "PROTECTOR"; sub: string; protectorId: string };

/** Everything that happens to a complaint after it is filed. */
export async function actOnComplaint(
  db: Db,
  id: string,
  actor: ComplaintActor,
  input: ComplaintActionInput,
): Promise<Result<Complaint>> {
  const complaint = await getComplaint(db, id);
  const visibleToProtector =
    actor.role === "PROTECTOR" &&
    complaint?.protectorId === actor.protectorId &&
    complaint.summaryForProtector !== null;
  if (!complaint || (actor.role === "PROTECTOR" && !visibleToProtector)) return fail("Complaint not found");

  const next = nextComplaintStatus(complaint.status, input.action, actor.role);
  if (!next.success) return next;

  const changes = changesFor(complaint, input.action, input.text, next.data, actor.sub);
  if (!changes.success) return changes;

  const [row] = await db.update(complaints).set(changes.data).where(eq(complaints.id, id)).returning();
  return ok(row!);
}

function changesFor(
  c: Complaint,
  action: ComplaintAction,
  text: string,
  status: ComplaintStatus,
  actorSub: string,
): Result<Partial<Complaint>> {
  switch (action) {
    case "ASK_PROTECTOR":
      if (!c.protectorId) return fail("No Protector is known for this complaint yet");
      if (!text) return fail("Write the summary the Protector will see — not the customer's own words");
      return ok({ status, summaryForProtector: text });
    case "RESPOND":
      if (!text) return fail("Write your response");
      return ok({ status, protectorResponse: text });
    case "APPEAL":
      if (!text) return fail("Say why the decision should change");
      return ok({ status, appeal: text });
    case "UPHOLD":
    case "DISMISS": {
      // An upheld complaint about someone is always shared with them, so they can appeal.
      const needsSummary = action === "UPHOLD" && c.protectorId && !c.summaryForProtector;
      if (needsSummary && !text) return fail("Write what the Protector will be told, so they can appeal");
      return ok({
        status,
        decisionNote: text || null,
        decidedBy: actorSub,
        decidedAt: new Date(),
        ...(needsSummary ? { summaryForProtector: text } : {}),
      });
    }
  }
}
