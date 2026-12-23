import { describe, expect, it } from "vitest";
import { createTestDb } from "@/test/db";
import { listOpsSteps, recordOpsStep } from "./ops-steps";

const on = { SKIF_FEATURE_LOANER_DEVICE: "1" };
const BOOKING = "3f2a9c1e-7b4d-4e8a-9c21-5d6e7f809a1b";

describe("the Operations hand-over steps", () => {
  it("record nothing while the switch is off", async () => {
    const db = await createTestDb();
    expect(await recordOpsStep(db, "ops", BOOKING, "LOANER", {})).toBe(false);
    expect((await listOpsSteps(db, BOOKING)).every((s) => !s.done)).toBe(true);
  });

  it("keep who did it, once per booking", async () => {
    const db = await createTestDb();
    await recordOpsStep(db, "ops-1", BOOKING, "ESCORT", on);
    await recordOpsStep(db, "ops-2", BOOKING, "ESCORT", on);
    const [loaner, escort] = await listOpsSteps(db, BOOKING);
    expect(loaner.done).toBeNull();
    expect(escort.done?.actorSub).toBe("ops-1");
  });
});
