/** Limits of the server check-in channel (SKIF_FEATURE_CHECKIN_PUSH). */
export const CHECKIN_MAX_AHEAD_MS = 24 * 60 * 60 * 1000;
export const CHECKIN_MAX_CONTACTS = 5;
/** A fired check-in is deleted this long after it fired. */
export const CHECKIN_KEEP_AFTER_FIRE_MS = 24 * 60 * 60 * 1000;
/** How often the server looks for check-ins that ran out. */
export const CHECKIN_TICK_MS = 30 * 1000;
/** A warning that reached nobody is retried for this long. */
export const CHECKIN_RETRY_MS = 60 * 60 * 1000;

/** The browser makers' push services. The server posts to a subscription's
 * endpoint, so anything else would let a stranger aim its requests. */
export const PUSH_HOSTS = ["fcm.googleapis.com", "updates.push.services.mozilla.com"] as const;
export const PUSH_HOST_SUFFIXES = [".push.apple.com", ".notify.windows.com"] as const;
