import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { TextArea } from "@/components/fields";
import { PageHero } from "@/components/site/page-hero";
import { PlaceCheck } from "@/components/site/place-check";
import { SectionIntro } from "@/components/site/section-intro";
import { SHELL } from "@/components/site/shell";
import { ORG_LIMITS, OWN_NUMBERS, PLACE_NUMBERS } from "@/config/organisations";
import { PHOTOS } from "@/config/photos";
import { signInTo } from "@/config/site";
import { organisationWords } from "@/config/text/organisations";
import { Link } from "@/i18n/navigation";
import { pageLocale, type LocaleParams } from "@/i18n/page";
import { placeCheckWords } from "@/site/organisations";
import { shareMetadata } from "@/site/share";
import { askForPilotAction } from "./actions";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  return shareMetadata("/business", await pageLocale(params));
}

/** For organisations: check a place, ask for a pilot, and see how we want to
 * be measured. The check and the request are one form. */
export default async function OrganisationsPage({ params }: { params: LocaleParams }) {
  const locale = await pageLocale(params);
  const w = organisationWords(locale);
  return (
    <>
      <PageHero
        eyebrow={w.name}
        statement={w.hero.statement}
        lead={[w.hero.lead]}
        actions={[
          { label: w.hero.check, href: "#check" },
          { label: w.hero.ask, href: "#pilot" },
        ]}
        photo={PHOTOS.tramStop}
      />

      <section id="check" aria-labelledby="check-title" className={`${SHELL} scroll-mt-20 py-20`}>
        <SectionIntro id="check-title" eyebrow={w.check.eyebrow} title={w.check.title} lede={w.check.lead} />
        <ActionForm action={askForPilotAction} submitLabel={w.form.send} pendingLabel={w.form.sending} hidden={{ locale }} className="space-y-8">
          <PlaceCheck
            words={placeCheckWords(locale)}
            message={<TextArea label={w.form.message} hint={w.form.messageHint} name="message" rows={4} maxLength={ORG_LIMITS.message} />}
          />
        </ActionForm>
      </section>

      <section aria-labelledby="steps-title" className="border-y border-subtle bg-surface-raised">
        <div className={`${SHELL} py-20`}>
          <h2 id="steps-title" className="font-heading text-3xl font-semibold tracking-display text-fg-primary sm:text-4xl">
            {w.steps.title}
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-5">
            {w.steps.items.map((s, i) => (
              <li key={s.term} className="border-t border-strong pt-4">
                <p className="font-medium text-fg-primary">
                  {i + 1}. {s.term}
                </p>
                <p className="mt-2 text-fg-secondary">{s.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Numbers id="numbers" title={w.numbersTitle} lead={w.numbersLead} items={PLACE_NUMBERS.map((n) => w.numbers[n.key])} />
      <Numbers id="ourselves" title={w.ownTitle} lead={w.ownLead} items={OWN_NUMBERS.map((key) => w.own[key])} />

      <section className={`${SHELL} grid gap-12 border-t border-subtle py-20 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-display text-fg-primary">{w.word.title}</h2>
          <p className="mt-4 max-w-prose text-lg leading-relaxed text-fg-secondary">{w.word.body}</p>
        </div>
        <div>
          <h2 className="font-heading text-2xl font-semibold tracking-display text-fg-primary">{w.now.title}</h2>
          <ul className="mt-4 divide-y divide-subtle border-y border-subtle">
            {[
              { href: "/zurich", label: w.now.zurich },
              { href: signInTo("/assessments"), label: w.now.plan },
              { href: "/act/protest-near-my-shop", label: w.now.protest },
              { href: "/academy", label: w.now.courses },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex min-h-12 items-center justify-between gap-4 py-3 text-fg-primary hover:text-accent">
                  {l.label}
                  <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Numbers({ id, title, lead, items }: { id: string; title: string; lead: string; items: readonly { name: string; how: string }[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`${SHELL} grid scroll-mt-20 gap-10 py-20 lg:grid-cols-12 lg:gap-16`}>
      <div className="lg:col-span-5">
        <h2 id={`${id}-title`} className="font-heading text-3xl font-semibold tracking-display text-fg-primary sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-prose text-lg leading-relaxed text-fg-secondary">{lead}</p>
      </div>
      <dl className="divide-y divide-subtle border-y border-subtle lg:col-span-7">
        {items.map((n) => (
          <div key={n.name} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[14rem_1fr]">
            <dt className="font-medium text-fg-primary">{n.name}</dt>
            <dd className="text-fg-secondary">{n.how}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
