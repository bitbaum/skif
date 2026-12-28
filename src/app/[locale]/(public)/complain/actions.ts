"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import type { ActionState } from "@/components/action-form";
import { complainWords } from "@/config/text/complain";
import { getDb } from "@/db/client";
import { formFields, publicComplaintInput } from "@/domain/inputs";
import { DEFAULT_LOCALE, isLocale, localizedPath } from "@/i18n/locales";
import { filePublicComplaint } from "@/server/complaints";
import { alertOps } from "@/server/ops-alerts";
import { retryAfter } from "@/server/rate-limit";

/** A complaint from someone with no booking and no account. */
export async function publicComplaintAction(_: ActionState, form: FormData): Promise<ActionState> {
  const language = form.get("locale");
  const locale = isLocale(language) ? language : DEFAULT_LOCALE;
  const w = complainWords(locale);
  const parsed = publicComplaintInput.safeParse(formFields(form));
  if (!parsed.success) return { error: w.missing };
  const minutes = await retryAfter("PUBLIC_COMPLAINT");
  if (minutes > 0) return { error: w.tooMany(minutes) };
  const { id, token } = await filePublicComplaint(getDb(), parsed.data);
  after(() => alertOps({ kind: "COMPLAINT_FILED", complaintId: id }));
  redirect(localizedPath(`/complain/${token}`, locale));
}
