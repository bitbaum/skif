import type { ReplyFieldProps } from "@bitbaum/adminkit/react";
import { TextArea } from "./text-area";

/** The reply on an Inbox item, with the microphone the team has everywhere. */
export function ReplyField({ name, defaultValue, label }: ReplyFieldProps) {
  return <TextArea label={label} name={name} defaultValue={defaultValue} rows={12} required speak />;
}
