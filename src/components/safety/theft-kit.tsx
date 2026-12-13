"use client";

import { useState } from "react";
import { ACTION, PANEL } from "@/components/site/shell";
import { TextArea } from "@/components/text-area";
import { placeByKey } from "@/config/places";
import { safetyWords, type SafetyWords } from "@/config/text/safety";
import { Link } from "@/i18n/navigation";
import { LOCALE_TAGS, type Locale } from "@/i18n/locales";
import { KEYS, parseJson, readJson, useStored, writeJson } from "@/lib/alert/store";
import { complaintBy, mergeReport, parseCase, parseDevice, parseReport, reportText, structureReport, type Report } from "@/lib/theft";
import { INPUT, LABELLED } from "./contacts";
import { PlaceChoice, usePlace } from "./place";
import { Qr } from "./qr";

const HEADING = "font-heading text-lg font-semibold text-fg-primary";

/** Everything here stays in this browser; the one exception is the microphone,
 * which the person taps (src/components/text-area.tsx). */
export function TheftKit({ locale }: { locale: Locale }) {
  const w = safetyWords(locale);
  return (
    <div className="mt-10 space-y-6">
      <PlaceChoice locale={locale} />
      <CctvNote w={w} />
      <ReportDraft w={w} />
      <CaseDate w={w} locale={locale} />
      <DeviceCard w={w} />
      <Link href="/act/after-a-theft/brochure" className="inline-flex min-h-11 items-center underline underline-offset-4">
        {w.theft.brochure}
      </Link>
    </div>
  );
}

function CopyButton({ text, label, done }: { text: string; label: string; done: string }) {
  const [copied, setCopied] = useState("");
  return (
    <button
      type="button"
      disabled={!text}
      className={`${ACTION.primary} disabled:opacity-60`}
      onClick={() => void navigator.clipboard?.writeText(text).then(() => setCopied(text), () => setCopied(""))}
    >
      {copied === text && text ? done : label}
    </button>
  );
}

function CctvNote({ w }: { w: SafetyWords }) {
  const t = w.theft;
  const [text, setText] = useState(t.cctvTemplate);
  return (
    <section className={`${PANEL} space-y-3 p-5`}>
      <h2 className={HEADING}>{t.cctvTitle}</h2>
      <p className="text-sm text-fg-secondary">{t.cctvLead}</p>
      <TextArea label={t.cctvTitle} value={text} rows={3} onChange={(e) => setText(e.target.value)} />
      <CopyButton text={text} label={t.copy} done={t.copied} />
    </section>
  );
}

function ReportDraft({ w }: { w: SafetyWords }) {
  const t = w.theft;
  const report = parseReport(parseJson(useStored(KEYS.report)), new Date());
  const device = parseDevice(parseJson(useStored(KEYS.device)));
  const { place } = usePlace();
  // Online filing is offered only where it was curated.
  const curated = placeByKey(place);
  const online = curated?.onlineReport;
  // No online link until the person has said there is no camera, witness or lead.
  const [clear, setClear] = useState<boolean | null>(null);
  const [said, setSaid] = useState("");
  const save = (next: Report) => writeJson(KEYS.report, { ...next, savedAt: new Date().toISOString() });
  const field = (key: keyof Report) => (
    <label className={LABELLED}>
      {t.fields[key]}
      <input className={INPUT} value={report[key]} onChange={(e) => save({ ...report, [key]: e.target.value })} />
    </label>
  );
  return (
    <section id="report" className={`${PANEL} scroll-mt-20 space-y-4 p-5`}>
      <h2 className={HEADING}>{t.reportTitle}</h2>
      <p className="text-sm text-fg-secondary">{t.reportLead}</p>
      {/* TODO(voicekit): switch when @bitbaum/voicekit is published */}
      <TextArea label={t.said} hint={t.speakHint} value={said} rows={4} maxLength={2000} speak onChange={(e) => setSaid(e.target.value)} />
      <button
        type="button"
        className={ACTION.secondary}
        onClick={() => {
          if (!said.trim()) return;
          const current = parseReport(readJson(KEYS.report), new Date());
          save(mergeReport(current, structureReport(said, device.imei)));
          setSaid("");
        }}
      >
        {t.fill}
      </button>
      <TextArea label={t.fields.what} value={report.what} rows={4} onChange={(e) => save({ ...report, what: e.target.value })} />
      {field("when")}
      {field("where")}
      {field("items")}
      {field("serial")}
      <p className="font-medium text-fg-primary">{t.neverFiles}</p>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={reportText(report, t.fields)} label={t.copyReport} done={t.copied} />
        <button type="button" className={ACTION.danger} onClick={() => writeJson(KEYS.report, null)}>
          {t.deleteReport}
        </button>
      </div>
      {online ? (
        <div className="space-y-3">
          <p className="font-medium text-fg-primary">{t.ask}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={clear === false} className={ACTION.secondary} onClick={() => setClear(false)}>
              {t.askSome}
            </button>
            <button type="button" aria-pressed={clear === true} className={ACTION.secondary} onClick={() => setClear(true)}>
              {t.askNone}
            </button>
          </div>
          {clear === true ? (
            <div className="flex flex-wrap items-center gap-4">
              <Qr text={online.url} label={t.qrAlt} />
              <div className="max-w-sm space-y-2">
                <a href={online.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {t.sendOnline}
                </a>
                <p className="text-sm text-fg-secondary">{t.conditions}</p>
              </div>
            </div>
          ) : null}
          {clear === false ? (
            <div className="space-y-2">
              <p className="text-fg-primary">{t.post}</p>
              {curated?.videoCall ? (
                <a href={curated.videoCall.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {t.videoSource}
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function CaseDate({ w, locale }: { w: SafetyWords; locale: Locale }) {
  const t = w.theft;
  const stored = parseCase(parseJson(useStored(KEYS.case)));
  const by = complaintBy(stored.date);
  return (
    <section className={`${PANEL} space-y-3 p-5`}>
      <h2 className={HEADING}>{t.caseTitle}</h2>
      <label className={LABELLED}>
        {t.caseNumber}
        <input className={INPUT} value={stored.number} maxLength={60} onChange={(e) => writeJson(KEYS.case, { ...stored, number: e.target.value })} />
      </label>
      <label className={LABELLED}>
        {t.date}
        <input type="date" className={INPUT} value={stored.date} onChange={(e) => writeJson(KEYS.case, { ...stored, date: e.target.value })} />
      </label>
      {by ? <p className="text-fg-primary">{t.deadline(by.toLocaleDateString(LOCALE_TAGS[locale], { dateStyle: "long", timeZone: "UTC" }))}</p> : null}
      <p className="text-sm text-fg-tertiary">
        {t.onDevice} {w.notAdvice}
      </p>
      <button type="button" className={ACTION.danger} onClick={() => writeJson(KEYS.case, null)}>
        {t.clear}
      </button>
    </section>
  );
}

function DeviceCard({ w }: { w: SafetyWords }) {
  const t = w.theft;
  const device = parseDevice(parseJson(useStored(KEYS.device)));
  const field = (key: keyof typeof device, label: string, type = "text") => (
    <label className={LABELLED}>
      {label}
      <input type={type} className={INPUT} value={device[key]} maxLength={60} onChange={(e) => writeJson(KEYS.device, { ...device, [key]: e.target.value })} />
    </label>
  );
  return (
    <section id="device" className={`${PANEL} scroll-mt-20 space-y-3 p-5`}>
      <h2 className={HEADING}>{t.deviceTitle}</h2>
      <p className="text-sm text-fg-secondary">{t.deviceLead}</p>
      {field("number", t.number, "tel")}
      {field("provider", t.provider)}
      {field("hotline", t.hotline, "tel")}
      {field("imei", t.imei)}
      <p className="text-xs text-fg-tertiary">{t.imeiHint}</p>
      <p className="text-sm">
        {t.lostMode}:{" "}
        <a href="https://www.icloud.com/find" target="_blank" rel="noopener noreferrer" className="mr-3 underline underline-offset-4">
          Apple Find My
        </a>
        <a href="https://www.google.com/android/find" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
          Google Find Hub
        </a>
      </p>
      <button type="button" className={ACTION.danger} onClick={() => writeJson(KEYS.device, null)}>
        {t.clear}
      </button>
    </section>
  );
}
