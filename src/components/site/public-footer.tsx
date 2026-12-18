import { SiteFooter, type LinkLike } from "@bitbaum/sitekit/react";
import { Link } from "@/i18n/navigation";
import { brand } from "@/config/brand";
import { EMERGENCY_NUMBERS } from "@/config/emergency";
import { PLACE, siteText } from "@/config/site";
import type { Locale } from "@/i18n/locales";
import { LanguageSwitch } from "./language-switch";
import { LABEL, SHELL } from "./shell";
import { SkifMark } from "./skif-mark";

/** next-intl's Link, so every footer link keeps the reader's language. */
const LocalLink: LinkLike = (props) => <Link {...props} />;

/** Every public page ends with the emergency numbers: Skif is not an
 * emergency service, and the page says so before anything else. Then
 * @bitbaum/sitekit's footer: the site map (MENU and FOOTER.more), the place
 * and stage, the language switch. */
export function PublicFooter({ locale }: { locale: Locale }) {
  const { EMERGENCY_PAGE, FOOTER, MENU, HEADER } = siteText(locale);
  const numberLabel = {
    "117": FOOTER.police,
    "144": FOOTER.ambulance,
    "118": FOOTER.fire,
    "112": FOOTER.european,
  } as Record<string, string>;
  const groups = [
    ...MENU.map((m) => ({ title: m.label, links: m.links })),
    FOOTER.more,
  ].map((col) => ({
    label: col.title,
    links: col.links.map((l) => ({ href: l.href, label: l.label })),
  }));
  return (
    <>
      {/* sitekit gap: content before the footer's brand. SiteFooter renders
          `extra` last, at its foot; the emergency numbers must come first. */}
      <section
        aria-labelledby="emergency-title"
        className="mt-24 border-t border-subtle"
      >
        <div className={`${SHELL} grid gap-6 pt-12 pb-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <h2 id="emergency-title" className={LABEL}>
              {FOOTER.emergencyTitle}
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-fg-secondary">
              {FOOTER.notAnEmergencyService}
            </p>
            <Link
              href={EMERGENCY_PAGE.href}
              className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-danger underline underline-offset-4"
            >
              {FOOTER.abroad}
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:col-span-8">
            {EMERGENCY_NUMBERS.map((e) => (
              <li key={e.number}>
                <a
                  href={`tel:${e.number}`}
                  className="flex min-h-11 flex-col rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="font-heading text-3xl font-semibold tabular-nums tracking-display text-fg-primary">
                    {e.number}
                  </span>
                  <span className="text-sm text-fg-secondary">
                    {numberLabel[e.number] ?? e.label}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <SiteFooter
        appearance="application"
        chrome={{
          name: brand.name,
          tagline: FOOTER.tagline,
          footerNote: FOOTER.tagline,
        }}
        groups={groups}
        Link={LocalLink}
        label="Footer"
        brand={
          <>
            <SkifMark className="size-8 text-gold" />
            {brand.name}
          </>
        }
        copyright={
          <span className={LABEL}>
            {PLACE} · {FOOTER.stage}
          </span>
        }
        extra={<LanguageSwitch label={HEADER.language} />}
      />
    </>
  );
}
