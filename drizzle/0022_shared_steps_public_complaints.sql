CREATE TABLE "group_step_outcomes" (
	"group_id" uuid NOT NULL,
	"intervention_key" text NOT NULL,
	"status" text NOT NULL,
	"helped" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "group_step_outcomes_group_id_intervention_key_pk" PRIMARY KEY("group_id","intervention_key")
);
--> statement-breakpoint
ALTER TABLE "complaints" ALTER COLUMN "booking_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "complaints" ALTER COLUMN "customer_sub" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "circumstances" text;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "contact" text;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "follow_hash" text;--> statement-breakpoint
ALTER TABLE "complaints" ADD COLUMN "answer" text;--> statement-breakpoint
ALTER TABLE "group_step_outcomes" ADD CONSTRAINT "group_step_outcomes_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_follow_hash_unique" UNIQUE("follow_hash");