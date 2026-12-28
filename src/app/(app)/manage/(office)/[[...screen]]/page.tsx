import { prepared, screenOf } from "@bitbaum/adminkit";
import { Numbers } from "@bitbaum/adminkit/numbers/react";
import { backOfficePage } from "@bitbaum/adminkit/react";
import { isMailConfigured } from "@bitbaum/mail-kit";
import { count, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OperationsScreen } from "@/components/manage-operations";
import { OrganisationsScreen } from "@/components/manage-organisations";
import { ReplyField } from "@/components/manage-reply-field";
import { ResultsScreen } from "@/components/manage-results";
import { MANAGE, office } from "@/config/manage";
import { PUBLIC_ORIGIN } from "@/config/site";
import { getDb } from "@/db/client";
import { bookings } from "@/db/schema";
import { aiStatus } from "@/server/ai";
import { inboundMailStatus } from "@/server/mail";
import { inboxItems, workProviders } from "@/server/manage-work";
import { managersOn } from "@/server/managers";
import { stageCounts } from "@/server/results";
import { speechConfigured } from "@/server/speech";
import { usage } from "@/server/usage";
import { caller } from "@/server/viewer";
import { invite, remove, reply, revoke, setDone } from "../../actions";

export const metadata: Metadata = { title: "Manage", robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ screen?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** The back office: @bitbaum/adminkit's screens over Skif's own data. The
 * layout has already turned away whoever does not run Skif. */
export default async function Manage({ params, searchParams }: Props) {
  const [{ screen }, query] = await Promise.all([params, searchParams]);
  const db = getDb();
  const page = await backOfficePage({
    office,
    screen: screenOf(screen),
    who: await caller(),
    base: MANAGE,
    Link,
    overview: async () => {
      const [actions, people] = await Promise.all([prepared(workProviders(db)), usage(db).catch(() => null)]);
      return {
        actions,
        all: query.all === "1",
        welcome: query.welcome === "1",
        trends: people ? [{ label: "New accounts", ...people.joined.week }] : [],
        emptyAction: { label: "See how well we do", href: "results" },
      };
    },
    inbox: async () => ({
      items: await inboxItems(db),
      reply,
      setDone,
      notice: query.sent ? "sent" : query.failed ? "failed" : undefined,
      renderReplyField: (field) => <ReplyField {...field} />,
      emptyAction: { label: "The page organisations write from", href: "/business" },
    }),
    people: async () => {
      const access = managersOn(db);
      const [managers, pending, events] = await Promise.all([access.managers(), access.pendingInvites(), access.recentEvents(15)]);
      const fresh = typeof query.invite === "string" ? query.invite : null;
      return {
        managers,
        pending,
        events,
        invite,
        revoke,
        remove,
        ...(fresh ? { fresh: `${process.env.AUTH_URL || PUBLIC_ORIGIN}${MANAGE}/join?t=${encodeURIComponent(fresh)}` } : {}),
      };
    },
    health: async () => {
      const inbound = inboundMailStatus() === "configured";
      const ai = aiStatus() === "configured";
      return {
        checks: [
          { id: "site", ok: true },
          { id: "data", ok: await db.select({ n: count() }).from(bookings).then(() => true, () => false) },
          { id: "mail", ok: isMailConfigured() },
          { id: "ai", ok: ai, name: "Help with forms", status: ai ? "People can say it in their own words, and the form fills itself in." : "Off: people fill in every field themselves." },
          { id: "inbound", ok: inbound, name: "Mail from people", status: inbound ? "Answers and new messages arrive in the Inbox." : "Mail sent to us does not arrive here." },
          { id: "speech", ok: speechConfigured(), name: "Speaking instead of typing", status: speechConfigured() ? "Works on every long field." : "The microphone is off: no speech service is set." },
        ],
        support: { version: process.env.SKIF_BUILD_COMMIT?.slice(0, 7) || undefined, errors: [], links: [{ label: "Who opened what", href: "/manage/audit" }] },
      };
    },
    money: async () => {
      const [[done], [paid], stages] = await Promise.all([
        db.select({ n: count() }).from(bookings).where(eq(bookings.status, "COMPLETED")),
        db.select({ n: count() }).from(bookings).where(eq(bookings.paymentStatus, "PAID")),
        stageCounts(db),
      ]);
      return {
        figures: [
          { label: "Bookings done", value: done!.n },
          { label: "Bookings paid", value: paid!.n },
          { label: "Organisations in a pilot", value: stages.PILOT },
          { label: "Organisations that pay", value: stages.CUSTOMER },
        ],
        ways: [{ name: "Paying inside the site", on: false, missing: "Every booking is settled with the person directly." }],
        links: [{ title: "Organisations", body: "Where a pilot becomes a customer.", href: "organisations" }],
      };
    },
    own: {
      numbers: async () => <Numbers report={await usage(db).catch(() => null)} base={MANAGE} who={false} Link={Link} />,
      organisations: () => <OrganisationsScreen />,
      operations: () => <OperationsScreen params={query} />,
      results: () => <ResultsScreen />,
    },
  });
  return page ?? notFound();
}
