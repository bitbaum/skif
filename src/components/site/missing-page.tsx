import Link from "next/link";
import { ACTION, SHELL } from "@/components/site/shell";
import { wordsFor } from "@/config/text";
import { localizedPath, type Locale } from "@/i18n/locales";

/** A missing public page: say so, and give the three places a person usually needs.
 * Plain next/link: this can render outside the language provider. */
export function MissingPage({ locale }: { locale: Locale }) {
  const m = wordsFor(locale).missing;
  return (
    <div className={`${SHELL} py-16`}>
      <p className="font-mono text-xs uppercase tracking-caps text-fg-tertiary">404</p>
      <h1 className="mt-5 max-w-4xl font-heading text-4xl font-semibold leading-[1.05] tracking-display text-fg-primary sm:text-6xl">{m.statement}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-secondary">{m.lead}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={localizedPath("/", locale)} className={ACTION.primary}>
          {m.home}
        </Link>
        <Link href={localizedPath("/act", locale)} className={ACTION.secondary}>
          {m.act}
        </Link>
        <Link href={localizedPath("/emergency", locale)} className={ACTION.secondary}>
          {m.emergency}
        </Link>
      </div>
    </div>
  );
}
