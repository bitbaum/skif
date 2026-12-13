/**
 * The one-tap alert: its presets, its limits, and the words of the message
 * that leaves the phone. The message is written in German or English,
 * whichever the person picks, whatever language the page is in.
 */
export const PRESETS = ["stopped", "detained", "robbed"] as const;
export type Preset = (typeof PRESETS)[number];

export function isPreset(value: unknown): value is Preset {
  return typeof value === "string" && (PRESETS as readonly string[]).includes(value);
}

export const MESSAGE_LANGS = ["de", "en"] as const;
export type MessageLang = (typeof MESSAGE_LANGS)[number];

export const MAX_CONTACTS = 5;
export const MAX_INCIDENTS = 10;
export const INCIDENT_DAYS = 30;
/** How long a fresh position may take before the last saved one is used. */
export const GPS_WAIT_MS = 5000;

export const CAUSIUS_ORIGIN = "https://causius.orangecat.ch";

export type MessageWords = {
  preset: Record<Preset, string>;
  missed: (time: string) => string;
  time: (time: string) => string;
  here: (link: string) => string;
  lastKnown: (time: string, link: string) => string;
  noLocation: string;
  forFriend: (link: string) => string;
  rights: (link: string) => string;
  kit: (link: string) => string;
};

export const MESSAGE_WORDS: Record<MessageLang, MessageWords> = {
  en: {
    preset: {
      stopped: "The police have stopped me.",
      detained: "I am being detained by the police.",
      robbed: "I have been robbed.",
    },
    missed: (time) => `I did not check in by ${time}. Please try to reach me.`,
    time: (time) => `Time: ${time}`,
    here: (link) => `Where I am: ${link}`,
    lastKnown: (time, link) => `Where I was, last known at ${time}: ${link}`,
    noLocation: "My location is not available.",
    forFriend: (link) => `What you can do for me: ${link}`,
    rights: (link) => `Rights during a police stop (Causius): ${link}`,
    kit: (link) => `After a theft, the first 30 minutes: ${link}`,
  },
  de: {
    preset: {
      stopped: "Die Polizei hat mich angehalten.",
      detained: "Ich werde von der Polizei festgehalten.",
      robbed: "Ich wurde beraubt.",
    },
    missed: (time) => `Ich habe mich bis ${time} nicht zurückgemeldet. Bitte versuch, mich zu erreichen.`,
    time: (time) => `Zeit: ${time}`,
    here: (link) => `Hier bin ich: ${link}`,
    lastKnown: (time, link) => `Mein letzter bekannter Standort, um ${time}: ${link}`,
    noLocation: "Mein Standort ist nicht verfügbar.",
    forFriend: (link) => `Was du für mich tun kannst: ${link}`,
    rights: (link) => `Rechte bei einer Polizeikontrolle (Causius): ${link}`,
    kit: (link) => `Nach einem Diebstahl, die ersten 30 Minuten: ${link}`,
  },
};
