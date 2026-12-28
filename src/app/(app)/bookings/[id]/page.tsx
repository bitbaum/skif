import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ConstraintList, RequirementList, RatingSummary, ReportList, StatusBadge, Timeline, languagesText } from "@/components/booking";
import { Field, Select, TextArea } from "@/components/fields";
import { Card, DefinitionList, FoldCard, formatWhen, PageHeader } from "@/components/ui";
import { RATING_COMMENT_MAX, RATING_DIMENSIONS } from "@/config/ratings";
import { RatingScale } from "@/components/rating-scale";
import { serviceLabel } from "@/config/services";
import { getDb } from "@/db/client";
import { idInput } from "@/domain/inputs";
import { availableActions, isTerminal } from "@/domain/lifecycle";
import { PAYMENT_LABELS } from "@/domain/payment";
import { getBookingForCustomer } from "@/server/bookings";
import { requireViewer } from "@/server/viewer";
import { cancelBookingAction, fileComplaintAction, rateBookingAction } from "../actions";
import { COMPLAINT_CATEGORIES, COMPLAINT_TEXT_MAX, complaintCategoryLabel } from "@/config/complaints";
import { listCustomerComplaints } from "@/server/complaints";
import { EmergencyNotice } from "@/components/emergency-notice";
import { BookingThread } from "@/components/booking-thread";
import { openThreadFor } from "@/server/booking-thread";

export const metadata: Metadata = { title: "Booking" };


export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer();
  const id = idInput.safeParse((await params).id);
  if (!id.success) notFound();
  const db = getDb();
  const detail = await getBookingForCustomer(db, viewer.sub, id.data);
  if (!detail) notFound();
  const myComplaints = await listCustomerComplaints(db, viewer.sub, id.data);
  const { booking, protector, events, rating, reports } = detail;
  const thread = await openThreadFor(db, booking, viewer, "CUSTOMER");
  const canCancel = availableActions(booking.status, "CUSTOMER").includes("CANCEL");
  // Completed and not rated yet: rating is the one thing left to do, so it leads.
  const toRate = booking.status === "COMPLETED" && !rating;
  const feeling = (
    <Card title="How it felt">
      {toRate ? (
        <ActionForm action={rateBookingAction} submitLabel="Send" hidden={{ bookingId: booking.id }}>
          {RATING_DIMENSIONS.map((d) => (
            <RatingScale key={d.key} name={d.key} question={d.question} optional={d.optional} />
          ))}
          <TextArea label="Anything else (optional)" name="comment" maxLength={RATING_COMMENT_MAX} />
        </ActionForm>
      ) : booking.status === "COMPLETED" ? (
        <RatingSummary rating={rating} />
      ) : (
        <p className="text-sm text-muted">You can tell us how it felt once it&apos;s completed.</p>
      )}
    </Card>
  );

  return (
    <>
      <PageHeader title={serviceLabel(booking.service)} lead={`${formatWhen(booking.startsAt)} · ${booking.area}`}>
        <StatusBadge status={booking.status} />
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2">
        {toRate && feeling}
        {!isTerminal(booking.status) && <EmergencyNotice className="md:col-span-2" />}
        {!isTerminal(booking.status) && (
          <Card title="Recording">
            <p className="text-sm">You may ask to record a conversation with your Protector. Ask them first; record only if they agree.</p>
            <Link href="/emergency#record" className="inline-flex min-h-11 items-center text-sm underline">
              Record a conversation
            </Link>
          </Card>
        )}
        <Card title="Your Protector">
          {protector ? (
            <div className="space-y-2 text-sm">
              <p className="font-medium">{protector.displayName}</p>
              <p className="whitespace-pre-wrap text-muted">{protector.bio}</p>
              <p className="text-muted">Speaks {languagesText(protector.languages)}</p>
            </div>
          ) : (
            <p className="text-sm text-muted">Operations is choosing someone for you.</p>
          )}
        </Card>
        {thread && <BookingThread bookingId={booking.id} seat="CUSTOMER" view={thread} className="md:col-span-2" />}
        <Card title="Details">
          <DefinitionList
            items={[
              ["Hours", booking.hours],
              ["Meeting point", booking.meetingPoint],
              ["Notes", booking.notes || "—"],
              ["Hard limits", <ConstraintList key="c" constraints={booking.hardConstraints} />],
              ["Languages", languagesText(booking.languages)],
              ["Requirements", <RequirementList key="r" service={booking.service} extra={booking.requiredCapabilities} />],
              ["Payment", PAYMENT_LABELS[booking.paymentStatus]],
            ]}
          />
          {canCancel && (
            <div className="mt-5">
              <ActionForm
                action={cancelBookingAction}
                submitLabel="Cancel booking"
                variant="danger"
                hidden={{ bookingId: booking.id }}
              />
            </div>
          )}
        </Card>
        <Card title="What happened">
          <Timeline events={events} />
        </Card>
        {booking.status === "COMPLETED" && !toRate && feeling}
        <FoldCard title="Something wrong?" action="Tell Operations" open={myComplaints.length > 0}>
          <p className="mb-4 text-sm text-muted">
            Tell Operations in confidence. Only Operations reads what you write here; if they ask your Protector about
            it, they do so in their own words.
          </p>
          {myComplaints.length > 0 && (
            <ul className="mb-4 space-y-1 text-sm">
              {myComplaints.map((c) => (
                <li key={c.id}>
                  {complaintCategoryLabel(c.category)} — <strong>{c.status}</strong>
                  {c.answer && <span className="block whitespace-pre-wrap text-muted">Operations: {c.answer}</span>}
                </li>
              ))}
            </ul>
          )}
          <ActionForm
            action={fileComplaintAction}
            submitLabel="Send to Operations"
            variant="secondary"
            hidden={{ bookingId: booking.id }}
          >
            <Field label="What is it about?">
              <Select name="category" options={COMPLAINT_CATEGORIES} />
            </Field>
            <TextArea label="What happened" name="body" maxLength={COMPLAINT_TEXT_MAX} required />
          </ActionForm>
        </FoldCard>
        {reports.length > 0 && (
          <Card title="Protector's reports" className="md:col-span-2">
            <ReportList reports={reports} />
          </Card>
        )}
      </div>
    </>
  );
}
