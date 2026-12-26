import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field, TextInput } from "@/components/fields";
import { SharingTerms } from "@/components/sharing-terms";
import { Card, PageHeader } from "@/components/ui";
import { GROUP_LIMITS } from "@/config/groups";
import { getDb } from "@/db/client";
import { getCustomerProfile } from "@/server/customers";
import { getPreferences } from "@/server/preferences";
import { requireViewer } from "@/server/viewer";
import { createGroupAction } from "../actions";

export const metadata: Metadata = { title: "A plan for your household" };

export default async function NewGroupPage() {
  const viewer = await requireViewer();
  const db = getDb();
  if (!(await getPreferences(db, viewer.sub))) redirect("/preferences?next=/groups/new");
  const profile = await getCustomerProfile(db, viewer.sub);

  return (
    <>
      <PageHeader
        title="One plan for your household"
        lead="Everyone adds what worries them and keeps their own limits. You get one plan that breaks none of them."
      />
      <Card className="mb-6">
        <ActionForm action={createGroupAction} submitLabel="Start the plan" hidden={{ kind: "HOUSEHOLD" }}>
          <Field label="Name of the household">
            <TextInput name="name" placeholder="Our flat" maxLength={GROUP_LIMITS.nameMax} required />
          </Field>
          <Field label="Your name here" hint="What the others call you.">
            <TextInput
              name="memberName"
              maxLength={GROUP_LIMITS.memberNameMax}
              defaultValue={profile?.preferredName ?? ""}
              autoComplete="given-name"
              required
            />
          </Field>
        </ActionForm>
      </Card>
      <Card title="What sharing means">
        <SharingTerms />
      </Card>
    </>
  );
}
