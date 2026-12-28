import type { MailBrand } from "@bitbaum/mail-kit";
import { brand } from "./brand";
import { PUBLIC_ORIGIN } from "./site";

/**
 * How every mail from the product looks: the layout is mail-kit's, the colours
 * are the site's. A mail cannot read CSS variables, so the values are repeated
 * here and mail-look.test.ts holds them to src/app/globals.css.
 */
export const MAIL_LOOK: MailBrand = {
  name: brand.name,
  url: PUBLIC_ORIGIN,
  accent: "#2f5d50",
  onAccent: "#ffffff",
  accentDark: "#7fb8a6",
  logoUrl: `${PUBLIC_ORIGIN}/app-icons/icon-192.png`,
  footerLine: brand.promise,
};
