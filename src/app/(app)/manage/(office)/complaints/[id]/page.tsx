import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ComplaintActions } from "@/components/complaints";
import { Field, TextArea, TextInput } from "@/components/fields";
import { Badge, Card, DefinitionList, formatWhen, PageHeader } from "@/components/ui";
import { COMPLAINT_TEXT_MAX, complaintCategoryLabel } from "@/config/complaints";
import { getDb } from "@/db/client";
import { complaintActions, STATUS_LABELS } from "@/domain/complaints";
import { idInput } from "@/domain/inputs";
import { getComplaint } from "@/server/complaints";
import { audit } from "@/server/audit";
import { requireOps } from "@/server/viewer";
import { answerComplaintAction, linkComplaintAction, opsComplaintAction } from "../../actions";

export const metadata: Metadata = { title: "Complaint · Operations" };

export default async function OpsComplaintPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireOps();
  const id = idInput.safeParse((await params).id);
  if (!id.success) notFound();
  const complaint = await getComplaint(getDb(), id.data);
  if (!complaint) notFound();
  await audit(getDb(), viewer.sub, "VIEW_COMPLAINT", { type: "COMPLAINT", id: id.data });

  return (
    <>
      <PageHeader title={complaintCategoryLabel(complaint.category)} lead={`Received ${formatWhen(complaint.createdAt)}`}>
        <Badge tone="warn">{STATUS_LABELS[complaint.status]}</Badge>
      </PageHeader>
      <div className="grid gap-6 md:grid-cols-2">
        <Card title={complaint.customerSub ? "What the customer wrote (Operations only)" : "What they wrote (Operations only)"}>
          {!complaint.customerSub && (
            <div className="mb-4 space-y-3">
              <p className="text-sm text-muted">From the public page: someone without a booking of their own.</p>
              <DefinitionList
                items={[
                  ["When and where", complaint.circumstances ?? "—"],
                  ["How to reach them", complaint.contact ?? "They left nothing. They can read your answer."],
                ]}
              />
            </div>
          )}
          <p className="whitespace-pre-wrap break-words text-sm">{complaint.body}</p>
          {complaint.bookingId ? (
            <p className="mt-4 text-sm">
              <Link href={`/manage/bookings/${complaint.bookingId}`} className="text-accent underline">
                The booking
              </Link>
              {complaint.protectorId && (
                <>
                  {" · "}
                  <Link href={`/manage/protectors/${complaint.protectorId}`} className="text-accent underline">
                    The Protector
                  </Link>
                </>
              )}
            </p>
          ) : (
            <ActionForm
              action={linkComplaintAction}
              submitLabel="Link the booking"
              variant="secondary"
              hidden={{ complaintId: complaint.id }}
              className="mt-4 space-y-2 rounded-lg border border-line p-3"
            >
              <Field label="Which booking is it about?" hint="Its reference from the queue. Until then nobody can be asked about it.">
                <TextInput name="reference" required maxLength={36} autoComplete="off" />
              </Field>
            </ActionForm>
          )}
        </Card>
        <Card title="Review">
          <DefinitionList
            items={[
              ["Shown to Protector", complaint.summaryForProtector ?? "Nothing yet"],
              ["Protector's response", complaint.protectorResponse ?? "—"],
              ["Appeal", complaint.appeal ?? "—"],
              ["Decision note", complaint.decisionNote ?? "—"],
              ["Decided", complaint.decidedAt ? formatWhen(complaint.decidedAt) : "—"],
            ]}
          />
          <p className="my-4 text-sm text-muted">
            A complaint never changes a Protector&apos;s ranking by itself. Decide on the facts; suspend from the
            Protector&apos;s page if needed.
          </p>
          <ComplaintActions
            complaintId={complaint.id}
            actions={complaintActions(complaint.status, "OPS").filter((a) => a !== "ASK_PROTECTOR" || complaint.protectorId)}
            action={opsComplaintAction}
          />
        </Card>
        <Card title="Answer to the person who complained" className="md:col-span-2">
          <ActionForm action={answerComplaintAction} submitLabel="Save the answer" hidden={{ complaintId: complaint.id }}>
            <TextArea
              key={complaint.answer}
              label="What they read"
              hint={
                complaint.customerSub
                  ? "It appears on their booking."
                  : "It appears at the address they were given. Name nobody: others may see that address."
              }
              name="answer"
              defaultValue={complaint.answer ?? ""}
              rows={3}
              maxLength={COMPLAINT_TEXT_MAX}
              required
            />
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
