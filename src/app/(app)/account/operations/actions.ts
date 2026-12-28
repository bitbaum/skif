"use server";

import { returnPath } from "@bitbaum/accountkit/orangecat";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { OpsLinkState } from "@/components/ops-access";
import { OPS_ACCESS_PAGE } from "@/config/ops-alerts";
import { getDb } from "@/db/client";
import { mailOpsLink, openOps, OPS_LINK_PAGE } from "@/server/ops-access";
import { checkRateLimit } from "@/server/rate-limit";

export async function askForOpsAction(_: OpsLinkState, form: FormData): Promise<OpsLinkState> {
  const session = await auth();
  if (!session) redirect("/signin?from=/manage/operations");
  const allowed = await checkRateLimit("OPS_LINK", session.user.id);
  if (!allowed.success) return { error: allowed.error };
  const path = returnPath(String(form.get("path") ?? ""), "/manage/operations");
  const sent = await mailOpsLink({ accountId: session.user.accountId, path }).catch(() => false);
  return sent ? { sent: true } : { error: OPS_ACCESS_PAGE.notSent };
}

export async function openOpsAction(form: FormData): Promise<void> {
  const token = String(form.get("t") ?? "");
  const session = await auth();
  const path = session && (await openOps(getDb(), token, session.user.accountId));
  redirect(path || OPS_LINK_PAGE);
}
