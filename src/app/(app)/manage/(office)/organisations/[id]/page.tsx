import { mayOpen } from "@bitbaum/adminkit";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Field, Select, TextArea, TextInput } from "@/components/fields";
import { STAGE_LABELS } from "@/components/manage-organisations";
import { Badge, Card, DefinitionList, Empty, formatDay, formatWhen, PageHeader, type Tone } from "@/components/ui";
import { MANAGE, office } from "@/config/manage";
import { COUNTED_BY, ORG_LIMITS, ORG_STAGES, PLACE_NUMBERS, type CountedBy, type PlaceNumber } from "@/config/organisations";
import { findPlaceMeasure, measuresForKind } from "@/config/place-measures";
import { organisationWords } from "@/config/text/organisations";
import { getDb } from "@/db/client";
import type { Verdict } from "@/domain/forecast";
import { beforeAndSince, checkForecast, isShare } from "@/domain/organisations";
import { idInput } from "@/domain/inputs";
import { getOrganisation } from "@/server/organisations";
import { caller } from "@/server/viewer";
import { countAction, deleteOrganisationAction, forecastAction, removeCountAction, stageAction } from "../../../actions";

export const metadata: Metadata = { title: "Organisation", robots: { index: false } };

const COUNTED_LABELS: Record<CountedBy, string> = { independent: "Somebody independent", them: "The organisation", us: "We did" };
const VERDICTS: Record<Verdict, { label: string; tone: Tone }> = {
  KEPT: { label: "As we said", tone: "accent" },
  BETTER: { label: "Better than we said", tone: "accent" },
  MISSED: { label: "Less than we said", tone: "danger" },
  TOO_EARLY: { label: "Too early to say", tone: "neutral" },
};
const signed = (n: number) => `${n > 0 ? "+" : ""}${n} %`;
const UNIT: Record<(typeof PLACE_NUMBERS)[number]["unit"], string> = { count: "", percent: " %", hours: " h", francs: " CHF" };
const unitOf = (key: PlaceNumber) => UNIT[PLACE_NUMBERS.find((n) => n.key === key)!.unit];

/** One organisation: who they are, what is counted at their place, and what
 * was said beforehand against what happened. */
export default async function OrganisationPage({ params }: { params: Promise<{ id: string }> }) {
  const who = await caller();
  const id = idInput.safeParse((await params).id);
  if (!who || !mayOpen(office, "organisations", who.role) || !id.success) notFound();
  const found = await getOrganisation(getDb(), id.data);
  if (!found) notFound();
  const { organisation: o, counts, forecasts } = found;
  const words = organisationWords("en");
  const hidden = { organisationId: o.id };
  const start = forecasts.map((f) => f.startsOn).sort()[0] ?? null;
  const titles = (keys: readonly string[]) => keys.map((k) => (findPlaceMeasure(k) ? words.measures[findPlaceMeasure(k)!.key].title : k));
  const numberOptions = PLACE_NUMBERS.map((n) => ({ key: n.key, label: words.numbers[n.key].name }));

  return (
    <>
      <PageHeader title={o.name} lead={`${words.kinds[o.kind].name} · asked ${formatWhen(o.createdAt)}`}>
        <Link href={`${MANAGE}/organisations`} className="inline-flex min-h-11 items-center text-sm text-accent underline">
          All organisations
        </Link>
      </PageHeader>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title="Who asked">
          <DefinitionList
            items={[
              ["Person", o.person],
              ["Address", <a key="a" href={`mailto:${o.email}`} className="text-accent underline [overflow-wrap:anywhere]">{o.email}</a>],
              ["Writes in", o.locale.toUpperCase()],
              ["Somebody is hurt", o.howOften ? words.howOften[o.howOften] : "Not said"],
              ["They do today", titles(o.today).join("; ") || "Nothing ticked"],
              ["They want to try", titles(o.wanted).join("; ") || "Nothing ticked"],
            ]}
          />
          {o.message && <p className="mt-4 whitespace-pre-wrap border-l-2 border-line pl-4 [overflow-wrap:anywhere]">{o.message}</p>}
          <p className="mt-4 text-sm">
            {o.repliedAt ? (
              <span className="text-muted">Answered {formatWhen(o.repliedAt)}.</span>
            ) : (
              <Link href={`${MANAGE}/inbox#r-org:${o.id}`} className="inline-flex min-h-11 items-center text-accent underline">
                Read and send the reply
              </Link>
            )}
          </p>
        </Card>
        <Card title="How far they are">
          <ActionForm action={stageAction} submitLabel="Save" hidden={hidden}>
            <Field label="Stage">
              <Select name="stage" options={ORG_STAGES.map((key) => ({ key, label: STAGE_LABELS[key] }))} defaultValue={o.stage} />
            </Field>
            <TextArea label="Notes" hint="Only the team sees them." name="note" defaultValue={o.note} rows={4} maxLength={ORG_LIMITS.message} speak />
          </ActionForm>
        </Card>
      </div>

      <Card title="What is counted here" className="mt-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2 pr-4 font-medium">Number</th>
                <th className="py-2 pr-4 font-medium">Before</th>
                <th className="py-2 font-medium">Since {start ? formatDay(start) : "the first measure"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {PLACE_NUMBERS.map((n) => {
                const { before, since } = beforeAndSince(counts, n.key, start);
                const show = (v: number | null) => (v === null ? "—" : `${v}${unitOf(n.key)}${isShare(n.key) ? "" : " in 30 days"}`);
                return (
                  <tr key={n.key}>
                    <th scope="row" className="py-2 pr-4 font-medium text-fg-primary">{words.numbers[n.key].name}</th>
                    <td className="py-2 pr-4">{show(before)}</td>
                    <td className="py-2">{show(since)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {start && counts.some((c) => c.from < start && c.to >= start) && (
          <p className="mt-3 text-sm text-muted">A count that runs across {formatDay(start)} is on neither side. Split it into the days before and the days after.</p>
        )}
        {counts.length > 0 && (
          <details className="mt-4">
            <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-accent underline">Every count ({counts.length})</summary>
            <ul className="divide-y divide-line text-sm">
              {counts.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                  <span className="font-medium">{words.numbers[c.number].name}: {c.value}{unitOf(c.number)}</span>
                  <span className="text-muted">{formatDay(c.from)} to {formatDay(c.to)}, {COUNTED_LABELS[c.countedBy].toLowerCase()} counted</span>
                  <ActionForm action={removeCountAction} submitLabel="Take back" variant="link" hidden={{ ...hidden, countId: c.id }} className="" />
                </li>
              ))}
            </ul>
          </details>
        )}
        <details className="mt-2" open={counts.length === 0}>
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-accent underline">Add a count</summary>
          <ActionForm action={countAction} submitLabel="Add the count" hidden={hidden} className="mt-3 max-w-2xl space-y-5">
            <Field label="Number"><Select name="number" options={numberOptions} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="First day"><TextInput type="date" name="from" required /></Field>
              <Field label="Last day"><TextInput type="date" name="to" required /></Field>
              <Field label="How many"><TextInput type="number" name="value" min={0} step="any" inputMode="decimal" required /></Field>
            </div>
            <Field label="Who counted"><Select name="countedBy" options={COUNTED_BY.map((key) => ({ key, label: COUNTED_LABELS[key] }))} /></Field>
          </ActionForm>
        </details>
      </Card>

      <Card title="Said beforehand, and what happened" className="mt-6">
        {forecasts.length === 0 ? (
          <Empty>Nothing said yet. Write down what a measure will change before it starts.</Empty>
        ) : (
          <ul className="divide-y divide-line">
            {forecasts.map((f) => {
              const check = checkForecast(f, forecasts, counts);
              const verdict = check && VERDICTS[check.verdict];
              return (
                <li key={f.id} className="space-y-1 py-4">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-fg-primary">{titles([f.measure])[0]}</span>
                    {verdict && <Badge tone={verdict.tone}>{verdict.label}</Badge>}
                  </p>
                  <p className="text-sm text-muted">
                    We said: {words.numbers[f.number].name.toLowerCase()} {signed(f.low)} to {signed(f.high)}, from {formatDay(f.startsOn)}.
                    {check && check.change !== null && ` Counted: ${signed(check.change)}, somewhere between ${signed(check.low!)} and ${signed(check.high!)}.`}
                  </p>
                  {check && !check.saidBefore && <p className="text-sm text-danger">Written down after it started, so it does not count as a forecast.</p>}
                  {check?.shared && <p className="text-sm text-muted">Another measure works on the same number here: nobody can say which one did it.</p>}
                </li>
              );
            })}
          </ul>
        )}
        <details className="mt-2" open={forecasts.length === 0}>
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-accent underline">Say what a measure will change</summary>
          <ActionForm action={forecastAction} submitLabel="Write it down" hidden={hidden} className="mt-3 max-w-2xl space-y-5">
            <Field label="Measure"><Select name="measure" options={measuresForKind(o.kind).map((m) => ({ key: m.key, label: words.measures[m.key].title }))} /></Field>
            <Field label="Which number"><Select name="number" options={numberOptions} /></Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Change from, %" hint="A fall is negative"><TextInput type="number" name="low" min={-100} max={500} required /></Field>
              <Field label="to, %" hint="The weaker end"><TextInput type="number" name="high" min={-100} max={500} required /></Field>
              <Field label="Starts on" hint="The first day"><TextInput type="date" name="startsOn" required /></Field>
            </div>
            <p className="text-sm text-muted">You can change it until the measure starts. After that it stays as written: if it turns out wrong, that is a result.</p>
          </ActionForm>
        </details>
      </Card>

      <Card title="Delete this organisation" className="mt-6">
        <ActionForm action={deleteOrganisationAction} submitLabel="Delete everything" variant="danger" hidden={hidden}>
          <label className="flex min-h-11 items-center gap-3">
            <input type="checkbox" name="sure" className="size-5" />
            Their request, the counts and the forecasts are gone for good.
          </label>
        </ActionForm>
      </Card>
    </>
  );
}
