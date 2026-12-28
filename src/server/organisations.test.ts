import { beforeAll, describe, expect, it, vi } from "vitest";
import { ORG_KEPT_DAYS } from "@/config/organisations";
import { organisationRequestInput } from "@/domain/organisations";
import { eq } from "drizzle-orm";
import { createTestDb } from "@/test/db";
import { organisationForecasts } from "@/db/schema";
import type { Db } from "@/db/types";
import { inboxItems, organisationOf, workProviders } from "./manage-work";
import { addCount, addForecast, getOrganisation, listOrganisations, purgeOldRequests, removeCount, replyDraft, replyToOrganisation, saveRequest, setClosed, setStage } from "./organisations";
import { median, ownResults } from "./results";
import { usage } from "./usage";

const ASKED = { kind: "ward", name: "Ward 4", person: "Kim", email: "kim@example.test", message: "", locale: "de", today: ["cameras", "made-up", "cameras"], wanted: ["ownNumbers"], howOften: "daily" };
const request = (over = {}) => organisationRequestInput.parse({ ...ASKED, ...over });
const ENV = { RESEND_API_KEY: "re_test", AUTH_URL: "https://skif.example", RESEND_FROM: "Skif <hello@skif.example>" };

/** Starting a database is the slow part, so the tests of a group share one. */
let db: Db;
const freshDb = async () => {
  db = await createTestDb();
};

describe("a request for a pilot", () => {
  beforeAll(freshDb);

  it("keeps only measures that exist, once, and refuses a broken address", () => {
    expect(request().today).toEqual(["cameras"]);
    expect(organisationRequestInput.safeParse({ ...ASKED, email: "nobody" }).success).toBe(false);
    expect(organisationRequestInput.safeParse({ ...ASKED, name: "  " }).success).toBe(false);
    expect(request({ howOften: "sometimes" }).howOften).toBeUndefined();
  });

  it("waits in the Inbox with a reply in their language", async () => {
    const id = await saveRequest(db, request());
    const [item] = await inboxItems(db);
    expect(organisationOf(item!.id)).toBe(id);
    expect(item!.draft).toContain("Das Team sieht seine eigenen Zahlen");
    expect(item!.draft).toContain("Kim");
    const work = (await Promise.all(workProviders(db).map((provider) => provider()))).flat();
    expect(work.map((action) => action.title).join()).toContain("Ward 4");
  });

  it("is closed by the reply only when the mail went", async () => {
    const id = await saveRequest(db, request());
    const fails = vi.fn(async () => ({ sent: false, error: "down" }) as never);
    expect(await replyToOrganisation(db, id, "Hello", { send: fails, env: ENV })).toBe(false);
    expect((await getOrganisation(db, id))!.organisation.closedAt).toBeNull();

    const sends = vi.fn(async (_mail: { to: string | string[]; text?: string }) => ({ sent: true, id: "1" }) as never);
    expect(await replyToOrganisation(db, id, " ", { send: sends, env: ENV })).toBe(false);
    expect(await replyToOrganisation(db, id, "Hello", { send: sends, env: ENV })).toBe(true);
    expect(sends.mock.calls[0]![0]).toMatchObject({ to: "kim@example.test", text: "Hello" });
    const { organisation } = (await getOrganisation(db, id))!;
    expect(organisation).toMatchObject({ reply: "Hello", stage: "TALKING" });
    expect(organisation.closedAt).not.toBeNull();
  });

  it("goes a year after it was closed, unless it became a pilot", async () => {
    const gone = await saveRequest(db, request());
    const pilot = await saveRequest(db, request({ name: "Pilot" }));
    const open = await saveRequest(db, request({ name: "Open" }));
    await setClosed(db, gone, true);
    await setClosed(db, pilot, true);
    await setStage(db, pilot, { stage: "PILOT", note: "" });
    await purgeOldRequests(db, new Date(Date.now() + (ORG_KEPT_DAYS - 1) * 86_400_000));
    const kept = async () => new Set((await listOrganisations(db)).map((o) => o.id));
    expect([...(await kept())]).toEqual(expect.arrayContaining([gone, pilot, open]));
    await purgeOldRequests(db, new Date(Date.now() + (ORG_KEPT_DAYS + 1) * 86_400_000));
    const left = await kept();
    expect([left.has(gone), left.has(pilot), left.has(open)]).toEqual([false, true, true]);
  });

  it("writes a reply in every language without a hole in it", async () => {
    for (const locale of ["en", "de", "fr", "it"]) {
      const id = await saveRequest(db, request({ locale }));
      const draft = replyDraft((await getOrganisation(db, id))!.organisation);
      expect(draft, locale).not.toMatch(/undefined|\{|\}/);
    }
  });
});

describe("how we measure ourselves", () => {
  beforeAll(freshDb);

  it("says nothing is known rather than nought", async () => {
    for (const r of await ownResults(db)) expect(r.n, r.key).toBeNull();
  });

  it("judges a forecast only when it was written down before", async () => {
    const id = await saveRequest(db, request());
    const later = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    await addCount(db, id, { number: "hurt", from: "2026-01-01", to: "2026-06-30", value: 400, countedBy: "them" });
    await addCount(db, id, { number: "hurt", from: later, to: "2027-06-30", value: 200, countedBy: "independent" });
    await db.insert(organisationForecasts).values({ organisationId: id, measure: "ownNumbers", number: "hurt", low: -60, high: -30, startsOn: "2026-07-01" });
    const read = async () => Object.fromEntries((await ownResults(db)).map((r) => [r.key, r]));
    // Written today for a start long past: not a forecast.
    expect((await read()).forecast).toMatchObject({ n: null, of: 0 });
    await addForecast(db, id, { measure: "calmTeam", number: "hurt", low: -60, high: -30, startsOn: later });
    expect((await read()).forecast).toMatchObject({ n: 1, of: 1 });
  });

  it("lets a forecast be changed until its measure starts, and never after", async () => {
    const id = await saveRequest(db, request());
    const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
    const say = (low: number, startsOn: string) => addForecast(db, id, { measure: "calmTeam", number: "hurt", low, high: 0, startsOn });
    const said = async () => (await getOrganisation(db, id))!.forecasts.map((f) => f.low);
    expect(await say(-10, inDays(-1))).toBe("STARTED");
    expect(await said()).toEqual([]);
    expect(await say(-10, inDays(7))).toBe("SAID");
    expect(await say(-20, inDays(8))).toBe("SAID");
    expect(await said()).toEqual([-20]);
    await db.update(organisationForecasts).set({ startsOn: inDays(-1) }).where(eq(organisationForecasts.organisationId, id));
    expect(await say(-90, inDays(9))).toBe("FIXED");
    expect(await said()).toEqual([-20]);
  });

  it("takes a wrong count back only at its own organisation", async () => {
    const [a, b] = [await saveRequest(db, request()), await saveRequest(db, request())];
    await addCount(db, a, { number: "hurt", from: "2026-01-01", to: "2026-01-31", value: 3, countedBy: "us" });
    const count = (await getOrganisation(db, a))!.counts[0]!;
    await removeCount(db, b, count.id);
    expect((await getOrganisation(db, a))!.counts).toHaveLength(1);
    await removeCount(db, a, count.id);
    expect((await getOrganisation(db, a))!.counts).toHaveLength(0);
  });

  it("finds the middle", () => {
    expect(median([])).toBeNull();
    expect(median([9, 1, 5])).toBe(5);
    expect(median([1, 3])).toBe(2);
  });

  it("counts who uses the product without a name", async () => {
    const report = await usage(db);
    expect(JSON.stringify(report)).not.toContain("@");
  });
});
