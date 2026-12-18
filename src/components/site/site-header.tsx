"use client";

import {
  SiteMasthead,
  type LinkLike,
  type SiteNavLinkGroup,
} from "@bitbaum/sitekit/react";
import { Siren } from "lucide-react";
import { getImageProps } from "next/image";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { DEFAULT_LOCALE, isLocale, unlocalizedPath } from "@/i18n/locales";
import { brand } from "@/config/brand";
import { PHOTOS } from "@/config/photos";
import { Account } from "@/components/account";
import { siteText, type SiteText } from "@/config/site";
import { LanguageSwitch } from "./language-switch";
import { ACTION, LABEL } from "./shell";
import { SkifMark } from "./skif-mark";

/** next-intl's Link, so every header link keeps the reader's language. */
const LocalLink: LinkLike = (props) => <Link {...props} />;

/**
 * The featured photo through Next's image optimiser, as the old next/image
 * did (`fill`, `sizes="33vw"`): the same resized, re-encoded candidates, so a
 * 1x screen loads the small one and a 2x screen the large one, never the
 * original JPEG (up to 700KB).
 */
function optimised(src: string): {
  src: string;
  srcSet?: string;
  sizes?: string;
} {
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: "33vw" });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes };
}

/**
 * The public header: @bitbaum/sitekit's masthead with section panels. While
 * the row fits (sitekit measures it) each MENU
 * section is a native disclosure opening a full-width panel (blurb, its pages
 * with one line each, a featured page with a photograph); otherwise the whole
 * map is one full-screen sheet. Escape, a click outside and navigating close it;
 * the section owning the page carries aria-current (MENU[].covers). Every
 * link comes from MENU; this file is configuration.
 *
 * The emergency button (and a signed-in person's account menu) is `pinned`:
 * in the bar at every width, 320px included, never moved into the menu, and
 * in the sheet's Tab cycle. Language and account links are `actions`: in the
 * bar while they fit, at the top of the sheet always.
 */
export function SiteHeader({ account }: { account?: { name: string } }) {
  const pathname = usePathname();
  // Signed-in pages know who it is on the server; the public pages are static
  // and ask once in the browser.
  const asked = useSessionName(!account);
  const who = account ?? asked;
  const found = useLocale();
  const t = siteText(isLocale(found) ? found : DEFAULT_LOCALE);
  const { MENU, EMERGENCY_PAGE, HEADER, STAGE } = t;
  const here = unlocalizedPath(pathname);

  const groups: SiteNavLinkGroup[] = MENU.map((m) => ({
    label: m.label,
    href: m.href,
    blurb: m.blurb,
    covers: [...m.covers],
    items: m.links.map((l) => ({
      path: l.href,
      label: l.label,
      description: l.note,
    })),
    featured: {
      href: m.featured.href,
      label: m.featured.label,
      image: optimised(PHOTOS[m.featured.photo].src),
    },
  }));

  return (
    <SiteMasthead
      appearance="application"
      menuStyle="panels"
      chrome={{ name: brand.name, tagline: "", footerNote: "" }}
      navItems={[]}
      navGroups={groups}
      currentPath={here}
      Link={LocalLink}
      navLabel={HEADER.main}
      menuLabel={HEADER.menu}
      closeLabel={HEADER.close}
      sheetClose={false}
      menuLabelStyle="text"
      brand={
        <>
          <SkifMark className="size-8 text-gold" />
          <span className="font-heading text-lg font-semibold tracking-display text-fg-primary">
            {brand.name}
          </span>
          <span
            className={`${LABEL} hidden rounded-full border border-subtle px-2 py-0.5 sm:inline`}
          >
            {STAGE}
          </span>
        </>
      }
      pinned={
        <span className="flex items-center gap-2">
          <Link
            href={EMERGENCY_PAGE.href}
            aria-current={here === EMERGENCY_PAGE.href ? "page" : undefined}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border-2 border-danger px-3 text-sm font-medium text-danger hover:bg-danger-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
          >
            <Siren aria-hidden className="size-4" />
            <span className="sr-only sm:not-sr-only">
              {EMERGENCY_PAGE.label}
            </span>
          </Link>
          {who ? <Account name={who.name} /> : null}
        </span>
      }
      actions={
        <span className="skif-actions">
          <LanguageSwitch label={HEADER.language} className="skif-language" />
          <AccountLinks who={who} t={t} />
        </span>
      }
    />
  );
}

/** Signed out: Sign in and Create account. Signed in: the way to My Skif
 * (the account menu itself is pinned in the bar). */
function AccountLinks({
  who,
  t,
}: {
  who: { name: string } | null;
  t: SiteText;
}) {
  const { MY_SKIF, SIGN_IN, CREATE_ACCOUNT } = t;
  if (who) {
    // My Skif has no language in its URL: a plain link, not the localizing one.
    return (
      <NextLink href={MY_SKIF.href} className={ACTION.secondary}>
        {MY_SKIF.label}
      </NextLink>
    );
  }
  return (
    <>
      <Link href={SIGN_IN.href} className={ACTION.secondary}>
        {SIGN_IN.label}
      </Link>
      <Link href={CREATE_ACCOUNT.href} className={ACTION.primary}>
        {CREATE_ACCOUNT.label}
      </Link>
    </>
  );
}

/** Who is signed in, asked of the account runtime (AccountKit's
 * /api/auth/get-session) once in the browser; null when nobody is (or when
 * the page already knows and `ask` is false). A person with no name yet is
 * shown by their address, unless it is the `.invalid` placeholder an
 * OrangeCat sign-in carries. */
function useSessionName(ask: boolean): { name: string } | null {
  const [who, setWho] = useState<{ name: string } | null>(null);
  useEffect(() => {
    if (!ask) return;
    let live = true;
    fetch("/api/auth/get-session")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          s: {
            user?: { id?: string; name?: string | null; email?: string | null };
          } | null,
        ) => {
          const user = s?.user;
          if (!live || !user?.id) return;
          const email =
            user.email && !user.email.endsWith(".invalid") ? user.email : "";
          setWho({ name: user.name || email });
        },
      )
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [ask]);
  return who;
}
