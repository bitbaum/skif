"use client";

import { useActionState } from "react";
import { OPS_ACCESS_PAGE } from "@/config/ops-alerts";
import { buttonClass, Card } from "./ui";

export type OpsLinkState = { sent: true } | { error: string } | null;

/** "/manage/complaints/<id>" → what the reader was on their way to. */
export function waitingFor(path: string): string | null {
  const [, , kind, id] = path.split(/[/?#]/);
  const { waiting, waitingRest } = OPS_ACCESS_PAGE;
  return id && kind && kind in waiting ? `${waiting[kind as keyof typeof waiting]} ${waitingRest}` : null;
}

/** The team's way in, on the page an account without access sees. */
export function OpsAccessRequest({
  action,
  path,
}: {
  action: (state: OpsLinkState, form: FormData) => Promise<OpsLinkState>;
  path: string;
}) {
  const [state, submit, pending] = useActionState(action, null);
  const { ask, sent } = OPS_ACCESS_PAGE;
  const done = state !== null && "sent" in state;
  const waiting = waitingFor(path);
  return (
    <div lang="en" aria-live="polite">
      <Card title={done ? sent.title : ask.title}>
        {done ? (
          <p className="leading-relaxed text-fg-secondary">{sent.body}</p>
        ) : (
          <form action={submit} className="space-y-5">
            <ol className="list-decimal space-y-2 pl-5 leading-relaxed text-fg-secondary">
              {ask.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <input type="hidden" name="path" value={path} />
            <button type="submit" disabled={pending} className={buttonClass.primary}>
              {ask.action}
            </button>
            {state && "error" in state && (
              <p role="alert" className="text-sm text-danger">
                {state.error}
              </p>
            )}
          </form>
        )}
        {waiting && <p className="mt-4 text-sm text-muted">{waiting}</p>}
      </Card>
    </div>
  );
}
