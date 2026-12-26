import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { AssessmentFields } from "@/components/assessment-fields";
import { AfraidAtHome } from "@/components/sharing-terms";
import { Card, PageHeader } from "@/components/ui";
import { groupKind } from "@/config/groups";
import { getDb } from "@/db/client";
import { idInput } from "@/domain/inputs";
import { getGroup } from "@/server/groups";
import { requireViewer } from "@/server/viewer";
import { saveAnswersAction } from "../../actions";

export const metadata: Metadata = { title: "Your part of the plan" };

export default async function GroupAnswersPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer();
  const id = idInput.safeParse((await params).id);
  const group = id.success ? await getGroup(getDb(), viewer.sub, id.data) : null;
  if (!group) notFound();

  return (
    <>
      <PageHeader
        title={`Your part: ${group.name}`}
        lead="What you put in here goes into the plan you share, without your name. Every question can be left empty."
      />
      <AfraidAtHome />
      <Card>
        <ActionForm action={saveAnswersAction} submitLabel="Put it in the plan" hidden={{ groupId: group.id }}>
          <AssessmentFields environment={groupKind(group.kind).environment} given={group.me.answers ?? undefined} />
        </ActionForm>
      </Card>
    </>
  );
}
