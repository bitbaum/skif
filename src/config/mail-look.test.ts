import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MAIL_LOOK } from "./mail-look";

describe("MAIL_LOOK", () => {
  it("uses the site's own colours", () => {
    const css = readFileSync(join(__dirname, "..", "app", "globals.css"), "utf8");
    const accents = [...css.matchAll(/^\s*--accent: (#[0-9a-f]{6});/gm)].map((m) => m[1]);
    const inks = [...css.matchAll(/^\s*--accent-ink: (#[0-9a-f]{6});/gm)].map((m) => m[1]);
    expect([MAIL_LOOK.accent, MAIL_LOOK.accentDark]).toEqual(accents);
    expect(MAIL_LOOK.onAccent).toBe(inks[0]);
  });

  it("shows a logo that is served", () => {
    const file = new URL(MAIL_LOOK.logoUrl!).pathname;
    expect(existsSync(join(__dirname, "..", "..", "public", file))).toBe(true);
  });
});
