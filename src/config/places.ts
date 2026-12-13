/**
 * What Skif has curated for a place. Zurich is the only full entry. A field is
 * filled only from a source that was opened; a missing field means "not
 * curated", which the pages say in words. Emergency numbers are not repeated
 * here: they come from ./emergency-world by `country`.
 */
export type Sourced = { url: string; source: string };

export type Place = {
  key: string;
  /** ISO 3166-1 alpha-2, the row in ./emergency-world. */
  country: string;
  name: string;
  /** Skif's full content applies here. */
  full: boolean;
  /** The official page where the person reports to the police themselves. */
  onlineReport?: Sourced;
  /** Going to a police post in person; the source says a report may be oral. */
  policePost?: Sourced;
  /** A video call with an officer, or a police post, when the online form does
   * not fit. */
  videoCall?: Sourced;
  /** A defence-lawyer hotline; the number is PIKETT, shown only when switched on. */
  legalHotline?: Sourced;
};

const EPOLICE: Sourced = { url: "https://www.suisse-epolice.ch/", source: "https://www.suisse-epolice.ch/" };

const POST: Sourced = {
  url: "https://solon.orangecat.ch/law/46d2d1e8-76b6-4f17-a9e6-c4a8a119e646?at=art_301",
  source: "https://solon.orangecat.ch/law/46d2d1e8-76b6-4f17-a9e6-c4a8a119e646?at=art_301",
};

/** PROVISIONAL: pending Causius verification. Both pages state when the online
 * form fits and offer a booked video call; opened 13 December 2026. */
const VIDEO: Sourced = {
  url: "https://www.stadt-zuerich.ch/de/stadtleben/sicherheit/online-polizeiposten.html",
  source: "https://www.zh.ch/de/sicherheit-justiz/epolice.html",
};

export const PLACES: readonly Place[] = [
  {
    key: "zurich",
    country: "CH",
    name: "Zürich",
    full: true,
    onlineReport: EPOLICE,
    policePost: POST,
    videoCall: VIDEO,
    legalHotline: {
      url: "https://pikett-strafverteidigung.ch/faqs",
      source: "https://www.zav.ch/fuer-rechtssuchende/anwalt-der-ersten-stunde.html",
    },
  },
  { key: "CH", country: "CH", name: "Switzerland", full: false, onlineReport: EPOLICE, policePost: POST },
];

export const HOME_PLACE = "zurich";

/** A stored choice is "zurich" or a country code; anything else is its country's
 * entry, if one was curated. */
export function placeByKey(key: string): Place | undefined {
  return PLACES.find((p) => p.key === key);
}
