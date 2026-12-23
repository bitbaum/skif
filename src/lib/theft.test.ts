import { describe, expect, it } from "vitest";
import { complaintBy, mergeReport, NO_REPORT, parseReport, reportText, structureReport } from "./theft";

describe("the notes for the report", () => {
  it("picks out the time, place, items and IMEI", () => {
    const draft = structureReport("Yesterday at 22:15 at Langstrasse 10 someone took my phone and wallet. IMEI 35 123456 789012 3");
    expect(draft).toMatchObject({ when: "Yesterday, 22:15", where: "Langstrasse 10", items: "phone, wallet", serial: "351234567890123" });
    expect(draft.what).toContain("someone took");
  });

  it("reads German too", () => {
    expect(structureReport("Gestern um 9 Uhr beim Bahnhof Stadelhofen wurde mein Velo gestohlen")).toMatchObject({ when: "Gestern, 9 Uhr", where: "Bahnhof Stadelhofen", items: "velo" });
  });

  it("fills the IMEI from the device card when none was said", () => {
    expect(structureReport("My bag is gone", "356938035643809").serial).toBe("356938035643809");
  });

  it("adds new words without overwriting a correction", () => {
    const merged = mergeReport({ ...NO_REPORT, what: "a", where: "Home" }, { ...NO_REPORT, what: "b", where: "Away", when: "today" });
    expect(merged).toMatchObject({ what: "a\nb", where: "Home", when: "today" });
  });

  it("copies only the filled fields", () => {
    const labels = { what: "What", when: "When", where: "Where", items: "Items", serial: "IMEI" };
    expect(reportText({ ...NO_REPORT, what: "x", items: "phone" }, labels)).toBe("What: x\nItems: phone");
  });

  it("forgets a draft after thirty days", () => {
    const now = new Date("2026-12-13T00:00:00Z");
    expect(parseReport({ what: "x", savedAt: "2026-12-01T00:00:00Z" }, now).what).toBe("x");
    expect(parseReport({ what: "x", savedAt: "2026-11-01T00:00:00Z" }, now)).toEqual(NO_REPORT);
    expect(parseReport(null, now)).toEqual(NO_REPORT);
  });

  it("counts three months to the complaint date, clamped to the month", () => {
    expect(complaintBy("2026-11-30")?.toISOString().slice(0, 10)).toBe("2027-02-28");
    expect(complaintBy("2026-12-13")?.toISOString().slice(0, 10)).toBe("2027-03-13");
    expect(complaintBy("")).toBeNull();
  });
});
