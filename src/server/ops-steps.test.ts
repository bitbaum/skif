import { describe, expect, it } from "vitest";
import { createTestDb } from "@/test/db";
import { listOpsSteps, recordOpsStep } from "./ops-steps";

const on = { SKIF_FEATURE_LOANER_DEVICE: "1" };

describe("the Operations hand-over steps", () => {
  it("record nothing while the switch is off", async () => {
    const db = await createTestDb();
    expect(await recordOpsStep(db, "ops", "b1", "LOANER", {})).toBe(false);
    expect((await listOpsSteps(db, "b1")).every((s) => !s.done)).toBe(true);
  });

  it("keep who did it, once per booking", async () => {
    const db = await createTestDb();
    await recordOpsStep(db, "ops-1", "b1", "ESCORT", on);
    await recordOpsStep(db, "ops-2", "b1", "ESCORT", on);
    const [loaner, escort] = await listOpsSteps(db, "b1");
    expect(loaner.done).toBeNull();
    expect(escort.done?.actorSub).toBe("ops-1");
  });
});
