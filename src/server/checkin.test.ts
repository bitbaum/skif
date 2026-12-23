import { afterEach, describe, expect, it, vi } from "vitest";
import { CHECKIN_TICK_MS } from "@/config/checkin";
import { checkins, checkinSubscriptions } from "@/db/schema";
import { createTestDb } from "@/test/db";
import { cancelCheckin, contactCount, createCheckin, joinCheckin, joining, newCheckin, runCheckins, type Send } from "./checkin";
import { every } from "./checkin-ticker";
import { isPushEndpoint, pushPublicKey } from "./push";

const start = new Date("2026-12-13T20:00:00Z");
const after = (ms: number) => new Date(start.getTime() + ms);
const MINUTE = 60_000;
const subscription = { endpoint: "https://fcm.googleapis.com/fcm/send/abc", keys: { p256dh: "k", auth: "a" } };

async function armed() {
  const db = await createTestDb();
  const input = newCheckin(start).parse({ deadline: after(10 * MINUTE).toISOString(), place: { lat: 47.37, lon: 8.54 } });
  const made = await createCheckin(db, input);
  expect(await joinCheckin(db, joining.parse({ invite: made.invite, subscription }))).toBe(true);
  return { db, ...made };
}

describe("the server check-in", () => {
  afterEach(() => vi.useRealTimers());

  it("warns the contacts within two minutes of the deadline, once", async () => {
    const { db } = await armed();
    const send = vi.fn<Send>(async () => "sent");
    await runCheckins(db, send, after(9 * MINUTE));
    expect(send).not.toHaveBeenCalled();
    expect(CHECKIN_TICK_MS).toBeLessThan(2 * MINUTE);
    await runCheckins(db, send, after(10 * MINUTE + CHECKIN_TICK_MS));
    await runCheckins(db, send, after(10 * MINUTE + 2 * CHECKIN_TICK_MS));
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][1]).toContain("openstreetmap");
  });

  it("looks again on every tick of the clock", () => {
    vi.useFakeTimers();
    const pass = vi.fn(async () => {});
    clearInterval(every(() => pass()));
    const timer = every(pass);
    vi.advanceTimersByTime(CHECKIN_TICK_MS);
    expect(pass).toHaveBeenCalledTimes(1);
    clearInterval(timer);
  });

  it("deletes everything on check-in, and only with the secret", async () => {
    const { db, id, secret } = await armed();
    expect(await contactCount(db, id, "wrong")).toBeNull();
    expect(await contactCount(db, id, secret)).toBe(1);
    expect(await cancelCheckin(db, id, "wrong")).toBe(false);
    expect(await cancelCheckin(db, id, secret)).toBe(true);
    expect(await db.select().from(checkins)).toEqual([]);
    expect(await db.select().from(checkinSubscriptions)).toEqual([]);
  });

  it("deletes everything 24 hours after the warning", async () => {
    const { db } = await armed();
    await runCheckins(db, async () => "sent", after(11 * MINUTE));
    await runCheckins(db, async () => "sent", after(11 * MINUTE + 24 * 60 * MINUTE - MINUTE));
    expect(await db.select().from(checkins)).toHaveLength(1);
    await runCheckins(db, async () => "sent", after(11 * MINUTE + 24 * 60 * MINUTE + MINUTE));
    expect(await db.select().from(checkins)).toEqual([]);
    expect(await db.select().from(checkinSubscriptions)).toEqual([]);
  });

  it("retries a warning that reached nobody", async () => {
    const { db } = await armed();
    const send = vi.fn<Send>(async () => "failed");
    await runCheckins(db, send, after(11 * MINUTE));
    await runCheckins(db, send, after(12 * MINUTE));
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("posts only to the browser makers' push services, and is off by default", () => {
    expect(isPushEndpoint(subscription.endpoint)).toBe(true);
    expect(isPushEndpoint("https://web.push.apple.com/x")).toBe(true);
    for (const bad of ["http://fcm.googleapis.com/x", "https://127.0.0.1/x", "https://fcm.googleapis.com.evil.example/x", "nonsense"]) expect(isPushEndpoint(bad), bad).toBe(false);
    expect(pushPublicKey({ VAPID_PUBLIC_KEY: "p", VAPID_PRIVATE_KEY: "s", VAPID_SUBJECT: "mailto:a@example.org" })).toBeNull();
  });
});
