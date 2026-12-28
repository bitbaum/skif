import { renderMail } from "@bitbaum/mail-kit";
import { z } from "zod";
import { MAIL_LOOK } from "@/config/mail-look";
import { OPS_ALERT_COPY, OPS_ALERT_NOTE, OPS_ALERT_REASON } from "@/config/ops-alerts";

/**
 * Operations alerts, composed without side effects. The only inputs are ids
 * and the event kind, so a message cannot carry personal data even by
 * accident: there is nothing personal to put in it.
 */
export type OpsAlertEvent =
  | { kind: "BOOKING_NEEDS_ASSIGNING"; bookingId: string }
  | { kind: "INCIDENT_FILED"; bookingId: string; reportId: string }
  | { kind: "PROTECTOR_APPLIED"; protectorId: string }
  | { kind: "COMPLAINT_FILED"; complaintId: string }
  | { kind: "ORGANISATION_ASKED"; organisationId: string };

export type OpsAlert = {
  to: string[];
  subject: string;
  text: string;
  html: string;
  /** Stable per event, so a retried send cannot mail Operations twice. */
  idempotencyKey: string;
};

/** A new booking needs Operations exactly when nobody is assigned to it yet. */
export function bookingAlert(booking: {
  id: string;
  status: string;
  protectorId: string | null;
}): OpsAlertEvent | null {
  return booking.status === "REQUESTED" && !booking.protectorId
    ? { kind: "BOOKING_NEEDS_ASSIGNING", bookingId: booking.id }
    : null;
}

/** Only incidents page Operations; routine job reports wait for the dashboard. */
export function reportAlert(report: { id: string; bookingId: string; kind: string }): OpsAlertEvent | null {
  return report.kind === "INCIDENT"
    ? { kind: "INCIDENT_FILED", bookingId: report.bookingId, reportId: report.id }
    : null;
}

/**
 * An application needs Operations when it is new, or when a rejected one was
 * reopened by an update. Saving a profile that is already waiting, or already
 * approved, says nothing: the first alert covers it.
 */
export function applicationAlert(
  before: string | undefined,
  protector: { id: string; status: string },
): OpsAlertEvent | null {
  const reopened = before === undefined || before === "REJECTED";
  return reopened && protector.status === "APPLIED" ? { kind: "PROTECTOR_APPLIED", protectorId: protector.id } : null;
}

const email = z.email();

/** SKIF_OPS_EMAIL: comma-separated addresses; blanks and malformed entries are
 * dropped, duplicates collapsed (case-insensitively). */
export function parseOpsRecipients(raw: string | undefined): string[] {
  const seen = new Map<string, string>();
  for (const part of (raw ?? "").split(",")) {
    const address = part.trim();
    if (email.safeParse(address).success && !seen.has(address.toLowerCase())) {
      seen.set(address.toLowerCase(), address);
    }
  }
  return [...seen.values()];
}

/** Short, human-quotable reference: the first 8 hex digits of an id. */
export function bookingReference(id: string): string {
  return id.replace(/-/g, "").slice(0, 8).toUpperCase();
}

/** The id an event is about, for its reference and its key. */
function subjectId(event: OpsAlertEvent): string {
  if (event.kind === "PROTECTOR_APPLIED") return event.protectorId;
  if (event.kind === "COMPLAINT_FILED") return event.complaintId;
  if (event.kind === "ORGANISATION_ASKED") return event.organisationId;
  return event.kind === "INCIDENT_FILED" ? event.reportId : event.bookingId;
}

/** The reference Operations quotes for an event: the booking's, or the
 * application's or complaint's own. */
export function alertReference(event: OpsAlertEvent): string {
  return bookingReference("bookingId" in event ? event.bookingId : subjectId(event));
}

/** One key per event (per incident, not per booking: a job can have several). */
export function opsAlertKey(event: OpsAlertEvent): string {
  return `skif-${event.kind.toLowerCase()}-${subjectId(event)}`;
}

/** Where an event that is not about a booking opens. */
const SECTION = { PROTECTOR_APPLIED: "protectors", COMPLAINT_FILED: "complaints", ORGANISATION_ASKED: "organisations" } as const;

/** Absolute link to the Operations page the event is about. */
export function opsLink(event: OpsAlertEvent, origin: string): string {
  const path =
    "bookingId" in event
      ? `/manage/bookings/${encodeURIComponent(event.bookingId)}`
      : `/manage/${SECTION[event.kind]}/${encodeURIComponent(subjectId(event))}`;
  return new URL(path, new URL(origin).origin).href;
}

export function composeOpsAlert(
  event: OpsAlertEvent,
  { recipients, origin }: { recipients: string[]; origin: string },
): OpsAlert {
  const copy = OPS_ALERT_COPY[event.kind];
  const ref = alertReference(event);
  const { html, text } = renderMail(MAIL_LOOK, {
    lang: "en",
    preheader: copy.headline,
    heading: copy.heading,
    blocks: [
      { type: "paragraph", text: copy.headline },
      { type: "paragraph", text: `${copy.refLabel}: **${ref}**` },
      { type: "button", label: copy.action, url: opsLink(event, origin) },
      { type: "note", text: OPS_ALERT_NOTE },
    ],
    footer: { reason: OPS_ALERT_REASON, unsubscribe: null },
  });
  return { to: recipients, subject: copy.subject(ref), text, html, idempotencyKey: opsAlertKey(event) };
}
