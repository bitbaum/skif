/**
 * Skif for organisations: the kinds of place, the six numbers every place is
 * judged by, and how far an organisation has come with Skif. The words are in
 * src/config/text/organisations, in the four languages; what research says a
 * measure does is in ./place-measures.ts.
 *
 * SIX NUMBERS, NEVER ONE SCORE (docs/DOCTRINE.md, principle 5). A measure
 * that lowers the first and quietly ruins the third has not made a place
 * safer; with one score nobody would see it.
 */
export const PLACE_KINDS = ["night", "event", "shelter", "ward", "care", "shop", "housing"] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];
export const isPlaceKind = (value: unknown): value is PlaceKind => (PLACE_KINDS as readonly unknown[]).includes(value);

/**
 * What is counted.
 *  - hurt: people hurt badly enough to need care. Never "reports": a team that
 *    starts to trust its reporting writes more of them, and looks worse.
 *  - feltSafe: the share who say they feel safe here. The same people are asked
 *    what they avoid: harm also falls when people stay away, and that is no gain.
 *  - givenUp: what people had to put up with for it: searched, sent away, held.
 *  - watched: hours in which people are recorded so that they can be recognised.
 *  - putRight: of the people hurt, the share who say it was put right.
 *  - spent: francs a month, staff time included.
 */
export const PLACE_NUMBERS = [
  { key: "hurt", better: "down", unit: "count" },
  { key: "feltSafe", better: "up", unit: "percent" },
  { key: "givenUp", better: "down", unit: "count" },
  { key: "watched", better: "down", unit: "hours" },
  { key: "putRight", better: "up", unit: "percent" },
  { key: "spent", better: "down", unit: "francs" },
] as const satisfies readonly { key: string; better: "up" | "down"; unit: "count" | "percent" | "hours" | "francs" }[];
export type PlaceNumber = (typeof PLACE_NUMBERS)[number]["key"];
export const PLACE_NUMBER_KEYS = PLACE_NUMBERS.map((n) => n.key) as [PlaceNumber, ...PlaceNumber[]];

/** Who counted. "us" is allowed and always shown: nobody should mark their own work. */
export const COUNTED_BY = ["independent", "them", "us"] as const;
export type CountedBy = (typeof COUNTED_BY)[number];

/** How far an organisation has come. */
export const ORG_STAGES = ["ASKED", "TALKING", "PILOT", "CUSTOMER", "ENDED"] as const;
export type OrgStage = (typeof ORG_STAGES)[number];

/** How often somebody gets hurt there, as a person can say it, in cases a month. */
export const HOW_OFTEN = [
  { key: "daily", perMonth: 30 },
  { key: "weekly", perMonth: 4 },
  { key: "monthly", perMonth: 1 },
  { key: "rarely", perMonth: 0.25 },
] as const;
export type HowOften = (typeof HOW_OFTEN)[number]["key"];

/** The fall the "how long until we know" answer is worked out for. */
export const FALL_TO_SHOW = 0.3;
/** Longer than this and numbers of people hurt cannot carry the proof alone. */
export const LONGEST_WAIT_MONTHS = 12;

/** How long a closed request that led to no pilot is kept. */
export const ORG_KEPT_DAYS = 365;

export const ORG_LIMITS = { field: 160, message: 2000, reply: 6000, note: 500 } as const;

/**
 * How Skif measures itself, in the order of what matters most. The first is
 * the one nobody else offers: say beforehand what a measure will do, then
 * compare. The words are with the others; src/server/results.ts fills them in.
 */
export const OWN_NUMBERS = ["forecast", "hurt", "cost", "answer", "nothingSold", "helped", "harmByUs"] as const;
export type OwnNumber = (typeof OWN_NUMBERS)[number];
