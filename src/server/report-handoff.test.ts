import { describe, expect, it, vi } from "vitest";
import { toReportNotes } from "@/lib/report/notes";
import { NO_REPORT } from "@/lib/theft";
import { toSolonFilingDraft } from "./report-handoff";

describe("the Solon filing draft", () => {
  it("maps the notes field for field, without calling anything", () => {
    const fetching = vi.spyOn(globalThis, "fetch");
    const notes = toReportNotes({ what: "Taken", when: "today", where: "Langstrasse", items: "phone, wallet", serial: "356938035643809, AB12345" });
    expect(toSolonFilingDraft({ ...notes, transcript: "my words" })).toEqual({
      kind: "police_report",
      fields: {
        what: "Taken",
        when: "today",
        where: "Langstrasse",
        place: { label: "Langstrasse" },
        items: [{ label: "phone", imei: "356938035643809", serial: "AB12345" }, { label: "wallet" }],
      },
      voiceTranscript: "my words",
      attachments: [],
      src: "skif",
      src_url: expect.stringMatching(/\/act\/after-a-theft$/),
    });
    expect(fetching).not.toHaveBeenCalled();
  });

  it("leaves out what is empty", () => {
    const draft = toSolonFilingDraft(toReportNotes(NO_REPORT));
    expect(draft.fields.items).toEqual([]);
    expect(draft.fields.place).toBeUndefined();
    expect(draft).not.toHaveProperty("voiceTranscript");
  });
});
