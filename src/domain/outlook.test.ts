import { describe, expect, it } from "vitest";
import { PLACE_KINDS, PLACE_NUMBER_KEYS } from "@/config/organisations";
import { measuresForKind, PLACE_MEASURES, type PlaceMeasure } from "@/config/place-measures";
import { dearest, outlook } from "./outlook";

const all: readonly PlaceMeasure[] = PLACE_MEASURES;

describe("what measures do together", () => {
  it("lets the hardest measure decide what people give up", () => {
    // Open doors give freedom back; a warning mark takes some. Not a draw.
    expect(outlook(["openDoors", "flags"], "givenUp")).toEqual({ outlook: "worse", because: ["flags"], studied: true });
    expect(outlook(["openDoors"], "givenUp")).toMatchObject({ outlook: "better", studied: false });
    expect(outlook(["calmTeam", "cameras"], "watched")).toEqual({ outlook: "worse", because: ["cameras"], studied: false });
  });

  it("does not let a measure without effect hide one that works, nor the reverse", () => {
    expect(outlook(["cameras", "ownNumbers"], "hurt")).toEqual({ outlook: "better", because: ["ownNumbers"], studied: true });
    expect(outlook(["cameras", "training"], "hurt").outlook).toBe("none");
    expect(outlook(["guards"], "hurt").outlook).toBe("mixed");
  });

  it("says when nobody knows", () => {
    expect(outlook([], "hurt").outlook).toBe("unknown");
    expect(outlook(["personCare"], "hurt").outlook).toBe("unknown");
    expect(outlook(["made-up"], "hurt").outlook).toBe("unknown");
  });

  it("shows the dearest cost", () => {
    expect(dearest(["ownNumbers", "guards", "signs"])).toBe("HIGH");
    expect(dearest([])).toBeNull();
  });
});

describe("the list of measures", () => {
  it("has a study behind every measure, and marks what the studies measured", () => {
    expect(new Set(all.map((m) => m.key)).size).toBe(all.length);
    for (const m of all) {
      expect(m.studies.length, m.key).toBeGreaterThan(0);
      for (const s of m.studies) expect(s.url, m.key).toMatch(/^https:\/\//);
      for (const n of m.studied) expect(n in m.effects, `${m.key} ${n}`).toBe(true);
      for (const n of Object.keys(m.effects)) expect(PLACE_NUMBER_KEYS, m.key).toContain(n);
    }
  });

  it("offers every kind of place something first that takes nothing from anybody, and cameras last", () => {
    for (const kind of PLACE_KINDS) {
      const list = measuresForKind(kind);
      const first = list[0]!;
      expect(first.effects.watched ?? first.effects.givenUp, kind).not.toBe("worse");
      expect(first.cost, kind).not.toBe("HIGH");
      expect(list.at(-1)!.key, kind).toBe("cameras");
    }
  });
});
