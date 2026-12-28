import type { CostTier } from "@/config/assessment";
import type { HowOften, OwnNumber, PlaceKind, PlaceNumber } from "@/config/organisations";
import type { PlaceMeasureKey, Strength } from "@/config/place-measures";
import type { Outlook } from "@/domain/outlook";

/** Every word on the page for organisations, and the reply they get. */
export type OrganisationWords = {
  name: string;
  description: string;
  hero: { statement: string; lead: string; check: string; ask: string };
  /** `moment` is a scene they know; `own` is the number that counts most there. */
  kinds: Record<PlaceKind, { name: string; moment: string; own: string }>;
  check: {
    eyebrow: string;
    title: string;
    lead: string;
    kind: string;
    own: string;
    measures: string;
    measuresHint: string;
    today: string;
    wanted: string;
    more: string;
    price: string;
    elsewhere: string;
    all: (n: number) => string;
    strength: Record<Strength, string>;
    howOften: string;
  };
  cost: Record<CostTier, string>;
  result: {
    title: string;
    empty: string;
    number: string;
    now: string;
    then: string;
    /** `down` and `up` say which way the number goes, not whether that is good. */
    outlook: Record<Exclude<Outlook, "better" | "worse"> | "down" | "up", string>;
    studied: string;
    judgment: string;
    noSum: string;
    timeTitle: string;
    time: (months: number) => string;
    timeLong: string;
    timeAsk: string;
  };
  howOften: Record<HowOften, string>;
  numbers: Record<PlaceNumber, { name: string; how: string }>;
  numbersTitle: string;
  numbersLead: string;
  measures: Record<PlaceMeasureKey, { title: string; found: string; price: string }>;
  own: Record<OwnNumber, { name: string; how: string }>;
  ownTitle: string;
  ownLead: string;
  steps: { title: string; items: readonly { term: string; detail: string }[] };
  word: { title: string; body: string };
  now: { title: string; zurich: string; plan: string; protest: string; courses: string };
  form: {
    eyebrow: string;
    title: string;
    lead: string;
    name: string;
    person: string;
    email: string;
    message: string;
    messageHint: string;
    kept: string;
    send: string;
    sending: string;
    missing: string;
    tooMany: (minutes: number) => string;
  };
  asked: { title: string; body: string; back: string };
  replySubject: string;
  /** `wanted` are the titles of what they want to try. */
  replyText: (to: { person: string; organisation: string; wanted: readonly string[] }) => string;
};
