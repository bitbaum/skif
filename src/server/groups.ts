import "server-only";
import { randomBytes } from "node:crypto";
import { and, asc, count, eq, gt } from "drizzle-orm";
import { HARD_CONSTRAINT_KEYS, type HardConstraintKey } from "@/config/constraints";
import { GROUP_LIMITS, groupKind, type GroupKind } from "@/config/groups";
import { findIntervention } from "@/config/interventions";
import { groupInvites, groupMembers, groups, groupStepOutcomes, preferenceProfiles } from "@/db/schema";
import type { Db } from "@/db/types";
import { buildGroupPlan, sharedLimits, type GroupAnswers } from "@/domain/groups";
import type { GroupInput } from "@/domain/inputs";
import { leansOf } from "@/domain/preference-fit";
import { fail, ok, type Result } from "@/domain/result";
import type { SafetyPlan } from "@/domain/safety-plan";
import { answerChanges, lessonsFrom, type StepAnswer, type StepOutcome } from "@/domain/step-outcomes";
import { createAssessment } from "./assessments";
import { createEnvironment } from "./environments";
import { getPreferences } from "./preferences";

const NOT_FOUND = "Shared plan not found";
const NO_PREFERENCES = "Set your safety preferences first";
const INVITE_GONE = "This invitation has been used, withdrawn or has run out. Ask for a new one.";

type Group = typeof groups.$inferSelect;

/**
 * What a member may see of a group. Another member's row never leaves this
 * module: no answers, no limits by person, no id. The page can only show what
 * is here.
 */
export type GroupView = {
  id: string;
  kind: GroupKind;
  name: string;
  me: { name: string; answers: GroupAnswers | null };
  members: { name: string; me: boolean; answered: boolean }[];
  /** Limits members chose that hold here, without whose they are. */
  limits: HardConstraintKey[];
  plan: SafetyPlan | null;
  /** What the group said about its steps, by step; never who said it. */
  outcomes: ReadonlyMap<string, StepOutcome>;
  invites: { token: string; expiresAt: Date }[];
};

const membership = (groupId: string, sub: string) =>
  and(eq(groupMembers.groupId, groupId), eq(groupMembers.sub, sub));

async function memberOf(db: Db, sub: string, groupId: string): Promise<Group | null> {
  const [row] = await db
    .select({ group: groups })
    .from(groups)
    .innerJoin(groupMembers, eq(groupMembers.groupId, groups.id))
    .where(and(eq(groups.id, groupId), eq(groupMembers.sub, sub)));
  return row?.group ?? null;
}

async function memberCount(db: Db, groupId: string): Promise<number> {
  const [row] = await db.select({ n: count() }).from(groupMembers).where(eq(groupMembers.groupId, groupId));
  return row?.n ?? 0;
}

const openInvites = (groupId: string) =>
  and(eq(groupInvites.groupId, groupId), gt(groupInvites.expiresAt, new Date()));

export async function createGroup(db: Db, sub: string, input: GroupInput): Promise<Result<Group>> {
  if (!(await getPreferences(db, sub))) return fail(NO_PREFERENCES);
  return db.transaction(async (tx) => {
    const [group] = await tx.insert(groups).values({ kind: input.kind, name: input.name }).returning();
    await tx.insert(groupMembers).values({ groupId: group!.id, sub, name: input.memberName });
    return ok(group!);
  });
}

export async function listGroups(db: Db, sub: string): Promise<{ id: string; name: string; kind: GroupKind }[]> {
  return db
    .select({ id: groups.id, name: groups.name, kind: groups.kind })
    .from(groups)
    .innerJoin(groupMembers, eq(groupMembers.groupId, groups.id))
    .where(eq(groupMembers.sub, sub))
    .orderBy(asc(groups.name));
}

/** The group as this member may see it; null for everyone else. */
export async function getGroup(db: Db, sub: string, groupId: string): Promise<GroupView | null> {
  const group = await memberOf(db, sub, groupId);
  if (!group) return null;
  const rows = await db
    .select({ member: groupMembers, prefs: preferenceProfiles })
    .from(groupMembers)
    .leftJoin(preferenceProfiles, eq(preferenceProfiles.sub, groupMembers.sub))
    .where(eq(groupMembers.groupId, groupId))
    .orderBy(asc(groupMembers.joinedAt), asc(groupMembers.name));
  const inputs = rows.map(({ member, prefs }) => ({
    // Joining needs a profile. Should one ever be missing, we do not know what
    // that person refuses, so every limit holds until we do.
    limits: prefs?.hardConstraints ?? HARD_CONSTRAINT_KEYS,
    leans: prefs ? leansOf(prefs.axes, prefs.presenceStyle) : {},
    answers: member.answers,
  }));
  const said = await db.select().from(groupStepOutcomes).where(eq(groupStepOutcomes.groupId, groupId));
  const outcomes = new Map(said.map((s) => [s.interventionKey, { status: s.status, helped: s.helped }]));
  const me = rows.find((r) => r.member.sub === sub)!.member;
  return {
    id: group.id,
    kind: group.kind,
    name: group.name,
    me: { name: me.name, answers: me.answers },
    members: rows.map(({ member }) => ({
      name: member.name,
      me: member.sub === sub,
      answered: member.answers !== null,
    })),
    limits: sharedLimits(group.kind, inputs),
    plan: buildGroupPlan(group.kind, inputs, lessonsFrom(outcomes)),
    outcomes,
    invites: await db
      .select({ token: groupInvites.token, expiresAt: groupInvites.expiresAt })
      .from(groupInvites)
      .where(openInvites(groupId))
      .orderBy(asc(groupInvites.createdAt)),
  };
}

export async function saveGroupAnswers(db: Db, sub: string, groupId: string, answers: GroupAnswers): Promise<Result> {
  const rows = await db
    .update(groupMembers)
    .set({ answers })
    .where(membership(groupId, sub))
    .returning({ sub: groupMembers.sub });
  return rows.length ? ok(undefined) : fail(NOT_FOUND);
}

/** Any member answers for the group about a shared step, and any may change it. */
export async function setGroupStep(db: Db, sub: string, groupId: string, step: string, answer: StepAnswer): Promise<Result> {
  if (!(await memberOf(db, sub, groupId))) return fail(NOT_FOUND);
  if (!findIntervention(step)) return fail("Step not found");
  if (!answer) {
    await db
      .delete(groupStepOutcomes)
      .where(and(eq(groupStepOutcomes.groupId, groupId), eq(groupStepOutcomes.interventionKey, step)));
    return ok(undefined);
  }
  const changes = answerChanges(answer);
  await db
    .insert(groupStepOutcomes)
    .values({ groupId, interventionKey: step, ...changes })
    .onConflictDoUpdate({
      target: [groupStepOutcomes.groupId, groupStepOutcomes.interventionKey],
      set: { ...changes, updatedAt: new Date() },
    });
  return ok(undefined);
}

/** One invitation lets one person in, once. */
export async function inviteToGroup(db: Db, sub: string, groupId: string): Promise<Result<string>> {
  const group = await memberOf(db, sub, groupId);
  if (!group) return fail(NOT_FOUND);
  const [open] = await db.select({ n: count() }).from(groupInvites).where(openInvites(groupId));
  const { membersMax } = groupKind(group.kind);
  if ((await memberCount(db, groupId)) + (open?.n ?? 0) >= membersMax)
    return fail(`A shared plan holds up to ${membersMax} people, open invitations included`);
  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + GROUP_LIMITS.inviteDays * 24 * 60 * 60 * 1000);
  await db.insert(groupInvites).values({ token, groupId, invitedBy: sub, expiresAt });
  return ok(token);
}

export async function withdrawInvite(db: Db, sub: string, groupId: string, token: string): Promise<Result> {
  if (!(await memberOf(db, sub, groupId))) return fail(NOT_FOUND);
  await db.delete(groupInvites).where(and(eq(groupInvites.token, token), eq(groupInvites.groupId, groupId)));
  return ok(undefined);
}

export type InviteView = { groupId: string; kind: GroupKind; group: string; invitedBy: string; member: boolean };

/** What an open invitation says to whoever holds it: which group, and who asks. */
export async function readInvite(db: Db, sub: string, token: string): Promise<InviteView | null> {
  const [row] = await db
    .select({ group: groups, by: groupMembers.name })
    .from(groupInvites)
    .innerJoin(groups, eq(groups.id, groupInvites.groupId))
    .innerJoin(groupMembers, and(eq(groupMembers.groupId, groups.id), eq(groupMembers.sub, groupInvites.invitedBy)))
    .where(and(eq(groupInvites.token, token), gt(groupInvites.expiresAt, new Date())));
  if (!row) return null;
  return {
    groupId: row.group.id,
    kind: row.group.kind,
    group: row.group.name,
    invitedBy: row.by,
    member: (await memberOf(db, sub, row.group.id)) !== null,
  };
}

export async function joinGroup(db: Db, sub: string, token: string, name: string): Promise<Result<string>> {
  if (!(await getPreferences(db, sub))) return fail(NO_PREFERENCES);
  const invite = await readInvite(db, sub, token);
  if (!invite) return fail(INVITE_GONE);
  // Already in: the invitation stays open for the person it was meant for.
  if (invite.member) return ok(invite.groupId);
  return db.transaction(async (tx) => {
    // Taking the invitation is what lets someone in, so two people opening the
    // same link at once cannot both use it.
    const [taken] = await tx.delete(groupInvites).where(eq(groupInvites.token, token)).returning();
    if (!taken) return fail(INVITE_GONE);
    await tx.insert(groupMembers).values({ groupId: taken.groupId, sub, name }).onConflictDoNothing();
    return ok(taken.groupId);
  });
}

/**
 * Leave, and take what is yours along. The member's row and their open
 * invitations go, so the others' plan no longer holds anything of theirs. With
 * `keep`, their answers become a plan of their own first (its id is returned).
 * The last one out takes the group with them.
 */
export async function leaveGroup(db: Db, sub: string, groupId: string, keep: boolean): Promise<Result<string | null>> {
  return db.transaction(async (tx) => {
    // Held until the end, so two people leaving at once cannot leave an empty group behind.
    const [group] = await tx.select().from(groups).where(eq(groups.id, groupId)).for("update");
    const [me] = await tx.select().from(groupMembers).where(membership(groupId, sub));
    if (!group || !me) return fail(NOT_FOUND);
    let kept: string | null = null;
    if (keep && me.answers) {
      const place = await createEnvironment(tx, sub, {
        type: groupKind(group.kind).environment,
        name: group.name,
        area: null,
      });
      const own = await createAssessment(tx, sub, { ...me.answers, environmentId: place.id, protecting: [] });
      if (!own.success) return own;
      kept = own.data.id;
    }
    await tx.delete(groupInvites).where(and(eq(groupInvites.groupId, groupId), eq(groupInvites.invitedBy, sub)));
    await tx.delete(groupMembers).where(membership(groupId, sub));
    if ((await memberCount(tx, groupId)) === 0) await tx.delete(groups).where(eq(groups.id, groupId));
    return ok(kept);
  });
}
