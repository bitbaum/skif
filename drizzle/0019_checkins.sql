CREATE TABLE "checkin_subscriptions" (
	"checkin_id" text NOT NULL,
	"endpoint" text NOT NULL,
	"p256dh" text NOT NULL,
	"auth" text NOT NULL,
	CONSTRAINT "checkin_subscriptions_checkin_id_endpoint_pk" PRIMARY KEY("checkin_id","endpoint")
);
--> statement-breakpoint
CREATE TABLE "checkins" (
	"id" text PRIMARY KEY NOT NULL,
	"secret_hash" text NOT NULL,
	"invite" text NOT NULL,
	"deadline" timestamp with time zone NOT NULL,
	"place_lat" double precision,
	"place_lon" double precision,
	"fired_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "checkins_invite_unique" UNIQUE("invite")
);
--> statement-breakpoint
ALTER TABLE "checkin_subscriptions" ADD CONSTRAINT "checkin_subscriptions_checkin_id_checkins_id_fk" FOREIGN KEY ("checkin_id") REFERENCES "public"."checkins"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "checkins_deadline_idx" ON "checkins" USING btree ("deadline");