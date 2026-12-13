/* Skif's service worker: check-in notifications (the reminder on the person's
 * own phone, the warning a contact receives), and the after-a-theft brochure
 * offline. It stores nothing itself; the brochure page fills the cache. */
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data.json();
  } catch {
    /* show the fallback */
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Skif", {
      body: data.body || "",
      tag: "skif-checkin",
      requireInteraction: true,
      data: { url: data.url || "/for-a-friend" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data?.url || "/emergency"));
});

/* Network first; the cache answers only when the network does not. */
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (!url.pathname.endsWith("/act/after-a-theft/brochure") && !url.pathname.startsWith("/_next/static/")) return;
  event.respondWith(fetch(event.request).catch(async () => (await caches.match(event.request)) || Response.error()));
});
