"use client";

import { useEffect } from "react";

/** Once opened, this page and what it needs to draw are kept for later. */
export function KeepOffline() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("caches" in window)) return;
    void (async () => {
      await navigator.serviceWorker.register("/sw.js");
      const assets = performance
        .getEntriesByType("resource")
        .map((e) => new URL(e.name))
        .filter((u) => u.origin === location.origin && u.pathname.startsWith("/_next/static/"))
        .map((u) => u.href);
      const cache = await caches.open("skif-brochure");
      await cache.addAll([location.pathname, ...assets]);
    })().catch(() => {});
  }, []);
  return null;
}
