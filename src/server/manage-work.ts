import "server-only";
import type { InboxItem, PreparedAction, Provider } from "@bitbaum/adminkit";
import { isMailConfigured } from "@bitbaum/mail-kit";
import { complaintCategoryLabel } from "@/config/complaints";
import { MAIL_KIND_LABELS } from "@/config/mail";
import { severityLabel } from "@/config/reports";
import { organisationWords } from "@/config/text/organisations";
import type { Db } from "@/db/types";
import { parseQueueQuery } from "@/domain/ops-queue";
import { counted } from "@/domain/plural";
import { listOpenComplaints } from "./complaints";
import { listOpenIncidents } from "./feedback";
import { listInbox } from "./mail";
import { listOpsQueue } from "./ops-queue";
import { listOrganisations, replyDraft, type Organisation } from "./organisations";
import { listProtectors } from "./protectors";

/**
 * What waits for somebody who runs Skif, prepared: the reply is written, the
 * page to open is named (@bitbaum/adminkit, "Prepared work").
 */
const words = organisationWords("en");
const ORG = "org:";
const inboxId = (o: Organisation) => `${ORG}${o.id}`;
/** The organisation an Inbox item is about, or null for another kind of item. */
export const organisationOf = (id: string) => (id.startsWith(ORG) ? id.slice(ORG.length) : null);

/** Requests are an admin's: they hold somebody's name and address. */
export function workProviders(db: Db, admin: boolean): Provider[] {
  const requests: Provider = async () =>
    (await listOrganisations(db))
      .filter((o) => !o.closedAt)
      .map((o) => ({
        id: inboxId(o),
        area: "customers",
        urgency: "now",
        title: `${o.name} asked for a pilot.`,
        detail: `${words.kinds[o.kind].name}. The reply is written: read it through and send it.`,
        draft: { kind: "mail", to: o.email, subject: organisationWords(o.locale as "en").replySubject, body: replyDraft(o) },
        act: { label: "Read and send the reply", href: `inbox#r-${inboxId(o)}` },
        since: o.createdAt.toISOString(),
      }));

  const incidents: Provider = async () =>
    (await listOpenIncidents(db)).map((i) => ({
      id: `incident:${i.id}`,
      area: "quality",
      urgency: "now",
      title: "A Protector reported an incident.",
      detail: i.severity ? `Severity: ${severityLabel(i.severity).toLowerCase()}.` : "Severity unknown.",
      act: { label: "Review the incident", href: `/manage/bookings/${i.bookingId}` },
      since: i.createdAt.toISOString(),
    }));

  const complaints: Provider = async () =>
    (await listOpenComplaints(db)).map((c) => ({
      id: `complaint:${c.id}`,
      area: "quality",
      urgency: "now",
      title: "Somebody complained and waits for an answer.",
      detail: `About: ${complaintCategoryLabel(c.category).toLowerCase()}.`,
      act: { label: "Read the complaint", href: `/manage/complaints/${c.id}` },
      since: c.createdAt.toISOString(),
    }));

  const bookings: Provider = async () => {
    const { waiting } = await listOpsQueue(db, parseQueueQuery({}));
    return waiting === 0
      ? []
      : [
          {
            id: "bookings",
            area: "customers",
            urgency: "now",
            title: `${counted(waiting, "booking needs", "bookings need")} a Protector.`,
            act: { label: "Assign a Protector", href: "operations#bookings" },
          },
        ];
  };

  const mail: Provider = async () =>
    (await listInbox(db)).open.map((m) => ({
      id: `mail:${m.id}`,
      area: "customers",
      urgency: m.urgency === "urgent" ? "now" : "soon",
      title: `A message waits for an answer: ${m.subject || "(no subject)"}`,
      detail: m.summary,
      act: { label: "Read and answer", href: `/manage/mail/${encodeURIComponent(m.id)}` },
      since: m.receivedAt.toISOString(),
    }));

  const applications: Provider = async () =>
    (await listProtectors(db))
      .filter((p) => p.status === "APPLIED")
      .map((p) => ({
        id: `protector:${p.id}`,
        area: "people",
        urgency: "soon",
        title: `${p.displayName} wants to be a Protector.`,
        act: { label: "Review the application", href: `/manage/protectors/${p.id}` },
        since: p.createdAt.toISOString(),
      }));

  const health: Provider = async (): Promise<PreparedAction[]> =>
    isMailConfigured()
      ? []
      : [
          {
            id: "health:mail",
            area: "health",
            urgency: "now",
            title: "This site cannot send mail.",
            detail: "No alert reaches you, and nobody can sign in by link.",
            act: { label: "See what is missing", href: "health" },
          },
        ];

  return [health, incidents, complaints, bookings, mail, applications, ...(admin ? [requests] : [])];
}

/** What people sent. A mail is opened on its own page, where that is recorded;
 * here is only what it is about. */
export async function inboxItems(db: Db, admin: boolean): Promise<InboxItem[]> {
  const [requests, mail, complaints] = await Promise.all([admin ? listOrganisations(db) : [], listInbox(db), listOpenComplaints(db)]);
  const items: InboxItem[] = [
    ...requests.map((o) => ({
      id: inboxId(o),
      receivedAt: o.createdAt.toISOString(),
      from: o.name,
      byline: `${o.person} · ${o.email}`,
      kind: words.kinds[o.kind].name,
      message: o.message || undefined,
      replyTo: o.email,
      draft: replyDraft(o),
      done: o.closedAt !== null,
      act: { label: "Open this organisation", href: `/manage/organisations/${o.id}` },
      ...(o.reply && o.repliedAt ? { reply: { text: o.reply, at: o.repliedAt.toISOString() } } : {}),
    })),
    ...[...mail.open, ...mail.handled].map((m) => ({
      id: `mail:${m.id}`,
      receivedAt: m.receivedAt.toISOString(),
      from: m.subject || "(no subject)",
      byline: m.summary,
      kind: MAIL_KIND_LABELS[m.kind],
      done: m.handledAt !== null,
      act: { label: "Read and answer", href: `/manage/mail/${encodeURIComponent(m.id)}` },
    })),
    ...complaints.map((c) => ({
      id: `complaint:${c.id}`,
      receivedAt: c.createdAt.toISOString(),
      from: "A complaint",
      byline: complaintCategoryLabel(c.category),
      kind: "Complaint",
      done: false,
      act: { label: "Read the complaint", href: `/manage/complaints/${c.id}` },
    })),
  ];
  return items.sort((a, b) => Number(a.done) - Number(b.done) || b.receivedAt.localeCompare(a.receivedAt));
}
