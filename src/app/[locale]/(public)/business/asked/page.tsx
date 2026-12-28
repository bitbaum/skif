import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { organisationWords } from "@/config/text/organisations";
import { pageLocale, type LocaleParams } from "@/i18n/page";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return { title: organisationWords(await pageLocale(params)).asked.title, robots: { index: false } };
}

/** Where a request for a pilot lands once it is kept. */
export default async function AskedPage({ params }: { params: LocaleParams }) {
  const w = organisationWords(await pageLocale(params));
  return <PageHero eyebrow={w.name} statement={w.asked.title} lead={[w.asked.body]} actions={[{ label: w.asked.back, href: "/business" }]} />;
}
