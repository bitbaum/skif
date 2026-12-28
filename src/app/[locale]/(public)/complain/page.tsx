import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { Field, Select, TextArea, TextInput } from "@/components/fields";
import { LABEL, SHELL } from "@/components/site/shell";
import {
  COMPLAINT_CIRCUMSTANCES_MAX,
  COMPLAINT_CONTACT_MAX,
  COMPLAINT_TEXT_MAX,
  PUBLIC_COMPLAINT_CATEGORIES,
} from "@/config/complaints";
import { complainWords } from "@/config/text/complain";
import { pageLocale, type LocaleParams } from "@/i18n/page";
import { shareMetadata } from "@/site/share";
import { publicComplaintAction } from "./actions";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return shareMetadata("/complain", await pageLocale(params));
}

/** For people a Protector's work touched who booked nothing: they never
 * agreed to it, so they need no account to object to it. */
export default async function ComplainPage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  const w = complainWords(locale);
  return (
    <div className={`${SHELL} py-10 sm:py-14`}>
      <div className="max-w-2xl space-y-6">
        <header className="space-y-3">
          <p className={LABEL}>{w.eyebrow}</p>
          <h1 className="font-heading text-3xl font-semibold tracking-display text-fg-primary sm:text-4xl">{w.title}</h1>
          <p className="text-lg leading-relaxed text-fg-secondary">{w.lead}</p>
        </header>
        <p className="border-l-2 border-line pl-4 text-fg-primary">{w.danger}</p>
        <ActionForm action={publicComplaintAction} submitLabel={w.send} pendingLabel={w.sending} hidden={{ locale }}>
          <Field label={w.category}>
            <Select name="category" options={PUBLIC_COMPLAINT_CATEGORIES.map((key) => ({ key, label: w.categories[key] }))} />
          </Field>
          <Field label={w.circumstances} hint={w.circumstancesHint}>
            <TextInput name="circumstances" maxLength={COMPLAINT_CIRCUMSTANCES_MAX} required />
          </Field>
          <TextArea label={w.body} name="body" rows={6} maxLength={COMPLAINT_TEXT_MAX} required />
          <Field label={w.contact} hint={w.contactHint}>
            <TextInput name="contact" maxLength={COMPLAINT_CONTACT_MAX} autoComplete="off" />
          </Field>
          <p className="text-sm text-fg-secondary">{w.who}</p>
        </ActionForm>
        <p className="text-sm text-fg-secondary">
          <Link href="/bookings" className="inline-flex min-h-11 items-center underline underline-offset-4">
            {w.customer}
          </Link>
        </p>
      </div>
    </div>
  );
}
