/**
 * Recording on request: only after everyone agreed, audio only, kept on this
 * device. Nothing here talks to a server.
 */
export type Consent = { othersAgreed: boolean };

/** The microphone is not even asked for until the others have said yes. */
export async function openMicrophone(consent: Consent, media: Pick<MediaDevices, "getUserMedia">): Promise<MediaStream> {
  if (!consent.othersAgreed) throw new Error("Nobody may be recorded without their consent.");
  return media.getUserMedia({ audio: true });
}

/** Swiss law is cited; no other place's law is claimed. */
export function recordingRules(country: string): "switzerland" | "elsewhere" {
  return country === "CH" ? "switzerland" : "elsewhere";
}

const ART = "https://solon.orangecat.ch/law/f9827706-2002-4c43-9e2c-ff0dd2df9e4e?at=";
export const SWISS_RECORDING_LAW = [
  { label: "StGB 179bis", url: `${ART}art_179_bis` },
  { label: "StGB 179ter", url: `${ART}art_179_ter` },
] as const;
