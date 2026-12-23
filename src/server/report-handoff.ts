import "server-only";
import { PUBLIC_ORIGIN } from "@/config/site";
import type { ReportNotes } from "@/lib/report/notes";

/** The body for Solon's future `POST /api/filings`. Solon is the one channel to
 * authorities, and the person confirms there. Nothing here calls it. */
export type SolonFilingDraft = {
  kind: ReportNotes["kind"];
  institution?: string;
  fields: Pick<ReportNotes, "what" | "when" | "where" | "place" | "items">;
  voiceTranscript?: string;
  attachments: [];
  src: "skif";
  src_url: string;
};

export function toSolonFilingDraft(notes: ReportNotes): SolonFilingDraft {
  const { kind, what, when, where, place, items, transcript } = notes;
  return {
    kind,
    fields: { what, when, where, ...(place ? { place } : {}), items },
    ...(transcript ? { voiceTranscript: transcript } : {}),
    attachments: [],
    src: "skif",
    src_url: `${PUBLIC_ORIGIN}/act/after-a-theft`,
  };
}
