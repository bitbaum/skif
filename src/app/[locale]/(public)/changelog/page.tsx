import type { Metadata } from "next";
import { DevelopmentRecords } from "@/components/development-records";
import { pageLocale, type LocaleParams } from "@/i18n/page";
import { shareMetadata } from "@/site/share";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return shareMetadata("/changelog", await pageLocale(params));
}

export default async function ChangelogPage({ params }: { params: LocaleParams }) {
  await pageLocale(params);
  return (
    <>
      <DevelopmentRecords section="changelog" />
    </>
  );
}
