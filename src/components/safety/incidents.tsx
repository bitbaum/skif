"use client";

import { useEffect, useState } from "react";
import { TextArea } from "@/components/text-area";
import { ACTION, PANEL } from "@/components/site/shell";
import { INCIDENT_DAYS, MAX_INCIDENTS } from "@/config/alert";
import type { SafetyWords } from "@/config/text/safety";
import { LOCALE_TAGS, type Locale } from "@/i18n/locales";
import { causiusHandoffUrl } from "@/lib/alert/handoff";
import { addEvent, parseIncidents, pruneIncidents, setPlace, type Incident, type IncidentEvent } from "@/lib/alert/records";
import { KEYS, parseJson, readJson, useStored, writeJson } from "@/lib/alert/store";
import { INPUT, LABELLED } from "./contacts";

export function readIncidents(): Incident[] {
  return pruneIncidents(parseIncidents(readJson(KEYS.incidents)), new Date());
}

export function writeIncidents(incidents: Incident[]) {
  writeJson(KEYS.incidents, incidents.length ? pruneIncidents(incidents, new Date()) : null);
}

export function recordEvent(id: string, event: Omit<IncidentEvent, "at">) {
  writeIncidents(addEvent(readIncidents(), id, { at: new Date().toISOString(), ...event }));
}

export function Incidents({ w, locale, handoff }: { w: SafetyWords; locale: Locale; handoff: boolean }) {
  const incidents = parseIncidents(parseJson(useStored(KEYS.incidents)));
  // Old entries go as soon as the page is opened again.
  useEffect(() => writeIncidents(readIncidents()), []);
  if (incidents.length === 0) return null;
  return (
    <section aria-labelledby="record-title" className={`${PANEL} space-y-4 p-5`}>
      <h3 id="record-title" className="font-heading text-lg font-semibold text-fg-primary">
        {w.incidents.title}
      </h3>
      <p className="text-sm text-fg-secondary">{w.incidents.lead(MAX_INCIDENTS, INCIDENT_DAYS)}</p>
      <ul className="space-y-4">
        {incidents.map((i) => (
          <IncidentItem key={i.id} incident={i} w={w} locale={locale} handoff={handoff} />
        ))}
      </ul>
      <button type="button" className={ACTION.danger} onClick={() => writeIncidents([])}>
        {w.incidents.deleteAll}
      </button>
    </section>
  );
}

function IncidentItem({ incident, w, locale, handoff }: { incident: Incident; w: SafetyWords; locale: Locale; handoff: boolean }) {
  const [who, setWho] = useState("");
  const [note, setNote] = useState("");
  const [exact, setExact] = useState(false);
  const t = w.incidents;
  const when = (iso: string) => new Date(iso).toLocaleString(LOCALE_TAGS[locale], { dateStyle: "short", timeStyle: "short" });
  const log = (what: "called" | "arrived" | "note") => {
    const text = what === "note" ? note.trim() : "";
    if (what === "note" && !text) return;
    recordEvent(incident.id, { what, ...(who.trim() ? { who: who.trim() } : {}), ...(text ? { text } : {}) });
    if (what === "note") setNote("");
  };
  return (
    <li className="space-y-3 border-t border-subtle pt-4">
      <p className="font-medium text-fg-primary">
        {w.alert.preset[incident.preset]} · {when(incident.startedAt)}
      </p>
      <label className={LABELLED}>
        {t.place}
        <input
          className={INPUT}
          value={incident.place?.label ?? ""}
          placeholder={t.placeHint}
          maxLength={120}
          onChange={(e) => writeIncidents(setPlace(readIncidents(), incident.id, { ...incident.place, label: e.target.value }))}
        />
      </label>
      {incident.events.length > 0 ? (
        <ol className="space-y-1 text-sm text-fg-secondary">
          {incident.events.map((e, n) => (
            <li key={n} className="wrap-anywhere">
              {when(e.at)} · {t.events[e.what]}
              {e.who ? ` · ${e.who}` : ""}
              {e.text ? `: ${e.text}` : ""}
            </li>
          ))}
        </ol>
      ) : null}
      <label className={LABELLED}>
        {t.who}
        <input className={INPUT} value={who} maxLength={60} onChange={(e) => setWho(e.target.value)} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={ACTION.secondary} onClick={() => log("called")}>
          {t.events.called}
        </button>
        <button type="button" className={ACTION.secondary} onClick={() => log("arrived")}>
          {t.events.arrived}
        </button>
      </div>
      <TextArea label={t.note} value={note} rows={2} maxLength={500} onChange={(e) => setNote(e.target.value)} />
      <button type="button" className={ACTION.secondary} onClick={() => log("note")}>
        {t.addNote}
      </button>
      {handoff ? (
        <div className="space-y-2">
          <label className="flex min-h-11 items-center gap-2 text-sm text-fg-secondary">
            <input type="checkbox" checked={exact} onChange={(e) => setExact(e.target.checked)} />
            {t.exact}
          </label>
          <a href={causiusHandoffUrl(incident, locale, exact)} target="_blank" rel="noopener noreferrer" className={ACTION.primary}>
            {t.handoff}
          </a>
          <p className="text-xs text-fg-tertiary">{t.handoffHint}</p>
        </div>
      ) : null}
    </li>
  );
}
