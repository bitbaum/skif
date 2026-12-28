import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { ConstraintList } from "@/components/booking";
import { InviteSend } from "@/components/groups";
import { PrintButton } from "@/components/print-button";
import { StepOutcomeControls } from "@/components/step-outcome";
import { FindingsByFamily, PlanSteps, PlanSummary } from "@/components/safety-plan";
import { Badge, buttonClass, ButtonLink, Card, Empty, FoldCard, PageHeader } from "@/components/ui";
import { brand } from "@/config/brand";
import { constraintLabel, type HardConstraintKey } from "@/config/constraints";
import { LIMITS_FOR_EVERYONE, LIMITS_OF_ONE_PERSON } from "@/config/groups";
import { DISPLAY_LOCALE, TIME_ZONE } from "@/config/locale";
import { signInTo } from "@/config/site";
import { getDb } from "@/db/client";
import { idInput } from "@/domain/inputs";
import { findIntervention } from "@/config/interventions";
import { planSteps } from "@/domain/safety-plan";
import { getGroup, type GroupView } from "@/server/groups";
import { requireViewer } from "@/server/viewer";
import { groupStepAction, inviteAction, leaveAction, removalAction, withdrawInviteAction } from "../actions";

export const metadata: Metadata = { title: "Shared safety plan" };

const formatDay = (d: Date) =>
  new Intl.DateTimeFormat(DISPLAY_LOCALE, { day: "numeric", month: "long", timeZone: TIME_ZONE }).format(d);

/** Why a step is not in the shared plan, when it is not a limit someone set. */
const limitNote = (key: HardConstraintKey) =>
  LIMITS_OF_ONE_PERSON.includes(key) ? "each of you decides this in your own plan" : constraintLabel(key);

export default async function GroupPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer();
  const id = idInput.safeParse((await params).id);
  const group = id.success ? await getGroup(getDb(), viewer.sub, id.data) : null;
  if (!group) notFound();
  const { plan, outcomes } = group;
  const answerStep = groupStepAction.bind(null, group.id);
  // An answered step leaves the plan's list at once; it stays here to be changed.
  const current = new Set(plan ? planSteps(plan).map((s) => s.key) : []);
  const settled = [...outcomes].filter(([key]) => !current.has(key));

  return (
    <>
      <PageHeader
        title={group.name}
        lead="The safety plan you share. It keeps every limit any of you has set, and changes as you do."
      >
        <span className="print:hidden">
          <ButtonLink href={`/groups/${group.id}/answers`} variant={group.me.answers ? "secondary" : "primary"}>
            {group.me.answers ? "Change your part" : "Add your part"}
          </ButtonLink>
        </span>
      </PageHeader>
      {/* On a phone the people come between the steps and the detail behind
          them, so inviting someone is never below the whole plan. */}
      <div className="grid gap-x-6 lg:grid-cols-[2fr_1fr] lg:grid-rows-[auto_1fr]">
        <div className="min-w-0">
          {plan ? (
            <>
              <PlanSummary plan={plan} />
              <PlanSteps plan={plan} outcomes={outcomes} answer={answerStep} shared />
              {settled.length > 0 && (
                <FoldCard
                  title="Steps you have settled"
                  action="Show"
                  preview={settled.map(([key]) => findIntervention(key)?.title).join(" · ")}
                  className="mb-6"
                >
                  <ul className="divide-y divide-line">
                    {settled.map(([key, outcome]) => (
                      <li key={key} className="py-3 text-sm">
                        <p className="font-medium">{findIntervention(key)?.title}</p>
                        <StepOutcomeControls stepKey={key} outcome={outcome} action={answerStep} shared />
                      </li>
                    ))}
                  </ul>
                </FoldCard>
              )}
            </>
          ) : (
            <Empty>The plan appears here as soon as one of you has added their part.</Empty>
          )}
        </div>
        <div className={`space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 ${plan ? "" : "mt-6 lg:mt-0"}`}>
          <People group={group} />
          <Card title="Limits this plan keeps">
            <h3 className="mb-2 text-sm font-semibold">In every shared plan</h3>
            <ConstraintList constraints={LIMITS_FOR_EVERYONE} />
            <p className="mt-2 text-sm text-muted">No group can lift this. It protects your guests too.</p>
            <p className="mt-2 text-sm text-muted">
              Guests have no say in this plan. If a Protector&apos;s work ever touches one, they can{" "}
              <Link href="/complain" className="text-accent underline">
                complain without an account
              </Link>
              .
            </p>
            <h3 className="mt-4 mb-2 text-sm font-semibold">Set by one or more of you</h3>
            <ConstraintList constraints={group.limits} />
            <p className="mt-3 text-sm print:hidden">
              <Link href={`/preferences?next=/groups/${group.id}`} className="text-accent underline">
                Change your limits
              </Link>
            </p>
          </Card>
          <div className="space-y-6 print:hidden">
            {plan && <PrintButton label="Print or save the plan" />}
            <FoldCard title="Leave this plan" action="Leave">
              <ActionForm
                action={leaveAction}
                submitLabel="Leave and delete my part"
                variant="danger"
                hidden={{ groupId: group.id }}
              >
                <p className="text-sm">
                  Your limits and answers leave the plan at once, and nobody has to agree.
                  {group.members.length === 1 && " You are the last one, so the plan ends with you."}
                </p>
                {group.me.answers && (
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" name="keep" defaultChecked className="mt-1 accent-accent" />
                    Keep my answers as a plan of my own
                  </label>
                )}
              </ActionForm>
            </FoldCard>
          </div>
        </div>
        {plan && (
          <div className="mt-8 min-w-0 lg:mt-0">
            <FindingsByFamily plan={plan} wholeLife={false} limitNote={limitNote} />
          </div>
        )}
      </div>
    </>
  );
}

function People({ group }: { group: GroupView }) {
  return (
    <Card title="Who shares it">
      <ul className="divide-y divide-line">
        {group.members.map((m) => (
          <li key={m.ref} className="py-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="min-w-0 break-words font-medium">
                {m.name}
                {m.me && <span className="font-normal text-muted"> (you)</span>}
              </span>
              <Badge tone={m.answered ? "accent" : "neutral"}>{m.answered ? "In the plan" : "Not yet"}</Badge>
            </div>
            {!m.me && <Removal group={group} member={m} />}
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-4 print:hidden">
        {group.invites.map((i) => (
          <div key={i.token} className="space-y-2 rounded-lg border border-line p-3">
            <p className="text-sm">
              Open invitation, for one person, until {formatDay(i.expiresAt)}.
            </p>
            <InviteSend
              path={signInTo(`/groups/join/${i.token}`)}
              text={`Let's share one safety plan for “${group.name}” on ${brand.name}. This link is for you alone, until ${formatDay(i.expiresAt)}:`}
            />
            <form action={withdrawInviteAction}>
              <input type="hidden" name="groupId" value={group.id} />
              <input type="hidden" name="token" value={i.token} />
              <button type="submit" className={buttonClass.link}>
                Withdraw
              </button>
            </form>
          </div>
        ))}
        <ActionForm
          action={inviteAction}
          submitLabel={group.invites.length ? "Invite one more" : "Invite someone"}
          variant="secondary"
          hidden={{ groupId: group.id }}
        />
      </div>
    </Card>
  );
}

/** Taking someone out needs everybody else. Said in full before the button. */
function Removal({ group, member }: { group: GroupView; member: GroupView["members"][number] }) {
  const { removal } = member;
  const form = (agree: boolean, label: string) => (
    <ActionForm
      action={removalAction}
      submitLabel={label}
      variant={agree ? "danger" : "secondary"}
      hidden={{ groupId: group.id, member: member.ref, agree: agree ? "yes" : "no" }}
    />
  );
  const after = `Then ${member.name}'s part leaves the plan. Their answers become a plan of their own, and they are told that they are no longer in this one. Open invitations stop working.`;
  if (removal) {
    return (
      <div className="mt-2 space-y-3 rounded-lg border border-line p-3 print:hidden">
        <p>
          {removal.agreed} of {removal.needed} agree that {member.name} should leave this plan. {member.name} does not see
          this.
        </p>
        {removal.byMe ? form(false, "Take back my yes") : (
          <>
            <p className="text-muted">{after}</p>
            {form(true, "I agree")}
          </>
        )}
      </div>
    );
  }
  return (
    <details className="print:hidden">
      <summary className={`${buttonClass.link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
        Remove {member.name}
      </summary>
      <div className="space-y-3 rounded-lg border border-line p-3">
        <p>
          {group.members.length === 2
            ? "There are only two of you, so this happens at once."
            : `Everyone else here has to agree. Until then ${member.name} does not see it.`}
        </p>
        <p className="text-muted">{after}</p>
        {form(true, group.members.length === 2 ? `Remove ${member.name}` : "Ask the others")}
      </div>
    </details>
  );
}
