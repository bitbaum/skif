import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field, TextInput } from "@/components/fields";
import { AfraidAtHome, SharingTerms } from "@/components/sharing-terms";
import { ButtonLink, Card, PageHeader } from "@/components/ui";
import { GROUP_LIMITS } from "@/config/groups";
import { getDb } from "@/db/client";
import { getCustomerProfile } from "@/server/customers";
import { readInvite } from "@/server/groups";
import { getPreferences } from "@/server/preferences";
import { requireViewer } from "@/server/viewer";
import { joinAction } from "../../actions";

export const metadata: Metadata = { title: "Join a shared plan" };

export default async function JoinGroupPage({ params }: { params: Promise<{ token: string }> }) {
  const viewer = await requireViewer();
  const db = getDb();
  const { token } = await params;
  const invite = await readInvite(db, viewer.sub, token);
  if (!invite) {
    return (
      <>
        <PageHeader
          title="This invitation no longer works"
          lead="It has been used, withdrawn or has run out. Ask the person who sent it for a new one."
        />
        <ButtonLink href="/assessments" variant="secondary">
          Your own safety plan
        </ButtonLink>
      </>
    );
  }
  if (invite.member) redirect(`/groups/${invite.groupId}`);
  // Limits hold from the moment someone joins, so they come first.
  if (!(await getPreferences(db, viewer.sub)))
    redirect(`/preferences?next=${encodeURIComponent(`/groups/join/${token}`)}`);
  const profile = await getCustomerProfile(db, viewer.sub);

  return (
    <>
      <PageHeader
        title={`Join “${invite.group}”`}
        lead={`${invite.invitedBy} invites you to share one safety plan. Your limits count from the moment you join, and you can leave at any time.`}
      />
      <Card className="mb-6">
        <ActionForm action={joinAction} submitLabel="Join the plan" hidden={{ token }}>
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
      <Card title="What sharing means" className="mb-6">
        <SharingTerms />
      </Card>
      <AfraidAtHome />
    </>
  );
}
