/**
 * SSOT for the groups that can share one safety plan (docs/DOCTRINE.md: Person
 * → Home → … → Village → City). One model for every size: a kind says which
 * questions make sense for it and how it decides, and nothing else in the code
 * knows one kind from another. A bigger group is a new entry here, never a
 * second model.
 */
import type { HardConstraintKey } from "./constraints";
import type { EnvironmentType } from "./environments";

/**
 * How a group decides what it shares.
 *  - EACH: people who live together. One person's limit is enough to rule
 *    something out, and nobody is made to spend more than they said.
 *  - MOST: too many people for that. A limit is the group's once more than half
 *    of the members hold it.
 */
export type GroupDecides = "EACH" | "MOST";

export const GROUP_KINDS = [
  {
    key: "HOUSEHOLD",
    label: "Household",
    environment: "HOME",
    decides: "EACH",
    membersMax: 12,
    /** Whether people can start one in the app today. */
    open: true,
  },
  {
    key: "VILLAGE",
    label: "Village",
    environment: "HOME",
    decides: "MOST",
    membersMax: 5000,
    open: false,
  },
] as const satisfies readonly {
  key: string;
  label: string;
  environment: EnvironmentType;
  decides: GroupDecides;
  membersMax: number;
  open: boolean;
}[];

export type GroupKind = (typeof GROUP_KINDS)[number]["key"];

export function groupKind(key: GroupKind) {
  return GROUP_KINDS.find((k) => k.key === key)!;
}

/** The kinds someone can start today. */
export const OPEN_GROUP_KIND_KEYS = GROUP_KINDS.filter((k) => k.open).map((k) => k.key) as [GroupKind, ...GroupKind[]];

/** Limits that hold in every group and that no group can lift: they protect
 * guests and passers-by too, who were never asked. */
export const LIMITS_FOR_EVERYONE: readonly HardConstraintKey[] = ["NO_FACIAL_RECOGNITION"];

/** Limits about one person's own body and company. No group decides them, so
 * the steps they rule out are never in a shared plan: each person finds them
 * in their own. */
export const LIMITS_OF_ONE_PERSON: readonly HardConstraintKey[] = ["NO_HUMAN_PROTECTOR"];

export const GROUP_LIMITS = { nameMax: 60, memberNameMax: 40, inviteDays: 7 } as const;
