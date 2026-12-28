import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { zurichWords } from "./text/zurich";
import { NIGHT_DISTRICTS, PLACE_KEYS, ZURICH, nightShare } from "./zurich";

/** The headlines on /zurich are sentences, the numbers under them are
 * refreshed every year. When a number no longer carries its sentence, this
 * fails and the sentence has to change, in four languages. */
describe("Zürich in numbers", () => {
  const { survey, districts, police, venues } = ZURICH;
  const first = survey.avoid[0];
  const last = survey.avoid[survey.avoid.length - 1];

  it("has every district and every place the words name", () => {
    expect(districts.map((d) => d.district)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(survey.places.map((p) => p.key).sort()).toEqual([...PLACE_KEYS].sort());
    expect(districts.reduce((n, d) => n + d.openLate, 0)).toBe(venues.openLate);
    expect(districts.reduce((n, d) => n + d.attacks, 0)).toBeLessThanOrEqual(police.attacks);
  });

  it("nearly half avoid a place at night, more than in 2019, and most feel safe", () => {
    expect(first.year).toBe(2019);
    expect(last.all).toBeGreaterThan(first.all);
    expect(last.all).toBeGreaterThan(40);
    expect(last.all).toBeLessThan(50);
    expect(survey.feelSafe).toBeGreaterThan(75);
  });

  it("women avoid more often, and men are catching up", () => {
    expect(last.women).toBeGreaterThan(last.men);
    expect(last.women - last.men).toBeLessThan(first.women - first.men);
  });

  it("one place is named far more often than any other", () => {
    const [top, next] = [...survey.places].sort((a, b) => b.percent - a.percent);
    expect(top.key).toBe("langstrasse");
    expect(top.percent).toBeGreaterThan(2 * next.percent);
  });

  it("two districts have four in ten cases and most of the late places", () => {
    expect(NIGHT_DISTRICTS).toHaveLength(2);
    expect(nightShare("attacks")).toBeGreaterThanOrEqual(38);
    expect(nightShare("attacks")).toBeLessThanOrEqual(44);
    expect(nightShare("openLate")).toBeGreaterThan(50);
    expect(nightShare("residents")).toBeLessThan(15);
  });

  it("break-ins have fallen", () => expect(police.breakIns.count).toBeLessThan(police.breakIns.firstCount));

  it("writes Swiss German", () => {
    expect(LOCALES).toContain("de");
    expect(JSON.stringify(zurichWords("de"))).not.toContain("ß");
  });
});
