import { describe, expect, it } from "vitest";
import { waitingFor } from "./ops-access";

describe("waitingFor", () => {
  it("names the one thing a link led to, and nothing for a list", () => {
    expect(waitingFor("/manage/complaints/27553a56?x=1")).toContain("The complaint you opened");
    expect(waitingFor("/manage/bookings/1")).toContain("The booking");
    for (const path of ["/manage/operations", "/manage/complaints", "/manage/audit/1", ""]) expect(waitingFor(path), path).toBeNull();
  });
});
