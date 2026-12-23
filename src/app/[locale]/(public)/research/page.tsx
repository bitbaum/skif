import type { Metadata } from "next";
import { shareMetadata } from "@/site/share";
import { Link } from "@/i18n/navigation";
import { PageHero } from "@/components/site/page-hero";
import { CARD, LABEL, SHELL } from "@/components/site/shell";
import { PHOTOS } from "@/config/photos";
import { RESEARCH } from "@/config/research";
import { researchIn } from "@/config/research/translations";
import { siteText } from "@/config/site";
import { wordsFor } from "@/config/text";
import { researchHref } from "@/site/research";
import { pageLocale, type LocaleParams } from "@/i18n/page";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return shareMetadata("/research", await pageLocale(params));
}

/** The research index: every sourced article, same cards as the Library. */
export default async function ResearchIndex({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  const w = wordsFor(locale).research;
  const { LIBRARY } = siteText(locale);
  return (
    <>
      <PageHero eyebrow={w.indexEyebrow} statement={w.indexStatement} lead={[w.indexLead]} photo={PHOTOS.books} />
      <div className={`${SHELL} pt-14`}>
        <ul className="grid gap-3 md:grid-cols-2">
          {RESEARCH.map((en) => researchIn(en, locale)).map((r) => (
            <li key={r.slug}>
              <Link
                href={researchHref(r)}
                className={`group flex h-full min-h-11 flex-col ${CARD} p-6 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
              >
                <span className={LABEL}>{LIBRARY.sources(r.sources.length)}</span>
                <span className="mt-3 font-heading text-xl font-semibold text-fg-primary group-hover:text-accent">{r.title}</span>
                <span className="mt-2 text-sm leading-relaxed text-fg-secondary">{r.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10">
          <Link href="/library" className="text-sm text-fg-secondary underline-offset-4 hover:underline">
            {w.library}
          </Link>
        </p>
      </div>
    </>
  );
}
