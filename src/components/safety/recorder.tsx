"use client";

import { useEffect, useRef, useState } from "react";
import { ACTION, PANEL } from "@/components/site/shell";
import { recordingWords } from "@/config/text/recording";
import { safetyWords } from "@/config/text/safety";
import { LOCALE_TAGS, type Locale } from "@/i18n/locales";
import { openMicrophone, recordingRules, SWISS_RECORDING_LAW } from "@/lib/recording/record";
import { deleteAllRecordings, deleteRecording, listRecordings, saveRecording, type Recording } from "@/lib/recording/store";
import { usePlace } from "./place";

/** Start, ask, and only then record. The indicator stays on screen until Stop. */
export function Recorder({ locale }: { locale: Locale }) {
  const w = recordingWords(locale);
  const { country } = usePlace();
  const [state, setState] = useState<"idle" | "asking" | "recording">("idle");
  const [items, setItems] = useState<Recording[]>([]);
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const gone = useRef(false);

  const refresh = () =>
    listRecordings()
      .then(setItems)
      .catch(() => {});

  useEffect(() => {
    gone.current = false;
    void refresh();
    // Leaving the page ends the recording and releases the microphone.
    return () => {
      gone.current = true;
      if (recorder.current?.state === "recording") recorder.current.stop();
    };
  }, []);

  const record = async () => {
    setError("");
    try {
      const stream = await openMicrophone({ othersAgreed: true }, navigator.mediaDevices);
      if (gone.current) return stream.getTracks().forEach((t) => t.stop());
      const next = new MediaRecorder(stream);
      const parts: Blob[] = [];
      const at = new Date().toISOString();
      next.ondataavailable = (e) => parts.push(e.data);
      next.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setState("idle");
        saveRecording({ id: crypto.randomUUID(), at, audio: new Blob(parts, { type: next.mimeType }) })
          .then(refresh)
          .catch(() => setError(w.unsaved));
      };
      next.start();
      recorder.current = next;
      setState("recording");
    } catch {
      setError(w.failed);
      setState("idle");
    }
  };

  return (
    <section id="record" aria-labelledby="record-heading" className={`${PANEL} scroll-mt-20 space-y-4 p-5 sm:p-8`}>
      <h2 id="record-heading" className="font-heading text-2xl font-semibold tracking-display text-fg-primary">
        {w.title}
      </h2>
      <p className="max-w-2xl leading-relaxed text-fg-secondary">{w.lead}</p>
      <p className="max-w-2xl text-sm text-fg-secondary">
        {recordingRules(country.code) === "switzerland" ? (
          <>
            {w.swiss}{" "}
            {SWISS_RECORDING_LAW.map((law) => (
              <a key={law.url} href={law.url} target="_blank" rel="noopener noreferrer" className="mr-3 underline underline-offset-4">
                {law.label}
              </a>
            ))}
            {w.video} {safetyWords(locale).notAdvice}
          </>
        ) : (
          w.elsewhere
        )}
      </p>
      {state === "idle" ? (
        <button type="button" className={ACTION.primary} onClick={() => setState("asking")}>
          {w.start}
        </button>
      ) : null}
      {state === "asking" ? (
        <div className="space-y-3">
          <p className="text-2xl font-semibold text-fg-primary">“{w.ask}”</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ACTION.primary} onClick={() => void record()}>
              {w.agreed}
            </button>
            <button type="button" className={ACTION.secondary} onClick={() => setState("idle")}>
              {w.cancel}
            </button>
          </div>
        </div>
      ) : null}
      {state === "recording" ? (
        <div role="status" className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-4 bg-danger p-4 text-surface-page">
          <span className="font-semibold">● {w.recording}</span>
          <button type="button" className="min-h-11 rounded-lg bg-surface-page px-5 font-semibold text-fg-primary" onClick={() => recorder.current?.stop()}>
            {w.stop}
          </button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="text-danger">
          {error}
        </p>
      ) : null}
      {items.length > 0 ? (
        <div className="space-y-3">
          <ul className="space-y-3">
            {items.map((r) => (
              <Item key={r.id} recording={r} locale={locale} onDelete={() => void deleteRecording(r.id).then(refresh)} />
            ))}
          </ul>
          <button type="button" className={ACTION.danger} onClick={() => void deleteAllRecordings().then(refresh)}>
            {w.deleteAll}
          </button>
        </div>
      ) : null}
      <p className="text-sm text-fg-tertiary">{w.kept}</p>
    </section>
  );
}

function Item({ recording, locale, onDelete }: { recording: Recording; locale: Locale; onDelete: () => void }) {
  const w = recordingWords(locale);
  const player = useRef<HTMLAudioElement>(null);
  const saving = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(recording.audio);
    if (player.current) player.current.src = url;
    if (saving.current) saving.current.href = url;
    return () => URL.revokeObjectURL(url);
  }, [recording]);
  const extension = recording.audio.type.includes("mp4") ? "m4a" : "webm";
  return (
    <li className="space-y-2 border-t border-subtle pt-3">
      <p className="text-sm text-fg-secondary">{new Date(recording.at).toLocaleString(LOCALE_TAGS[locale], { dateStyle: "short", timeStyle: "short" })}</p>
      <audio ref={player} controls className="w-full" />
      <div className="flex flex-wrap gap-4">
        <a ref={saving} download={`skif-${recording.at.slice(0, 19).replace(/[:T]/g, "-")}.${extension}`} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">
          {w.export}
        </a>
        <button type="button" className="min-h-11 text-sm text-danger underline underline-offset-4" onClick={onDelete}>
          {w.remove}
        </button>
      </div>
    </li>
  );
}
