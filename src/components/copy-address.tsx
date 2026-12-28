"use client";

import { useState } from "react";
import { buttonClass } from "./ui";

/** Copies the address of the page it is on. */
export function CopyAddress({ label, done }: { label: string; done: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={buttonClass.secondary}
      onClick={() => {
        void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true), () => undefined);
      }}
    >
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
