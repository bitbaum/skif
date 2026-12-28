/**
 * What a public page looks like when someone shares its link: the title and
 * description a chat app shows, and the picture it shows with them. One entry
 * per public page, built from the config each page already renders, so a
 * shared link always says what the page says.
 *
 * The picture is drawn by src/app/og/[...path]/route.tsx from the same entry:
 * the page's photograph, its eyebrow and headline, and the stag. Pictures stay
 * in English; the browser tab and the share title follow the reader's language.
 */
import type { Metadata } from "next";
import type { SitePage } from "@bitbaum/sitekit";
import { brand } from "@/config/brand";
import { CHECKLISTS } from "@/config/checklists";
import { GUIDES } from "@/config/guides";
import { guideIn } from "@/config/guides/translations";
import { HARM_FAMILIES } from "@/config/harm-families";
import type { PhotoKey } from "@/config/photos";
import { RESEARCH } from "@/config/research";
import { researchIn } from "@/config/research/translations";
import { siteText } from "@/config/site";
import { wordsFor } from "@/config/text";
import { complainWords } from "@/config/text/complain";
import { checklistWords } from "@/config/text/checklists";
import { fieldWords } from "@/config/text/fields";
import { organisationWords } from "@/config/text/organisations";
import { zurichWords } from "@/config/text/zurich";
import { safetyWords } from "@/config/text/safety";
import { DEFAULT_LOCALE, LOCALE_TAGS, LOCALES, localizedPath, type Locale } from "@/i18n/locales";
import { BLOG_POSTS } from "./blog";
import { pageIn } from "./pages";

export type ShareCard = {
  /** The page's path, "/" for home. */
  path: string;
  /** The page's own title, as in the browser tab. */
  title: string;
  description: string;
  /** Small line above the headline on the picture. */
  eyebrow: string;
  /** The large line on the picture. */
  headline: string;
  photo?: PhotoKey;
};

function heroStatement(page: SitePage): string {
  const hero = page.sections.find((s) => s.kind === "hero");
  return hero && hero.kind === "hero" ? hero.statement : page.title;
}

function fromSitePage(path: string, page: SitePage, description: string, photo?: PhotoKey): ShareCard {
  return { path, title: page.title, description, eyebrow: page.title, headline: heroStatement(page), photo };
}

/** Share cards for one language. English is the default and the OG pictures. */
export function shareCards(locale: Locale = DEFAULT_LOCALE): ShareCard[] {
  const text = siteText(locale);
  const words = wordsFor(locale);
  const safety = safetyWords(locale);
  return [
    { path: "/", title: brand.name, description: text.HOME.lead[0], eyebrow: `${brand.name} · Zürich`, headline: text.HOME.statement, photo: "nightStreet" },
    { path: "/emergency", title: text.EMERGENCY_PAGE.label, description: text.EMERGENCY_PAGE.lead, eyebrow: text.EMERGENCY_PAGE.eyebrow, headline: text.EMERGENCY_PAGE.statement },
    { path: "/emergency/card", title: safety.card.title, description: safety.card.lead, eyebrow: text.EMERGENCY_PAGE.eyebrow, headline: safety.card.title },
    { path: "/for-a-friend", title: safety.friend.title, description: safety.friend.lead, eyebrow: text.EMERGENCY_PAGE.eyebrow, headline: safety.friend.title },
    { path: "/checkin/join", title: safety.join.title, description: safety.join.lead, eyebrow: safety.checkin.title, headline: safety.join.title },
    { path: "/complain", title: complainWords(locale).title, description: complainWords(locale).lead, eyebrow: complainWords(locale).eyebrow, headline: complainWords(locale).title },
    { path: "/act", title: words.menu.act.label, description: text.ACT.lead[0], eyebrow: words.menu.act.label, headline: text.ACT.statement, photo: "zurichTram" },
    { path: "/act/after-a-theft/brochure", title: safety.theft.brochure, description: safety.theft.brochureLead, eyebrow: safety.theft.related, headline: safety.theft.brochure },
    { path: "/library", title: words.menu.library.label, description: text.LIBRARY.lead[0], eyebrow: words.menu.library.label, headline: text.LIBRARY.statement, photo: "books" },
    { path: "/academy", title: words.menu.academy.label, description: text.ACADEMY_HERO.lead, eyebrow: words.menu.academy.label, headline: text.ACADEMY_HERO.statement, photo: "grappling" },
    {
      path: "/guides",
      title: words.menu.library.guides.label,
      description: words.guides.indexLead,
      eyebrow: words.guides.indexEyebrow,
      headline: words.guides.indexStatement,
      photo: "parkour",
    },
    {
      path: "/research",
      title: words.research.eyebrow,
      description: words.research.indexLead,
      eyebrow: words.research.indexEyebrow,
      headline: words.research.indexStatement,
      photo: "books",
    },
    fromSitePage("/protectors", pageIn("protectors", locale), words.menu.protectors.blurb, "doorway"),
    { path: "/business", title: organisationWords(locale).name, description: organisationWords(locale).description, eyebrow: organisationWords(locale).name, headline: organisationWords(locale).hero.statement, photo: "tramStop" },
    { path: "/zurich", title: zurichWords(locale).name, description: zurichWords(locale).description, eyebrow: words.menu.library.label, headline: zurichWords(locale).hero.statement, photo: "zurichTram" },
    fromSitePage("/join", pageIn("join", locale), words.menu.academy.teach.note, "parkour"),
    fromSitePage("/method", pageIn("method", locale), words.menu.library.method.note),
    fromSitePage("/privacy", pageIn("privacy", locale), words.footer.privacy),
    { path: "/blog", title: words.blog.eyebrow, description: words.blog.lead, eyebrow: words.blog.eyebrow, headline: words.blog.statement, photo: "books" },
    { path: "/changelog", title: words.records.changelogTitle, description: words.records.changelogDescription, eyebrow: words.footer.changelog, headline: words.records.changelogTitle },
    { path: "/roadmap", title: words.records.roadmapTitle, description: words.records.roadmapDescription, eyebrow: words.footer.roadmap, headline: words.records.roadmapTitle },
    { path: "/credits", title: words.records.creditsTitle, description: words.records.creditsDescription, eyebrow: words.records.creditsEyebrow, headline: words.records.creditsStatement },
    ...BLOG_POSTS.map((p) => ({ path: `/blog/${p.slug}`, title: p.title, description: p.summary, eyebrow: `${words.blog.eyebrow} · ${words.blog.minutes(p.minutes)}`, headline: p.title, photo: p.photo })),
    ...GUIDES.map((g) => {
      const guide = guideIn(g, locale);
      return { path: `/guides/${g.slug}`, title: guide.title, description: guide.summary, eyebrow: words.guides.eyebrow, headline: guide.title, photo: g.photo };
    }),
    ...RESEARCH.map((r) => {
      const article = researchIn(r, locale);
      return { path: `/research/${r.slug}`, title: article.title, description: article.summary, eyebrow: `${words.research.eyebrow} · ${words.research.sources(article.sources.length)}`, headline: article.title, photo: r.photo };
    }),
    ...CHECKLISTS.map((c) => {
      const w = checklistWords(c, locale);
      return {
        path: `/act/${c.slug}`,
        title: w.title,
        description: w.when,
        eyebrow: words.checklist.eyebrow(c.minutes, c.fields.map((f) => fieldWords(f, locale).short).join(" · ")),
        headline: w.title,
        photo: "photo" in c ? (c.photo as PhotoKey) : undefined,
      };
    }),
    ...HARM_FAMILIES.map((f) => {
      const field = fieldWords(f.key, locale);
      return {
        path: `/safety/${f.slug}`,
        title: field.label,
        description: field.headline,
        eyebrow: `${words.menu.library.fields.label} · ${field.label}`,
        headline: field.headline,
        photo: "photo" in f ? (f.photo as PhotoKey) : undefined,
      };
    }),
  ];
}

/** English cards, for the static share pictures and tests that name English titles. */
export const SHARE_CARDS: readonly ShareCard[] = shareCards("en");

export function shareCard(path: string, locale: Locale = DEFAULT_LOCALE): ShareCard | undefined {
  return shareCards(locale).find((c) => c.path === path);
}

/** The picture's address for a page: /og for home, /og/<path> otherwise. */
export function shareImagePath(path: string): string {
  return path === "/" ? "/og/home" : `/og${path}`;
}

/** The page's metadata, including what a chat app shows for a shared link,
 * its address in `locale` and its addresses in the other languages. */
export function shareMetadata(path: string, locale: Locale = DEFAULT_LOCALE): Metadata {
  const card = shareCard(path, locale);
  if (!card) return {};
  const home = siteText(locale).HOME;
  const here = localizedPath(path, locale);
  const languages = Object.fromEntries([...LOCALES.map((l) => [LOCALE_TAGS[l], localizedPath(path, l)]), ["x-default", path]]);
  const image = { url: shareImagePath(path), width: 1200, height: 630, alt: card.headline };
  const title = path === "/" ? `${brand.name} · ${home.statement}` : card.title;
  return {
    title: path === "/" ? { absolute: title } : card.title,
    description: card.description,
    alternates: { canonical: here, languages },
    openGraph: {
      type: path.startsWith("/guides/") || path.startsWith("/research/") || path.startsWith("/blog/") ? "article" : "website",
      siteName: brand.name,
      url: here,
      locale: LOCALE_TAGS[locale].replace("-", "_"),
      title,
      description: card.description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: card.title, description: card.description, images: [image.url] },
  };
}
