/** The check-in as the phone keeps it. Pure. */
export type ServerCheckin = { id: string; secret: string; invite: string };
export type StoredCheckin = { deadline: string; server?: ServerCheckin };

export function parseCheckin(value: unknown): StoredCheckin | null {
  if (typeof value !== "object" || value === null) return null;
  const { deadline, server } = value as Partial<StoredCheckin>;
  if (typeof deadline !== "string" || Number.isNaN(Date.parse(deadline))) return null;
  return { deadline, ...(server && typeof server.id === "string" ? { server } : {}) };
}

/** "23:30" as the next such moment: today, or tomorrow once it has passed. */
export function nextTime(hhmm: string, now: Date): Date | null {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm);
  if (!m) return null;
  const at = new Date(now);
  at.setHours(Number(m[1]), Number(m[2]), 0, 0);
  if (at <= now) at.setDate(at.getDate() + 1);
  return at;
}
