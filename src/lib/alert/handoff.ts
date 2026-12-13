/**
 * The "Send to Causius" link. The incident travels in the URL fragment, which
 * browsers never send to any server; no secret and no server call. Exact
 * coordinates go only when the person switches them on for this send.
 */
import { CAUSIUS_ORIGIN } from "@/config/alert";
import { causiusLang } from "./compose";
import type { Incident, IncidentEvent, Place } from "./records";

export type Handoff = {
  v: 1;
  kind: "police_contact";
  startedAt: string;
  place?: Place;
  events: IncidentEvent[];
};

export function handoffPayload(incident: Incident, includeExactLocation: boolean): Handoff {
  const p = incident.place;
  const place = p && (includeExactLocation ? { ...p } : { label: p.label });
  return { v: 1, kind: "police_contact", startedAt: incident.startedAt, ...(place ? { place } : {}), events: incident.events };
}

export function encodeHandoff(payload: Handoff): string {
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeHandoff(encoded: string): Handoff {
  const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)))) as Handoff;
}

export function causiusHandoffUrl(incident: Incident, locale: string, includeExactLocation: boolean): string {
  return `${CAUSIUS_ORIGIN}/${causiusLang(locale)}/matters/new?from=skif#h=${encodeHandoff(handoffPayload(incident, includeExactLocation))}`;
}
