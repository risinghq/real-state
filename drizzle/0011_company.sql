CREATE TABLE "company" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"name" text NOT NULL,
	"logo" text,
	"logo_dark" text,
	"phone" text NOT NULL,
	"email" text NOT NULL,
	"whatsapp" text,
	"address" text NOT NULL,
	"owner" text,
	"tax_id" text,
	"agent_registration" text,
	"complaints_book_url" text,
	"socials" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "company_single_row" CHECK ("company"."id" = 1)
);
