import { describe, expect, it } from "vitest";
import { casesNeeded, change, compare, monthsToKnow } from "./forecast";

const said = { from: -40, to: -20 };

describe("a forecast compared with what was counted", () => {
  it("is kept when the fall is certain and fits what was said", () => {
    expect(compare(said, { count: 200, days: 60 }, { count: 140, days: 60 })).toMatchObject({ change: -30, verdict: "KEPT" });
  });

  it("does not call a small number a success", () => {
    expect(compare(said, { count: 3, days: 30 }, { count: 2, days: 30 }).verdict).toBe("TOO_EARLY");
    expect(compare(said, { count: 9, days: 30 }, { count: 0, days: 30 })).toEqual({ change: null, low: null, high: null, verdict: "TOO_EARLY" });
  });

  it("says so when it was missed, and when harm went up", () => {
    expect(compare(said, { count: 400, days: 60 }, { count: 400, days: 60 }).verdict).toBe("MISSED");
    expect(compare(said, { count: 100, days: 60 }, { count: 160, days: 60 })).toMatchObject({ change: 60, verdict: "MISSED" });
  });

  it("notices when it did better than was said", () => {
    expect(compare(said, { count: 400, days: 60 }, { count: 120, days: 60 }).verdict).toBe("BETTER");
  });

  it("compares rates, so two weeks and two months can be compared", () => {
    expect(change({ count: 100, days: 100 }, { count: 50, days: 50 })!.ratio).toBeCloseTo(1);
  });
});

describe("how long until we know", () => {
  it("needs about 150 people hurt before, to show 30 % fewer", () => {
    expect(casesNeeded(0.3)).toBe(149);
    expect(casesNeeded(0.5)).toBeLessThan(casesNeeded(0.3));
  });

  it("is months where it happens daily, and years where it is rare", () => {
    expect(monthsToKnow(30, 0.3)).toBe(5);
    expect(monthsToKnow(1, 0.3)).toBeGreaterThan(100);
  });
});
