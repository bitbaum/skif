import type { Metadata } from "next";
import { connection } from "next/server";
import { AlertPanel } from "@/components/safety/alert-panel";
import { CheckIn } from "@/components/safety/check-in";
import { Recorder } from "@/components/safety/recorder";
import { auth } from "@/auth";
import { isPreset } from "@/config/alert";
import { featureOn } from "@/config/features";
import { pushPublicKey } from "@/server/push";
import { EmergencyPanel } from "@/components/site/emergency-panel";
import { LABEL, SHELL } from "@/components/site/shell";
import { siteText } from "@/config/site";
import { shareMetadata } from "@/site/share";
import { pageLocale, type LocaleParams } from "@/i18n/page";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return shareMetadata("/emergency", await pageLocale(params));
}

/** Rendered per request: the feature switches are read from the server's
 * environment, and a home-screen shortcut arrives as ?alert=. */
export default async function EmergencyPage({
  params,
  searchParams,
}: {
  params: LocaleParams;
  searchParams: Promise<{ alert?: string | string[] }>;
}) {
  const locale = await pageLocale(params);
  await connection();
  const { alert } = await searchParams;
  // The Causius button is for someone signed in; a session is read only when
  // the switch is on.
  const handoff = featureOn("causiusHandoff") && Boolean((await auth())?.user?.id);
  const { EMERGENCY_PAGE } = siteText(locale);
  return (
    <div className={`${SHELL} max-w-4xl space-y-8 py-10 sm:py-14`}>
      <header className="space-y-3">
        <p className={LABEL}>{EMERGENCY_PAGE.eyebrow}</p>
        <h1 className="font-heading text-4xl font-semibold tracking-display text-fg-primary sm:text-5xl">{EMERGENCY_PAGE.statement}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-fg-secondary">{EMERGENCY_PAGE.lead}</p>
      </header>
      <AlertPanel locale={locale} initial={isPreset(alert) ? alert : null} handoff={handoff} />
      <CheckIn locale={locale} pushKey={pushPublicKey()} />
      <EmergencyPanel locale={locale} />
      <Recorder locale={locale} />
    </div>
  );
}
