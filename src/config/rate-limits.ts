/**
 * How often each abuse-prone action may run (the numbers are Skif's; the
 * algorithm is limitkit's). Sign-in has no identity yet, so it is counted per
 * client IP; the rest are counted per signed-in person, so people sharing one
 * NAT never use up each other's allowance.
 */
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export const RATE_LIMITS = {
  SIGN_IN: { limit: 10, windowMs: 15 * MINUTE, per: "ip" },
  BOOKING: { limit: 10, windowMs: HOUR, per: "person" },
  COMPLAINT: { limit: 5, windowMs: HOUR, per: "person" },
  // From the public page, with no account.
  PUBLIC_COMPLAINT: { limit: 5, windowMs: HOUR, per: "ip" },
  ORGANISATION_REQUEST: { limit: 5, windowMs: HOUR, per: "ip" },
  APPLY: { limit: 5, windowMs: 24 * HOUR, per: "person" },
  // Each call spends a share of a free model tier the whole app lives on.
  FORM_ASSIST: { limit: 20, windowMs: HOUR, per: "person" },
  // Each spoken description is one call to a speech model.
  TRANSCRIBE: { limit: 30, windowMs: HOUR, per: "person" },
  // Starting a shared plan, or inviting someone to one.
  GROUP: { limit: 30, windowMs: HOUR, per: "person" },
  // Each one mails the people who run the service.
  OPS_LINK: { limit: 3, windowMs: HOUR, per: "person" },
  // Generous for coordinating a meeting, tight enough to stop a flood.
  MESSAGE: { limit: 60, windowMs: 10 * MINUTE, per: "person" },
  // Arming or joining a check-in needs no account.
  CHECKIN: { limit: 20, windowMs: HOUR, per: "ip" },
} as const satisfies Record<string, { limit: number; windowMs: number; per: "ip" | "person" }>;

export type RateLimited = keyof typeof RATE_LIMITS;
