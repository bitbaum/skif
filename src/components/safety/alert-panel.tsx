"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { LABELLED, INPUT, Contacts, useContacts } from "./contacts";
import { Incidents, readIncidents, recordEvent, writeIncidents } from "./incidents";
import { SendActions, share } from "./send-actions";
import { MESSAGE_LANGS, PRESETS, type MessageLang, type Preset } from "@/config/alert";
import { safetyWords } from "@/config/text/safety";
import { LOCALE_NAMES, type Locale } from "@/i18n/locales";
import { causiusLang, clock, composeAlert, type Located } from "@/lib/alert/compose";
import { locate } from "@/lib/alert/locate";
import { KEYS, parseJson, readJson, useStored, writeJson } from "@/lib/alert/store";

type Draft = { id: string; preset: Preset; at: Date; located: Located };

/** The language of the message: what the person picked, else the page's. */
export function useMessageLang(locale: Locale): [MessageLang, (lang: MessageLang) => void] {
  const stored = parseJson(useStored(KEYS.messageLang));
  const lang = MESSAGE_LANGS.find((l) => l === stored) ?? causiusLang(locale);
  return [lang, (next) => writeJson(KEYS.messageLang, next)];
}

/**
 * The one-tap alert. A preset writes the message and opens the phone's own
 * share sheet; contacts and the record stay in this browser. Nothing here
 * calls Skif.
 */
export function AlertPanel({ locale, initial, handoff }: { locale: Locale; initial: Preset | null; handoff: boolean }) {
  const w = safetyWords(locale);
  const contacts = useContacts();
  const [lang, setLang] = useMessageLang(locale);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const text = draft ? composeAlert({ preset: draft.preset, lang, at: draft.at, located: draft.located }) : "";
  const draftBox = useRef<HTMLDivElement>(null);

  const start = async (preset: Preset) => {
    setBusy(true);
    setDraft(null);
    const at = new Date();
    const id = crypto.randomUUID();
    const located = await locate();
    const label = located ? w.incidents.fromPhone(clock(new Date(located.fix.at), causiusLang(locale))) : "";
    writeIncidents([
      {
        id,
        preset,
        startedAt: at.toISOString(),
        ...(located ? { place: { label, lat: located.fix.lat, lon: located.fix.lon } } : {}),
        events: [],
      },
      ...readIncidents(),
    ]);
    setDraft({ id, preset, at, located });
    setBusy(false);
    // The share sheet opens at once where the browser still counts the tap;
    // where it does not (a slow position, a home-screen shortcut), the Send
    // button below is the next tap.
    if (typeof navigator.share === "function") {
      const chosen = readJson(KEYS.messageLang);
      const sendLang = MESSAGE_LANGS.find((l) => l === chosen) ?? causiusLang(locale);
      share(composeAlert({ preset, lang: sendLang, at, located }), () => recordEvent(id, { what: "alert_sent" }));
    }
  };

  useEffect(() => {
    if (draft) draftBox.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [draft]);

  // A home-screen shortcut (/emergency?alert=stopped) opens the written message.
  const opened = useRef(false);
  useEffect(() => {
    if (!initial || opened.current) return;
    opened.current = true;
    window.history.replaceState(null, "", window.location.pathname);
    queueMicrotask(() => void start(initial));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, [initial]);

  return (
    <div className="space-y-6">
      <section aria-labelledby="alert-title" className="rounded-card border-2 border-danger p-5 sm:p-8">
        <h2 id="alert-title" className="font-heading text-2xl font-semibold tracking-display text-fg-primary">
          {w.alert.title}
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-fg-secondary">{w.alert.lead}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              disabled={busy}
              onClick={() => void start(p)}
              className="min-h-20 rounded-card bg-danger px-4 py-3 font-heading text-xl font-semibold text-surface-page hover:opacity-90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
            >
              {w.alert.preset[p]}
            </button>
          ))}
        </div>
        <label className={`${LABELLED} mt-4 max-w-xs`}>
          {w.alert.messageLang}
          <select className={INPUT} value={lang} onChange={(e) => setLang(e.target.value as MessageLang)}>
            {MESSAGE_LANGS.map((l) => (
              <option key={l} value={l}>
                {LOCALE_NAMES[l]}
              </option>
            ))}
          </select>
        </label>
        <div role="status" className="mt-4">
          {busy ? <p className="text-fg-secondary">{w.alert.composing}</p> : null}
        </div>
        {draft ? (
          <div ref={draftBox} className="mt-2 space-y-3">
            <h3 className="font-heading text-lg font-semibold text-fg-primary">{w.alert.ready}</h3>
            <p className="whitespace-pre-line rounded-lg bg-surface-raised p-4 text-sm leading-relaxed text-fg-primary wrap-anywhere">{text}</p>
            <SendActions w={w.alert} text={text} contacts={contacts} onSent={(who) => recordEvent(draft.id, { what: "alert_sent", ...(who ? { who } : {}) })} />
          </div>
        ) : null}
        <p className="mt-4 text-sm text-fg-tertiary">{w.alert.nothingSent}</p>
        <p className="mt-1 flex flex-wrap gap-x-6">
          <Link href="/for-a-friend" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
            {w.alert.friendPage}
          </Link>
          <Link href="/emergency/card" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
            {w.alert.card}
          </Link>
          <Link href="/act/after-a-theft" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
            {w.theft.related}
          </Link>
        </p>
      </section>
      <Contacts w={w.alert} />
      <Incidents w={w} locale={locale} handoff={handoff} />
    </div>
  );
}
