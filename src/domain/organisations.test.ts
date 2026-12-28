import { describe, expect, it } from "vitest";
import { around, beforeAndSince, checkForecast, countInput, daysIn, forecastInput, type Count, type Said } from "./organisations";

const count = (from: string, to: string, value: number, number: Count["number"] = "hurt"): Count => ({ number, from, to, value, countedBy: "them" });
const said = (over: Partial<Said> = {}): Said => ({ measure: "ownNumbers", number: "hurt", low: -50, high: -20, startsOn: "2026-07-01", createdAt: new Date("2026-06-20T10:00:00Z"), ...over });
const counts = [count("2026-01-01", "2026-06-30", 400), count("2026-07-01", "2026-12-31", 260)];

describe("counts at a place", () => {
  it("counts both days", () => {
    expect(daysIn({ from: "2026-01-01", to: "2026-01-31" })).toBe(31);
  });

  it("gives a count across the first day to neither side", () => {
    const { before, after } = around([...counts, count("2026-06-15", "2026-07-15", 50)], "hurt", "2026-07-01");
    expect([before.length, after.length]).toEqual([1, 1]);
  });

  it("reads totals per 30 days and shares as they are", () => {
    expect(beforeAndSince(counts, "hurt", "2026-07-01")).toEqual({ before: 66.3, since: 42.4 });
    const shares = [count("2026-01-01", "2026-01-31", 61, "feltSafe"), count("2026-03-01", "2026-03-31", 64, "feltSafe"), count("2026-08-01", "2026-08-31", 72, "feltSafe")];
    expect(beforeAndSince(shares, "feltSafe", "2026-07-01")).toEqual({ before: 64, since: 72 });
    expect(beforeAndSince([], "hurt", null)).toEqual({ before: null, since: null });
  });

  it("compares what was said with what happened", () => {
    expect(checkForecast(said(), [said()], counts)).toMatchObject({ verdict: "KEPT", change: -36, saidBefore: true, countedByOthers: true, shared: false });
    expect(checkForecast(said({ number: "feltSafe" }), [], counts)).toBeNull();
  });

  it("says so when two measures work on the same number, or when it was written down later", () => {
    const mine = said({ createdAt: new Date("2026-08-01T10:00:00Z") });
    expect(checkForecast(mine, [mine, said({ measure: "signs" })], counts)).toMatchObject({ saidBefore: false, shared: true });
  });

  it("refuses what cannot be right", () => {
    const ok = { number: "hurt", from: "2026-01-01", to: "2026-01-31", value: "12", countedBy: "them" };
    expect(countInput.safeParse(ok).success).toBe(true);
    expect(countInput.safeParse({ ...ok, to: "2025-12-31" }).success).toBe(false);
    expect(countInput.safeParse({ ...ok, number: "feltSafe", value: "140" }).success).toBe(false);
    expect(forecastInput.parse({ measure: "signs", number: "hurt", low: "-10", high: "-40", startsOn: "2026-01-01" })).toMatchObject({ low: -40, high: -10 });
    expect(forecastInput.safeParse({ measure: "magic", number: "hurt", low: -1, high: -2, startsOn: "2026-01-01" }).success).toBe(false);
  });
});
