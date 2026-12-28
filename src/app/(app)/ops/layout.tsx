import Link from "next/link";
import { getLocale } from "next-intl/server";
import { OpsAccessRequest } from "@/components/ops-access";
import { NoFeedbackWidget } from "@/components/no-feedback-widget";
import { ACTION } from "@/components/site/shell";
import { wordsFor } from "@/config/text";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/locales";
import { opsMailStatus } from "@/server/ops-alerts";
import { currentPath, requireViewer } from "@/server/viewer";
import { askForOpsAction } from "../account/operations/actions";

/** Other people's bookings, incidents and complaints: no Loki widget here. */
export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireViewer();
  const found = await getLocale();
  const locale = isLocale(found) ? found : DEFAULT_LOCALE;
  const w = wordsFor(locale).mySkif;
  if (!viewer.isOps) {
    return (
      <>
        <NoFeedbackWidget />
        <h1 className="font-heading text-3xl font-semibold tracking-display text-fg-primary">{w.ops}</h1>
        <p className="mt-4 max-w-prose leading-relaxed text-fg-secondary">{w.opsDenied}</p>
        <Link href="/assessments" className={`${ACTION.primary} mt-6`}>
          {w.opsDeniedBack}
        </Link>
        {opsMailStatus() === "configured" && <OpsAccessRequest action={askForOpsAction} path={await currentPath()} />}
      </>
    );
  }
  return (
    <>
      <NoFeedbackWidget />
      {children}
    </>
  );
}
