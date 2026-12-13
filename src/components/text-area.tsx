"use client";

import type { ReactNode } from "react";
import { DictationField } from "@bitbaum/chatkit/react";
import "@bitbaum/chatkit/styles.css";

/**
 * Skif's text area: chatkit's `DictationField`, the fleet's one box for
 * words (16px text, the package's frame, the paperclip and microphone when
 * on). Server forms stay server forms: `name` + `defaultValue` post with the
 * native form (uncontrolled); `value` + `onChange` make it controlled.
 *
 * `speak` turns the microphone on. Off by default, and on in two places: what
 * a person says about themselves on the Protector application (README, "AI
 * form assistance"), and the person's own account of a theft in the
 * after-a-theft kit. The audio goes to a transcription vendor when they tap
 * the microphone and is not kept; nothing else leaves. Server leg first,
 * never remembered on the device, through Skif's own signed-in route.
 */
export function TextArea({
  label,
  hint,
  name,
  defaultValue,
  value,
  onChange,
  rows = 4,
  maxLength,
  required,
  placeholder,
  speak = false,
}: {
  /** The field's own label and hint (not a wrapping `Field`: its <label>
   * would turn a tap on the words into a press on the recording's buttons). */
  label: ReactNode;
  hint?: ReactNode;
  name?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (event: { target: { value: string } }) => void;
  rows?: number;
  maxLength?: number;
  required?: boolean;
  placeholder?: string;
  speak?: boolean;
}) {
  return (
    <DictationField
      label={<span className="text-sm font-medium">{label}</span>}
      hint={hint && <span className="block text-sm text-muted">{hint}</span>}
      name={name}
      defaultValue={defaultValue}
      value={value}
      onChange={onChange}
      rows={rows}
      maxLength={maxLength}
      required={required}
      placeholder={placeholder}
      voice={speak ? { transcribeUrl: "/api/ai/transcribe", prefer: "server", rememberKey: null } : false}
    />
  );
}
