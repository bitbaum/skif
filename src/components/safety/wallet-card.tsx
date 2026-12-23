"use client";

import { PrintButton } from "@/components/print-button";
import { useContacts } from "./contacts";
import { safetyWords } from "@/config/text/safety";
import type { Locale } from "@/i18n/locales";

/** Only the card prints, at A6. The style lives here so no other page's
 * printing changes. */
const PRINT = `@media print {
  @page { size: A6; margin: 6mm; }
  body * { visibility: hidden; }
  #wallet-card, #wallet-card * { visibility: visible; }
  #wallet-card { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0; color: #000; }
}`;

export function WalletCard({ locale, pikett }: { locale: Locale; pikett: { number: string; tel: string } | null }) {
  const w = safetyWords(locale).card;
  const contacts = useContacts();
  return (
    <div className="space-y-6">
      <style>{PRINT}</style>
      <div id="wallet-card" className="max-w-sm space-y-4 rounded-card border-2 border-strong p-5">
        <p className="font-heading text-lg font-semibold leading-snug">
          <span lang="en">I want to speak to a defence lawyer</span>
          <br />
          <span lang="de">Ich möchte mit einer Verteidigung sprechen</span>
          {locale === "fr" || locale === "it" ? (
            <>
              <br />
              <span lang={locale}>{w.lawyer}</span>
            </>
          ) : null}
        </p>
        {pikett ? (
          <p>
            {w.hotline}
            <br />
            <a href={`tel:${pikett.tel}`} className="text-xl font-semibold tabular-nums">
              {pikett.number}
            </a>
          </p>
        ) : null}
        <div>
          <p className="font-semibold">{w.contacts}</p>
          {contacts.length === 0 ? (
            <p>{w.none}</p>
          ) : (
            <ul>
              {contacts.map((c) => (
                <li key={c.id} className="wrap-anywhere">
                  {c.name}: <span className="tabular-nums">{c.phone}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <PrintButton label={w.print} />
    </div>
  );
}
