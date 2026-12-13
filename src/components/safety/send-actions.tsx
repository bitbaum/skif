"use client";

import { Check, Copy, MessageSquareText, Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { ACTION } from "@/components/site/shell";
import type { SafetyWords } from "@/config/text/safety";
import { channelLink } from "@/lib/alert/compose";
import type { Contact } from "@/lib/alert/records";

const never = () => () => {};

export function useCanShare(): boolean {
  return useSyncExternalStore(never, () => typeof navigator.share === "function", () => false);
}

/** Opens the phone's share sheet. `onOpened` runs unless the browser refused
 * to open it (it needs a fresh tap). */
export function share(text: string, onOpened?: () => void) {
  navigator.share({ text }).then(
    () => onOpened?.(),
    (error: unknown) => {
      if (error instanceof Error && error.name === "AbortError") onOpened?.();
    },
  );
}

/** The person's own apps, one button each. Nothing is sent by these: the app
 * opens with the text and the person presses send there. */
export function SendActions({
  w,
  text,
  contacts,
  onSent,
}: {
  w: SafetyWords["alert"];
  text: string;
  contacts: readonly Contact[];
  onSent?: (who?: string) => void;
}) {
  const canShare = useCanShare();
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard?.writeText(text).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {canShare ? (
          <button type="button" className={`${ACTION.primary} gap-2`} onClick={() => share(text, () => onSent?.())}>
            <Share2 aria-hidden className="size-4" /> {w.send}
          </button>
        ) : null}
        <button type="button" className={`${ACTION.secondary} gap-2`} onClick={copy}>
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />} {copied ? w.copied : w.copy}
        </button>
      </div>
      {contacts.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {contacts.map((c) => (
            <li key={c.id}>
              <a
                href={channelLink(c.channel, c.phone, text)}
                rel="noopener noreferrer"
                className={`${ACTION.secondary} gap-2`}
                onClick={() => {
                  if (c.channel === "signal") void copy();
                  onSent?.(c.name);
                }}
              >
                <MessageSquareText aria-hidden className="size-4" /> {w.to(c.name)} · {w.channel[c.channel]}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <a href={channelLink("sms", "", text)} className={`${ACTION.secondary} gap-2`} onClick={() => onSent?.()}>
          <MessageSquareText aria-hidden className="size-4" /> {w.channel.sms}
        </a>
      )}
      {contacts.some((c) => c.channel === "signal") ? <p className="text-sm text-fg-tertiary">{w.signalHint}</p> : null}
    </div>
  );
}
