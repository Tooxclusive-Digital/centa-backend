CREATE TABLE "company_signup_sources" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"source" varchar(100) NOT NULL,
	"utm_source" varchar(100),
	"medium" varchar(100),
	"campaign" varchar(100),
	"content" varchar(100),
	"term" varchar(100),
	"referrer" varchar(100),
	"page" varchar(100),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "company_signup_sources" ADD CONSTRAINT "company_signup_sources_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "company_signup_sources_source_idx" ON "company_signup_sources" USING btree ("source");