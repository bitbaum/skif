import "server-only";
import { returnPath } from "@bitbaum/accountkit/orangecat";
import type { ManagerActor } from "@bitbaum/accountkit/auth/managers";
import { isStaff } from "@bitbaum/accountkit/auth/roles";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { authConfig } from "@/config/auth";
import { signInTo } from "@/config/site";
import { getDb } from "@/db/client";
import { REQUESTED_PATH_HEADER } from "@/i18n/requested-path";
import { managersOn } from "./managers";
import { getProtectorBySub, type Protector } from "./protectors";

export type Viewer = {
  sub: string;
  name: string;
  isOps: boolean;
  protector: Protector | null;
};

/** The signed-in person, or null. Operations: named in SKIF_OPS_SUBS, or an
 * account that opened the mailed Operations link (src/server/ops-access.ts).
 * Protector: a protectors row. */
export async function getViewer(): Promise<Viewer | null> {
  const session = await auth();
  const sub = session?.user?.id;
  if (!sub) return null;
  return {
    sub,
    name: session.user?.name ?? "",
    isOps: authConfig.opsSubs.has(sub) || isStaff(session.user.role),
    protector: await getProtectorBySub(getDb(), sub),
  };
}

/** Whether Loki's widget may load in the app for this person (src/config/feedback.ts). */
export function isLokiWatcher(sub: string): boolean {
  return authConfig.lokiWatchSubs.has(sub);
}

/** The page being asked for (src/proxy.ts), or "" outside the signed-in pages. */
export async function currentPath(): Promise<string> {
  return returnPath((await headers()).get(REQUESTED_PATH_HEADER) ?? undefined, "");
}

export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) {
    const path = await currentPath();
    redirect(path ? signInTo(path, "sign-in") : "/signin");
  }
  return viewer;
}

export async function requireOps(): Promise<Viewer> {
  const viewer = await requireViewer();
  if (!viewer.isOps) redirect("/");
  return viewer;
}

/** The signed-in person as somebody who runs Skif, or null. Read again in
 * every action. Somebody named in SKIF_OPS_SUBS without a role is staff. */
export async function caller(): Promise<ManagerActor | null> {
  const session = await auth();
  if (!session) return null;
  const { accountId, id, role } = session.user;
  const manager = await managersOn(getDb()).managerOf({ id: accountId, role });
  return manager ?? (authConfig.opsSubs.has(id) ? { userId: accountId, role: "staff" } : null);
}

export async function requireApprovedProtector(): Promise<Viewer & { protector: Protector }> {
  const viewer = await requireViewer();
  const { protector } = viewer;
  if (protector?.status !== "APPROVED") redirect("/protector");
  return { ...viewer, protector };
}
