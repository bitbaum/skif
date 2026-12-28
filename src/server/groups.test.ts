import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import type { HardConstraintKey } from "@/config/constraints";
import { findIntervention } from "@/config/interventions";
import { assessments, groupInvites, groupMembers, groups, groupStepOutcomes } from "@/db/schema";
import type { Db } from "@/db/types";
import type { GroupAnswers } from "@/domain/groups";
import { planSteps } from "@/domain/safety-plan";
import { createTestDb } from "@/test/db";
import { answers, customerWithPreferences } from "@/test/fixtures";
import { createAssessment, getAssessment } from "./assessments";
import { createEnvironment } from "./environments";
import {
  agreeToRemove,
  createGroup,
  getGroup,
  inviteToGroup,
  joinGroup,
  leaveGroup,
  listFarewells,
  listGroups,
  readFarewell,
  readInvite,
  saveGroupAnswers,
  setGroupStep,
  withdrawInvite,
} from "./groups";

const said = (overrides: Partial<GroupAnswers> = {}): GroupAnswers => ({
  concerns: [],
  exposures: [],
  threats: [],
  measures: [],
  budget: "HIGH",
  upcoming: "",
  ...overrides,
});

const must = <T>(r: { success: true; data: T } | { success: false; error: string }): T => {
  if (!r.success) throw new Error(r.error);
  return r.data;
};

/** Anna, Ben and Cleo live together, each with a different limit. */
async function household(db: Db) {
  const limits: Record<string, HardConstraintKey[]> = {
    anna: ["NO_INTERIOR_CAMERAS"],
    ben: ["NO_CLOUD_VIDEO"],
    cleo: ["NO_AUTO_POLICE_SHARING"],
  };
  for (const [sub, hardConstraints] of Object.entries(limits)) await customerWithPreferences(db, sub, { hardConstraints });
  const { id } = must(await createGroup(db, "anna", { kind: "HOUSEHOLD", name: "Our flat", memberName: "Anna" }));
  for (const [sub, name] of [["ben", "Ben"], ["cleo", "Cleo"]] as const) {
    must(await joinGroup(db, sub, must(await inviteToGroup(db, "anna", id)), name));
  }
  return id;
}

describe("a household's shared plan", () => {
  it("is one plan for three people with different limits, and breaks none of them", async () => {
    const db = await createTestDb();
    const id = await household(db);
    must(await saveGroupAnswers(db, "ben", id, said({ concerns: ["BURGLARY", "UNWANTED_VISITORS"], threats: ["PAST_INCIDENT"] })));

    const view = (await getGroup(db, "anna", id))!;
    expect(view.limits).toEqual(["NO_INTERIOR_CAMERAS", "NO_CLOUD_VIDEO", "NO_AUTO_POLICE_SHARING"]);
    const refused = new Set<string>([...view.limits, "NO_FACIAL_RECOGNITION"]);
    const offered = view.plan!.findings.flatMap((f) => [f.recommended?.key ?? [], f.alternatives, f.overBudget].flat());
    expect(offered.length).toBeGreaterThan(0);
    for (const key of offered) {
      expect(findIntervention(key)!.conflictsWith.filter((c) => refused.has(c)), key).toEqual([]);
    }
    // The same plan for each of them.
    expect((await getGroup(db, "ben", id))!.plan).toEqual(view.plan);
    expect((await getGroup(db, "cleo", id))!.plan).toEqual(view.plan);
  });

  it("follows a limit the moment someone changes it", async () => {
    const db = await createTestDb();
    const id = await household(db);
    must(await saveGroupAnswers(db, "ben", id, said({ concerns: ["BURGLARY"] })));
    await customerWithPreferences(db, "cleo", { hardConstraints: ["NO_EXTERIOR_CAMERAS"] });
    const { limits, plan } = (await getGroup(db, "anna", id))!;
    expect(limits).toContain("NO_EXTERIOR_CAMERAS");
    expect(limits).not.toContain("NO_AUTO_POLICE_SHARING");
    expect(plan!.findings[0]!.excluded.map((e) => e.key)).toContain("LOCAL_DOORBELL_CAMERA");
  });

  it("never shows a member another's answers, whose limit it is, or anything from their own plans", async () => {
    const db = await createTestDb();
    const id = await household(db);
    const own = await createEnvironment(db, "ben", { type: "HOME", name: "Bens Geheimnis", area: null });
    must(await createAssessment(db, "ben", answers(own.id, { concerns: ["COERCION"], threats: ["SPECIFIC_PERSON"], upcoming: "ausziehen" })));
    must(await saveGroupAnswers(db, "ben", id, said({ concerns: ["HAZARD"] })));
    must(await saveGroupAnswers(db, "cleo", id, said({ exposures: ["LATE_ALONE"] })));

    const view = (await getGroup(db, "anna", id))!;
    expect(view.me).toEqual({ name: "Anna", answers: null });
    expect(view.members).toEqual([
      { ref: expect.any(String), removal: null, name: "Anna", me: true, answered: false },
      { ref: expect.any(String), removal: null, name: "Ben", me: false, answered: true },
      { ref: expect.any(String), removal: null, name: "Cleo", me: false, answered: true },
    ]);
    const seen = JSON.stringify(view);
    for (const secret of ["COERCION", "Geheimnis", "ausziehen", "specific person", '"ben"', '"cleo"']) {
      expect(seen, secret).not.toContain(secret);
    }
    // The plan itself names nobody: reasons carry no member's name.
    expect(JSON.stringify(view.plan)).not.toMatch(/Anna|Ben|Cleo/);
    expect(view.plan!.findings.map((f) => f.concern).sort()).toEqual(["ARRIVING_AT_NIGHT", "HAZARD"]);
  });

  it("opens to its members only", async () => {
    const db = await createTestDb();
    const id = await household(db);
    await customerWithPreferences(db, "eve");
    expect(await getGroup(db, "eve", id)).toBeNull();
    expect(await listGroups(db, "eve")).toEqual([]);
    expect((await saveGroupAnswers(db, "eve", id, said())).success).toBe(false);
    expect((await inviteToGroup(db, "eve", id)).success).toBe(false);
    const token = must(await inviteToGroup(db, "anna", id));
    expect((await withdrawInvite(db, "eve", id, token)).success).toBe(false);
    expect((await leaveGroup(db, "eve", id, true)).success).toBe(false);
    expect((await listGroups(db, "ben")).map((g) => g.name)).toEqual(["Our flat"]);
  });
});

describe("an invitation", () => {
  it("lets one person in, once, and not after it is withdrawn or has run out", async () => {
    const db = await createTestDb();
    const id = await household(db);
    for (const sub of ["dan", "eve"]) await customerWithPreferences(db, sub);

    const used = must(await inviteToGroup(db, "ben", id));
    expect(await readInvite(db, "dan", used)).toMatchObject({ group: "Our flat", invitedBy: "Ben", member: false });
    // Someone already in opens it: it stays good for the person it is for.
    must(await joinGroup(db, "cleo", used, "Cleo"));
    must(await joinGroup(db, "dan", used, "Dan"));
    expect((await joinGroup(db, "eve", used, "Eve")).success).toBe(false);

    const withdrawn = must(await inviteToGroup(db, "ben", id));
    must(await withdrawInvite(db, "anna", id, withdrawn));
    expect((await joinGroup(db, "eve", withdrawn, "Eve")).success).toBe(false);

    const old = must(await inviteToGroup(db, "ben", id));
    await db.update(groupInvites).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(groupInvites.token, old));
    expect(await readInvite(db, "eve", old)).toBeNull();
    expect((await joinGroup(db, "eve", old, "Eve")).success).toBe(false);
    expect((await getGroup(db, "anna", id))!.members.map((m) => m.name)).toEqual(["Anna", "Ben", "Cleo", "Dan"]);
  });

  it("asks for the person's limits before they can join", async () => {
    const db = await createTestDb();
    const id = await household(db);
    const token = must(await inviteToGroup(db, "anna", id));
    expect(await joinGroup(db, "new", token, "New")).toEqual({ success: false, error: "Set your safety preferences first" });
    await customerWithPreferences(db, "new");
    must(await joinGroup(db, "new", token, "New"));
  });

  it("stops at the size a household can have, open invitations included", async () => {
    const db = await createTestDb();
    const id = await household(db);
    for (let i = 0; i < 9; i++) must(await inviteToGroup(db, "anna", id));
    expect((await inviteToGroup(db, "anna", id)).success).toBe(false);
  });
});

describe("leaving", () => {
  it("takes the person's part out of the plan, and along as a plan of their own", async () => {
    const db = await createTestDb();
    const id = await household(db);
    must(await saveGroupAnswers(db, "anna", id, said({ concerns: ["HAZARD"] })));
    must(await saveGroupAnswers(db, "ben", id, said({ concerns: ["BURGLARY"] })));
    const invite = must(await inviteToGroup(db, "ben", id));

    const kept = must(await leaveGroup(db, "ben", id, true));
    const own = (await getAssessment(db, "ben", kept!))!;
    expect(own).toMatchObject({ concerns: ["BURGLARY"], environment: { name: "Our flat", type: "HOME" } });
    expect(JSON.stringify(own)).not.toContain("HAZARD");
    expect(own.plan.constraints).toEqual(["NO_CLOUD_VIDEO"]);

    const left = (await getGroup(db, "anna", id))!;
    expect(left.members.map((m) => m.name)).toEqual(["Anna", "Cleo"]);
    expect(left.plan!.findings.map((f) => f.concern)).toEqual(["HAZARD"]);
    expect(left.limits).not.toContain("NO_CLOUD_VIDEO");
    expect(await getGroup(db, "ben", id)).toBeNull();
    expect(await db.select().from(groupMembers).where(eq(groupMembers.sub, "ben"))).toEqual([]);
    // Nobody can still come in on the word of someone who has left.
    expect((await joinGroup(db, "ben", invite, "Ben")).success).toBe(false);
  });

  it("keeps nothing when asked to, and the last one out ends the group", async () => {
    const db = await createTestDb();
    const id = await household(db);
    must(await saveGroupAnswers(db, "ben", id, said({ concerns: ["BURGLARY"] })));
    for (const sub of ["ben", "cleo", "anna"]) expect(must(await leaveGroup(db, sub, id, false))).toBeNull();
    expect(await db.select().from(assessments)).toEqual([]);
    expect(await db.select().from(groups)).toEqual([]);
    expect(await db.select().from(groupInvites)).toEqual([]);
  });

  it("takes the group's word on a step, keeps no name with it, and suggests something else", async () => {
    const db = await createTestDb();
    const id = await household(db);
    must(await saveGroupAnswers(db, "ben", id, said({ concerns: ["BURGLARY"] })));
    const step = planSteps((await getGroup(db, "anna", id))!.plan!)[0]!.key;

    must(await setGroupStep(db, "ben", id, step, { status: "NOT_FOR_ME" }));
    const seen = (await getGroup(db, "anna", id))!;
    expect(seen.outcomes.get(step)).toEqual({ status: "NOT_FOR_ME", helped: null });
    expect(planSteps(seen.plan!).map((s) => s.key)).not.toContain(step);
    const [row] = await db.select().from(groupStepOutcomes);
    expect(JSON.stringify(row)).not.toContain("ben");

    // Any member may change it, and whoever said it may leave.
    must(await setGroupStep(db, "cleo", id, step, { status: "DONE", helped: "YES" }));
    must(await leaveGroup(db, "cleo", id, false));
    expect((await getGroup(db, "anna", id))!.outcomes.get(step)).toEqual({ status: "DONE", helped: "YES" });
    must(await setGroupStep(db, "anna", id, step, null));
    expect((await getGroup(db, "anna", id))!.outcomes.size).toBe(0);
    expect(planSteps((await getGroup(db, "anna", id))!.plan!).map((s) => s.key)).toContain(step);
  });

  it("takes no word on a step from outside the group, and none on a step that does not exist", async () => {
    const db = await createTestDb();
    const id = await household(db);
    const step = "DOOR_VIEWER_FIT";
    expect((await setGroupStep(db, "stranger", id, step, { status: "DONE" })).success).toBe(false);
    expect((await setGroupStep(db, "anna", id, "NO_SUCH_STEP", { status: "DONE" })).success).toBe(false);
    expect(await db.select().from(groupStepOutcomes)).toEqual([]);
  });

  const refOf = async (db: Db, viewer: string, id: string, name: string) =>
    (await getGroup(db, viewer, id))!.members.find((m) => m.name === name)!.ref;

  it("takes someone out only once all the others agree, tells them, and gives them their part", async () => {
    const db = await createTestDb();
    const id = await household(db);
    must(await saveGroupAnswers(db, "ben", id, said({ concerns: ["BURGLARY"] })));
    const open = must(await inviteToGroup(db, "anna", id));
    const ben = await refOf(db, "anna", id, "Ben");

    must(await agreeToRemove(db, "anna", id, ben, true));
    // One yes of two: nothing has happened, and Ben sees nothing of it.
    const forCleo = (await getGroup(db, "cleo", id))!;
    expect(forCleo.members.find((m) => m.name === "Ben")!.removal).toEqual({ agreed: 1, needed: 2, byMe: false });
    expect((await getGroup(db, "ben", id))!.members.every((m) => m.removal === null)).toBe(true);
    expect(JSON.stringify(forCleo)).not.toContain('"anna"');

    must(await agreeToRemove(db, "cleo", id, ben, true));
    expect(await getGroup(db, "ben", id)).toBeNull();
    const after = (await getGroup(db, "anna", id))!;
    expect(after.members.map((m) => m.name)).toEqual(["Anna", "Cleo"]);
    expect(after.limits).not.toContain("NO_CLOUD_VIDEO");
    // An invitation they could have read does not let them back in.
    expect((await joinGroup(db, "ben", open, "Ben")).success).toBe(false);

    const [note] = await listFarewells(db, "ben");
    expect(note?.groupName).toBe("Our flat");
    expect(await db.select().from(assessments)).toHaveLength(1);
    await readFarewell(db, "anna", note!.id);
    expect(await listFarewells(db, "ben")).toHaveLength(1);
    await readFarewell(db, "ben", note!.id);
    expect(await listFarewells(db, "ben")).toEqual([]);
  });

  it("does not let a yes become enough because somebody left, and lets it be taken back", async () => {
    const db = await createTestDb();
    const id = await household(db);
    const ben = await refOf(db, "anna", id, "Ben");
    must(await agreeToRemove(db, "anna", id, ben, true));
    must(await leaveGroup(db, "cleo", id, false));
    const now = (await getGroup(db, "anna", id))!.members.find((m) => m.name === "Ben")!;
    expect(now.removal).toBeNull();

    const db2 = await createTestDb();
    const id2 = await household(db2);
    const ben2 = await refOf(db2, "anna", id2, "Ben");
    must(await agreeToRemove(db2, "anna", id2, ben2, true));
    must(await agreeToRemove(db2, "anna", id2, ben2, false));
    must(await agreeToRemove(db2, "cleo", id2, ben2, true));
    expect(await getGroup(db2, "ben", id2)).not.toBeNull();
  });

  it("gives no say to strangers, and nobody removes themselves this way", async () => {
    const db = await createTestDb();
    const id = await household(db);
    const ben = await refOf(db, "anna", id, "Ben");
    expect((await agreeToRemove(db, "stranger", id, ben, true)).success).toBe(false);
    expect((await agreeToRemove(db, "ben", id, ben, true)).success).toBe(false);
    expect((await agreeToRemove(db, "anna", id, "ben", true)).success).toBe(false);
  });
});
