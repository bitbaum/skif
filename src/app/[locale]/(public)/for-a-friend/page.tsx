import type { Metadata } from "next";
import { connection } from "next/server";
import { PANEL, SHELL, LABEL } from "@/components/site/shell";
import { causiusHome } from "@/lib/alert/compose";
import { featureOn, PIKETT } from "@/config/features";
import { safetyWords } from "@/config/text/safety";
import { pageLocale, type LocaleParams } from "@/i18n/page";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const w = safetyWords(await pageLocale(params));
  return { title: w.friend.title, description: w.friend.lead };
}

/** What a friend does after an alert. No data, no form, no tracking; it is
 * rendered per request only so the hotline switch works without a rebuild. */
export default async function ForAFriendPage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  await connection();
  const w = safetyWords(locale);
  const f = w.friend;
  const pikett = featureOn("pikett");
  return (
    <div className={`${SHELL} max-w-3xl space-y-8 py-10 sm:py-14`}>
      <header className="space-y-3">
        <p className={LABEL}>{f.eyebrow}</p>
        <h1 className="font-heading text-4xl font-semibold tracking-display text-fg-primary">{f.title}</h1>
        <p className="text-lg leading-relaxed text-fg-secondary">{f.lead}</p>
      </header>
      <ol className="list-decimal space-y-3 pl-6 text-lg leading-relaxed text-fg-primary">
        {f.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <div className={`${PANEL} space-y-3 p-5`}>
        {pikett ? (
          <>
            <p className="text-fg-primary">{f.hotline}</p>
            <a href={`tel:${PIKETT.tel}`} className="inline-flex min-h-16 items-center font-heading text-3xl font-semibold tabular-nums text-fg-primary underline underline-offset-4">
              {PIKETT.number}
            </a>
            <p className="text-sm text-fg-tertiary">
              {f.sources}:{" "}
              {PIKETT.sources.map((s) => (
                <a key={s.url} href={s.url} rel="noopener noreferrer" className="mr-3 underline underline-offset-4">
                  {s.label}
                </a>
              ))}
            </p>
          </>
        ) : (
          <p className="text-fg-primary">{f.anyLawyer}</p>
        )}
        <p className="text-fg-secondary">{f.hotlineNote}</p>
      </div>
      <p>
        <a href={causiusHome(locale)} rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {f.causius}
        </a>
      </p>
      <p className="text-sm text-fg-tertiary">
        {w.notAdvice} {f.noTracking}
      </p>
    </div>
  );
}
