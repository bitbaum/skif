/**
 * What the alert keeps on the phone: contacts, incidents and the last known
 * position. Pure rules here; src/lib/alert/store.ts puts them in
 * localStorage. None of it is ever sent to Skif.
 */
import { INCIDENT_DAYS, isPreset, MAX_CONTACTS, MAX_INCIDENTS, type Preset } from "@/config/alert";
import { CHANNELS, type Channel, type Fix } from "./compose";

export type Contact = { id: string; name: string; phone: string; channel: Channel };

/** The incident shape is shared with Causius: keep it field for field. */
export type IncidentEvent = {
  at: string;
  what: "alert_sent" | "called" | "arrived" | "note";
  who?: string;
  text?: string;
};
export type Place = { label: string; lat?: number; lon?: number };
export type Incident = {
  id: string;
  preset: Preset;
  startedAt: string;
  place?: Place;
  events: IncidentEvent[];
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter(isRecord) : []);

export function parseContacts(value: unknown): Contact[] {
  return list(value)
    .flatMap((c) =>
      typeof c.id === "string" && typeof c.name === "string" && typeof c.phone === "string"
        ? [{ id: c.id, name: c.name, phone: c.phone, channel: CHANNELS.find((x) => x === c.channel) ?? "sms" }]
        : [],
    )
    .slice(0, MAX_CONTACTS);
}

export function parseIncidents(value: unknown): Incident[] {
  return list(value).flatMap((i) =>
    typeof i.id === "string" && isPreset(i.preset) && typeof i.startedAt === "string" && Array.isArray(i.events)
      ? [i as unknown as Incident]
      : [],
  );
}

export function parseFix(value: unknown): Fix | null {
  return isRecord(value) && typeof value.lat === "number" && typeof value.lon === "number" && typeof value.at === "string"
    ? { lat: value.lat, lon: value.lon, at: value.at }
    : null;
}

/** Newest first, at most ten, nothing older than thirty days. */
export function pruneIncidents(incidents: readonly Incident[], now: Date): Incident[] {
  const oldest = now.getTime() - INCIDENT_DAYS * 24 * 60 * 60 * 1000;
  return incidents
    .filter((i) => Date.parse(i.startedAt) >= oldest)
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, MAX_INCIDENTS);
}

export function addEvent(incidents: readonly Incident[], id: string, event: IncidentEvent): Incident[] {
  return incidents.map((i) => (i.id === id ? { ...i, events: [...i.events, event] } : i));
}

export function setPlace(incidents: readonly Incident[], id: string, place: Place | undefined): Incident[] {
  return incidents.map((i) => (i.id === id ? { ...i, place } : i));
}
