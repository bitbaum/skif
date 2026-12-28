import "server-only";
import { accountUsage } from "@bitbaum/accountkit/auth/usage";
import { usageReport, type UsageReport } from "@bitbaum/adminkit/numbers";
import type { Db } from "@/db/types";
import { runOn } from "./managers";

/**
 * How many people use Skif and for what, from rows it keeps anyway; nothing
 * is tracked for it. Counts only: names and addresses are never read
 * (`who: false`), because somebody who asks for safety has not agreed to be
 * on a list.
 *
 * Skif's rows carry the person's `actorId`: the OrangeCat `sub` for whoever
 * came that way first, the account's own id for everybody else. The first
 * line turns either back into the account.
 */
const ACTS = `
  with acts as (
    select customer_sub as actor, created_at as at, 'Made a safety plan' as what from assessments
    union all select customer_sub, created_at, 'Asked for a Protector' from bookings
    union all select owner_sub, created_at, 'Kept a case file' from case_files
    union all select sub, updated_at, 'Said whether a step helped' from step_outcomes
  )
  select coalesce(a.user_id, acts.actor) as actor,
         to_char(acts.at at time zone 'Europe/Zurich', 'YYYY-MM-DD') as day,
         acts.what, count(*)::int as times
    from acts
    left join accounts a on a.provider_id = 'orangecat' and a.account_id = acts.actor
   group by 1, 2, 3`;

export async function usage(db: Db, now = new Date()): Promise<UsageReport> {
  const run = runOn(db);
  const [accounts, acts] = await Promise.all([accountUsage(run, { who: false }), run(ACTS, [])]);
  const use = acts.map((r) => ({ actor: String(r.actor), day: String(r.day), what: String(r.what), times: Number(r.times) }));
  return usageReport({ ...accounts, use }, now);
}
