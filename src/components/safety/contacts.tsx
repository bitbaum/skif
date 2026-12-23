"use client";

import { useState } from "react";
import { ACTION, PANEL } from "@/components/site/shell";
import { MAX_CONTACTS } from "@/config/alert";
import type { SafetyWords } from "@/config/text/safety";
import { CHANNELS, type Channel } from "@/lib/alert/compose";
import { parseContacts, type Contact } from "@/lib/alert/records";
import { KEYS, parseJson, useStored, writeJson } from "@/lib/alert/store";

export const INPUT = "min-h-11 w-full rounded-lg border border-subtle bg-surface-page px-3 text-base text-fg-primary";
export const LABELLED = "flex flex-col gap-1 text-sm text-fg-secondary";

export function useContacts(): Contact[] {
  return parseContacts(parseJson(useStored(KEYS.contacts)));
}

const EMPTY = { id: "", name: "", phone: "", channel: "sms" as Channel };

/** Up to five people, on this phone only. */
export function Contacts({ w }: { w: SafetyWords["alert"] }) {
  const contacts = useContacts();
  const [form, setForm] = useState<Contact>(EMPTY);
  const editing = form.id !== "";
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    const next = editing
      ? contacts.map((c) => (c.id === form.id ? form : c))
      : [...contacts, { ...form, id: crypto.randomUUID() }];
    writeJson(KEYS.contacts, next.slice(0, MAX_CONTACTS));
    setForm(EMPTY);
  };
  return (
    <section id="contacts" aria-labelledby="contacts-title" className={`${PANEL} scroll-mt-20 space-y-4 p-5`}>
      <h3 id="contacts-title" className="font-heading text-lg font-semibold text-fg-primary">
        {w.contactsTitle}
      </h3>
      <p className="text-sm text-fg-secondary">{w.contactsLead(MAX_CONTACTS)}</p>
      {contacts.length > 0 ? (
        <ul className="divide-y divide-subtle border-y border-subtle">
          {contacts.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className="text-fg-primary wrap-anywhere">
                {c.name} · {c.phone} · {w.channel[c.channel]}
              </span>
              <span className="flex gap-4">
                <button type="button" className="min-h-11 text-sm underline underline-offset-4" onClick={() => setForm(c)}>
                  {w.edit}
                </button>
                <button
                  type="button"
                  className="min-h-11 text-sm text-danger underline underline-offset-4"
                  onClick={() => {
                    writeJson(KEYS.contacts, contacts.filter((x) => x.id !== c.id));
                    if (form.id === c.id) setForm(EMPTY);
                  }}
                >
                  {w.remove}
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {editing || contacts.length < MAX_CONTACTS ? (
        <form onSubmit={save} className="grid gap-3 sm:grid-cols-3">
          <label className={LABELLED}>
            {w.name}
            <input className={INPUT} value={form.name} maxLength={60} required onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </label>
          <label className={LABELLED}>
            {w.phone}
            <input className={INPUT} type="tel" value={form.phone} maxLength={30} required placeholder="+41 79 000 00 00" onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </label>
          <label className={LABELLED}>
            {w.via}
            <select className={INPUT} value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value as Channel })}>
              {CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {w.channel[c]}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-fg-tertiary sm:col-span-3">{w.phoneHint}</p>
          <button type="submit" className={`${ACTION.secondary} justify-self-start`}>
            {editing ? w.save : w.add}
          </button>
        </form>
      ) : null}
    </section>
  );
}
