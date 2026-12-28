import type { OwnNumber } from "@/config/organisations";
import { organisationWords } from "@/config/text/organisations";
import { getDb } from "@/db/client";
import { ownResults, type Result } from "@/server/results";
import { Card } from "./ui";

/** A figure as a person reads it, and what it rests on. */
const SHOW: Record<OwnNumber, (r: Result) => { value: string; basis: string }> = {
  forecast: (r) => ({ value: `${r.n} of ${r.of}`, basis: "forecasts that could be judged so far" }),
  hurt: (r) => ({ value: `${r.n} of ${r.of}`, basis: "places where a fall is certain, of those with enough counted" }),
  cost: (r) => ({ value: `${r.n} of ${r.of}`, basis: "places where people had to give up more, or are recorded more, than before" }),
  answer: (r) => ({ value: r.n! < 48 ? `${Math.max(1, Math.round(r.n!))} h` : `${Math.round(r.n! / 24)} days`, basis: `in the middle, over ${r.of} answers` }),
  nothingSold: (r) => ({ value: `${r.n} of ${r.of}`, basis: "safety plans in which nothing had to be bought" }),
  helped: (r) => ({ value: `${r.n} of ${r.of}`, basis: "steps people tried and said helped, at least a little" }),
  harmByUs: (r) => ({ value: String(r.n), basis: `complaints we found justified, over ${r.of} finished bookings` }),
};

/** What stands in for a figure, and what would bring it. */
const MISSING: Record<OwnNumber, string> = {
  forecast: "Nothing to judge yet. The first pilot brings it: write down the forecast before the measure starts.",
  hurt: "Nothing counted yet. It needs a place that counts before and after.",
  cost: "Nothing counted yet. Count what people have to give up from the first day of a pilot.",
  answer: "No request or mail has been answered yet.",
  nothingSold: "Nobody has made a safety plan yet.",
  helped: "Nobody has said yet whether a step helped.",
  harmByUs: "No booking is finished yet, and no complaint was found justified.",
};

/** The back office's Results screen: how we measure ourselves. */
export async function ResultsScreen() {
  const words = organisationWords("en");
  const results = await ownResults(getDb());
  return (
    <div className="space-y-4" data-results>
      {results.map((r) => {
        const shown = r.n === null ? null : SHOW[r.key](r);
        return (
          <Card key={r.key} title={words.own[r.key].name}>
            <div className="grid gap-x-8 gap-y-3 md:grid-cols-[14rem_1fr]">
              <p>
                {shown ? (
                  <>
                    <span className="block font-heading text-3xl font-semibold tracking-display text-fg-primary">{shown.value}</span>
                    <span className="text-sm text-muted">{shown.basis}</span>
                  </>
                ) : (
                  <span className="text-muted">{MISSING[r.key]}</span>
                )}
              </p>
              <p className="max-w-2xl text-fg-secondary">{words.own[r.key].how}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
