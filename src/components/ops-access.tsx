"use client";

import { useActionState } from "react";
import { OPS_ACCESS_PAGE } from "@/config/ops-alerts";
import { buttonClass } from "./ui";

export type OpsLinkState = { sent: true } | { error: string } | null;

/** Under "Operations is only for the people who run this service": the way in
 * for the one reader it is wrong about. */
export function OpsAccessRequest({
  action,
  path,
}: {
  action: (state: OpsLinkState, form: FormData) => Promise<OpsLinkState>;
  path: string;
}) {
  const [state, submit, pending] = useActionState(action, null);
  const sent = state !== null && "sent" in state;
  const words = sent ? OPS_ACCESS_PAGE.sent : OPS_ACCESS_PAGE.ask;
  return (
    <section lang="en" className="mt-12 max-w-prose border-t border-subtle pt-8" aria-live="polite">
      <h2 className="font-heading text-xl font-semibold text-fg-primary">{words.title}</h2>
      <p className="mt-2 leading-relaxed text-fg-secondary">{words.body}</p>
      {!sent && (
        <form action={submit} className="mt-4">
          <input type="hidden" name="path" value={path} />
          <button type="submit" disabled={pending} className={buttonClass.secondary}>
            {OPS_ACCESS_PAGE.ask.action}
          </button>
          {state && "error" in state && (
            <p role="alert" className="mt-3 text-sm text-danger">
              {state.error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
