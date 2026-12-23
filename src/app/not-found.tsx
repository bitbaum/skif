import type { Metadata } from "next";
import { MissingPage } from "@/components/site/missing-page";
import { Document } from "@/components/shell/document";
import { wordsFor } from "@/config/text";
import { DEFAULT_LOCALE } from "@/i18n/locales";

export const metadata: Metadata = { title: wordsFor(DEFAULT_LOCALE).missing.title };

/** Root 404: Next skips the locale layout, so this page brings the document and styles. */
export default function NotFound() {
  return (
    <Document lang={DEFAULT_LOCALE}>
      <main id="main">
        <MissingPage locale={DEFAULT_LOCALE} />
      </main>
    </Document>
  );
}
