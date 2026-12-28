"use server";

/**
 * The back office's form actions. Each reads who is asking again: an action
 * is an address anybody can post to, whatever page showed the form.
 */
import { accessForms, FIELDS, mayOpen } from "@bitbaum/adminkit";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/components/action-form";
import { MANAGE, office } from "@/config/manage";
import { signInTo } from "@/config/site";
import { getDb } from "@/db/client";
import { countInput, forecastInput, stageInput } from "@/domain/organisations";
import { formFields, idInput } from "@/domain/inputs";
import { setHandled } from "@/server/mail";
import { organisationOf } from "@/server/manage-work";
import { managersOn } from "@/server/managers";
import { addCount, addForecast, deleteOrganisation, removeCount, replyToOrganisation, setClosed, setStage } from "@/server/organisations";
import { caller, getViewer } from "@/server/viewer";
import { auth } from "@/auth";

const PEOPLE = `${MANAGE}/people`;
const access = () => managersOn(getDb());

export async function invite(form: FormData) {
  const token = await accessForms(access(), await caller()).invite(form);
  // Shown once, on the next screen; only its hash is stored.
  if (token) redirect(`${PEOPLE}?invite=${encodeURIComponent(token)}`);
}

export async function revoke(form: FormData) {
  await accessForms(access(), await caller()).revoke(form);
  revalidatePath(PEOPLE);
}

export async function remove(form: FormData) {
  await accessForms(access(), await caller()).remove(form);
  revalidatePath(PEOPLE);
}

/** Accept an invitation for the account that is signed in now. */
export async function accept(token: string) {
  const here = `${MANAGE}/join?t=${encodeURIComponent(token)}`;
  const session = await auth();
  if (!session) redirect(signInTo(here, "sign-in"));
  const joined = await access().accept(token, session.user.accountId);
  redirect(joined ? `${MANAGE}?welcome=1` : here);
}

async function mayManageOrganisations(): Promise<boolean> {
  const who = await caller();
  return who !== null && mayOpen(office, "organisations", who.role);
}

/** The reply on an Inbox item. Only a request is answered there. */
export async function reply(form: FormData) {
  const id = String(form.get(FIELDS.id) ?? "");
  const organisation = organisationOf(id);
  if (!organisation || !idInput.safeParse(organisation).success || !(await mayManageOrganisations())) return;
  const sent = await replyToOrganisation(getDb(), organisation, String(form.get(FIELDS.body) ?? ""));
  redirect(`${MANAGE}/inbox?${sent ? "sent" : "failed"}=1`);
}

export async function setDone(form: FormData) {
  const viewer = await getViewer();
  if (!viewer?.isOps) return;
  const id = String(form.get(FIELDS.id) ?? "");
  const done = form.get(FIELDS.done) === "1";
  const organisation = organisationOf(id);
  if (organisation) {
    if (idInput.safeParse(organisation).success && (await mayManageOrganisations())) await setClosed(getDb(), organisation, done);
  } else if (id.startsWith("mail:")) {
    await setHandled(getDb(), id.slice("mail:".length), viewer.sub, done);
  }
  revalidatePath(`${MANAGE}/inbox`);
}

const REFUSED = { error: "This account does not have access." };
const INCOMPLETE = { error: "Something is missing or does not fit. Check the fields." };

/** One organisation's page: every change goes through here. */
async function change(form: FormData, write: (id: string) => Promise<ActionState | void> | null): Promise<ActionState> {
  if (!(await mayManageOrganisations())) return REFUSED;
  const id = idInput.safeParse(form.get("organisationId"));
  const writing = id.success ? write(id.data) : null;
  if (!id.success || !writing) return INCOMPLETE;
  const refused = await writing;
  if (refused) return refused;
  revalidatePath(`${MANAGE}/organisations/${id.data}`);
  return null;
}

export async function stageAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input = stageInput.safeParse(formFields(form));
  return change(form, (id) => (input.success ? setStage(getDb(), id, input.data) : null));
}

export async function countAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input = countInput.safeParse(formFields(form));
  return change(form, (id) => (input.success ? addCount(getDb(), id, input.data) : null));
}

export async function removeCountAction(_: ActionState, form: FormData): Promise<ActionState> {
  const count = idInput.safeParse(form.get("countId"));
  return change(form, (id) => (count.success ? removeCount(getDb(), id, count.data) : null));
}

const FORECAST_ANSWERS = {
  SAID: null,
  STARTED: { error: "That day is over, so this would not be a forecast. Write it down before the measure starts." },
  FIXED: { error: "This measure has started, so what was said stays as it was written." },
} as const;

export async function forecastAction(_: ActionState, form: FormData): Promise<ActionState> {
  const input = forecastInput.safeParse(formFields(form));
  return change(form, (id) => (input.success ? addForecast(getDb(), id, input.data).then((answer) => FORECAST_ANSWERS[answer]) : null));
}

/** Everything about one organisation, gone. Asked for twice: the box and the button. */
export async function deleteOrganisationAction(_: ActionState, form: FormData): Promise<ActionState> {
  if (form.get("sure") !== "on") return { error: "Tick the box first: this cannot be undone." };
  const done = await change(form, (id) => deleteOrganisation(getDb(), id));
  if (done) return done;
  redirect(`${MANAGE}/organisations`);
}
