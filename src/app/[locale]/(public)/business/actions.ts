"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import type { ActionState } from "@/components/action-form";
import { organisationWords } from "@/config/text/organisations";
import { getDb } from "@/db/client";
import { organisationRequestInput } from "@/domain/organisations";
import { DEFAULT_LOCALE, isLocale, localizedPath } from "@/i18n/locales";
import { alertOps } from "@/server/ops-alerts";
import { saveRequest } from "@/server/organisations";
import { retryAfter } from "@/server/rate-limit";

/** An organisation asks for a pilot. Kept first, then the team is told: a mail
 * that fails must not lose a request. */
export async function askForPilotAction(_: ActionState, form: FormData): Promise<ActionState> {
  const language = form.get("locale");
  const locale = isLocale(language) ? language : DEFAULT_LOCALE;
  const w = organisationWords(locale).form;
  const text = (name: string) => form.get(name) ?? undefined;
  const parsed = organisationRequestInput.safeParse({
    kind: text("kind"),
    name: text("name"),
    person: text("person"),
    email: text("email"),
    message: text("message"),
    howOften: text("howOften"),
    today: form.getAll("today"),
    wanted: form.getAll("wanted"),
    locale,
  });
  if (!parsed.success) return { error: w.missing };
  const minutes = await retryAfter("ORGANISATION_REQUEST");
  if (minutes > 0) return { error: w.tooMany(minutes) };
  const id = await saveRequest(getDb(), parsed.data);
  after(() => alertOps({ kind: "ORGANISATION_ASKED", organisationId: id }));
  redirect(localizedPath("/business/asked", locale));
}
