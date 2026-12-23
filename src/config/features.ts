/**
 * Switches for what is built but not yet decided. Each one is OFF unless the
 * server's environment turns it on with exactly "1" or "true". Read on the
 * server only, when the page is requested; a client component gets the
 * answer as a prop.
 */
export const FEATURE_ENV = {
  /** Show the Zurich defence-lawyer hotline number (PIKETT below). */
  pikett: "SKIF_FEATURE_PIKETT",
  /** The server-side check-in channel (Web Push). Off: on-device timer only. */
  checkinPush: "SKIF_FEATURE_CHECKIN_PUSH",
  /** The "Send to Causius" button on an incident. */
  causiusHandoff: "SKIF_FEATURE_CAUSIUS_HANDOFF",
  /** Handing notes to Solon (src/server/report-handoff.ts). No button yet:
   * Solon's filing API does not exist. */
  solonHandoff: "SKIF_FEATURE_SOLON_HANDOFF",
  /** The loaner-device and escort steps on an Operations booking. */
  loanerDevice: "SKIF_FEATURE_LOANER_DEVICE",
} as const;

export type Feature = keyof typeof FEATURE_ENV;

export function featureOn(feature: Feature, env: Record<string, string | undefined> = process.env): boolean {
  const value = env[FEATURE_ENV[feature]]?.trim().toLowerCase();
  return value === "1" || value === "true";
}

/** Pikett Strafverteidigung: day and night; relatives and friends may call.
 * Sources opened 13 December 2026. Never render without the flag. */
export const PIKETT = {
  number: "044 201 00 10",
  tel: "+41442010010",
  sources: [
    { label: "Zürcher Anwaltsverband", url: "https://www.zav.ch/fuer-rechtssuchende/anwalt-der-ersten-stunde.html" },
    { label: "pikett-strafverteidigung.ch", url: "https://pikett-strafverteidigung.ch/faqs" },
  ],
} as const;
