import { describe, expect, it } from "vitest";
import type { HardConstraintKey } from "@/config/constraints";
import { GROUP_KINDS } from "@/config/groups";
import { agreementsToRemove, buildGroupPlan, sharedBudget, sharedLeans, sharedLimits, type GroupAnswers, type GroupMemberInput } from "./groups";

const member = (limits: HardConstraintKey[] = [], answers: Partial<GroupAnswers> | null = null): GroupMemberInput => ({
  limits,
  leans: {},
  answers: answers && { concerns: [], exposures: [], threats: [], measures: [], budget: "HIGH", upcoming: "", ...answers },
});
const of = (n: number, make: () => GroupMemberInput) => Array.from({ length: n }, make);

describe("the limits of a group", () => {
  it("in a household, one person's limit is enough", () => {
    expect(sharedLimits("HOUSEHOLD", [member(["NO_EXTERIOR_CAMERAS"]), member(), member()])).toEqual(["NO_EXTERIOR_CAMERAS"]);
  });

  it("in a village, more than half decide: the same model, another way of deciding", () => {
    const village = (holders: number) => [...of(holders, () => member(["NO_EXTERIOR_CAMERAS"])), ...of(100 - holders, () => member())];
    expect(sharedLimits("VILLAGE", village(50))).toEqual([]);
    expect(sharedLimits("VILLAGE", village(51))).toEqual(["NO_EXTERIOR_CAMERAS"]);
    const plan = buildGroupPlan("VILLAGE", [...village(51), member([], { concerns: ["BURGLARY"], threats: ["PAST_INCIDENT"] })])!;
    expect(plan.findings[0]!.excluded.map((e) => e.key)).toContain("LOCAL_DOORBELL_CAMERA");
  });

  it("never lets any group have face recognition, even if nobody objects", () => {
    for (const { key } of GROUP_KINDS) {
      const plan = buildGroupPlan(key, of(3, () => member([], { concerns: ["BURGLARY"], threats: ["PAST_INCIDENT"] })))!;
      const camera = plan.findings[0]!.excluded.find((e) => e.key === "CLOUD_DOORBELL_CAMERA");
      expect(camera?.constraints, key).toEqual(["NO_FACIAL_RECOGNITION"]);
    }
  });

  it("leaves to each person what is about them alone, and does not tell the group they refused it", () => {
    const accompanied = (limits: HardConstraintKey[]) =>
      buildGroupPlan("HOUSEHOLD", [member(limits), member([], { concerns: ["ARRIVING_AT_NIGHT"] })])!;
    expect(sharedLimits("HOUSEHOLD", [member(["NO_HUMAN_PROTECTOR"])])).toEqual([]);
    expect(accompanied(["NO_HUMAN_PROTECTOR"])).toEqual(accompanied([]));
    expect(accompanied([]).findings[0]!.excluded.map((e) => e.key)).toEqual(["ACCOMPANIED_HOME"]);
  });
});

describe("what a group shares besides limits", () => {
  it("spends no more than the least anyone in a household said, or what most of a village would", () => {
    expect(sharedBudget("EACH", ["HIGH", "LOW", "MEDIUM"])).toBe("LOW");
    expect(sharedBudget("MOST", ["HIGH", "LOW", "MEDIUM"])).toBe("MEDIUM");
    expect(sharedBudget("EACH", ["FREE", "HIGH"])).toBe("FREE");
  });

  it("follows a lean only when nobody leans the other way", () => {
    expect(sharedLeans([{ PRIVACY: -1, SCOPE: 1 }, { PRIVACY: -1, SCOPE: -1 }, {}])).toEqual({ PRIVACY: -1 });
  });
});

describe("a group's plan", () => {
  it("waits for a first answer", () => {
    expect(buildGroupPlan("HOUSEHOLD", [member(), member()])).toBeNull();
  });

  it("does not depend on who joined first, and never speaks as if the reader had said it", () => {
    const a = member([], { concerns: ["HAZARD"], exposures: ["LATE_ALONE"], upcoming: "Away in July" });
    const b = member([], { concerns: ["ARRIVING_AT_NIGHT"], threats: ["SPECIFIC_PERSON"], upcoming: "New lodger" });
    const plan = buildGroupPlan("HOUSEHOLD", [a, b])!;
    expect(plan).toEqual(buildGroupPlan("HOUSEHOLD", [b, a]));
    const reasons = plan.findings.flatMap((f) => f.because);
    expect(reasons).toContain("Coming up: “Away in July; New lodger”");
    for (const r of reasons) expect(r).not.toMatch(/^You|^Exposure|^Known threat: /);
  });

  it("needs everybody else to take someone out of a household, and most of them in a village", () => {
    expect([2, 3, 5].map((n) => agreementsToRemove("HOUSEHOLD", n))).toEqual([1, 2, 4]);
    expect([4, 5, 101].map((n) => agreementsToRemove("VILLAGE", n))).toEqual([2, 3, 51]);
  });
});
