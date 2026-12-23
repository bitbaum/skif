import "server-only";
import { CHECKIN_TICK_MS } from "@/config/checkin";
import { getDb } from "@/db/client";
import { runCheckins } from "./checkin";
import { sendPush } from "./push";

/** Runs `pass` every half minute, never two at once. */
export function every(pass: () => Promise<void>, ms = CHECKIN_TICK_MS) {
  let running = false;
  const timer = setInterval(() => {
    if (running) return;
    running = true;
    pass()
      .catch((error: unknown) => console.warn("[checkin]", error instanceof Error ? error.message : "failed"))
      .finally(() => {
        running = false;
      });
  }, ms);
  timer.unref?.();
  return timer;
}

/** Started once per server (src/instrumentation.ts). It runs with the channel
 * off too, so records made while it was on are still deleted on time. */
export function startCheckinTicker() {
  if (!process.env.DATABASE_URL) return;
  every(() => runCheckins(getDb(), (to, payload) => sendPush(to, payload), new Date()));
}
