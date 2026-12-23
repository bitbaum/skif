import { describe, expect, it } from "vitest";
import { FEATURE_ENV, featureOn, PIKETT, type Feature } from "./features";

describe("feature switches", () => {
  const features = Object.keys(FEATURE_ENV) as Feature[];

  it("are all off when the environment says nothing", () => {
    for (const f of features) expect(featureOn(f, {}), f).toBe(false);
  });

  it("turn on only for 1 or true", () => {
    for (const f of features) {
      for (const on of ["1", "true", " TRUE "]) expect(featureOn(f, { [FEATURE_ENV[f]]: on }), `${f} ${on}`).toBe(true);
      for (const off of ["", "0", "false", "yes", "on"]) expect(featureOn(f, { [FEATURE_ENV[f]]: off }), `${f} ${off}`).toBe(false);
    }
  });

  it("cite a source for the hotline number", () => {
    expect(PIKETT.tel).toBe(`+41${PIKETT.number.replace(/\s/g, "").slice(1)}`);
    for (const s of PIKETT.sources) expect(s.url).toMatch(/^https:\/\//);
  });
});
