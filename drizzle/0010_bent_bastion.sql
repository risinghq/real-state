ALTER TABLE "listing" ADD COLUMN "position" "point";--> statement-breakpoint
UPDATE "listing" SET "position" = CASE "id"
	WHEN 'sample-hm-001' THEN point(-80.1935, 25.7639)
	WHEN 'sample-hm-002' THEN point(-80.1952, 25.7588)
	WHEN 'sample-hm-003' THEN point(-80.1909, 25.7561)
	WHEN 'sample-hm-004' THEN point(-118.4479, 34.0837)
	WHEN 'sample-hm-005' THEN point(-117.2713, 32.8398)
	WHEN 'sample-hm-006' THEN point(-81.7962, 26.1107)
	WHEN 'sample-hm-007' THEN point(-118.8045, 34.0084)
	WHEN 'sample-hm-008' THEN point(-118.3995, 34.0945)
	ELSE point(-80.1341, 25.7826)
END
WHERE "id" LIKE 'sample-hm-00%';
