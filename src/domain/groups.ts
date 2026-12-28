/**
 * One safety plan for several people (src/config/groups.ts). Pure.
 *
 * It takes only what each member put in for the group, never their own
 * assessments, and gives back a plan that names nobody. Nothing is stored: the
 * plan is worked out from the members of the moment, so a changed limit holds
 * at once and someone who leaves is out of it completely.
 */
import { COST_TIERS, EXPOSURE_KEYS, MEASURE_KEYS, THREAT_KEYS, CONCERN_KEYS, costRank, type CostTier } from "@/config/assessment";
import { HARD_CONSTRAINT_KEYS, type HardConstraintKey } from "@/config/constraints";
import { groupKind, LIMITS_FOR_EVERYONE, LIMITS_OF_ONE_PERSON, type GroupDecides, type GroupKind } from "@/config/groups";
import type { Leans } from "@/config/interventions";
import type { AssessmentInput } from "./inputs";
import { buildSafetyPlan, type SafetyPlan } from "./safety-plan";
import type { PlanLessons } from "./step-outcomes";

/** What one member puts in for the group: the assessment's questions, without
 * the place (it is the group's). */
export type GroupAnswers = Omit<AssessmentInput, "environmentId" | "protecting">;

export type GroupMemberInput = {
  limits: readonly HardConstraintKey[];
  leans: Leans;
  /** Null until they have answered; their limits hold from the start. */
  answers: GroupAnswers | null;
};

const carries = (decides: GroupDecides, holders: number, members: number) =>
  decides === "EACH" ? holders > 0 : holders * 2 > members;

/** The limits the members chose that hold for the group, in the order the
 * preferences page lists them (never in the order people joined). */
export function sharedLimits(kind: GroupKind, members: readonly Pick<GroupMemberInput, "limits">[]): HardConstraintKey[] {
  const { decides } = groupKind(kind);
  return HARD_CONSTRAINT_KEYS.filter(
    (key) =>
      !LIMITS_FOR_EVERYONE.includes(key) &&
      !LIMITS_OF_ONE_PERSON.includes(key) &&
      carries(decides, members.filter((m) => m.limits.includes(key)).length, members.length),
  );
}

/** The most the group would spend: what everyone, or most, said they would. */
export function sharedBudget(decides: GroupDecides, budgets: readonly CostTier[]): CostTier {
  const willing = (tier: CostTier) => budgets.filter((b) => costRank(b) >= costRank(tier)).length;
  const agreed = COST_TIERS.filter(({ key }) =>
    decides === "EACH" ? willing(key) === budgets.length : willing(key) * 2 > budgets.length,
  );
  return agreed.at(-1)?.key ?? "FREE";
}

/** A lean counts for the group when nobody leans the other way. */
export function sharedLeans(all: readonly Leans[]): Leans {
  const shared: Leans = {};
  for (const axis of new Set(all.flatMap((l) => Object.keys(l) as (keyof Leans)[]))) {
    const sides = new Set(all.flatMap((l) => l[axis] ?? []));
    const [side] = sides;
    if (sides.size === 1 && side) shared[axis] = side;
  }
  return shared;
}

const inOrder = <K extends string>(keys: readonly K[], lists: readonly (readonly K[])[]) =>
  keys.filter((k) => lists.some((l) => l.includes(k)));

/** The group's plan, or null while nobody has answered. `lessons` is what the
 * group said about its own steps, never what a member said about theirs. */
export function buildGroupPlan(
  kind: GroupKind,
  members: readonly GroupMemberInput[],
  lessons?: PlanLessons,
): SafetyPlan | null {
  const answers = members.flatMap((m) => (m.answers ? [m.answers] : []));
  if (answers.length === 0) return null;
  const { decides, environment } = groupKind(kind);
  return buildSafetyPlan({
    environment,
    voice: "GROUP",
    concerns: inOrder(CONCERN_KEYS, answers.map((a) => a.concerns)),
    exposures: inOrder(EXPOSURE_KEYS, answers.map((a) => a.exposures)),
    threats: inOrder(THREAT_KEYS, answers.map((a) => a.threats)),
    measures: inOrder(MEASURE_KEYS, answers.map((a) => a.measures)),
    upcoming: answers
      .map((a) => a.upcoming.trim())
      .filter(Boolean)
      .sort()
      .join("; "),
    constraints: [...LIMITS_FOR_EVERYONE, ...LIMITS_OF_ONE_PERSON, ...sharedLimits(kind, members)],
    budget: sharedBudget(decides, answers.map((a) => a.budget)),
    leans: sharedLeans(members.map((m) => m.leans)),
    lessons,
  });
}

/**
 * How many of the others must agree before someone is taken out of a group.
 * Where each person counts, all of them: together they could leave and start
 * again without that person anyway, so this gives nobody a new power, and one
 * of several cannot push another out to be rid of their limits.
 */
export function agreementsToRemove(kind: GroupKind, members: number): number {
  const others = members - 1;
  return groupKind(kind).decides === "EACH" ? others : Math.floor(others / 2) + 1;
}
