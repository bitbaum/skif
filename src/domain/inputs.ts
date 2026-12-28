/**
 * Boundary schemas for everything a person submits. Server actions parse with
 * these; server modules accept only the parsed types.
 */
import { z } from "zod";
import {
  ASSESSMENT_LIMITS,
  CONCERN_KEYS,
  COST_TIER_KEYS,
  EXPOSURE_KEYS,
  MEASURE_KEYS,
  PROTECTED_KEYS,
  THREAT_KEYS,
} from "@/config/assessment";
import { ENVIRONMENT_LIMITS, PLACE_TYPE_KEYS } from "@/config/environments";
import { GROUP_LIMITS, OPEN_GROUP_KIND_KEYS } from "@/config/groups";
import {
  AXIS_KEYS,
  AXIS_LEANS,
  HARD_CONSTRAINT_KEYS,
  LANGUAGE_KEYS,
  PRESENCE_STYLE_KEYS,
} from "@/config/constraints";
import {
  CAPABILITY_KEYS,
  CAPABILITY_LEVEL_KEYS,
  CAPABILITY_LIMITS,
  capabilityFieldName,
} from "@/config/capabilities";
import { PROTECTOR_LIMITS } from "@/config/protectors";
import {
  RATING_COMMENT_MAX,
  RATING_MAX,
  RATING_MIN,
  type RatingDimension,
} from "@/config/ratings";
import {
  COMPLAINT_CATEGORY_KEYS,
  COMPLAINT_CIRCUMSTANCES_MAX,
  COMPLAINT_CONTACT_MAX,
  COMPLAINT_TEXT_MAX,
} from "@/config/complaints";
import { COMPLAINT_ACTIONS } from "./complaints";
import {
  INCIDENT_SEVERITY_KEYS,
  OBSERVATION_KEYS,
  REVIEW_NOTE_MAX,
} from "@/config/reports";
import {
  AREAS,
  BOOKING_LIMITS,
  REQUIRABLE_CAPABILITIES,
  SERVICE_KEYS,
} from "@/config/services";
import { WEEKDAYS } from "@/config/availability";
import { THREAD_LIMITS, THREAD_SEATS } from "@/config/thread";
import { windowFromClock, type AvailabilityWindow } from "./availability";
import { fail, ok, type Result } from "./result";
import { clockToMinute, zonedLocalToDate } from "./time";

const trimmed = (max: number) => z.string().trim().max(max);
const required = (max: number) => trimmed(max).min(1, "Required");

const axisLean = z.coerce.number().pipe(z.literal(AXIS_LEANS));

export const preferencesInput = z.object({
  hardConstraints: z.array(z.enum(HARD_CONSTRAINT_KEYS)),
  axes: z.partialRecord(z.enum(AXIS_KEYS), axisLean),
  presenceStyle: z.enum(PRESENCE_STYLE_KEYS),
  languages: z.array(z.enum(LANGUAGE_KEYS)),
  valuesNote: trimmed(BOOKING_LIMITS.notesMax),
});
export type PreferencesInput = z.infer<typeof preferencesInput>;

export const profileInput = z.object({
  preferredName: required(PROTECTOR_LIMITS.displayNameMax),
});
export type ProfileInput = z.infer<typeof profileInput>;

export const bookingInput = z.object({
  service: z.enum(SERVICE_KEYS),
  /** A Date (from code) or a datetime-local string, read as Zürich time. */
  startsAt: z
    .union([
      z.date(),
      z.string().transform((s, ctx) => {
        const date = zonedLocalToDate(s);
        if (date) return date;
        ctx.addIssue({ code: "custom", message: "Invalid date" });
        return z.NEVER;
      }),
    ])
    .refine((d) => d.getTime() > Date.now(), "Must be in the future"),
  hours: z.coerce
    .number()
    .int()
    .min(BOOKING_LIMITS.minHours)
    .max(BOOKING_LIMITS.maxHours),
  area: z.enum(AREAS),
  meetingPoint: required(BOOKING_LIMITS.meetingPointMax),
  notes: trimmed(BOOKING_LIMITS.notesMax),
  requiredCapabilities: z.array(z.enum(REQUIRABLE_CAPABILITIES)).default([]),
});
export type BookingInput = z.infer<typeof bookingInput>;

const isoDate = z.iso.date();

export const capabilityDeclaration = z.object({
  key: z.enum(CAPABILITY_KEYS),
  level: z.enum(CAPABILITY_LEVEL_KEYS),
  certification: trimmed(CAPABILITY_LIMITS.certificationMax),
  evidence: trimmed(CAPABILITY_LIMITS.evidenceMax),
  expiresOn: z.union([isoDate, z.literal("").transform(() => null), z.null()]),
});
export type CapabilityDeclaration = z.infer<typeof capabilityDeclaration>;

export const protectorApplication = z.object({
  displayName: required(PROTECTOR_LIMITS.displayNameMax),
  bio: required(PROTECTOR_LIMITS.bioMax),
  experienceYears: z.coerce
    .number()
    .int()
    .min(0)
    .max(PROTECTOR_LIMITS.experienceYearsMax),
  languages: z.array(z.enum(LANGUAGE_KEYS)).min(1, "choose at least one"),
  capabilities: z
    .array(capabilityDeclaration)
    .refine(
      (list) => new Set(list.map((c) => c.key)).size === list.length,
      "Each capability once",
    ),
  services: z.array(z.enum(SERVICE_KEYS)).min(1, "choose at least one"),
  presenceStyles: z
    .array(z.enum(PRESENCE_STYLE_KEYS))
    .min(1, "choose at least one"),
});
export type ProtectorApplication = z.infer<typeof protectorApplication>;

const ratingValue = z.coerce.number().int().min(RATING_MIN).max(RATING_MAX);
/** An optional question left unanswered arrives as "" or not at all. */
const optionalRating = z.preprocess(
  (v) => (v === "" || v === undefined ? null : v),
  ratingValue.nullable(),
);

export const ratingInput = z.object({
  respect: ratingValue,
  discretion: ratingValue,
  feltSafe: ratingValue,
  professionalism: ratingValue,
  communication: ratingValue,
  punctuality: ratingValue,
  judgment: optionalRating,
  comment: trimmed(RATING_COMMENT_MAX),
}) satisfies z.ZodType<
  Record<RatingDimension, number | null> & { comment: string }
>;
export type RatingInput = z.infer<typeof ratingInput>;

export const reportInput = z
  .object({
    kind: z.enum(["REPORT", "INCIDENT"]),
    summary: required(BOOKING_LIMITS.notesMax),
    policeInvolved: z.boolean(),
    observations: z
      .array(z.enum(OBSERVATION_KEYS))
      .min(1, "Say what happened, even if nothing notable"),
    severity: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.enum(INCIDENT_SEVERITY_KEYS).optional(),
    ),
  })
  .refine((r) => r.kind !== "INCIDENT" || r.severity, {
    message: "Give the incident a severity",
    path: ["severity"],
  })
  .transform((r) => ({
    ...r,
    severity: r.kind === "INCIDENT" ? (r.severity ?? null) : null,
  }));

export const complaintInput = z.object({
  category: z.enum(COMPLAINT_CATEGORY_KEYS),
  body: required(COMPLAINT_TEXT_MAX),
});
export type ComplaintInput = z.infer<typeof complaintInput>;

/** From the public page: no booking and no account. */
export const publicComplaintInput = complaintInput.extend({
  category: z.enum(COMPLAINT_CATEGORY_KEYS).exclude(["SERVICE"]),
  circumstances: required(COMPLAINT_CIRCUMSTANCES_MAX),
  contact: trimmed(COMPLAINT_CONTACT_MAX),
});
export type PublicComplaintInput = z.infer<typeof publicComplaintInput>;

export const complaintAnswerInput = required(COMPLAINT_TEXT_MAX);

export const complaintActionInput = z.object({
  action: z.enum(COMPLAINT_ACTIONS),
  text: trimmed(COMPLAINT_TEXT_MAX),
});
export type ComplaintActionInput = z.infer<typeof complaintActionInput>;

export const incidentReviewInput = z.object({
  review: z.enum(["UNDER_REVIEW", "RESOLVED"]),
  note: trimmed(REVIEW_NOTE_MAX),
});
export type IncidentReviewInput = z.infer<typeof incidentReviewInput>;
export type ReportInput = z.infer<typeof reportInput>;

/** A place someone adds; their life as a whole is created for them, once. */
export const environmentInput = z.object({
  type: z.enum(PLACE_TYPE_KEYS),
  name: required(ENVIRONMENT_LIMITS.nameMax),
  area: z.preprocess((v) => (v === "" ? null : v), z.enum(AREAS).nullable()),
});
export type EnvironmentInput = z.infer<typeof environmentInput>;

export const assessmentInput = z.object({
  environmentId: z.uuid(),
  protecting: z.array(z.enum(PROTECTED_KEYS)),
  concerns: z.array(
    z
      .enum(CONCERN_KEYS)
      .refine((c) => c !== "UPCOMING_EVENT", "Not a concern you can tick"),
  ),
  exposures: z.array(z.enum(EXPOSURE_KEYS)),
  threats: z.array(z.enum(THREAT_KEYS)),
  measures: z.array(z.enum(MEASURE_KEYS)),
  budget: z.enum(COST_TIER_KEYS),
  upcoming: trimmed(ASSESSMENT_LIMITS.upcomingMax),
});
export type AssessmentInput = z.infer<typeof assessmentInput>;

/** What a member puts in for a group they share a plan with: the same
 * questions, about the group's place. */
export const groupAnswersInput = assessmentInput.omit({
  environmentId: true,
  protecting: true,
});

/** The name the others in a group see. */
export const groupMemberName = required(GROUP_LIMITS.memberNameMax);

export const groupInput = z.object({
  kind: z.enum(OPEN_GROUP_KIND_KEYS),
  name: required(GROUP_LIMITS.nameMax),
  memberName: groupMemberName,
});
export type GroupInput = z.infer<typeof groupInput>;

export const idInput = z.uuid();

export const threadMessageInput = z.object({
  bookingId: idInput,
  seat: z.enum(THREAD_SEATS),
  body: z
    .string()
    .trim()
    .min(1, "Write a message first")
    .max(THREAD_LIMITS.messageMax),
});
export type ThreadMessageInput = z.infer<typeof threadMessageInput>;

/** Turn FormData into a plain object; `arrays` names the multi-value fields
 * (checkbox groups) and `booleans` the single checkboxes. */
export function formFields(
  form: FormData,
  arrays: readonly string[] = [],
  booleans: readonly string[] = [],
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of form.entries()) {
    if (!arrays.includes(key) && typeof value === "string") out[key] = value;
  }
  for (const key of arrays)
    out[key] = form.getAll(key).filter((v) => typeof v === "string");
  for (const key of booleans) out[key] = form.get(key) === "on";
  return out;
}

/** Form field name for one part of a capability row. */
export const capabilityField = (
  key: string,
  part: keyof Omit<CapabilityDeclaration, "key">,
) => capabilityFieldName(key, part);

/** Collect the capability rows a form declared; a row with no level is not held. */
export function capabilityFields(form: FormData): Record<string, unknown>[] {
  const text = (name: string) => {
    const v = form.get(name);
    return typeof v === "string" ? v : "";
  };
  return CAPABILITY_KEYS.flatMap((key) => {
    const level = text(capabilityField(key, "level"));
    if (!level) return [];
    return [
      {
        key,
        level,
        certification: text(capabilityField(key, "certification")),
        evidence: text(capabilityField(key, "evidence")),
        expiresOn: text(capabilityField(key, "expiresOn")),
      },
    ];
  });
}

export const availabilityField = (weekday: number, part: "from" | "to") =>
  `avail.${weekday}.${part}`;

/** One optional from/to pair per weekday; both empty means not available. */
export function parseAvailability(
  form: FormData,
): Result<AvailabilityWindow[]> {
  const windows: AvailabilityWindow[] = [];
  for (const { day, label } of WEEKDAYS) {
    const from = form.get(availabilityField(day, "from"));
    const to = form.get(availabilityField(day, "to"));
    if (!from && !to) continue;
    const start = typeof from === "string" ? clockToMinute(from) : null;
    const end = typeof to === "string" ? clockToMinute(to) : null;
    if (start === null || end === null)
      return fail(`${label}: give both a start and an end time`);
    windows.push(windowFromClock(day, start, end));
  }
  return ok(windows);
}

export const axisField = (key: string) => `axis.${key}`;

/** Collect the axis answers a form sent; an unanswered axis is balanced. */
export function axisFields(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of AXIS_KEYS) {
    const v = form.get(axisField(key));
    if (typeof v === "string" && v !== "") out[key] = v;
  }
  return out;
}

/**
 * What each field is called on the screen, so an error names the thing the
 * person filled in ("Start time: must be in the future") and never the code's
 * name for it ("startsAt"). A form can pass its own to override or add.
 */
export const FIELD_LABELS: Record<string, string> = {
  startsAt: "Start time",
  hours: "Hours",
  area: "Area",
  meetingPoint: "Meeting point",
  service: "What you need",
  services: "Services you offer",
  requiredCapabilities: "Must-haves",
  notes: "Notes",
  preferredName: "Name to use",
  displayName: "Name shown to customers",
  memberName: "Your name here",
  bio: "About you",
  experienceYears: "Years of relevant experience",
  languages: "Languages",
  presenceStyle: "How visible a Protector should be",
  presenceStyles: "Styles you work in",
  hardConstraints: "Hard limits",
  valuesNote: "What matters to you",
  name: "Name",
  environmentId: "Place",
  budget: "Budget",
  upcoming: "Coming up",
  concerns: "What worries you",
  protecting: "Who or what you are protecting",
  exposures: "What applies to you",
  threats: "Known threats",
  measures: "What you already do",
  comment: "Comment",
  summary: "Summary",
  text: "Text",
};

const lowerFirst = (s: string) =>
  /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;

/** First zod issue as a readable sentence, naming the field as the screen does. */
export function describeIssue(
  error: z.ZodError,
  labels: Record<string, string> = {},
): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid input";
  const key = String(issue.path[0] ?? "");
  const name = labels[key] ?? FIELD_LABELS[key] ?? issue.path.join(".");
  return name ? `${name}: ${lowerFirst(issue.message)}` : issue.message;
}

/** A same-site path to redirect to, or the fallback. Rejects `//host` and
 * absolute URLs so a crafted link can't bounce someone off-site. */
export function localPath(value: unknown, fallback: string): string {
  return typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//")
    ? value
    : fallback;
}
