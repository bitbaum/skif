import { MissingPage } from "@/components/site/missing-page";
import { DEFAULT_LOCALE } from "@/i18n/locales";

/** Inside the signed-in layout, which already brings the document: the root 404 would put a second one in it. */
export default function NotFound() {
  return <MissingPage locale={DEFAULT_LOCALE} />;
}
