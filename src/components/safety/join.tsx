"use client";

import { useState } from "react";
import { ACTION } from "@/components/site/shell";
import type { SafetyWords } from "@/config/text/safety";

type State = "idle" | "busy" | "done" | "unsupported" | "denied" | "gone";

/** The contact's one button: allow the notification. */
export function Join({ w, pushKey }: { w: SafetyWords["join"]; pushKey: string | null }) {
  const [state, setState] = useState<State>(pushKey ? "idle" : "gone");
  const join = async () => {
    const invite = window.location.hash.slice(1);
    if (!invite || !pushKey) return setState("gone");
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || typeof Notification === "undefined") return setState("unsupported");
    setState("busy");
    if ((await Notification.requestPermission()) !== "granted") return setState("denied");
    try {
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pushKey });
      const res = await fetch("/api/checkin/join", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ invite, subscription: subscription.toJSON() }),
      });
      setState(res.ok ? "done" : "gone");
    } catch {
      setState("unsupported");
    }
  };
  if (state === "idle" || state === "busy") {
    return (
      <button type="button" className={`${ACTION.primary} disabled:opacity-60`} disabled={state === "busy"} onClick={() => void join()}>
        {w.button}
      </button>
    );
  }
  return (
    <p role="status" className="text-lg text-fg-primary">
      {w[state]}
    </p>
  );
}
