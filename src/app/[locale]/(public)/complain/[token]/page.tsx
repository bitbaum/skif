import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CopyAddress } from "@/components/copy-address";
import { LABEL, PANEL, SHELL } from "@/components/site/shell";
import { complainWords } from "@/config/text/complain";
import { getDb } from "@/db/client";
import { LOCALE_TAGS } from "@/i18n/locales";
import { pageLocale } from "@/i18n/page";
import { readPublicComplaint } from "@/server/complaints";

type Params = Promise<{ locale: string; token: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const w = complainWords(await pageLocale(params));
  // The address is the key to the answer: no index, and never passed on.
  return { title: w.follow.title, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** Where the person who complained reads the answer. */
export default async function FollowComplaintPage({ params }: { params: Params }) {
  const locale = await pageLocale(params);
  await connection();
  const complaint = await readPublicComplaint(getDb(), (await params).token);
  if (!complaint) notFound();
  const w = complainWords(locale);
  const when = new Intl.DateTimeFormat(LOCALE_TAGS[locale], { dateStyle: "medium", timeZone: "Europe/Zurich" });
  return (
    <div className={`${SHELL} py-10 sm:py-14`}>
      <div className="max-w-2xl space-y-6">
        <header className="space-y-3">
          <p className={LABEL}>{w.follow.received(when.format(complaint.createdAt))}</p>
          <h1 className="font-heading text-3xl font-semibold tracking-display text-fg-primary sm:text-4xl">
            {w.follow.title}: {w.follow.status[complaint.status]}
          </h1>
        </header>
        <section className={`${PANEL} space-y-2 p-5`}>
          <h2 className="font-semibold text-fg-primary">{w.follow.answer}</h2>
          <p className="whitespace-pre-wrap break-words text-fg-secondary">{complaint.answer ?? w.follow.noAnswer}</p>
        </section>
        <p className="text-fg-primary">{w.follow.keep}</p>
        <CopyAddress label={w.follow.copy} done={w.follow.copied} />
      </div>
    </div>
  );
}
