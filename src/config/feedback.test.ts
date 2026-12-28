import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Where the Loki widget may load inside the signed-in app (src/config/feedback.ts):
 * the person's own pages, by their layout, and never under /manage.
 */
const APP = join(__dirname, "..", "app", "(app)");
const OWN_PAGES = ["preferences", "bookings", "assessments", "protector", "training"];
/** Sections whose text must never be carried to Loki: other people's data
 * (/manage, and /groups, where several people share a plan), a person's own case
 * files about a scam (/cases), and their ways in (/account). */
const NO_WIDGET = ["manage", "groups", "cases", "account"];
const WIDGET_IMPORT = /@\/components\/(loki-watch|feedback-widget)"/;

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe("Loki widget in the app", () => {
  it("covers every section of the app: the person's own pages, or Operations", () => {
    const sections = readdirSync(APP).filter((name) => statSync(join(APP, name)).isDirectory());
    expect(sections.sort()).toEqual([...OWN_PAGES, ...NO_WIDGET].sort());
  });

  it("is mounted by the layout of each of the person's own pages", () => {
    for (const section of OWN_PAGES) {
      expect(readFileSync(join(APP, section, "layout.tsx"), "utf8"), section).toMatch(/WithLokiWatch/);
    }
  });

  it("never loads under /manage, /groups, /cases or /account, whose layouts drop it after a client-side navigation", () => {
    for (const section of NO_WIDGET) {
      const dir = join(APP, section);
      for (const file of filesUnder(dir)) expect(readFileSync(file, "utf8"), file).not.toMatch(WIDGET_IMPORT);
      const layout = section === "manage" ? join(dir, "(office)", "layout.tsx") : join(dir, "layout.tsx");
      expect(readFileSync(layout, "utf8"), section).toMatch(/<NoFeedbackWidget \/>/);
    }
  });

  it("is not in the app-wide layout, which wraps /manage too", () => {
    expect(readFileSync(join(APP, "layout.tsx"), "utf8")).not.toMatch(WIDGET_IMPORT);
  });
});
