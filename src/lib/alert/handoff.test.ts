import { describe, expect, it } from "vitest";
import { causiusHandoffUrl, decodeHandoff, handoffPayload } from "./handoff";
import type { Incident } from "./records";

const incident: Incident = {
  id: "i1",
  preset: "detained",
  startedAt: "2026-12-13T20:00:00.000Z",
  place: { label: "Zürich, Langstrasse", lat: 47.37, lon: 8.52 },
  events: [{ at: "2026-12-13T20:01:00.000Z", what: "note", who: "Zoë", text: "Ünïcode" }],
};

describe("the Send to Causius link", () => {
  it("carries the incident in the fragment and reads back exactly", () => {
    const url = new URL(causiusHandoffUrl(incident, "fr", true));
    expect(url.origin + url.pathname).toBe("https://causius.orangecat.ch/en/matters/new");
    expect(url.search).toBe("?from=skif");
    expect(url.hash).toMatch(/^#h=[A-Za-z0-9_-]+$/);
    expect(decodeHandoff(url.hash.slice(3))).toEqual({ v: 1, kind: "police_contact", startedAt: incident.startedAt, place: incident.place, events: incident.events });
  });

  it("drops the coordinates unless the exact location is switched on", () => {
    expect(handoffPayload(incident, false).place).toEqual({ label: "Zürich, Langstrasse" });
  });
});
