import type { Metadata } from "next";
import { connection } from "next/server";
import { WalletCard } from "@/components/safety/wallet-card";
import { SHELL } from "@/components/site/shell";
import { featureOn, PIKETT } from "@/config/features";
import { safetyWords } from "@/config/text/safety";
import { Link } from "@/i18n/navigation";
import { pageLocale, type LocaleParams } from "@/i18n/page";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const w = safetyWords(await pageLocale(params));
  return { title: w.card.title, description: w.card.lead };
}

export default async function WalletCardPage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  await connection();
  const w = safetyWords(locale);
  return (
    <div className={`${SHELL} max-w-3xl space-y-6 py-10 sm:py-14`}>
      <h1 className="font-heading text-4xl font-semibold tracking-display text-fg-primary">{w.card.title}</h1>
      <p className="text-lg leading-relaxed text-fg-secondary">{w.card.lead}</p>
      <WalletCard locale={locale} pikett={featureOn("pikett") ? { number: PIKETT.number, tel: PIKETT.tel } : null} />
      <Link href="/emergency#contacts" className="inline-flex min-h-11 items-center underline underline-offset-4">
        {w.alert.contactsTitle}
      </Link>
    </div>
  );
}
