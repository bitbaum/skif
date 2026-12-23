import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { SHELL } from "@/components/site/shell";
import { PHOTOS } from "@/config/photos";
import { wordsFor } from "@/config/text";
import { pageLocale, type LocaleParams } from "@/i18n/page";
import { shareMetadata } from "@/site/share";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return shareMetadata("/credits", await pageLocale(params));
}

export default async function CreditsPage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  const r = wordsFor(locale).records;
  return (
    <>
      <PageHero eyebrow={r.creditsEyebrow} statement={r.creditsStatement} lead={[r.creditsLead]} />
      <div className={SHELL}>
        <ul className="divide-y divide-subtle border-y border-subtle">
          {Object.values(PHOTOS).map((p) => (
            <li key={p.src} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <span className="text-fg-primary">{p.alt}</span>
              <span className="shrink-0 text-sm text-fg-secondary">
                <a href={p.credit.page} rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  {p.credit.photographer}
                </a>{" "}
                · {p.credit.licence}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
