import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createManagers } from "@bitbaum/accountkit/auth/managers";
import { returnPath } from "@bitbaum/accountkit/orangecat";
import { conventionalFrom, fromAddress, renderMail, sendMail } from "@bitbaum/mail-kit";
import { sql } from "drizzle-orm";
import { MAIL_LOOK } from "@/config/mail-look";
import { OPS_ACCESS_MAIL, OPS_ALERT_SENDER_NAME, PUBLIC_ORIGIN_DEFAULT } from "@/config/ops-alerts";
import type { Db } from "@/db/types";
import { parseOpsRecipients } from "@/domain/ops-alerts";
import { opsMailStatus } from "./ops-alerts";

/**
 * Operations for the people the alerts go to, with no change on the server.
 *
 * WHY. Whoever runs the service opens an alert and signs in the way they
 * always do. Through OrangeCat that account has no address of its own, so
 * nothing could tell it belongs to the person who got the alert, and the page
 * said "only for the people who run this service" to exactly that person.
 *
 * HOW. The account asks; a link goes to SKIF_OPS_EMAIL, never to an address
 * anyone typed; opening it WHILE SIGNED IN TO THE SAME ACCOUNT, and pressing
 * the button there, gives that account Operations. It takes the mailbox and
 * the account together: a stranger who asks cannot be let in by the owner
 * opening the mail, because the owner is signed in as somebody else. Opening
 * the page alone changes nothing (mail programs open links by themselves).
 */
export const OPS_LINK_TTL_MS = 20 * 60_000;
export const OPS_LINK_PAGE = "/account/operations";

type Env = Record<string, string | undefined>;
type Request = { accountId: string; path: string };

const secretOf = (env: Env) => env.BETTER_AUTH_SECRET || env.AUTH_SECRET || "";
const sign = (payload: string, secret: string) =>
  createHmac("sha256", `${secret}:skif-ops-link`).update(payload).digest("base64url");

export function opsLinkToken({ accountId, path }: Request, env: Env = process.env, now = Date.now()): string {
  const secret = secretOf(env);
  if (!secret) throw new Error("no session secret to sign with");
  const payload = Buffer.from(JSON.stringify({ a: accountId, p: path, e: now + OPS_LINK_TTL_MS })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

/** The request a genuine, unexpired link carries; null for anything else. */
export function readOpsLink(token: string | undefined, env: Env = process.env, now = Date.now()): Request | null {
  const secret = secretOf(env);
  const [payload, mac, rest] = (token ?? "").split(".");
  if (!secret || !payload || !mac || rest !== undefined) return null;
  const want = Buffer.from(sign(payload, secret));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  const { a, p, e } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { a: string; p: string; e: number };
  return now > e ? null : { accountId: a, path: returnPath(p, "/ops") };
}

/** Mail the link to everyone who gets the alerts. */
export async function mailOpsLink(
  request: Request,
  { env = process.env, send = sendMail }: { env?: Env; send?: typeof sendMail } = {},
): Promise<boolean> {
  if (opsMailStatus(env) === "unconfigured") return false;
  const url = new URL(OPS_LINK_PAGE, new URL(env.AUTH_URL || PUBLIC_ORIGIN_DEFAULT).origin);
  url.searchParams.set("t", opsLinkToken(request, env));
  const mail = renderMail(MAIL_LOOK, {
    lang: "en",
    preheader: OPS_ACCESS_MAIL.lead,
    heading: OPS_ACCESS_MAIL.heading,
    blocks: [
      { type: "paragraph", text: OPS_ACCESS_MAIL.lead },
      { type: "button", label: OPS_ACCESS_MAIL.action, url: url.href },
      { type: "note", text: OPS_ACCESS_MAIL.note },
    ],
    footer: { reason: OPS_ACCESS_MAIL.reason, unsubscribe: null },
  });
  const result = await send(
    {
      to: parseOpsRecipients(env.SKIF_OPS_EMAIL),
      subject: OPS_ACCESS_MAIL.subject,
      ...mail,
      from: fromAddress(env) ?? conventionalFrom(OPS_ALERT_SENDER_NAME),
    },
    { env },
  );
  return result.sent;
}

function managers(db: Db) {
  return createManagers({
    run: async (text, params) => {
      const parts = text.split(/\$(\d+)/).map((part, i) => (i % 2 ? sql`${sql.param(params[Number(part) - 1])}` : sql.raw(part)));
      const result = (await db.execute(sql.join(parts))) as unknown as { rows: Record<string, unknown>[] };
      return result.rows;
    },
  });
}

/** Give Operations to the account that asked, if it is the one now signed in.
 * Returns the page it was asked from, or null when the link is not theirs. */
export async function openOps(
  db: Db,
  token: string | undefined,
  signedInAs: string,
  env: Env = process.env,
): Promise<string | null> {
  const request = readOpsLink(token, env);
  if (!request || request.accountId !== signedInAs) return null;
  await managers(db).makeAdmin(signedInAs, signedInAs);
  return request.path;
}
