"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/components/action-form";
import { getDb } from "@/db/client";
import { BOOKING_LIMITS } from "@/config/services";
import { complaintActionInput, complaintAnswerInput, describeIssue, formFields, idInput, incidentReviewInput } from "@/domain/inputs";
import { OPS_STEP_KEYS } from "@/config/ops-checklist";
import { audit } from "@/server/audit";
import { recordOpsStep } from "@/server/ops-steps";
import { actOnComplaint, answerComplaint, linkComplaint } from "@/server/complaints";
import { replyToMail, setHandled } from "@/server/mail";
import { reviewIncident } from "@/server/feedback";
import { applyBookingAction } from "@/server/lifecycle";
import { PROTECTOR_STATUSES } from "@/domain/protector-status";
import { assessCapability, setProtectorStatus } from "@/server/protectors";
import { requireOps } from "@/server/viewer";

function overrideReason(form: FormData): string | undefined {
  const v = form.get("overrideReason");
  return typeof v === "string" ? v.slice(0, BOOKING_LIMITS.notesMax) : undefined;
}

export async function assignAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const bookingId = idInput.safeParse(form.get("bookingId"));
  const protectorId = idInput.safeParse(form.get("protectorId"));
  if (!bookingId.success || !protectorId.success) return { error: "Invalid request" };
  const result = await applyBookingAction(
    getDb(),
    bookingId.data,
    { action: "ASSIGN", protectorId: protectorId.data, overrideReason: overrideReason(form) },
    { role: "OPS", sub: viewer.sub },
  );
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/bookings/${bookingId.data}`);
  return null;
}

export async function opsCancelAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const bookingId = idInput.safeParse(form.get("bookingId"));
  if (!bookingId.success) return { error: "Invalid request" };
  const result = await applyBookingAction(getDb(), bookingId.data, { action: "CANCEL" }, { role: "OPS", sub: viewer.sub });
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/bookings/${bookingId.data}`);
  return null;
}

export async function unassignAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const bookingId = idInput.safeParse(form.get("bookingId"));
  if (!bookingId.success) return { error: "Invalid request" };
  const result = await applyBookingAction(getDb(), bookingId.data, { action: "UNASSIGN" }, { role: "OPS", sub: viewer.sub });
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/bookings/${bookingId.data}`);
  return null;
}

const PROTECTOR_STATUS = z.enum(PROTECTOR_STATUSES);

export async function protectorStatusAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const id = idInput.safeParse(form.get("protectorId"));
  const status = PROTECTOR_STATUS.safeParse(form.get("status"));
  if (!id.success || !status.success) return { error: "Invalid request" };
  const result = await setProtectorStatus(getDb(), id.data, status.data, viewer.sub);
  if (!result.success) return { error: result.error };
  revalidatePath("/manage/operations");
  revalidatePath(`/manage/protectors/${id.data}`);
  return null;
}

const ASSESSMENT = z.enum(["VERIFIED", "REJECTED"]);

export async function assessCapabilityAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const id = idInput.safeParse(form.get("capabilityId"));
  const verdict = ASSESSMENT.safeParse(form.get("verification"));
  if (!id.success || !verdict.success) return { error: "Invalid request" };
  const result = await assessCapability(getDb(), id.data, verdict.data, viewer.sub);
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/protectors/${result.data.protectorId}`);
  return null;
}

export async function reviewIncidentAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const id = idInput.safeParse(form.get("reportId"));
  if (!id.success) return { error: "Incident not found" };
  const parsed = incidentReviewInput.safeParse(formFields(form));
  if (!parsed.success) return { error: describeIssue(parsed.error) };
  const result = await reviewIncident(getDb(), id.data, viewer.sub, parsed.data);
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/bookings/${result.data.bookingId}`);
  revalidatePath("/manage/operations");
  return null;
}

export async function opsComplaintAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const id = idInput.safeParse(form.get("complaintId"));
  if (!id.success) return { error: "Complaint not found" };
  const parsed = complaintActionInput.safeParse(formFields(form));
  if (!parsed.success) return { error: describeIssue(parsed.error) };
  const result = await actOnComplaint(getDb(), id.data, { role: "OPS", sub: viewer.sub }, parsed.data);
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/complaints/${id.data}`);
  revalidatePath("/manage/operations");
  return null;
}

/** What the person who complained reads: a customer on their booking, anyone
 * else on the page whose address they were given. */
export async function answerComplaintAction(_: ActionState, form: FormData): Promise<ActionState> {
  await requireOps();
  const id = idInput.safeParse(form.get("complaintId"));
  if (!id.success) return { error: "Complaint not found" };
  const answer = complaintAnswerInput.safeParse(form.get("answer"));
  if (!answer.success) return { error: describeIssue(answer.error) };
  const result = await answerComplaint(getDb(), id.data, answer.data);
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/complaints/${id.data}`);
  return null;
}

/** Operations found the job a public complaint is about. */
export async function linkComplaintAction(_: ActionState, form: FormData): Promise<ActionState> {
  await requireOps();
  const id = idInput.safeParse(form.get("complaintId"));
  if (!id.success) return { error: "Complaint not found" };
  const result = await linkComplaint(getDb(), id.data, String(form.get("reference") ?? ""));
  if (!result.success) return { error: result.error };
  revalidatePath(`/manage/complaints/${id.data}`);
  return null;
}

const MAIL_ID = z.string().min(1).max(200);

export async function replyMailAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const id = MAIL_ID.safeParse(form.get("mailId"));
  if (!id.success) return { error: "Message not found" };
  const text = form.get("text");
  const result = await replyToMail(getDb(), id.data, viewer.sub, typeof text === "string" ? text : "");
  if (!result.ok) return { error: result.error };
  await audit(getDb(), viewer.sub, "REPLY_MAIL", { type: "MAIL", id: id.data });
  revalidatePath(`/manage/mail/${encodeURIComponent(id.data)}`);
  revalidatePath("/manage/operations");
  return null;
}

export async function mailHandledAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const id = MAIL_ID.safeParse(form.get("mailId"));
  if (!id.success) return { error: "Message not found" };
  await setHandled(getDb(), id.data, viewer.sub, form.get("handled") === "true");
  revalidatePath(`/manage/mail/${encodeURIComponent(id.data)}`);
  revalidatePath("/manage/operations");
  return null;
}

export async function opsStepAction(_: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await requireOps();
  const bookingId = idInput.safeParse(form.get("bookingId"));
  const step = z.enum(OPS_STEP_KEYS).safeParse(form.get("step"));
  if (!bookingId.success || !step.success) return { error: "Invalid request" };
  if (!(await recordOpsStep(getDb(), viewer.sub, bookingId.data, step.data))) return { error: "This step is switched off." };
  revalidatePath(`/manage/bookings/${bookingId.data}`);
  return null;
}
