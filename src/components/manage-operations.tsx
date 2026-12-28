import Link from "next/link";
import { redirect } from "next/navigation";
import { isNarrowed } from "listkit";
import { ActionForm } from "@/components/action-form";
import { languagesText } from "@/components/booking";
import { QueueControls, QueuePager, QueueTable } from "@/components/ops-queue";
import { Badge, Card, Empty, formatWhen } from "@/components/ui";
import { serviceLabel } from "@/config/services";
import { getDb } from "@/db/client";
import { canonicalQueueHref, clearHref, pageHref, parseQueueQuery } from "@/domain/ops-queue";
import { listOpsQueue } from "@/server/ops-queue";
import { PROTECTOR_MOVES, PROTECTOR_STATUS_LABELS } from "@/domain/protector-status";
import { listOpenIncidents } from "@/server/feedback";
import { listOpenComplaints } from "@/server/complaints";
import { complaintCategoryLabel } from "@/config/complaints";
import { STATUS_LABELS as COMPLAINT_STATUS_LABELS } from "@/domain/complaints";
import { listProtectors } from "@/server/protectors";
import { interestCounts } from "@/server/academy";
import { listInbox, skifAddress } from "@/server/mail";
import { MAIL_KIND_LABELS, MAIL_RETENTION_DAYS } from "@/config/mail";
import { COURSES, type Course } from "@/config/academy";
import { severityLabel } from "@/config/reports";
import { REVIEW_LABELS } from "@/domain/incidents";
import { counted } from "@/domain/plural";
import { requireOps } from "@/server/viewer";
import { protectorStatusAction } from "@/app/(app)/manage/(office)/actions";

type SearchParams = Record<string, string | string[] | undefined>;

/** The product's own work, the back office's Operations screen. */
export async function OperationsScreen({ params }: { params: SearchParams }) {
  // Authorisation first and unchanged: the queue's "no filter" is every
  // booking, which is only ever Operations' to see.
  await requireOps();
  const query = parseQueueQuery(params);
  const canonical = canonicalQueueHref(params, query);
  if (canonical) redirect(canonical);

  const db = getDb();
  const [queue, protectors, incidents, openComplaints, training, inbox] = await Promise.all([
    listOpsQueue(db, query),
    listProtectors(db),
    listOpenIncidents(db),
    listOpenComplaints(db),
    interestCounts(db),
    listInbox(db),
  ]);
  if (queue.page.clamped) redirect(pageHref(params, query, queue.page.page));
  const { waiting } = queue;

  return (
    <>
      <p className="mb-6 flex flex-wrap items-center justify-between gap-x-6">
        <span>{counted(waiting, "booking", "bookings")} waiting for a Protector.</span>
        <Link href="/manage/audit" className="inline-flex min-h-11 items-center text-sm text-accent underline">
          Who opened what
        </Link>
      </p>
      {incidents.length > 0 && (
        <Card title={`Incidents to review (${incidents.length})`} className="mb-6">
          <ul className="space-y-2 text-sm">
            {incidents.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-2">
                <Badge tone={i.severity === "HIGH" ? "danger" : "warn"}>
                  {i.severity ? severityLabel(i.severity) : "Severity unknown"}
                </Badge>
                <Badge>{REVIEW_LABELS[i.review]}</Badge>
                <Link href={`/manage/bookings/${i.bookingId}`} className="text-accent underline">
                  Filed {formatWhen(i.createdAt)}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {openComplaints.length > 0 && (
        <Card title={`Complaints to review (${openComplaints.length})`} className="mb-6">
          <ul className="space-y-2 text-sm">
            {openComplaints.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-2">
                <Badge tone="warn">{COMPLAINT_STATUS_LABELS[c.status]}</Badge>
                <Link href={`/manage/complaints/${c.id}`} className="text-accent underline">
                  {complaintCategoryLabel(c.category)}
                </Link>
                <span className="text-muted">{formatWhen(c.createdAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Card id="mail" title={`Mail to ${skifAddress()}${inbox.open.length ? ` (${inbox.open.length} open)` : ""}`} className="mb-6">
        {inbox.open.length === 0 ? (
          <Empty>Nothing waiting for an answer.</Empty>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {inbox.open.map((m) => (
              <li key={m.id} className="space-y-1 py-3">
                <p className="flex flex-wrap items-center gap-2">
                  {m.urgency === "urgent" && <Badge tone="danger">Urgent</Badge>}
                  <Badge>{MAIL_KIND_LABELS[m.kind]}</Badge>
                  <Link href={`/manage/mail/${encodeURIComponent(m.id)}`} className="min-w-0 font-medium text-accent underline [overflow-wrap:anywhere]">
                    {m.subject || "(no subject)"}
                  </Link>
                </p>
                <p className="text-muted">
                  {m.summary} · {formatWhen(m.receivedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-sm text-muted">
          {counted(inbox.handled.length, "answered or sorted message", "answered or sorted messages")} in the last {MAIL_RETENTION_DAYS} days
          {inbox.handled.length > 0 && (
            <>
              {": "}
              {inbox.handled.slice(0, 5).map((m, i) => (
                <span key={m.id}>
                  {i > 0 && ", "}
                  <Link href={`/manage/mail/${encodeURIComponent(m.id)}`} className="text-accent underline">
                    {m.subject || "(no subject)"}
                  </Link>
                </span>
              ))}
            </>
          )}
          . Spam and automated notices are sorted out without anyone opening them.
        </p>
      </Card>
      <Card id="bookings" title="Bookings" className="mb-6">
        <QueueControls params={params} query={query} counts={queue.counts} />
        <QueueTable rows={queue.rows} narrowed={isNarrowed(query)} clear={clearHref(params, query)} />
        <QueuePager params={params} query={query} page={queue.page} />
      </Card>
      <Card title="Protectors">
        {protectors.length === 0 ? (
          <Empty>No applications yet.</Empty>
        ) : (
          <ul className="divide-y divide-line">
            {protectors.map((p) => (
              <li key={p.id} className="flex flex-wrap items-start gap-4 py-4">
                <div className="min-w-0 flex-1 space-y-1 text-sm">
                  <p className="flex flex-wrap items-center gap-2">
                    <Link href={`/manage/protectors/${p.id}`} className="font-medium text-accent underline">
                      {p.displayName}
                    </Link>
                    <Badge tone={p.status === "APPROVED" ? "accent" : "warn"}>{PROTECTOR_STATUS_LABELS[p.status]}</Badge>
                  </p>
                  <p className="text-muted">
                    {p.services.map(serviceLabel).join(", ")} · {languagesText(p.languages)} · {p.experienceYears}{" "}
                    years
                  </p>
                </div>
                {PROTECTOR_MOVES[p.status].map((m) => (
                  <ActionForm
                    key={m.to}
                    action={protectorStatusAction}
                    submitLabel={m.label}
                    variant={m.tone}
                    hidden={{ protectorId: p.id, status: m.to }}
                    className=""
                  />
                ))}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Training people are waiting for" className="mt-6">
        {training.length === 0 ? (
          <Empty>Nobody has asked for a course yet.</Empty>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {training.map((t) => (
              <li key={t.courseKey} className="flex items-center justify-between gap-4 py-3">
                <span className="text-fg-primary">{(COURSES as readonly Course[]).find((c) => c.key === t.courseKey)?.title ?? t.courseKey}</span>
                <span className="shrink-0 text-muted">{counted(t.people, "person", "people")}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
