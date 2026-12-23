/**
 * Builds the alert message and the links that hand it to the phone's own
 * apps. Pure: nothing here reads storage or talks to a server.
 */
import { CAUSIUS_ORIGIN, MESSAGE_WORDS, type MessageLang, type Preset } from "@/config/alert";
import { PUBLIC_ORIGIN } from "@/config/site";
import { LOCALE_TAGS, localizedPath } from "@/i18n/locales";

export type Fix = { lat: number; lon: number; at: string };
/** `fresh`: found just now. Otherwise it is the last one this phone saved. */
export type Located = { fix: Fix; fresh: boolean } | null;

export function osmLink({ lat, lon }: { lat: number; lon: number }): string {
  const a = lat.toFixed(5);
  const o = lon.toFixed(5);
  return `https://www.openstreetmap.org/?mlat=${a}&mlon=${o}#map=17/${a}/${o}`;
}

/** Causius speaks German and English; French and Italian readers get English. */
export function causiusLang(locale: string): MessageLang {
  return locale === "de" ? "de" : "en";
}

export function causiusHome(locale: string): string {
  return `${CAUSIUS_ORIGIN}/${causiusLang(locale)}`;
}

export function causiusStopUrl(preset: "stopped" | "detained", locale: string): string {
  return `${causiusHome(locale)}/stopped?step=${preset === "stopped" ? "id" : "held"}`;
}

export function clock(at: Date, lang: MessageLang, timeZone?: string): string {
  return at.toLocaleTimeString(LOCALE_TAGS[lang], { hour: "2-digit", minute: "2-digit", timeZone });
}

export type Compose = {
  /** `missed`: a check-in that ran out. */
  preset: Preset | "missed";
  lang: MessageLang;
  at: Date;
  located: Located;
  origin?: string;
  timeZone?: string;
};

export function composeAlert({ preset, lang, at, located, origin = PUBLIC_ORIGIN, timeZone }: Compose): string {
  const w = MESSAGE_WORDS[lang];
  const time = clock(at, lang, timeZone);
  const page = (path: string) => `${origin}${localizedPath(path, lang)}`;
  const lines = [preset === "missed" ? w.missed(time) : w.preset[preset], w.time(time)];
  if (!located) lines.push(w.noLocation);
  else if (located.fresh) lines.push(w.here(osmLink(located.fix)));
  else lines.push(w.lastKnown(clock(new Date(located.fix.at), lang, timeZone), osmLink(located.fix)));
  lines.push(w.forFriend(page("/for-a-friend")));
  if (preset === "stopped" || preset === "detained") lines.push(w.rights(causiusStopUrl(preset, lang)));
  if (preset === "robbed") lines.push(w.kit(page("/act/after-a-theft")));
  return lines.join("\n");
}

/** A number as dialled: digits and a leading +. */
export function dialable(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.startsWith("00") ? `+${digits.slice(2)}` : digits;
}

export const CHANNELS = ["sms", "whatsapp", "signal"] as const;
export type Channel = (typeof CHANNELS)[number];

/** The link that opens a contact's chat. Signal takes no prefilled text, so
 * its caller copies the message first. WhatsApp needs the country code;
 * without one it opens with the text and the person picks the chat. */
export function channelLink(channel: Channel, phone: string, text: string): string {
  const to = dialable(phone);
  const body = encodeURIComponent(text);
  if (channel === "whatsapp") return `https://wa.me/${to.startsWith("+") ? to.slice(1) : ""}?text=${body}`;
  if (channel === "signal") return to.startsWith("+") ? `https://signal.me/#p/${to}` : "https://signal.me/";
  return `sms:${to}?&body=${body}`;
}
