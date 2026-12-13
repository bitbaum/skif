"use client";

import { useSyncExternalStore } from "react";
import { PANEL } from "@/components/site/shell";
import { COUNTRIES, countryByCode, countryForTimeZone, type CountryNumbers } from "@/config/emergency-world";
import { HOME_PLACE, placeByKey } from "@/config/places";
import { safetyWords } from "@/config/text/safety";
import { Link } from "@/i18n/navigation";
import { LOCALE_TAGS, type Locale } from "@/i18n/locales";
import { KEYS, parseJson, useStored, writeJson } from "@/lib/alert/store";

const never = () => () => {};

/** The phone's own time zone says where it is set to be, without asking for
 * its location: a guess the person can correct in one tap. */
function guessPlace(): string {
  const country = countryForTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone) ?? "CH";
  return country === "CH" ? HOME_PLACE : country;
}

/** Where the person says they are ("zurich" or a country code), kept on the
 * phone and never sent. */
export function usePlace() {
  const guess = useSyncExternalStore(never, guessPlace, () => HOME_PLACE);
  const stored = parseJson(useStored(KEYS.place));
  const chosen = typeof stored === "string" && (stored === HOME_PLACE || countryByCode(stored)) ? stored : null;
  const place = chosen ?? guess;
  const country = countryByCode(placeByKey(place)?.country ?? place) ?? countryByCode("CH")!;
  return { place, country, guessed: !chosen, choose: (next: string) => writeJson(KEYS.place, next) };
}

/** A country's name in the reader's language, from the browser itself. */
export function countryNamer(locale: Locale): (c: CountryNumbers) => string {
  const names = new Intl.DisplayNames([LOCALE_TAGS[locale]], { type: "region" });
  return (c) => names.of(c.code) ?? c.name;
}

export function PlaceSelect({ locale, value, onChange }: { locale: Locale; value: string; onChange: (place: string) => void }) {
  const w = safetyWords(locale).place;
  const nameOf = countryNamer(locale);
  const label = (c: CountryNumbers) => (c.code === "CH" ? w.elsewhereSwiss : nameOf(c));
  const sorted = [...COUNTRIES].sort((a, b) => label(a).localeCompare(label(b), LOCALE_TAGS[locale]));
  return (
    <select
      aria-label={w.label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-11 rounded-lg border border-subtle bg-surface-page px-3 text-fg-primary"
    >
      <option value={HOME_PLACE}>{w.zurich}</option>
      {sorted.map((c) => (
        <option key={c.code} value={c.code}>
          {label(c)}
        </option>
      ))}
    </select>
  );
}

/** Outside a fully curated place: what is universal, and what is not there. */
export function PlaceNotice({ locale }: { locale: Locale }) {
  const { place, country } = usePlace();
  const words = safetyWords(locale);
  const w = words.place;
  if (placeByKey(place)?.full) return null;
  const name = place === "CH" ? w.elsewhereSwiss : countryNamer(locale)(country);
  return (
    <section className={`${PANEL} space-y-3 p-5`}>
      <h2 className="font-heading text-lg font-semibold text-fg-primary">{w.title(name)}</h2>
      <p className="text-fg-primary">
        {w.numbers(country.police, country.ambulance, country.fire)}{" "}
        <a href={country.source} rel="noopener noreferrer" className="text-sm underline underline-offset-4">
          {words.theft.source}
        </a>
      </p>
      <ol className="list-decimal space-y-1 pl-6 text-fg-secondary">
        {w.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="text-fg-secondary">{w.legal(name)}</p>
      <Link href="/act/after-a-theft" className="inline-flex min-h-11 items-center underline underline-offset-4">
        {words.theft.relatedKit}
      </Link>
    </section>
  );
}

/** The kit's own selector, with the fallback under it. */
export function PlaceChoice({ locale }: { locale: Locale }) {
  const { place, choose } = usePlace();
  const w = safetyWords(locale);
  return (
    <div className="space-y-3">
      <label className="flex flex-wrap items-center gap-3 text-sm text-fg-secondary">
        {w.place.label}
        <PlaceSelect locale={locale} value={place} onChange={choose} />
      </label>
      {place !== HOME_PLACE && place !== "CH" ? <p className="text-fg-primary">{w.theft.swissOnly}</p> : null}
      <PlaceNotice locale={locale} />
    </div>
  );
}
