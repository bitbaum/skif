/**
 * Organisations that asked for Skif, and what is measured at their place: the
 * numbers before and after, and what Skif said a measure would do, written
 * down before it started (src/domain/forecast.ts). Counts only: nothing here
 * says who was hurt, by whom or when to the day.
 */
import { date, index, integer, numeric, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { CountedBy, HowOften, OrgStage, PlaceKind, PlaceNumber } from "@/config/organisations";
import { createdAt, textArray } from "./shared";

export const organisations = pgTable(
  "organisations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").$type<PlaceKind>().notNull(),
    name: text("name").notNull(),
    person: text("person").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull().default(""),
    /** What they ticked in the check: what they do today, and what they want to try. */
    today: textArray("today").$type<string[]>(),
    wanted: textArray("wanted").$type<string[]>(),
    howOften: text("how_often").$type<HowOften>(),
    locale: text("locale").notNull(),
    stage: text("stage").$type<OrgStage>().notNull().default("ASKED"),
    /** The team's own notes. */
    note: text("note").notNull().default(""),
    /** What was answered, and when. */
    reply: text("reply"),
    repliedAt: timestamp("replied_at", { withTimezone: true }),
    /** Closed without a reply, or by one. */
    closedAt: timestamp("closed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("organisations_stage_idx").on(t.stage)],
);

export const organisationCounts = pgTable(
  "organisation_counts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organisationId: uuid("organisation_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "cascade" }),
    number: text("number").$type<PlaceNumber>().notNull(),
    /** First and last day counted, both included. */
    from: date("from_day").notNull(),
    to: date("to_day").notNull(),
    value: numeric("value", { precision: 12, scale: 2, mode: "number" }).notNull(),
    countedBy: text("counted_by").$type<CountedBy>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("organisation_counts_org_idx").on(t.organisationId)],
);

export const organisationForecasts = pgTable(
  "organisation_forecasts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organisationId: uuid("organisation_id")
      .notNull()
      .references(() => organisations.id, { onDelete: "cascade" }),
    /** A measure from src/config/place-measures.ts. */
    measure: text("measure").notNull(),
    number: text("number").$type<PlaceNumber>().notNull(),
    /** The change in percent that was said, as a range: -40 and -20. */
    low: integer("low").notNull(),
    high: integer("high").notNull(),
    /** The day the measure started: counts before it are "before". */
    startsOn: date("starts_on").notNull(),
    /** When it was written down. Later than `startsOn` is not a forecast. */
    createdAt: createdAt(),
  },
  // One forecast per measure and number: written twice, it would count twice.
  (t) => [uniqueIndex("organisation_forecasts_one_idx").on(t.organisationId, t.measure, t.number)],
);
