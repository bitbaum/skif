import "server-only";
import webpush from "web-push";
import { PUSH_HOST_SUFFIXES, PUSH_HOSTS } from "@/config/checkin";
import { featureOn } from "@/config/features";

/** Web Push: free, through the browser maker's own service. */
export type Subscription = { endpoint: string; p256dh: string; auth: string };
/** "gone": the subscription no longer exists and should be forgotten. */
export type Sent = "sent" | "gone" | "failed";

type Env = Record<string, string | undefined>;

function vapid(env: Env) {
  const publicKey = env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = env.VAPID_PRIVATE_KEY?.trim();
  const subject = env.VAPID_SUBJECT?.trim();
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

/** The key a browser subscribes with; null while the channel is off. */
export function pushPublicKey(env: Env = process.env): string | null {
  return featureOn("checkinPush", env) ? (vapid(env)?.publicKey ?? null) : null;
}

export function isPushEndpoint(endpoint: string): boolean {
  try {
    const { protocol, hostname, port } = new URL(endpoint);
    if (protocol !== "https:" || port) return false;
    return (PUSH_HOSTS as readonly string[]).includes(hostname) || PUSH_HOST_SUFFIXES.some((s) => hostname.endsWith(s));
  } catch {
    return false;
  }
}

export async function sendPush(to: Subscription, payload: string, env: Env = process.env): Promise<Sent> {
  const vapidDetails = vapid(env);
  if (!vapidDetails) return "failed";
  try {
    await webpush.sendNotification({ endpoint: to.endpoint, keys: { p256dh: to.p256dh, auth: to.auth } }, payload, {
      vapidDetails,
      TTL: 24 * 60 * 60,
      urgency: "high",
      timeout: 10_000,
    });
    return "sent";
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode;
    if (status === 404 || status === 410) return "gone";
    console.warn("[checkin] push failed", status ?? "no status");
    return "failed";
  }
}
