import { defineBrand } from "@bitbaum/design-tokens/brand";

/**
 * Who Skif is, written once (@bitbaum/design-tokens' brand contract). The
 * header, the footer and the root metadata read the name from here, and
 * `design-tokens-brand-check` counts it typed anywhere else. Every value is
 * what the live site shows: the promise is the footer's line, the contact the
 * address the business, join and privacy pages give.
 */
export const brand = defineBrand({
  name: "Skif",
  slug: "skif",
  domain: "skif.orangecat.ch",
  promise: "Safety and freedom, from every side.",
  contactEmail: "cato@orangecat.ch",
});
