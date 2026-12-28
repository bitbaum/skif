# Skif

Last modified: 2026-12-28. Summary: complaints without a booking, shared steps, and taking someone out of a shared plan.

Holistic safety for people and the places they live — Zürich first, without
trading away privacy or freedom.

## What works

End to end, with everything persisted in Postgres:

1. **Customer** signs in (OrangeCat OIDC), sets a **Safety Preference Profile**
   — hard limits (no facial recognition, no interior cameras, no cloud video,
   no automatic police sharing), presence style and languages.
2. Customer **requests a service** (Night Out, Getting home, …). Payment is
   recorded as `PAYMENT_PENDING` and settled manually — never faked.
3. **Operations** (`/manage/operations`) approves Protector applications, sees approved
   Protectors **ranked with a reason for every point** (and who is excluded,
   and why), and assigns one. The ranking is deterministic — no model.
4. The **Protector** accepts (only then sees the meeting point and notes),
   starts, files reports or incidents, and completes. A Protector never sees
   who the customer is.
5. Customer rates **respect, discretion and feeling of safety** on labelled
   scales — not stars.
6. Operations sees the whole lifecycle, the rating and every report.
7. **Safety assessment** (`/assessments`) saves a Safety Plan: the most
   proportionate step per concern within the person's hard limits, the
   trade-offs, what's excluded and why — and says **"you don't need to buy
   anything"** when that's the answer.
   **Shared plans** (`/groups`): the people of a household share one plan. It is
   never stored but worked out from the members of the moment, so a changed
   limit holds at once and whoever leaves is out of it completely. `getGroup`
   is the only way out of `src/server/groups.ts` and carries no one else's
   answers, limits by person, or id. Any group size is a `GROUP_KINDS` entry.
   Someone is taken out once enough of the others agree (`agreementsToRemove`:
   in a household, all of them). They are told only then.
   What the group says about a step ("we did this", "did it help?") is kept for
   the group without who said it, and changes the plan at once.
   **Complaints without a booking** (`/complain`): a guest or neighbour a
   Protector's work touched needs no account. They get an address where the
   answer appears; only its hash is stored. Operations link the complaint to
   the job by its reference, and from then on it runs like a customer's.
8. **Case files** (`/cases`) are for after a scam: the person records the
   timeline, what the scammers left behind (numbers, names, accounts,
   remote-access IDs) and ticks off the recovery steps for that kind of scam,
   then prints **your notes for the report** or copies them as text for BACS or
   the bank. Owner-only: no Operations, Protector, AI or Loki-widget path reads
   it. The public checklist `/act/someone-got-into-my-computer` leads into it.
   Skif never files anything with the police.
9. **Emergency** (`/emergency`) is not an emergency service: it shows the
   numbers, a one-tap alert to contacts kept on the phone, a check-in timer,
   and a wallet card (`/emergency/card`). A friend who gets an alert opens
   `/for-a-friend`. After a theft, `/act/after-a-theft` holds the device card
   and the notes; `/act/after-a-theft/brochure` is the printable page.
10. **Research** (`/research`) lists the sourced articles that used to live
    only under the Library.

## Layout

```
src/config/     what exists — services, constraints, interventions, weights, the
                public site's words (site.ts), the Academy (academy.ts), guides (guides/),
                research with sources (research/), Act checklists (checklists.ts)
                and photographs with credits (photos.ts) (SSOT)
src/site/       the public content pages as @bitbaum/sitekit data, assembled from
                config (guides, research, method, protectors, join); validated in
                site.test.ts. Drawn with sitekit's renderers, except page openings
                (photographs) and tables (stack on phones), which sitekit cannot do
src/domain/     pure logic — lifecycle state machine, matching, safety plan, inputs
src/db/         Drizzle schema + client (no users table; OIDC sub is identity)
src/server/     data access + authorisation, one module per concern
src/app/        pages and server actions — (public) for the site, (app) behind sign-in
src/components/ UI
drizzle/        committed SQL migrations
```

**Operations** = actor ids listed in `SKIF_OPS_SUBS`, plus accounts that opened
the link `/manage` mails to `SKIF_OPS_EMAIL` (`src/server/ops-access.ts`: it takes
that mailbox and the account that asked, together; recorded in `admin_events`);
**Protector** = a row in `protectors` (applied → approved by
Operations); everyone signed in is a **customer**.

**The back office** is `/manage`: `@bitbaum/adminkit`'s screens (Overview,
Inbox, People, Health, Money, Numbers) over Skif's data, then Organisations,
Operations and Results (`src/config/manage.ts`). Whoever has access invites the
next person on People. `/ops` links in old mails still open.
`/api/admin/metrics` answers with counts for the owner's page of all products,
only to whoever holds `ADMIN_METRICS_TOKEN`; unset, it does not exist.

**Organisations** (`/business`): a place checks what its measures do to six
numbers (`src/config/organisations.ts`), with a study behind every measure
(`src/config/place-measures.ts`), and asks for a pilot. In the back office the
team writes down what a measure will change before it starts and compares it
with what was counted (`src/domain/forecast.ts`).

## Run it locally

```bash
pnpm install
cp .env.example .env.local
pnpm db:local                     # in-process Postgres on :5433 (keep running)
pnpm db:migrate                   # in another shell
pnpm dev
```

Create an account at `/signin?mode=create` with any address and password.
For Operations, put that account's id (`SELECT id FROM users`) in
`SKIF_OPS_SUBS` and restart, or, with mail set up, press «Email me the link» on
`/manage`.

## Accounts

Accounts are `@bitbaum/accountkit` (`src/auth.ts`), on AccountKit's own
screens: `/signin` (password, passkey, an emailed sign-in link, recovery, the
second factor), `/signin?mode=create` and `/account` (password, passkeys,
second factor, linked sign-ins, deletion). "Continue with OrangeCat" and the
shared bitbaum sign-in appear when their clients are set; the link and
recovery when mail is.

Every row that belongs to a person stores their **actor id**. For a person
whose first way into Skif was OrangeCat (everyone who signed in before
2026-11-02, when OrangeCat was the only way in), that is their OrangeCat
`sub`, exactly as before: their first OrangeCat sign-in on AccountKit
creates the account and links it by that `sub`
(`legacyIdentityProvider: "orangecat"`), so nothing was migrated and no
address is ever used to find them. Everyone else's actor id is their account
id. `SKIF_OPS_SUBS` and `SKIF_LOKI_WATCH_SUBS` list actor ids.

## Verify

```bash
pnpm verify    # type-check, lint, tests, build
```

Tests include a full lifecycle run against in-process Postgres (PGlite) with
the committed migrations applied.

## Production

Required env on the box: `DATABASE_URL`, `AUTH_SECRET` (or
`BETTER_AUTH_SECRET`, 32+ characters), `AUTH_URL`, `SKIF_OPS_SUBS`. The landing
page needs none of them. `ORANGECAT_OAUTH_CLIENT_ID` and
`ORANGECAT_OAUTH_CLIENT_SECRET` add "Continue with OrangeCat";
`SIGNIN_ISSUER`, `SIGNIN_CLIENT_ID` and `SIGNIN_CLIENT_SECRET` the shared
sign-in (loki `app-secrets.yml action=signin-on`, once Morulia has a
provider). `RESEND_API_KEY` (and `RESEND_FROM`) sends account mail: the
emailed sign-in link and recovery are offered only with it. With
`SKIF_OPS_EMAIL` it also turns on Operations alerts by email — new bookings to assign, incidents filed — which
carry no personal or location data; `/api/health` reports `mail`.
Optional: `GROQ_API_KEY` (and/or `GEMINI_API_KEY`, `OPENROUTER_API_KEY`)
switches on AI form assistance — only on the Protector application, where a
Protector describes their own experience; it fills fields they review, and
never touches location, incident or matching data (see `src/config/ai-forms.ts`).
Optional: `SKIF_LOKI_WATCH_SUBS` (the owner's sub) loads the Loki feedback
widget inside the app for that person alone, so opening Skif from Loki's
"Open your site" link turns on watch mode: errors, failed requests and dead
taps become suggested fixes in Loki. It mounts on their own pages only, never
under `/manage` (see `src/config/feedback.ts`); unset, the app loads no
third-party script.
Migrations in `drizzle/` are applied by the deploy pipeline's schema step once the app has a database declared in its deploy manifest.
