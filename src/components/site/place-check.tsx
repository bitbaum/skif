"use client";

import { useState, type ReactNode } from "react";
import { Field, TextInput } from "@/components/fields";
import { segmentClass, buttonClass } from "@/components/ui";
import type { CostTier } from "@/config/assessment";
import { HOW_OFTEN, ORG_LIMITS, PLACE_KINDS, PLACE_NUMBERS, type HowOften, type PlaceKind, type PlaceNumber } from "@/config/organisations";
import { measuresForKind, type PlaceMeasure, type PlaceMeasureKey } from "@/config/place-measures";
import type { OrganisationWords } from "@/config/text/organisations";
import { dearest, outlook, type Outlook } from "@/domain/outlook";
import { LABEL } from "./shell";

/** The words this needs, picked by the page: the other languages stay on the server. */
export type PlaceCheckWords = Pick<OrganisationWords, "kinds" | "cost" | "howOften" | "numbers" | "measures"> & {
  check: Omit<OrganisationWords["check"], "all">;
  result: Omit<OrganisationWords["result"], "time">;
  form: Omit<OrganisationWords["form"], "tooMany">;
  all: Record<PlaceKind, string>;
  time: Record<HowOften, string>;
};

/** How many measures show before "show all": enough to start, not a wall. A
 * list only a little longer is shown whole. */
const FIRST = 6;
const WHOLE = 8;
const TONE: Record<Outlook, string> = {
  better: "text-accent",
  worse: "text-danger",
  mixed: "text-fg-primary",
  none: "text-fg-secondary",
  unknown: "text-fg-tertiary",
};

/** "Down" for people hurt, "Up" for hours recorded: the way the number goes.
 * Whether that is good is the colour's to say, and the number's name. */
function say(number: PlaceNumber, found: Outlook, words: PlaceCheckWords): string {
  const { outlook: w } = words.result;
  if (found !== "better" && found !== "worse") return w[found];
  const falls = PLACE_NUMBERS.find((n) => n.key === number)!.better === "down";
  return falls === (found === "better") ? w.down : w.up;
}

type Choice = Partial<Record<PlaceMeasureKey, "today" | "wanted">>;

/**
 * The check: what a place does today and what it would try, against the six
 * numbers. It is part of the pilot form around it, so everything ticked here
 * travels with the request and nothing is asked twice.
 */
export function PlaceCheck({ words, message }: { words: PlaceCheckWords; message: ReactNode }) {
  const [kind, setKind] = useState<PlaceKind>("night");
  const [choice, setChoice] = useState<Choice>({});
  const [often, setOften] = useState<HowOften>("weekly");
  const [showAll, setShowAll] = useState(false);
  const { check, result, form } = words;

  const measures = measuresForKind(kind);
  const pick = (which: "today" | "wanted") => measures.filter((m) => choice[m.key] === which).map((m) => m.key);
  const whole = showAll || measures.length <= WHOLE;
  const today = pick("today");
  const then = [...today, ...pick("wanted")];
  const set = (key: PlaceMeasureKey, which: "today" | "wanted") => setChoice((c) => ({ ...c, [key]: c[key] === which ? undefined : which }));

  return (
    <>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 space-y-12 lg:col-span-7">
          <fieldset>
            <legend className={LABEL}>01 · {check.kind}</legend>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PLACE_KINDS.map((k) => (
                <label key={k} className={segmentClass}>
                  <input
                    type="radio"
                    name="kind"
                    value={k}
                    className="sr-only"
                    checked={kind === k}
                    onChange={() => {
                      setKind(k);
                      setShowAll(false);
                    }}
                  />
                  {words.kinds[k].name}
                </label>
              ))}
            </div>
            <p className="mt-6 max-w-prose font-heading text-xl leading-snug text-fg-primary">{words.kinds[kind].moment}</p>
            <p className="mt-2 max-w-prose text-fg-secondary">
              {check.own} {words.kinds[kind].own}
            </p>
          </fieldset>

          <fieldset>
            <legend className={LABEL}>02 · {check.measures}</legend>
            <p className="mt-3 text-sm text-fg-secondary">{check.measuresHint}</p>
            <ul className="mt-4 divide-y divide-subtle border-y border-subtle">
              {measures.map((m, i) => (
                <li key={m.key} hidden={!whole && i >= FIRST} className="py-5" data-measure={m.key}>
                  <div className="gap-x-6 sm:grid sm:grid-cols-[1fr_auto]">
                    <div className="min-w-0">
                      <p className="font-medium text-fg-primary">{words.measures[m.key].title}</p>
                      <Effects measure={m} words={words} />
                      <p className="mt-1 text-sm text-fg-tertiary">
                        {check.strength[m.strength]} · {words.cost[m.cost]}
                      </p>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-0 sm:w-44 sm:grid-cols-1 sm:content-start">
                      {(["today", "wanted"] as const).map((which) => (
                        <label key={which} className={segmentClass}>
                          <input type="checkbox" name={which} value={m.key} className="sr-only" checked={choice[m.key] === which} onChange={() => set(m.key, which)} />
                          {check[which]}
                        </label>
                      ))}
                    </div>
                  </div>
                  <details className="group mt-1">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-fg-secondary underline underline-offset-4 hover:text-fg-primary">{check.more}</summary>
                    <div className="max-w-prose space-y-2 pb-2 text-fg-secondary">
                      <p>{words.measures[m.key].found}</p>
                      <p>
                        <span className="text-fg-primary">{check.price}</span> {words.measures[m.key].price}
                      </p>
                      {!m.studiedIn.includes(kind) && <p className="text-fg-primary">{check.elsewhere}</p>}
                      <ul className="text-sm">
                        {m.studies.map((s) => (
                          <li key={s.url}>
                            <a href={s.url} rel="noopener noreferrer" lang="en" className="inline-flex min-h-11 items-center underline decoration-subtle underline-offset-4 hover:decoration-accent">
                              {s.publisher}, {s.year}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
            {!whole && (
              <button type="button" className={`${buttonClass.link} mt-3`} onClick={() => setShowAll(true)}>
                {words.all[kind]}
              </button>
            )}
          </fieldset>

          <fieldset>
            <legend className={LABEL}>03 · {check.howOften}</legend>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {HOW_OFTEN.map((h) => (
                <label key={h.key} className={segmentClass}>
                  <input type="radio" name="howOften" value={h.key} className="sr-only" checked={often === h.key} onChange={() => setOften(h.key)} />
                  {words.howOften[h.key]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <div className="lg:sticky lg:top-24" aria-live="polite" data-result>
            <h3 className="font-heading text-xl font-semibold tracking-display text-fg-primary">{result.title}</h3>
            {then.length === 0 ? (
              <p className="mt-4 border-l-2 border-strong pl-4 text-fg-secondary">{result.empty}</p>
            ) : (
              <>
                <table className="mt-5 w-full table-fixed border-collapse text-left text-sm sm:text-base">
                  <thead>
                    <tr className="text-sm text-fg-tertiary">
                      <th scope="col" className="w-[42%] pb-2 pr-2 align-bottom font-normal">{result.number}</th>
                      <th scope="col" className="pb-2 pr-3 align-bottom font-normal">{result.now}</th>
                      <th scope="col" className="pb-2 align-bottom font-normal">{result.then}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PLACE_NUMBERS.map((n) => (
                      <tr key={n.key} className="border-t border-subtle align-top" data-number={n.key}>
                        <th scope="row" className="py-3 pr-2 font-medium text-fg-primary [overflow-wrap:break-word]">{words.numbers[n.key].name}</th>
                        <Cell number={n.key} chosen={today} words={words} />
                        <Cell number={n.key} chosen={then} words={words} />
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 border-t border-subtle pt-4 text-sm text-fg-secondary">{result.noSum}</p>
              </>
            )}
            <h4 className="mt-8 font-medium text-fg-primary">{result.timeTitle}</h4>
            <p className="mt-2 text-fg-secondary">
              {words.time[often]} {result.timeAsk}
            </p>
          </div>
        </div>
      </div>

      <section id="pilot" aria-labelledby="pilot-title" className="mt-20 max-w-2xl scroll-mt-20 border-t border-subtle pt-16">
        <p className={LABEL}>{form.eyebrow}</p>
        <h2 id="pilot-title" className="mt-3 font-heading text-3xl font-semibold tracking-display text-fg-primary sm:text-4xl">
          {form.title}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-fg-secondary">{form.lead}</p>
        <div className="mt-8 space-y-5">
          <Field label={form.name}>
            <TextInput name="name" maxLength={ORG_LIMITS.field} autoComplete="organization" required />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={form.person}>
              <TextInput name="person" maxLength={ORG_LIMITS.field} autoComplete="name" required />
            </Field>
            <Field label={form.email}>
              <TextInput type="email" name="email" maxLength={ORG_LIMITS.field} autoComplete="email" required />
            </Field>
          </div>
          {message}
          <p className="text-sm text-fg-secondary">{form.kept}</p>
        </div>
      </section>
    </>
  );
}

/** What a measure does to which number, readable before anything is opened. */
function Effects({ measure, words }: { measure: PlaceMeasure; words: PlaceCheckWords }) {
  const known = PLACE_NUMBERS.flatMap((n) => {
    const effect = n.key === "spent" ? undefined : measure.effects[n.key];
    return effect ? [{ key: n.key, effect }] : [];
  });
  return (
    <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {known.map((k) => (
        <li key={k.key}>
          <span className="text-fg-secondary">{words.numbers[k.key].name}:</span> <span className={TONE[k.effect]}>{say(k.key, k.effect, words).toLowerCase()}</span>
        </li>
      ))}
      {known.length === 0 && <li className={TONE.unknown}>{words.result.outlook.unknown}</li>}
    </ul>
  );
}

function Cell({ number, chosen, words }: { number: PlaceNumber; chosen: readonly string[]; words: PlaceCheckWords }) {
  const cell = "py-3 pr-3 [overflow-wrap:anywhere]";
  if (chosen.length === 0) return <td className={`${cell} text-fg-tertiary`}>–</td>;
  if (number === "spent") return <td className={`${cell} text-fg-secondary`}>{words.cost[dearest(chosen) as CostTier]}</td>;
  const found = outlook(chosen, number);
  return (
    <td className={cell} data-outlook={found.outlook}>
      <span className={TONE[found.outlook]}>{say(number, found.outlook, words)}</span>
      {found.outlook !== "unknown" && <span className="block text-sm text-fg-tertiary">{found.studied ? words.result.studied : words.result.judgment}</span>}
    </td>
  );
}
