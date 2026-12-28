import "server-only";
import { createManagers, type Run } from "@bitbaum/accountkit/auth/managers";
import { sql } from "drizzle-orm";
import type { Db } from "@/db/types";

/**
 * Who runs Skif: the role on the account, by accountkit's rules (fleet
 * AGENTS.md, "The back office"). The first one gets in by the mailed link
 * (./ops-access.ts); everybody after that is invited on the People screen.
 */

/** accountkit's statements ("$1", "$2") on Skif's own connection. */
export function runOn(db: Db): Run {
  return async (text, params) => {
    const parts = text.split(/\$(\d+)/).map((part, i) => (i % 2 ? sql`${sql.param(params[Number(part) - 1])}` : sql.raw(part)));
    const result = (await db.execute(sql.join(parts))) as unknown as { rows: Record<string, unknown>[] };
    return result.rows;
  };
}

export const managersOn = (db: Db) => createManagers({ run: runOn(db) });
