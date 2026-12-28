import { describe, expect, it } from "vitest";
import { waitingFor } from "./ops-access";

describe("waitingFor", () => {
  it("names the one thing a link led to, and nothing for a list", () => {
    expect(waitingFor("/ops/complaints/27553a56?x=1")).toContain("The complaint you opened");
    expect(waitingFor("/ops/bookings/1")).toContain("The booking");
    for (const path of ["/ops", "/ops/complaints", "/ops/audit/1", ""]) expect(waitingFor(path), path).toBeNull();
  });
});
