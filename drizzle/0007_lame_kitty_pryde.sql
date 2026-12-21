ALTER TABLE "enquiry" ALTER COLUMN "message" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "enquiry" ADD COLUMN "kind" text DEFAULT 'question' NOT NULL;--> statement-breakpoint
ALTER TABLE "enquiry" ADD COLUMN "address" text;--> statement-breakpoint
ALTER TABLE "enquiry" ADD COLUMN "property_type" text;--> statement-breakpoint
ALTER TABLE "enquiry" ADD COLUMN "area" integer;