import type { PlaceKey } from "@/config/zurich";

/** The words of /zurich. Numbers come in as text, already in the reader's
 * way of writing them; none is typed into a sentence by hand. */
export type ZurichWords = {
  name: string;
  description: string;
  hero: { statement: string; lead: (n: { safe: string; avoid: string }) => string; you: string; place: string };
  avoid: { eyebrow: string; title: string; lead: string; women: string; men: string; caption: (n: { asked: string; year: string }) => string };
  places: { title: string; lead: string; names: Record<PlaceKey, string>; caption: (n: { year: string }) => string };
  districts: {
    eyebrow: string;
    title: string;
    lead: (n: { residents: string; attacks: string; late: string }) => string;
    district: (n: number) => string;
    attacks: (year: string) => string;
    openLate: (year: string) => string;
    attacksCaption: (n: { withoutInjury: string }) => string;
    openLateCaption: string;
  };
  counted: {
    eyebrow: string;
    title: string;
    lead: (n: { from: string; fromYear: string; to: string; year: string }) => string;
    rows: { attacks: string; breakIns: string; roads: string; home: string };
    caption: string;
  };
  limits: { title: string; items: readonly { term: string; detail: string }[] };
  act: { title: string; night: string; check: string; business: string; method: string; emergency: string };
  /** The table behind each chart. */
  table: { place: string; people: string; cases: string; venues: string; what: string };
};
