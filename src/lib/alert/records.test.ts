import { describe, expect, it } from "vitest";
import { addEvent, parseContacts, parseIncidents, pruneIncidents, type Incident } from "./records";

const now = new Date("2026-12-13T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;
const incident = (id: string, daysAgo: number): Incident => ({ id, preset: "stopped", startedAt: new Date(now.getTime() - daysAgo * DAY).toISOString(), events: [] });

describe("what the alert keeps on the phone", () => {
  it("drops incidents older than thirty days and keeps the ten newest", () => {
    expect(pruneIncidents([incident("old", 31), incident("kept", 29)], now).map((i) => i.id)).toEqual(["kept"]);
    const many = Array.from({ length: 12 }, (_, n) => incident(String(n), 11 - n));
    const kept = pruneIncidents(many, now);
    expect(kept).toHaveLength(10);
    expect(kept[0].id).toBe("11");
  });

  it("adds an event to the one incident", () => {
    const [a, b] = addEvent([incident("a", 0), incident("b", 0)], "a", { at: now.toISOString(), what: "called" });
    expect(a.events).toHaveLength(1);
    expect(b.events).toHaveLength(0);
  });

  it("ignores stored values that are not the expected shape", () => {
    expect(parseIncidents([{ id: 1 }, null, "x"])).toEqual([]);
    expect(parseIncidents({})).toEqual([]);
    expect(parseContacts(Array.from({ length: 7 }, (_, n) => ({ id: String(n), name: "a", phone: "1", channel: "fax" })))).toHaveLength(5);
  });
});
