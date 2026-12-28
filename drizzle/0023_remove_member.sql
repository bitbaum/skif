CREATE TABLE "group_farewells" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sub" text NOT NULL,
	"group_name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "group_removals" (
	"group_id" uuid NOT NULL,
	"sub" text NOT NULL,
	"agreed_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "group_removals_group_id_sub_agreed_by_pk" PRIMARY KEY("group_id","sub","agreed_by")
);
--> statement-breakpoint
ALTER TABLE "group_removals" ADD CONSTRAINT "group_removals_group_id_sub_group_members_group_id_sub_fk" FOREIGN KEY ("group_id","sub") REFERENCES "public"."group_members"("group_id","sub") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "group_removals" ADD CONSTRAINT "group_removals_group_id_agreed_by_group_members_group_id_sub_fk" FOREIGN KEY ("group_id","agreed_by") REFERENCES "public"."group_members"("group_id","sub") ON DELETE cascade ON UPDATE no action;