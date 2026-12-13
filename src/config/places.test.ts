import { describe, expect, it } from "vitest";
import { countryByCode } from "./emergency-world";
import { placeByKey, PLACES } from "./places";

describe("curated places", () => {
  it("has Zurich as the only full entry", () => {
    expect(PLACES.filter((p) => p.full).map((p) => p.key)).toEqual(["zurich"]);
  });

  it("gives every filled field a source, and every place emergency numbers", () => {
    for (const place of PLACES) {
      expect(countryByCode(place.country), place.key).toBeDefined();
      for (const value of Object.values(place)) {
        if (typeof value !== "object") continue;
        expect(value.url, place.key).toMatch(/^https:\/\//);
        expect(value.source, place.key).toMatch(/^https:\/\//);
      }
    }
  });

  it("knows nothing about a place it did not curate", () => {
    expect(placeByKey("IT")).toBeUndefined();
  });
});
