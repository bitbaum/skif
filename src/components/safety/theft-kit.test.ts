import { describe, expect, it, vi } from "vitest";
import { checklistBySlug } from "@/config/checklists";
import { placeByKey, HOME_PLACE } from "@/config/places";
import { SAFETY_WORDS } from "@/config/text/safety";
import { qrPath } from "./qr";

const list = checklistBySlug("after-a-theft")!;
const online = placeByKey(HOME_PLACE)!.onlineReport!;

describe("the after-a-theft kit", () => {
  it("gives every step a source, and about five minutes in all", () => {
    for (const step of list.steps) expect(step.sources?.length, step.text).toBeGreaterThan(0);
    expect(list.steps.reduce((sum, s) => sum + (s.minutes ?? 0), 0)).toBe(list.minutes);
  });

  it("draws the QR code without the network", () => {
    const fetching = vi.spyOn(globalThis, "fetch");
    const { size, path } = qrPath(online.url);
    expect(size).toBeGreaterThanOrEqual(21);
    expect(path.startsWith("M0 0h1v1h-1z")).toBe(true);
    expect(fetching).not.toHaveBeenCalled();
  });

  it("says in all four languages that Skif files nothing", () => {
    expect(Object.values(SAFETY_WORDS).map((w) => w.theft.neverFiles)).toEqual([
      "Skif never files a report for you. You file it yourself with the police.",
      "Skif meldet nie etwas für dich. Du meldest es selbst bei der Polizei.",
      "Skif ne dépose jamais de plainte à votre place. Vous la déposez vous-même auprès de la police.",
      "Skif non sporge mai denuncia al posto tuo. La sporgi tu alla polizia.",
    ]);
  });

  it("never calls what Skif produces a police report or a criminal charge", () => {
    for (const w of Object.values(SAFETY_WORDS)) {
      const own = [w.theft.reportTitle, w.theft.reportLead, w.theft.copyReport, w.theft.deleteReport, w.theft.fill, w.theft.said].join(" ");
      expect(own).not.toMatch(/police report|report draft|Strafanzeige|\bAnzeige\b|rapport de police|\bplainte\b|\bdenuncia\b|verbale/i);
    }
  });

  it("links the same official page as the checklist and the curated place", () => {
    expect(online.url).toBe("https://www.suisse-epolice.ch/");
    expect(list.steps.flatMap((s) => (s.sources ?? []).map((x): string => x.href))).toContain(online.url);
  });
});
