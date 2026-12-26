import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { AssessmentFields } from "@/components/assessment-fields";
import { CheckboxGroup } from "@/components/fields";
import { Card, PageHeader } from "@/components/ui";
import { PROTECTED } from "@/config/assessment";
import { environmentTypeLabel } from "@/config/environments";
import { getDb } from "@/db/client";
import { idInput } from "@/domain/inputs";
import { getEnvironment } from "@/server/environments";
import { getPreferences } from "@/server/preferences";
import { requireViewer } from "@/server/viewer";
import { createAssessmentAction } from "../actions";

export const metadata: Metadata = { title: "Assess a place" };

export default async function NewAssessmentPage({ searchParams }: { searchParams: Promise<{ place?: string }> }) {
  const viewer = await requireViewer();
  const db = getDb();
  if (!(await getPreferences(db, viewer.sub))) redirect("/preferences?next=/assessments");
  const place = idInput.safeParse((await searchParams).place);
  if (!place.success) notFound();
  const environment = await getEnvironment(db, viewer.sub, place.data);
  if (!environment) notFound();
  const life = environment.type === "PERSON";

  return (
    <>
      <PageHeader
        title={life ? "What matters to you, and what are you worried about?" : `Assess: ${environment.name}`}
        lead={`${life ? "Your whole life, not only where you live" : environmentTypeLabel(environment.type)}. Answer what you like — every question can be left empty, and "nothing" is a fine answer.`}
      />
      <Card>
        <ActionForm action={createAssessmentAction} submitLabel="Build my Safety Plan" hidden={{ environmentId: environment.id }}>
          <CheckboxGroup legend="Who or what are you protecting?" name="protecting" options={PROTECTED} selected={[]} inline />
          <AssessmentFields environment={environment.type} />
        </ActionForm>
      </Card>
    </>
  );
}
