import "@bitbaum/chartkit/styles.css";
import { BarChart, ColumnChart } from "@bitbaum/chartkit/react";
import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { SectionIntro } from "@/components/site/section-intro";
import { SHELL } from "@/components/site/shell";
import { SourceList } from "@/components/site/source-list";
import { PHOTOS } from "@/config/photos";
import { zurichWords } from "@/config/text/zurich";
import { NIGHT_DISTRICTS, ZURICH, ZURICH_SOURCES, nightShare, type PlaceKey } from "@/config/zurich";
import { LOCALE_TAGS } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { pageLocale, type LocaleParams } from "@/i18n/page";
import { PLACE_METHOD_ANCHOR } from "@/site/place-method";
import { shareMetadata } from "@/site/share";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return shareMetadata("/zurich", await pageLocale(params));
}

/** Zürich in numbers: what people give up, where they get hurt, and what the
 * numbers leave out. Everything is drawn from src/config/zurich-figures.json. */
export default async function ZurichPage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  const w = zurichWords(locale);
  const tag = LOCALE_TAGS[locale];
  const { police, roads, venues, survey, districts } = ZURICH;
  const number = (n: number) => n.toLocaleString(tag);
  const percent = (n: number) => String(Math.round(n));
  const latest = survey.avoid[survey.avoid.length - 1];
  const night = NIGHT_DISTRICTS.map(w.districts.district);
  const byDistrict = (what: "attacks" | "openLate") => districts.map((d) => ({ label: w.districts.district(d.district), value: d[what] }));

  return (
    <>
      <PageHero
        eyebrow={w.name}
        statement={w.hero.statement}
        lead={[w.hero.lead({ safe: percent(survey.feelSafe), avoid: percent(latest.all) })]}
        actions={[
          { label: w.hero.you, href: "/#start" },
          { label: w.hero.place, href: "/business#check" },
        ]}
        photo={PHOTOS.zurichTram}
      />

      <section aria-labelledby="avoid-title" className={`${SHELL} py-20`}>
        <SectionIntro id="avoid-title" eyebrow={w.avoid.eyebrow} title={w.avoid.title} lede={w.avoid.lead} />
        <ColumnChart
          series={(["women", "men"] as const).map((who) => ({ id: who, label: w.avoid[who], points: survey.avoid.map((a) => ({ x: String(a.year), y: Math.round(a[who]) })) }))}
          unit="%"
          height={260}
          locale={tag}
          caption={w.avoid.caption({ asked: number(survey.asked), year: String(survey.year) })}
        />
        <div className="mt-20 grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="font-heading text-2xl font-semibold tracking-display text-fg-primary sm:text-3xl">{w.places.title}</h2>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-fg-secondary">{w.places.lead}</p>
          </div>
          <div className="lg:col-span-7">
            <BarChart
              rows={survey.places.map((p) => ({ label: w.places.names[p.key as PlaceKey], value: Math.round(p.percent) }))}
              unit="%"
              highlight={w.places.names.langstrasse}
              locale={tag}
              labels={{ row: w.table.place, value: w.table.people }}
              caption={w.places.caption({ year: String(survey.year) })}
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="districts-title" className="border-y border-subtle bg-surface-raised">
        <div className={`${SHELL} py-20`}>
          <SectionIntro
            id="districts-title"
            eyebrow={w.districts.eyebrow}
            title={w.districts.title}
            lede={w.districts.lead({ residents: String(nightShare("residents")), attacks: String(nightShare("attacks")), late: String(nightShare("openLate")) })}
          />
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-16">
            <BarChart
              title={w.districts.attacks(String(police.year))}
              rows={byDistrict("attacks")}
              highlight={night}
              locale={tag}
              labels={{ row: w.table.place, value: w.table.cases }}
              caption={w.districts.attacksCaption({ withoutInjury: percent(police.withoutInjury) })}
            />
            <BarChart
              title={w.districts.openLate(String(venues.year))}
              rows={byDistrict("openLate")}
              highlight={night}
              locale={tag}
              labels={{ row: w.table.place, value: w.table.venues }}
              caption={w.districts.openLateCaption}
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="counted-title" className={`${SHELL} py-20`}>
        <SectionIntro
          id="counted-title"
          eyebrow={w.counted.eyebrow}
          title={w.counted.title}
          lede={w.counted.lead({ from: number(police.breakIns.firstCount), fromYear: String(police.breakIns.firstYear), to: number(police.breakIns.count), year: String(police.year) })}
        />
        <BarChart
          rows={[
            { label: w.counted.rows.breakIns, value: police.breakIns.count },
            { label: w.counted.rows.attacks, value: police.attacks },
            { label: w.counted.rows.roads, value: roads.withInjured },
            { label: w.counted.rows.home, value: police.atHome },
          ]}
          highlight={w.counted.rows.attacks}
          locale={tag}
          labels={{ row: w.table.what, value: w.table.cases }}
          caption={w.counted.caption}
        />
      </section>

      <section className={`${SHELL} grid gap-12 border-t border-subtle py-20 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-display text-fg-primary">{w.limits.title}</h2>
          <dl className="mt-4 divide-y divide-subtle border-y border-subtle">
            {w.limits.items.map((item) => (
              <div key={item.term} className="py-4">
                <dt className="font-medium text-fg-primary">{item.term}</dt>
                <dd className="mt-1 max-w-prose text-fg-secondary">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-display text-fg-primary">{w.act.title}</h2>
          <ul className="mt-4 divide-y divide-subtle border-y border-subtle">
            {[
              { href: "/act/night-out", label: w.act.night },
              { href: "/#check", label: w.act.check },
              { href: "/business#check", label: w.act.business },
              { href: `/method#${PLACE_METHOD_ANCHOR}`, label: w.act.method },
              { href: "/emergency", label: w.act.emergency },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-12 items-center justify-between gap-4 py-3 text-fg-primary hover:text-accent">
                  {l.label}
                  <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className={`${SHELL} pb-20`}>
        <SourceList sources={ZURICH_SOURCES} checked={ZURICH.checked} locale={locale} />
      </div>
    </>
  );
}
