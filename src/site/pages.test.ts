import { describe, expect, it } from "vitest";
import { RESEARCH } from "@/config/research";
import { RESEARCH_TRANSLATIONS } from "@/config/research/translations";
import { expectSameShape } from "@/test/same-shape";
import { ENGLISH_PAGES, PAGE_TRANSLATIONS, type PageName } from "./pages";

/** Structure, not prose: identical in every language. */
const SAME = new Set(["kind", "anchor", "href", "path", "slug", "fields", "photo", "sources", "checked", "icon", "value"]);

describe("translated pages and articles", () => {
  for (const [locale, pages] of Object.entries(PAGE_TRANSLATIONS)) {
    it(`${locale}: every content page is translated and mirrors the English one`, () => {
      expect(Object.keys(pages).sort()).toEqual(Object.keys(ENGLISH_PAGES).sort());
      for (const [name, page] of Object.entries(pages)) expectSameShape(ENGLISH_PAGES[name as PageName](), page, `${locale}/${name}`, SAME);
    });
  }

  for (const [locale, articles] of Object.entries(RESEARCH_TRANSLATIONS)) {
    it(`${locale}: every research article is translated and mirrors the English one`, () => {
      expect(Object.keys(articles).sort()).toEqual(RESEARCH.map((r) => r.slug).sort());
      for (const [slug, tr] of Object.entries(articles)) expectSameShape(RESEARCH.find((r) => r.slug === slug), tr, `${locale}/${slug}`, SAME);
    });
  }

  // The page once said the microphone is "never requested" while a Protector
  // applicant can dictate. It must say plainly when the microphone is used.
  const FALSE_CLAIM = /(microphone|mikrofon|microfono)[^.]{0,40}(never|nie\b|jamais|mai\b)|(never|nie\b|jamais|mai\b)[^.]{0,40}(microphone|mikrofon|microfono)/i;
  const MIC = { en: /microphone/i, de: /mikrofon/i, fr: /microphone/i, it: /microfono/i };
  const STEP = { en: /Groq.*text/i, de: /Groq.*Text/i, fr: /Groq.*texte/i, it: /Groq.*testo/i };
  for (const locale of ["en", "de", "fr", "it"] as const) {
    it(`${locale}: the privacy page says when the microphone is used and where the audio goes`, () => {
      const page = locale === "en" ? ENGLISH_PAGES.privacy() : PAGE_TRANSLATIONS[locale].privacy;
      const text = JSON.stringify(page);
      expect(text).toMatch(MIC[locale]);
      expect(text).toMatch(STEP[locale]);
      expect(text).not.toMatch(FALSE_CLAIM);
    });
  }
});
