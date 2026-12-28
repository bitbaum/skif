import "@bitbaum/adminkit/styles.css";
import "@bitbaum/chartkit/styles.css";
import { getLocale } from "next-intl/server";
import { OpsAccessRequest } from "@/components/ops-access";
import { NoFeedbackWidget } from "@/components/no-feedback-widget";
import { ButtonLink, Card, PageHeader } from "@/components/ui";
import { fillBrand } from "@/config/brand-fill";
import { wordsFor } from "@/config/text";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/locales";
import { opsMailStatus } from "@/server/ops-alerts";
import { currentPath, requireViewer } from "@/server/viewer";
import { askForOpsAction } from "../../account/operations/actions";

/** The gate of the back office. Other people's bookings, incidents and
 * complaints: no Loki widget here. */
export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireViewer();
  const found = await getLocale();
  const locale = isLocale(found) ? found : DEFAULT_LOCALE;
  const closed = fillBrand(wordsFor(locale).mySkif.opsClosed);
  if (!viewer.isOps) {
    return (
      <>
        <NoFeedbackWidget />
        <PageHeader title={closed.title} lead={closed.lead} />
        <div className="grid max-w-4xl items-start gap-6 md:grid-cols-2">
          {opsMailStatus() === "configured" && <OpsAccessRequest action={askForOpsAction} path={await currentPath()} />}
          <Card title={closed.yours.title}>
            <p className="leading-relaxed text-fg-secondary">{closed.yours.body}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink variant="secondary" href="/assessments">
                {closed.yours.plan}
              </ButtonLink>
              <ButtonLink variant="secondary" href="/bookings">
                {closed.yours.bookings}
              </ButtonLink>
            </div>
          </Card>
        </div>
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
