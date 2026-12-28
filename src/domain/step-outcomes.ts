/**
 * "Did it help?" — what a person says about each step a Safety Plan gave
 * them, and what their next plan learns from it. Keyed by person and step,
 * not by plan: the same step in two plans is one experience.
 */
export const STEP_STATUSES = ["DONE", "NOT_FOR_ME"] as const;
export type StepStatus = (typeof STEP_STATUSES)[number];

export const STEP_HELPED = ["YES", "SOMEWHAT", "NO"] as const;
export type StepHelped = (typeof STEP_HELPED)[number];

export type StepOutcome = { status: StepStatus; helped: StepHelped | null };

/** One tap under a step; null takes back what was said. */
export type StepAnswer = { status: StepStatus; helped?: StepHelped | null } | null;

const ANSWERS: Record<string, StepAnswer> = {
  DONE: { status: "DONE" },
  NOT_FOR_ME: { status: "NOT_FOR_ME" },
  YES: { status: "DONE", helped: "YES" },
  SOMEWHAT: { status: "DONE", helped: "SOMEWHAT" },
  NO: { status: "DONE", helped: "NO" },
  UNDO: null,
};

/** The answer a button under a step sends; undefined for anything else. */
export function readStepAnswer(value: unknown): StepAnswer | undefined {
  return typeof value === "string" && Object.hasOwn(ANSWERS, value) ? ANSWERS[value] : undefined;
}

/** What an answer changes on the row. "Not for me" clears "did it help?";
 * "done" leaves an earlier one alone unless a new one is given. */
export function answerChanges(answer: NonNullable<StepAnswer>): { status: StepStatus; helped?: StepHelped | null } {
  if (answer.status === "NOT_FOR_ME") return { status: answer.status, helped: null };
  return answer.helped === undefined ? { status: answer.status } : { status: answer.status, helped: answer.helped };
}

export const HELPED_LABELS: Record<StepHelped, string> = {
  YES: "Yes",
  SOMEWHAT: "A little",
  NO: "No",
};

/** What the next plan takes from the answers so far. */
export type PlanLessons = {
  /** Done, and it helped: counts like a measure the person already has. */
  worked: string[];
  /** Done and it did not help, or "not for me": recommended no more. */
  setAside: string[];
};

export function lessonsFrom(outcomes: ReadonlyMap<string, StepOutcome>): PlanLessons {
  const worked: string[] = [];
  const setAside: string[] = [];
  for (const [key, o] of outcomes) {
    if (o.status === "NOT_FOR_ME" || o.helped === "NO") setAside.push(key);
    else if (o.helped === "YES" || o.helped === "SOMEWHAT") worked.push(key);
  }
  return { worked: worked.sort(), setAside: setAside.sort() };
}

/** The same line in a shared plan, which changes at once and not next time. */
function sharedSentence(o: StepOutcome): string {
  if (o.status === "NOT_FOR_ME") return "Not for you. The plan suggests something else.";
  if (o.helped === "NO") return "Done, but it didn't help. The plan suggests something else.";
  if (o.helped) return `Done, and it helped${o.helped === "SOMEWHAT" ? " a little" : ""}. The plan counts it as something you have.`;
  return "Done.";
}

/** One line for a step's row, once the person has said something about it. */
export function outcomeSentence(o: StepOutcome | undefined, shared = false): string | null {
  if (!o) return null;
  if (shared) return sharedSentence(o);
  if (o.status === "NOT_FOR_ME") return "Not for you. Your next plan suggests something else.";
  if (o.helped === "YES") return "Done, and it helped. Your next plan counts it as something you have.";
  if (o.helped === "SOMEWHAT") return "Done, and it helped a little. Your next plan counts it as something you have.";
  if (o.helped === "NO") return "Done, but it didn't help. Your next plan suggests something else.";
  return "Done.";
}
