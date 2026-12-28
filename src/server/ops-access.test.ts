import type { MailMessage, SendResult } from "@bitbaum/mail-kit";
import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import { adminEvents, user as users } from "@/db/schema";
import type { Db } from "@/db/types";
import { createTestDb } from "@/test/db";
import { mailOpsLink, openOps, OPS_LINK_TTL_MS, opsLinkToken, readOpsLink } from "./ops-access";

const ENV = {
  BETTER_AUTH_SECRET: "s".repeat(48),
  RESEND_API_KEY: "re_live_key",
  SKIF_OPS_EMAIL: "ops@skif.ch",
  AUTH_URL: "https://skif.example.org",
};
const ASKED = { accountId: "acc-1", path: "/manage/complaints/27553a56" };

async function person(db: Db, id: string) {
  await db.insert(users).values({ id, name: id, email: `${id}@orangecat.invalid` });
}
const roleOf = async (db: Db, id: string) => (await db.select().from(users).where(eq(users.id, id)))[0]!.role;

describe("the Operations link", () => {
  it("is mailed to the alert address only, and opens the page it was asked from", async () => {
    const db = await createTestDb();
    await person(db, "acc-1");
    const send = vi.fn<(m: MailMessage) => Promise<SendResult>>(async () => ({ sent: true, id: "m" }));
    expect(await mailOpsLink(ASKED, { env: ENV, send })).toBe(true);
    const mail = send.mock.calls[0]![0];
    expect(mail.to).toEqual(["ops@skif.ch"]);
    const url = new URL(mail.text!.match(/https:\S+operations\?\S+/)![0]);
    expect(url.origin + url.pathname).toBe("https://skif.example.org/account/operations");

    const token = url.searchParams.get("t")!;
    expect(await roleOf(db, "acc-1")).toBe("customer");
    expect(await openOps(db, token, "acc-1", ENV)).toBe(ASKED.path);
    expect(await roleOf(db, "acc-1")).toBe("admin");
    expect(await db.select().from(adminEvents)).toMatchObject([{ actor: "acc-1", target: "acc-1" }]);
  });

  it("does nothing for another account, the owner's own included", async () => {
    const db = await createTestDb();
    await person(db, "stranger");
    await person(db, "owner");
    const token = opsLinkToken({ accountId: "stranger", path: "/manage/operations" }, ENV);
    expect(await openOps(db, token, "owner", ENV)).toBeNull();
    expect(await roleOf(db, "stranger")).toBe("customer");
    expect(await roleOf(db, "owner")).toBe("customer");
  });

  it("refuses a link that is old, changed, or signed with another secret", () => {
    const now = Date.now();
    const token = opsLinkToken(ASKED, ENV, now);
    expect(readOpsLink(token, ENV, now)).toEqual(ASKED);
    expect(readOpsLink(token, ENV, now + OPS_LINK_TTL_MS + 1)).toBeNull();
    const forged = Buffer.from(JSON.stringify({ a: "acc-2", p: "/manage/operations", e: now + 1000 })).toString("base64url");
    expect(readOpsLink(`${forged}.${token.split(".")[1]}`, ENV, now)).toBeNull();
    expect(readOpsLink(token, { ...ENV, BETTER_AUTH_SECRET: "t".repeat(48) }, now)).toBeNull();
    expect(readOpsLink(token, {}, now)).toBeNull();
    for (const bad of [undefined, "", "x", "x.y", `${token}.z`]) expect(readOpsLink(bad, ENV, now)).toBeNull();
  });

  it("never leads off the site", () => {
    expect(readOpsLink(opsLinkToken({ accountId: "a", path: "//evil.example" }, ENV), ENV)?.path).toBe("/manage/operations");
  });

  it("says so when mail is not set up", async () => {
    expect(await mailOpsLink(ASKED, { env: { ...ENV, SKIF_OPS_EMAIL: "" }, send: vi.fn() })).toBe(false);
  });
});
