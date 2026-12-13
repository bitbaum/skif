"use client";

/**
 * localStorage, read as an external store so the server render (empty) and the
 * first browser render agree. Storage can be absent or throw (private
 * windows); values then live only as long as the page.
 */
import { useSyncExternalStore } from "react";

const CHANGED = "skif:safety";
const memory = new Map<string, string>();

export const KEYS = {
  contacts: "skif:alert:contacts",
  incidents: "skif:alert:incidents",
  fix: "skif:alert:last-fix",
  messageLang: "skif:alert:message-lang",
  checkin: "skif:checkin",
  device: "skif:theft:device",
  report: "skif:theft:report",
  case: "skif:theft:case",
  place: "skif:place",
} as const;

export function readRaw(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}

export function readJson(key: string): unknown {
  try {
    return JSON.parse(readRaw(key) || "null");
  } catch {
    return null;
  }
}

/** `null` removes the key. */
export function writeJson(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    if (value === null) memory.delete(key);
    else memory.set(key, JSON.stringify(value));
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

/** The stored text under a key, re-rendering when it changes. */
export function useStored(key: string): string {
  return useSyncExternalStore(subscribe, () => readRaw(key), () => "");
}

export function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw || "null");
  } catch {
    return null;
  }
}
