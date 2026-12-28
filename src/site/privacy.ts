/**
 * "What {brand} keeps": every kind of record, read from the database schema
 * (src/db/schema), and what {brand} does not collect. A change to the schema that
 * stores something new about a person must change this page in the same PR.
 */
import type { SitePage } from "@bitbaum/sitekit";
import { fillBrand } from "@/config/brand-fill";
import { CONTACT_EMAIL } from "@/config/site";

export function privacyPage(): SitePage {
  return fillBrand({
    path: "privacy",
    title: "What {brand} keeps",
    intro: "Every record {brand} stores about you, and what it never collects.",
    sections: [
      {
        kind: "hero",
        eyebrow: "Privacy",
        statement: "What {brand} keeps, and what it never collects.",
        lead: [
          "Safety that costs your privacy is a trade, so here is ours in full: every kind of record {brand} stores, why, and who can see it. It is written from the database itself, not from a policy template.",
        ],
      },
      {
        kind: "table",
        heading: "What is stored when you use {brand}",
        anchor: "stored",
        columns: ["Record", "What is in it", "Who sees it"],
        rows: [
          ["Your account", "Your email address and how you sign in: a password (kept only as a hash), and passkeys or a second factor if you add them. Signing in through another account service stores its id for you instead of an address.", "{brand}'s systems"],
          ["Your profile", "The name a Protector should call you, if you give one.", "The Protector on your booking, once they accept"],
          ["Your preferences", "Your hard limits, trade-off leanings, presence style and languages.", "You; used to rank steps and match Protectors"],
          ["Assessments", "The places you describe (a name you choose and a district), what worries you, an occasion in your words, your budget, and the plan.", "You"],
          ["Plans you share", "The name of the household, the name you use in it, what you put in for it, and what the group said about its steps, without who said it. Open invitations are kept until they are used, withdrawn or run out, and stop working after seven days. If members agree to take someone out, who agreed is kept until it is done or taken back. Leaving deletes your part at once. Someone taken out finds a note about it, kept until they have read it.", "The other members see the plan and the limits it keeps, never whose answer or limit it is. In a small household they can often guess."],
          ["Bookings", "The service, time, district and meeting point, your notes, the booking's messages, the report and your rating.", "You, Operations, and the Protector — the meeting point only after they accept"],
          ["Complaints", "What you raise, the answer, and the decision.", "You, Operations, and the Protector concerned"],
          ["Complaints without a booking", "What happened, when and where, and how to reach you if you say so. No name is asked. The address where you read the answer is kept only as a hash.", "Operations. The Protector gets their words, never yours. Anyone with the address reads the answer and the decision."],
          ["Requests from organisations", "The name of the organisation, your name and email address, what you ticked and wrote, and our answer. Without a pilot, deleted once a year has passed since the request was closed, the next time the list of requests is opened. In a pilot, how many people were hurt or searched and the like, never who.", "Whoever runs {brand} and may see requests"],
          ["Access log", "Which Operations person opened a sensitive record, and when.", "Operations"],
          ["Check-in warning (only if you switch on {brand}'s server for it)", "The deadline, your contacts' push subscriptions and, only if you choose, your last known place. No account, name or message. Deleted when you check in, or 24 hours after the warning.", "{brand}'s systems; your contacts get the warning and the place"],
          ["Hand-over steps", "Whether a loaner device was handed over or an escort made on a booking, by whom and when.", "Operations"],
        ],
      },
      {
        kind: "definitions",
        heading: "What {brand} does not collect",
        anchor: "not",
        items: [
          { term: "Your location", detail: "No tracking, ever. A booking holds the meeting point you type, and a server check-in holds your last known place only if you choose to include it." },
          { term: "Your camera", detail: "Never requested." },
          { term: "Your quick check and checklists", detail: "Worked out and remembered in your browser only. Nothing you tick there reaches {brand}." },
          { term: "Analytics and advertising", detail: "None. Public pages load one feedback button so you can report a problem if you choose to; pages behind sign-in load no third-party script." },
        ],
      },
      {
        kind: "prose",
        heading: "What stays on your phone",
        anchor: "device",
        paragraphs: [
          "Your alert contacts, the record of your alerts, your device card, your notes for the report, your police case number, the place you chose and your recordings are kept in your browser on your device. {brand} does not receive them. Nothing is sent to the police unless you decide, except where the law obliges us. A location leaves your phone only in a message you send yourself to people you choose, or in a server check-in you switch on.",
          "Alert records and notes for the report are deleted after 30 days; each of them, and the rest, you can delete at any time.",
        ],
      },
      {
        kind: "prose",
        heading: "Recording a conversation",
        anchor: "recording",
        paragraphs: [
          "Recording starts only after you confirm that everyone taking part has agreed. Only sound is recorded, a sign stays on the screen until you stop, and the recording stays on your device: it is not uploaded, not transcribed, and not sent to {brand} or your Protector. You can play, save, delete or delete all.",
        ],
      },
      {
        kind: "prose",
        heading: "If you choose to speak",
        anchor: "microphone",
        paragraphs: [
          "{brand} asks for your microphone only when you tap it to dictate, on the Protector application and, in the after-a-theft kit, for your notes for the report. Your browser asks you first. The recording goes through {brand}'s server to Groq, a speech-to-text service, which turns it into text; {brand} does not keep the audio. You read the text and change it before you send it, and only that text is kept.",
        ],
      },
      {
        kind: "prose",
        heading: "Where it lives, and deleting it",
        anchor: "where",
        paragraphs: [
          "What {brand} stores is in its own database on a server it runs in Germany, never with a camera, alarm or advertising company.",
          `You can delete your account, and with it how you sign in, under Your account. What you put into a shared plan goes when you leave that plan, so leave it first. Deleting the other records yourself is not built yet. Until it is, write to ${CONTACT_EMAIL} and a person deletes them.`,
        ],
      },
    ],
  });
}
