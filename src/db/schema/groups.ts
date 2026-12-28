/** Groups that share one safety plan. The plan itself is not a row: it is
 * worked out from the members (src/domain/groups.ts). */
import { index, jsonb, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { GroupKind } from "@/config/groups";
import type { GroupAnswers } from "@/domain/groups";
import type { StepHelped, StepStatus } from "@/domain/step-outcomes";
import { createdAt } from "./shared";

export const groups = pgTable("groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").$type<GroupKind>().notNull(),
  name: text("name").notNull(),
  createdAt: createdAt(),
});

export const groupMembers = pgTable(
  "group_members",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    sub: text("sub").notNull(),
    /** What the others call them here; chosen for this group. */
    name: text("name").notNull(),
    /** What they put in for the group. Everything of theirs in a group is on
     * this row, so leaving deletes all of it. */
    answers: jsonb("answers").$type<GroupAnswers>(),
    joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.sub] }), index("group_members_sub_idx").on(t.sub)],
);

/** An open invitation. Deleted when it is used, withdrawn, or when the person
 * who made it leaves. */
export const groupInvites = pgTable(
  "group_invites",
  {
    token: text("token").primaryKey(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    invitedBy: text("invited_by").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("group_invites_group_idx").on(t.groupId)],
);

/** "We did this", "did it help?": what a group said about a shared step. No
 * name with it: any member may answer for the group, and any may change it. */
export const groupStepOutcomes = pgTable(
  "group_step_outcomes",
  {
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    /** An intervention key from src/config/interventions. */
    interventionKey: text("intervention_key").notNull(),
    status: text("status").$type<StepStatus>().notNull(),
    helped: text("helped").$type<StepHelped>(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.groupId, t.interventionKey] })],
);
