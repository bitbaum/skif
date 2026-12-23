"use client";

import { useEffect, useRef, useState } from "react";
import { ACTION, PANEL } from "@/components/site/shell";
import { useMessageLang } from "./alert-panel";
import { INPUT, LABELLED, useContacts } from "./contacts";
import { SendActions, share, useCanShare } from "./send-actions";
import { safetyWords, type SafetyWords } from "@/config/text/safety";
import { LOCALE_TAGS, type Locale } from "@/i18n/locales";
import { composeAlert, type Located } from "@/lib/alert/compose";
import { locate } from "@/lib/alert/locate";
import { parseFix } from "@/lib/alert/records";
import { KEYS, parseJson, readJson, useStored, writeJson } from "@/lib/alert/store";
import { nextTime, parseCheckin, type ServerCheckin } from "@/lib/checkin";

async function notify(title: string, body: string) {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const registration = await navigator.serviceWorker?.register("/sw.js");
  await navigator.serviceWorker?.ready;
  await registration?.showNotification(title, { body, tag: "skif-checkin", data: { url: "/emergency" } });
}

const auth = (s: ServerCheckin) => ({ "x-checkin-id": s.id, authorization: `Bearer ${s.secret}` });

/**
 * "Check in by HH:MM or tell my people". The reminder runs on this phone while
 * the page is open. With `pushKey` (the server channel is switched on) Skif
 * can also warn contacts when the phone cannot.
 */
export function CheckIn({ locale, pushKey }: { locale: Locale; pushKey: string | null }) {
  const w = safetyWords(locale);
  const t = w.checkin;
  const stored = useStored(KEYS.checkin);
  const checkin = parseCheckin(parseJson(stored));
  const [time, setTime] = useState("");
  const [useServer, setUseServer] = useState(false);
  const [withPlace, setWithPlace] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 5000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [stored]);

  const deadline = checkin ? Date.parse(checkin.deadline) : 0;
  const lapsed = checkin !== null && now >= deadline;
  const at = checkin ? new Date(deadline).toLocaleTimeString(LOCALE_TAGS[locale], { hour: "2-digit", minute: "2-digit" }) : "";

  const arm = async (e: React.FormEvent) => {
    e.preventDefault();
    const until = nextTime(time, new Date());
    if (!until) return;
    setBusy(true);
    setError("");
    if (typeof Notification !== "undefined" && Notification.permission === "default") await Notification.requestPermission();
    let server: ServerCheckin | undefined;
    if (pushKey && useServer) {
      try {
        const fix = withPlace ? parseFix(readJson(KEYS.fix)) : null;
        const res = await fetch("/api/checkin", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ deadline: until.toISOString(), ...(fix ? { place: { lat: fix.lat, lon: fix.lon } } : {}) }),
        });
        if (!res.ok) throw new Error(String(res.status));
        server = (await res.json()) as ServerCheckin;
      } catch {
        setError(t.push.failed);
      }
    }
    writeJson(KEYS.checkin, { deadline: until.toISOString(), ...(server ? { server } : {}) });
    // A first position now, so there is a last known one if a later try fails.
    void locate();
    setBusy(false);
  };

  const fine = async () => {
    setBusy(true);
    setError("");
    if (checkin?.server) {
      try {
        const res = await fetch("/api/checkin", { method: "DELETE", headers: auth(checkin.server) });
        if (!res.ok && res.status !== 404) throw new Error(String(res.status));
      } catch {
        setError(t.push.stillArmed);
        setBusy(false);
        return;
      }
    }
    writeJson(KEYS.checkin, null);
    setBusy(false);
  };

  return (
    <section id="check-in" aria-labelledby="checkin-title" className={`${PANEL} scroll-mt-20 space-y-4 p-5 sm:p-8`}>
      <h2 id="checkin-title" className="font-heading text-2xl font-semibold tracking-display text-fg-primary">
        {t.title}
      </h2>
      <p className="max-w-2xl leading-relaxed text-fg-secondary">{t.lead}</p>
      {checkin ? (
        <div className="space-y-4">
          <p role="status" className={`text-lg font-medium ${lapsed ? "text-danger" : "text-fg-primary"}`}>
            {lapsed ? t.lapsed(at) : t.armed(at)}
          </p>
          <button type="button" disabled={busy} onClick={() => void fine()} className="min-h-20 w-full rounded-card bg-accent px-4 font-heading text-2xl font-semibold text-surface-page disabled:opacity-60">
            {t.fine}
          </button>
          {checkin.server && !lapsed ? <Invite key={checkin.server.id} w={w} server={checkin.server} locale={locale} /> : null}
          {lapsed ? <Missed key={checkin.deadline} w={w} locale={locale} deadline={new Date(deadline)} /> : null}
        </div>
      ) : (
        <form onSubmit={arm} className="space-y-4">
          <label className={`${LABELLED} max-w-xs`}>
            {t.by}
            <input type="time" required className={INPUT} value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
          {pushKey ? (
            <fieldset className="space-y-3">
              <legend className="font-medium text-fg-primary">{t.push.title}</legend>
              <p className="max-w-2xl text-sm text-fg-secondary">{t.push.lead}</p>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" checked={useServer} onChange={(e) => setUseServer(e.target.checked)} />
                {t.push.use}
              </label>
              {useServer ? (
                <>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="checkbox" checked={withPlace} onChange={(e) => setWithPlace(e.target.checked)} />
                    {t.push.sharePlace}
                  </label>
                </>
              ) : null}
            </fieldset>
          ) : null}
          <button type="submit" disabled={busy} className={`${ACTION.primary} disabled:opacity-60`}>
            {t.arm}
          </button>
        </form>
      )}
      {error ? (
        <p role="alert" className="text-danger">
          {error}
        </p>
      ) : null}
      <p className="text-sm text-fg-tertiary">{t.limit}</p>
    </section>
  );
}

/** Shown once the time has passed: notify, and write the message to send. */
function Missed({ w, locale, deadline }: { w: SafetyWords; locale: Locale; deadline: Date }) {
  const contacts = useContacts();
  const [lang] = useMessageLang(locale);
  const [located, setLocated] = useState<{ value: Located } | null>(null);
  const reminded = useRef(false);
  useEffect(() => {
    if (reminded.current) return;
    reminded.current = true;
    void notify(w.checkin.notifyTitle, w.checkin.notifyBody).catch(() => {});
    void locate().then((value) => setLocated({ value }));
  }, [w]);
  if (!located) return <p>{w.alert.composing}</p>;
  const text = composeAlert({ preset: "missed", lang, at: deadline, located: located.value });
  return (
    <div className="space-y-3">
      <p className="whitespace-pre-line rounded-lg bg-surface-raised p-4 text-sm text-fg-primary wrap-anywhere">{text}</p>
      <SendActions w={w.alert} text={text} contacts={contacts} />
    </div>
  );
}

/** The link each contact opens to subscribe, and how many have. */
function Invite({ w, server, locale }: { w: SafetyWords; server: ServerCheckin; locale: Locale }) {
  const t = w.checkin.push;
  const canShare = useCanShare();
  const [joined, setJoined] = useState(0);
  const link = () => `${window.location.origin}${locale === "en" ? "" : `/${locale}`}/checkin/join#${server.invite}`;
  const refresh = () =>
    fetch("/api/checkin", { headers: auth(server) })
      .then((r) => (r.ok ? r.json() : null))
      .then((b: { contacts: number } | null) => b && setJoined(b.contacts))
      .catch(() => {});
  return (
    <div className="space-y-2">
      <p className="text-sm text-fg-secondary">{t.invite}</p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={ACTION.primary}
          onClick={() => (canShare ? share(link()) : void navigator.clipboard?.writeText(link()))}
        >
          {canShare ? t.shareInvite : w.alert.copy}
        </button>
        <button type="button" className={ACTION.secondary} onClick={() => void refresh()}>
          {t.refresh}
        </button>
        <span role="status">{t.joined(joined)}</span>
      </div>
    </div>
  );
}
