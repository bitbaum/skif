"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import { ACTION } from "@/components/site/shell";
import { share, useCanShare } from "@/components/safety/send-actions";

/** Sends one invitation through the person's own apps, or copies its link.
 * Skif sends nothing itself, and is not told who it is for. */
export function InviteSend({ path, text }: { path: string; text: string }) {
  const canShare = useCanShare();
  const [copied, setCopied] = useState(false);
  const message = () => `${text} ${window.location.origin}${path}`;
  return (
    <div className="flex flex-wrap gap-2">
      {canShare && (
        <button type="button" className={`${ACTION.primary} gap-2`} onClick={() => share(message())}>
          <Share2 aria-hidden className="size-4" /> Send
        </button>
      )}
      <button
        type="button"
        className={`${ACTION.secondary} gap-2`}
        onClick={() =>
          navigator.clipboard?.writeText(message()).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
