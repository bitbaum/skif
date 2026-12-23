import type { Metadata } from "next";
import { connection } from "next/server";
import { Join } from "@/components/safety/join";
import { SHELL } from "@/components/site/shell";
import { safetyWords } from "@/config/text/safety";
import { siteText } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { pageLocale, type LocaleParams } from "@/i18n/page";
import { pushPublicKey } from "@/server/push";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const w = safetyWords(await pageLocale(params));
  return { title: w.join.title, description: w.join.lead, robots: { index: false } };
}

export default async function JoinPage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  await connection();
  const w = safetyWords(locale);
  return (
    <div className={`${SHELL} max-w-xl space-y-5 py-10 sm:py-14`}>
      <h1 className="font-heading text-3xl font-semibold tracking-display text-fg-primary">{w.join.title}</h1>
      <p className="leading-relaxed text-fg-secondary">{w.join.lead}</p>
      <Join w={w.join} pushKey={pushPublicKey()} />
      <p className="flex flex-wrap gap-x-6">
        <Link href="/emergency" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
          {siteText(locale).EMERGENCY_PAGE.label}
        </Link>
        <Link href="/for-a-friend" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
          {w.alert.friendPage}
        </Link>
      </p>
    </div>
  );
}
