"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/components/action-form";
import { getDb } from "@/db/client";
import { describeIssue, formFields, groupAnswersInput, groupInput, groupMemberName, idInput } from "@/domain/inputs";
import { readStepAnswer } from "@/domain/step-outcomes";
import {
  agreeToRemove,
  createGroup,
  inviteToGroup,
  joinGroup,
  leaveGroup,
  readFarewell,
  saveGroupAnswers,
  setGroupStep,
  withdrawInvite,
} from "@/server/groups";
import { checkRateLimit } from "@/server/rate-limit";
import { requireViewer } from "@/server/viewer";

const LABELS = { name: "Name of the household", memberName: "Your name here" };
const NOT_FOUND = { error: "Shared plan not found" };

const groupId = (form: FormData) => idInput.safeParse(form.get("groupId")).data ?? null;

export async function createGroupAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireViewer();
  const parsed = groupInput.safeParse(formFields(form));
  if (!parsed.success) return { error: describeIssue(parsed.error, LABELS) };
  const allowed = await checkRateLimit("GROUP", viewer.sub);
  if (!allowed.success) return { error: allowed.error };
  const result = await createGroup(getDb(), viewer.sub, parsed.data);
  if (!result.success) return { error: result.error };
  redirect(`/groups/${result.data.id}/answers`);
}

export async function saveAnswersAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireViewer();
  const id = groupId(form);
  if (!id) return NOT_FOUND;
  const parsed = groupAnswersInput.safeParse(formFields(form, ["concerns", "exposures", "threats", "measures"]));
  if (!parsed.success) return { error: describeIssue(parsed.error) };
  const result = await saveGroupAnswers(getDb(), viewer.sub, id, parsed.data);
  if (!result.success) return { error: result.error };
  revalidatePath(`/groups/${id}`);
  redirect(`/groups/${id}`);
}

export async function inviteAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireViewer();
  const id = groupId(form);
  if (!id) return NOT_FOUND;
  const allowed = await checkRateLimit("GROUP", viewer.sub);
  if (!allowed.success) return { error: allowed.error };
  const result = await inviteToGroup(getDb(), viewer.sub, id);
  if (!result.success) return { error: result.error };
  revalidatePath(`/groups/${id}`);
  return null;
}

export async function withdrawInviteAction(form: FormData): Promise<void> {
  const viewer = await requireViewer();
  const id = groupId(form);
  if (!id) return;
  await withdrawInvite(getDb(), viewer.sub, id, String(form.get("token") ?? ""));
  revalidatePath(`/groups/${id}`);
}

export async function joinAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireViewer();
  const name = groupMemberName.safeParse(form.get("memberName"));
  if (!name.success) return { error: `${LABELS.memberName}: required, at most a few words` };
  const result = await joinGroup(getDb(), viewer.sub, String(form.get("token") ?? ""), name.data);
  if (!result.success) return { error: result.error };
  redirect(`/groups/${result.data}/answers`);
}

export async function leaveAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireViewer();
  const id = groupId(form);
  if (!id) return NOT_FOUND;
  const result = await leaveGroup(getDb(), viewer.sub, id, form.get("keep") === "on");
  if (!result.success) return { error: result.error };
  revalidatePath("/assessments");
  redirect(result.data ? `/assessments/${result.data}` : "/assessments");
}

/** Agree that someone else should leave the plan, or take that back. */
export async function removalAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireViewer();
  const id = groupId(form);
  if (!id) return NOT_FOUND;
  const result = await agreeToRemove(getDb(), viewer.sub, id, String(form.get("member") ?? ""), form.get("agree") === "yes");
  if (!result.success) return { error: result.error };
  revalidatePath(`/groups/${id}`);
  return null;
}

export async function readFarewellAction(form: FormData): Promise<void> {
  const viewer = await requireViewer();
  const id = idInput.safeParse(form.get("id"));
  if (id.success) await readFarewell(getDb(), viewer.sub, id.data);
  revalidatePath("/assessments");
}

/** "We did this", "Not for us", "Did it help?" under a shared step. */
export async function groupStepAction(group: string, form: FormData): Promise<void> {
  const viewer = await requireViewer();
  const id = idInput.safeParse(group);
  const answer = readStepAnswer(form.get("answer"));
  if (!id.success || answer === undefined) return;
  await setGroupStep(getDb(), viewer.sub, id.data, String(form.get("step") ?? ""), answer);
  revalidatePath(`/groups/${id.data}`);
}
