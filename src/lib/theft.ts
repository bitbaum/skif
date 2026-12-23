/**
 * After a theft, on the phone: the device card, the person's notes for the
 * report, and the complaint date. Pure; nothing here reads storage or talks
 * to a server.
 */
import { INCIDENT_DAYS } from "@/config/alert";

export type Device = { number: string; provider: string; hotline: string; imei: string };
export const NO_DEVICE: Device = { number: "", provider: "", hotline: "", imei: "" };

export type Report = { what: string; when: string; where: string; items: string; serial: string };
export const NO_REPORT: Report = { what: "", when: "", where: "", items: "", serial: "" };
export type StoredReport = Report & { savedAt: string };

export type TheftCase = { number: string; date: string };

const record = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {});

/** A stored value read back as the given shape of strings. */
function strings<T extends Record<string, string>>(value: unknown, empty: T): T {
  const stored = record(value);
  return Object.fromEntries(Object.keys(empty).map((k) => [k, typeof stored[k] === "string" ? stored[k] : ""])) as T;
}

export const parseDevice = (value: unknown): Device => strings(value, NO_DEVICE);
export const parseCase = (value: unknown): TheftCase => strings(value, { number: "", date: "" });

/** A draft is kept as long as an incident is, then it is gone. */
export function parseReport(value: unknown, now: Date): Report {
  const at = Date.parse(String(record(value).savedAt));
  if (!(at >= now.getTime() - INCIDENT_DAYS * 24 * 60 * 60 * 1000)) return NO_REPORT;
  return strings(value, NO_REPORT);
}

const first = (text: string, patterns: readonly RegExp[]) => {
  for (const p of patterns) {
    const found = p.exec(text);
    if (found) return (found[1] ?? found[0]).trim();
  }
  return "";
};

const WHEN = [
  /\b\d{1,2}\.\d{1,2}\.(?:\d{2,4})?/,
  /\b(?:today|yesterday|tonight|last night|this (?:morning|afternoon|evening)|heute|gestern|letzte nacht|aujourd'hui|hier soir|hier|cette nuit|oggi|ieri sera|ieri|stanotte)\b/i,
];
const TIME = [/\b(?:[01]?\d|2[0-3])[:.h][0-5]\d\b/, /\b(?:at|um|à|alle)\s+((?:[01]?\d|2[0-3])(?:\s*(?:uhr|h|o'clock|am|pm))?)(?![\p{L}\d])/iu];

/** A preposition of place, then a capitalised name (with any that follow it). */
const WHERE = /(?<![\p{L}])(?:at|in|on|near|bei|am|an der|in der|beim|à|au|devant|dans|a|alla|al|in via)\s+(?:(?:the|der|dem|la|le|il)\s+)?(\p{Lu}[\p{L}\d'-]*(?:\s+\p{Lu}[\p{L}\d'-]*){0,3}(?:\s+\d{1,4}[a-z]?(?![\d:.]))?)/u;

/** What people name, in the four languages, as word beginnings. */
const ITEMS =
  /(?<![\p{L}])(phone|iphone|smartphone|wallet|purse|keys?|bag|backpack|laptop|tablet|camera|watch|bicycle|bike|passport|id card|bank card|credit card|cash|headphones|handy|telefon|portemonnaie|brieftasche|schlüssel|tasche|rucksack|velo|(?<!\d\s?)uhr(?!\p{L})|pass(?!\p{L})|ausweis|bargeld|kopfhörer|téléphone|portefeuille|clés?|sac|ordinateur|montre|vélo|passeport|espèces|telefono|cellulare|portafoglio|chiavi|borsa|zaino|computer|orologio|bici(?:cletta)?|passaporto|contanti)\p{L}*/giu;

/**
 * A first guess at the fields from what the person said. Deliberately simple:
 * every field is shown and can be changed, and the full account keeps every
 * word. `deviceImei` comes from the device card.
 */
export function structureReport(text: string, deviceImei = ""): Report {
  const what = text.trim();
  const imei = first(what, [/(?<!\d)(\d(?:[ -]?\d){14})(?!\d)/]).replace(/[ -]/g, "");
  const serial = first(what, [/(?:serial(?: number)?|seriennummer|numéro de série|numero di serie)\s*(?:is|ist|est|è|:)?\s*([A-Z0-9-]{5,})/i]);
  const items = [...new Set([...what.matchAll(ITEMS)].map((m) => m[0].toLowerCase()))].join(", ");
  return {
    what,
    when: [first(what, WHEN), first(what, TIME)].filter(Boolean).join(", "),
    where: first(what, [WHERE]),
    items,
    serial: [imei || deviceImei.trim(), serial].filter(Boolean).join(", "),
  };
}

/** New words never overwrite what the person already corrected. */
export function mergeReport(current: Report, next: Report): Report {
  return {
    what: [current.what, next.what].filter(Boolean).join("\n"),
    when: current.when || next.when,
    where: current.where || next.where,
    items: current.items || next.items,
    serial: current.serial || next.serial,
  };
}

export function reportText(report: Report, labels: Record<keyof Report, string>): string {
  return (Object.keys(NO_REPORT) as (keyof Report)[])
    .filter((k) => report[k].trim())
    .map((k) => `${labels[k]}: ${report[k].trim()}`)
    .join("\n");
}

/** Three months after `date` (YYYY-MM-DD), the day clamped to the month's end. */
export function complaintBy(date: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  const lastDay = new Date(Date.UTC(year, month + 4, 0)).getUTCDate();
  return new Date(Date.UTC(year, month + 3, Math.min(day, lastDay)));
}
