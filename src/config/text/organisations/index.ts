/** The words of the page for organisations, in the four languages. */
import { fillBrand } from "@/config/brand-fill";
import { findPlaceMeasure } from "@/config/place-measures";
import type { Locale } from "@/i18n/locales";
import { DE } from "./de";
import { EN } from "./en";
import { FR } from "./fr";
import { IT } from "./it";
import type { OrganisationWords } from "./types";

export type { OrganisationWords } from "./types";

const WORDS: Record<Locale, OrganisationWords> = fillBrand({ en: EN, de: DE, fr: FR, it: IT });

export function organisationWords(locale: Locale): OrganisationWords {
  return WORDS[locale];
}

/** Titles of measures by key; a key that is no longer in the list is left out. */
export function measureTitles(keys: readonly string[], locale: Locale): string[] {
  return keys.flatMap((key) => {
    const measure = findPlaceMeasure(key);
    return measure ? [WORDS[locale].measures[measure.key].title] : [];
  });
}
