/** The words of /zurich, in the four languages. */
import type { Locale } from "@/i18n/locales";
import { DE } from "./de";
import { EN } from "./en";
import { FR } from "./fr";
import { IT } from "./it";
import type { ZurichWords } from "./types";

export type { ZurichWords } from "./types";

const WORDS: Record<Locale, ZurichWords> = { en: EN, de: DE, fr: FR, it: IT };

export function zurichWords(locale: Locale): ZurichWords {
  return WORDS[locale];
}
