"use client";

import { GPS_WAIT_MS } from "@/config/alert";
import type { Fix, Located } from "./compose";
import { parseFix } from "./records";
import { KEYS, readJson, writeJson } from "./store";

export function rememberFix(fix: Fix) {
  writeJson(KEYS.fix, fix);
}

/** A fresh position within a few seconds, else the last one saved on this
 * phone, else nothing. A late answer is still saved for next time. */
export function locate(waitMs = GPS_WAIT_MS): Promise<Located> {
  const saved = (): Located => {
    const fix = parseFix(readJson(KEYS.fix));
    return fix ? { fix, fresh: false } : null;
  };
  if (!("geolocation" in navigator)) return Promise.resolve(saved());
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(saved()), waitMs);
    const done = (located: Located) => {
      clearTimeout(timer);
      resolve(located);
    };
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const fix = { lat: p.coords.latitude, lon: p.coords.longitude, at: new Date().toISOString() };
        rememberFix(fix);
        done({ fix, fresh: true });
      },
      () => done(saved()),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  });
}
