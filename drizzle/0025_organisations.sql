CREATE TABLE "organisation_counts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organisation_id" uuid NOT NULL,
	"number" text NOT NULL,
	"from_day" date NOT NULL,
	"to_day" date NOT NULL,
	"value" numeric(12, 2) NOT NULL,
	"counted_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organisation_forecasts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organisation_id" uuid NOT NULL,
	"measure" text NOT NULL,
	"number" text NOT NULL,
	"low" integer NOT NULL,
	"high" integer NOT NULL,
	"starts_on" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "organisations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"person" text NOT NULL,
	"email" text NOT NULL,
	"message" text DEFAULT '' NOT NULL,
	"today" text[] DEFAULT '{}'::text[] NOT NULL,
	"wanted" text[] DEFAULT '{}'::text[] NOT NULL,
	"how_often" text,
	"locale" text NOT NULL,
	"stage" text DEFAULT 'ASKED' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"reply" text,
	"replied_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "organisation_counts" ADD CONSTRAINT "organisation_counts_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "organisation_forecasts" ADD CONSTRAINT "organisation_forecasts_organisation_id_organisations_id_fk" FOREIGN KEY ("organisation_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "organisation_counts_org_idx" ON "organisation_counts" USING btree ("organisation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "organisation_forecasts_one_idx" ON "organisation_forecasts" USING btree ("organisation_id","measure","number");--> statement-breakpoint
CREATE INDEX "organisations_stage_idx" ON "organisations" USING btree ("stage");