import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ConstraintList, ReasonList, RequirementList, languagesText, presenceText, ReportList, StatusBadge } from "@/components/booking";
import { CheckboxGroup, Field, RadioGroup, Select, TextArea } from "@/components/fields";
import { INCIDENT_SEVERITIES, OBSERVATIONS } from "@/config/reports";
import { Card, DefinitionList, FoldCard, formatWhen, PageHeader } from "@/components/ui";
import { BOOKING_LIMITS, serviceLabel } from "@/config/services";
import { getDb } from "@/db/client";
import { idInput } from "@/domain/inputs";
import { counted } from "@/domain/plural";
import { availableActions, isTerminal, protectorHasAccepted, type BookingAction } from "@/domain/lifecycle";
import { getJobForProtector } from "@/server/bookings";
import { requireApprovedProtector } from "@/server/viewer";
import { EmergencyNotice } from "@/components/emergency-notice";
import { BookingThread } from "@/components/booking-thread";
import { findBookingFor, openThreadFor } from "@/server/booking-thread";
import { protectorJobAction, reportAction } from "../../actions";

export const metadata: Metadata = { title: "Job" };

const ACTION_BUTTONS: Partial<Record<BookingAction, { label: string; variant: "primary" | "secondary" | "danger" }>> = {
  ACCEPT: { label: "Accept job", variant: "primary" },
  DECLINE: { label: "Decline", variant: "danger" },
  CHECK_IN: { label: "Check in — I've arrived", variant: "primary" },
  START: { label: "Start — I'm with them", variant: "primary" },
  COMPLETE: { label: "Complete", variant: "primary" },
};

const REPORT_KINDS = [
  { key: "REPORT", label: "Report", description: "How the job went." },
  { key: "INCIDENT", label: "Incident", description: "Something happened that Operations must know about." },
];

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireApprovedProtector();
  const id = idInput.safeParse((await params).id);
  if (!id.success) notFound();
  const db = getDb();
  const job = await getJobForProtector(db, viewer.protector.id, id.data);
  const booking = await findBookingFor(db, id.data);
  const thread = booking ? await openThreadFor(db, booking, viewer, "PROTECTOR") : null;
  if (!job) {
    // Taken off this job: nothing of it remains theirs but the part of the
    // thread they already saw (threadkit's leftAt).
    if (!booking || !thread) notFound();
    return (
      <>
        <PageHeader title={serviceLabel(booking.service)} lead={formatWhen(booking.startsAt)} />
        <BookingThread bookingId={booking.id} seat="PROTECTOR" view={thread} />
      </>
    );
  }
  const actions = availableActions(job.status, "PROTECTOR");
  const accepted = protectorHasAccepted(job.status);
  const nextSteps = actions.flatMap((a) => {
    const button = ACTION_BUTTONS[a];
    return button ? [[a, button] as const] : [];
  });
  // Once it's completed, filing the report is what's left to do.
  const done = job.status === "COMPLETED";
  const reportForm = accepted && (
    <div className="mt-5 border-t border-line pt-5">
      <ActionForm action={reportAction} submitLabel="File" hidden={{ bookingId: job.id }} className="group/report space-y-5">
        <RadioGroup legend="Type" name="kind" options={REPORT_KINDS} selected="REPORT" />
        <CheckboxGroup
          legend="What happened? Tick all that apply"
          name="observations"
          options={OBSERVATIONS}
          selected={[]}
          inline
        />
        {/* Severity is for incidents: it appears once "Incident" is chosen. */}
        <div className="hidden group-has-[input[value=INCIDENT]:checked]/report:block">
          <Field label="Severity">
            <Select name="severity" options={[{ key: "", label: "—" }, ...INCIDENT_SEVERITIES]} />
          </Field>
        </div>
        <TextArea label="In your words" name="summary" maxLength={BOOKING_LIMITS.notesMax} required />
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="policeInvolved" className="accent-accent" />
          The police were involved
        </label>
      </ActionForm>
    </div>
  );
  // During the job the form is one tap away, folded; once it's completed,
  // filing the report is what's left to do, so it is open and leads.
  const reports =
    accepted && !done ? (
      <FoldCard
        title="Reports"
        action="File a report or incident"
        preview={job.reports.length === 0 ? "None filed yet" : `${counted(job.reports.length, "report", "reports")} filed`}
        className="md:col-span-2"
      >
        <ReportList reports={job.reports} />
        {reportForm}
      </FoldCard>
    ) : (
      <Card title="Reports">
        <ReportList reports={job.reports} />
        {reportForm}
      </Card>
    );

  return (
    <>
      <PageHeader title={serviceLabel(job.service)} lead={`${formatWhen(job.startsAt)} · ${job.hours}h · ${job.area}`}>
        <StatusBadge status={job.status} />
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2">
        {/* The next step first: on a phone it was under the details. */}
        {nextSteps.length > 0 && (
          <Card title="Next step" className="md:col-span-2">
            <div className="flex flex-wrap gap-3">
              {nextSteps.map(([a, button]) => (
                <ActionForm
                  key={a}
                  action={protectorJobAction}
                  submitLabel={button.label}
                  variant={button.variant}
                  hidden={{ bookingId: job.id, action: a }}
                  className=""
                />
              ))}
            </div>
          </Card>
        )}
        {done && reports}
        {!isTerminal(job.status) && <EmergencyNotice className="md:col-span-2" />}
        <Card title="What the job needs">
          <DefinitionList
            items={[
              ["Name to use", accepted ? (job.customerName ?? "Not given") : "Shown once you accept"],
              ["Meeting point", job.meetingPoint ?? "Shown once you accept"],
              ["Notes", job.notes ?? "Shown once you accept"],
              ["Presence", presenceText(job.presenceStyle)],
              ["Languages", languagesText(job.languages)],
              ["Requirements", <RequirementList key="r" service={job.service} extra={job.requiredCapabilities} />],
              ["Their hard limits", <ConstraintList key="c" constraints={job.hardConstraints} />],
            ]}
          />
          {job.hardConstraints.includes("NO_AUTO_POLICE_SHARING") && (
            <p className="mt-4 rounded-lg bg-warn-soft p-3 text-sm text-warn">
              They&apos;ve asked that nothing goes to the police without their decision. Ask them first — except in an emergency, or where the law obliges it.
            </p>
          )}
        </Card>
        {thread && <BookingThread bookingId={job.id} seat="PROTECTOR" view={thread} className="md:col-span-2" />}
        <Card title="Notes and recording">
          <p className="text-sm">
            Take notes on a tablet, or record, never in a paper notebook. Record only after everyone has agreed. The person you are with may ask to record the conversation, with you in it: they have to ask you
            first, and you may say no.
          </p>
        </Card>
        <Card title="Police">
          <p className="text-sm">When police give an instruction, comply at once and challenge it afterwards. Never block or shield anyone, stand in between, or help someone leave. Be present only as far as police allow, at a distance.</p>
        </Card>
        {job.whyMatched.length > 0 && (
          <Card title="Why you were matched">
            <ReasonList reasons={job.whyMatched} />
          </Card>
        )}
        {!done && reports}
      </div>
    </>
  );
}
