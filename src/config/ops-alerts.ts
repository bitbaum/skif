/**
 * What Skif tells Operations by email, and nothing more. Account addresses
 * are for signing in only, so mail goes only to Operations (SKIF_OPS_EMAIL), and it
 * carries no personal or location data: no names, no meeting point, no notes,
 * no report text. It says what happened, gives a short booking reference and
 * links to the page where a signed-in operator sees the rest.
 */
import { brand } from "./brand";
import { PUBLIC_ORIGIN } from "./site";
export const OPS_ALERT_KINDS = ["BOOKING_NEEDS_ASSIGNING", "INCIDENT_FILED", "PROTECTOR_APPLIED", "COMPLAINT_FILED", "ORGANISATION_ASKED"] as const;
export type OpsAlertKind = (typeof OPS_ALERT_KINDS)[number];

/** The sender's display name when RESEND_FROM is unset (mail-kit's fleet convention). */
export const OPS_ALERT_SENDER_NAME = "Skif";

/** Where links point when AUTH_URL is unset. */
export const PUBLIC_ORIGIN_DEFAULT = PUBLIC_ORIGIN;

export const OPS_ALERT_COPY: Record<
  OpsAlertKind,
  { subject: (ref: string) => string; heading: string; headline: string; action: string; refLabel: string }
> = {
  BOOKING_NEEDS_ASSIGNING: {
    subject: (ref) => `Skif: booking ${ref} needs a Protector`,
    heading: "A booking needs a Protector",
    headline: "A customer has asked for a booking, and nobody is assigned to it yet.",
    action: "Assign a Protector",
    refLabel: "Booking",
  },
  INCIDENT_FILED: {
    subject: (ref) => `Skif: incident filed on booking ${ref}`,
    heading: "An incident was reported",
    headline: "A Protector filed an incident report. It is waiting for your review.",
    action: "Review the incident",
    refLabel: "Booking",
  },
  PROTECTOR_APPLIED: {
    subject: (ref) => `Skif: Protector application ${ref}`,
    heading: "Someone wants to be a Protector",
    headline: "Their application is waiting for your answer.",
    action: "Review the application",
    refLabel: "Application",
  },
  COMPLAINT_FILED: {
    subject: (ref) => `${brand.name}: complaint ${ref}`,
    heading: "Someone has complained",
    headline: "They are waiting for an answer. Read what they wrote, then reply from the same page.",
    action: "Read the complaint",
    refLabel: "Complaint",
  },
  ORGANISATION_ASKED: {
    subject: (ref) => `${brand.name}: an organisation asks for a pilot (${ref})`,
    heading: "An organisation asks for a pilot",
    headline: "Somebody filled in the page for organisations. A reply is already written: read it through and send it.",
    action: "Read the request",
    refLabel: "Request",
  },
};

/** Why the mail says so little. */
export const OPS_ALERT_NOTE =
  "No names, places or report text in this email, on purpose. You see them after signing in.";

/** Why it arrived, and why there is no unsubscribe: the address is a setting of the service. */
export const OPS_ALERT_REASON = `You get this because ${brand.name} sends its Operations alerts to this address.`;

/** The mail that gives an account Operations (src/server/ops-access.ts). */
export const OPS_ACCESS_MAIL = {
  subject: `${brand.name}: manage it with your account`,
  heading: `Manage ${brand.name} with your account`,
  lead: `Someone signed in to ${brand.name} asked to manage it: requests from organisations, bookings, incidents, complaints and who else has access. If that was you, open this link in the browser where you are signed in.`,
  action: "Give this account access",
  note: "The link works for 20 minutes, and only for the account that asked. If it wasn't you, do nothing.",
  reason: `You get this because ${brand.name} sends its Operations alerts to this address.`,
} as const;

/** The same step on the screen. */
export const OPS_ACCESS_PAGE = {
  ask: {
    title: `For the ${brand.name} team`,
    steps: [
      `Press the button. We email a link to the team's address, the one that gets ${brand.name}'s alerts.`,
      "Open that email and its link in this browser. From then on, this account has access.",
    ],
    action: "Email me the link",
  },
  /** What waits behind the step, when a link to one thing led here. */
  waiting: { complaints: "The complaint you opened", bookings: "The booking you opened", protectors: "The application you opened", organisations: "The request you opened" },
  waitingRest: "comes up as soon as you have access.",
  sent: {
    title: "Now open your email",
    body: `The link is on its way to the address that gets ${brand.name}'s alerts. It works for 20 minutes, in this browser.`,
  },
  confirm: {
    title: `Manage ${brand.name} with this account`,
    body: "This account will see other people's requests, bookings, incidents and complaints, and may invite others, from now on and on every device where it is signed in.",
    account: "You are signed in as",
    action: "Give this account access",
  },
  invalid: {
    title: "This link does not work here",
    body: "It is older than 20 minutes, or another account asked for it. Ask for a new one from the account you want to use.",
    action: "Start again",
  },
  notSent: "The email could not be sent. Try again in a few minutes.",
} as const;
