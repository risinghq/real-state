ALTER TABLE "enquiry" ADD COLUMN "visit_date" date;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "fees" integer;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "floor_plan" text;--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "video" text;--> statement-breakpoint
UPDATE "listing" SET "fees" = CASE "id"
	WHEN 'sample-hm-001' THEN 420
	WHEN 'sample-hm-003' THEN 310
	ELSE 180
END
WHERE "id" IN ('sample-hm-001', 'sample-hm-003', 'sample-hm-005');
--> statement-breakpoint
UPDATE "listing" SET "floor_plan" = '/images/properties/floor-plan.webp'
WHERE "id" = 'sample-hm-005';
