/** The words the check of a place needs, worked out for one language, so the
 * browser gets that language only. */
import type { PlaceCheckWords } from "@/components/site/place-check";
import { FALL_TO_SHOW, HOW_OFTEN, LONGEST_WAIT_MONTHS, PLACE_KINDS, type HowOften, type PlaceKind } from "@/config/organisations";
import { measuresForKind } from "@/config/place-measures";
import { organisationWords } from "@/config/text/organisations";
import { monthsToKnow } from "@/domain/forecast";
import type { Locale } from "@/i18n/locales";

export function placeCheckWords(locale: Locale): PlaceCheckWords {
  const { kinds, cost, howOften, numbers, measures, ...w } = organisationWords(locale);
  const { all, ...check } = w.check;
  const { time, ...result } = w.result;
  const { tooMany: _, ...form } = w.form;
  const months = (perMonth: number) => monthsToKnow(perMonth, FALL_TO_SHOW);
  return {
    kinds,
    cost,
    howOften,
    numbers,
    measures,
    check,
    result,
    form,
    all: Object.fromEntries(PLACE_KINDS.map((k) => [k, all(measuresForKind(k).length)])) as Record<PlaceKind, string>,
    time: Object.fromEntries(HOW_OFTEN.map((h) => [h.key, months(h.perMonth) > LONGEST_WAIT_MONTHS ? result.timeLong : time(months(h.perMonth))])) as Record<HowOften, string>,
  };
}
