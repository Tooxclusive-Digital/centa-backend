CREATE TABLE "learning_course_revisions" (
	"slug" varchar(60) NOT NULL,
	"revision" integer NOT NULL,
	"content" jsonb NOT NULL,
	"published_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "learning_course_revisions_slug_revision_pk" PRIMARY KEY("slug","revision")
);
--> statement-breakpoint
CREATE TABLE "learning_courses" (
	"slug" varchar(60) PRIMARY KEY NOT NULL,
	"content" jsonb NOT NULL,
	"position" integer NOT NULL,
	"status" varchar(12) DEFAULT 'published' NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"published_at" timestamp DEFAULT now() NOT NULL
);
