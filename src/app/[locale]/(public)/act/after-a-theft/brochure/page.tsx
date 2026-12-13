import type { Metadata } from "next";
import { PrintButton } from "@/components/print-button";
import { KeepOffline } from "@/components/safety/keep-offline";
import { Qr } from "@/components/safety/qr";
import { SHELL } from "@/components/site/shell";
import { checklistBySlug } from "@/config/checklists";
import { countryByCode } from "@/config/emergency-world";
import { HOME_PLACE, placeByKey } from "@/config/places";
import { checklistWords } from "@/config/text/checklists";
import { safetyWords } from "@/config/text/safety";
import { pageLocale, type LocaleParams } from "@/i18n/page";

/** Only the brochure prints. The style lives here so no other page's printing
 * changes. */
const PRINT = `@media print {
  @page { size: A5; margin: 8mm; }
  body * { visibility: hidden; }
  #brochure, #brochure * { visibility: visible; }
  #brochure { position: absolute; inset: 0 auto auto 0; width: 100%; color: #000; font-size: 9pt; }
  #brochure a { color: #000; }
}`;

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const w = safetyWords(await pageLocale(params));
  return { title: w.theft.brochure, description: w.theft.brochureLead };
}

export default async function BrochurePage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  const w = safetyWords(locale);
  const list = checklistBySlug("after-a-theft")!;
  const words = checklistWords(list, locale);
  const ch = countryByCode("CH")!;
  const online = placeByKey(HOME_PLACE)!.onlineReport!;
  return (
    <div className={`${SHELL} max-w-2xl space-y-6 py-10`}>
      <style>{PRINT}</style>
      <KeepOffline />
      <p className="text-fg-secondary">{w.theft.brochureLead}</p>
      <PrintButton label={w.theft.print} />
      <article id="brochure" className="space-y-4">
        <h1 className="font-heading text-2xl font-semibold text-fg-primary">{words.title}</h1>
        <p>
          {w.place.numbers(ch.police, ch.ambulance, ch.fire)}{" "}
          <a href={ch.source} className="text-xs underline">
            {ch.source}
          </a>
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          {words.steps.map((step, i) => (
            <li key={step.text}>
              <span className="font-medium">{step.text}</span> {step.detail}
              <span className="block text-xs text-fg-tertiary wrap-anywhere">
                {list.steps[i].sources?.map((s) => (
                  <a key={s.href} href={s.href} className="mr-3 underline">
                    {s.href}
                  </a>
                ))}
              </span>
            </li>
          ))}
        </ol>
        <p className="border border-strong p-3">{w.theft.cctvTemplate}</p>
        <p className="font-medium">{w.theft.ask}</p>
        <p className="text-sm">
          {w.theft.askSome}: {w.theft.post}{" "}
          <a href={placeByKey(HOME_PLACE)!.videoCall!.url} className="underline">
            {w.theft.videoSource}
          </a>
        </p>
        <p className="text-sm">{w.theft.askNone}:</p>
        <div className="flex items-center gap-4">
          <Qr text={online.url} label={w.theft.qrAlt} className="size-28 shrink-0" />
          <div>
            <a href={online.url} className="underline">
              {w.theft.sendOnline}
            </a>
            <p className="text-sm">{w.theft.conditions}</p>
          </div>
        </div>
        <p className="font-semibold">{w.theft.neverFiles}</p>
        <p className="text-xs">{w.notAdvice}</p>
      </article>
    </div>
  );
}
