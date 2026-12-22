-- Only samples nobody has edited move. Sales are priced in the site's currency,
-- and rentals in soles.
UPDATE "listing" SET
	"address" = "sample"."address",
	"district" = "sample"."district",
	"city" = 'Lima',
	"position" = point("sample"."longitude", "sample"."latitude"),
	"price" = "sample"."price",
	"fees" = "sample"."fees",
	"currency" = "sample"."currency",
	"video" = coalesce("listing"."video", "sample"."video")
FROM (VALUES
	('sample-hm-001', '15 S Aurora Ave', 'Malecón Cisneros', 'Miraflores', -77.0357059, -12.1274700, 316000, 180, NULL, NULL),
	('sample-hm-002', '18 S Aurora Ave', 'Calle Los Laureles', 'San Isidro', -77.0458775, -12.0959992, 415000, NULL, NULL, NULL),
	('sample-hm-003', '20 S Aurora Ave', 'Avenida Sáenz Peña', 'Barranco', -77.0233520, -12.1431842, 492000, 210, NULL, NULL),
	('sample-hm-004', '12 Emerald Heights', 'Avenida La Encalada', 'Santiago de Surco', -76.9693679, -12.0998261, 483000, NULL, NULL, 'https://my.matterport.com/show/?m=iL4RdJqi2yK'),
	('sample-hm-005', '25 Skyline Boulevard', 'Calle Alcanfores', 'Miraflores', -77.0276978, -12.1209455, 237000, 110, NULL, NULL),
	('sample-hm-006', '18 Sapphire Bay Road', 'Avenida San Borja Norte', 'San Borja', -76.9988586, -12.0934158, 337000, NULL, NULL, NULL),
	('sample-hm-007', '22 Ocean Breeze Drive', 'Calle Choquehuanca', 'San Isidro', -77.0339256, -12.0994659, 9500, NULL, 'PEN', NULL),
	('sample-hm-008', '10 Palm View Lane', 'Avenida José Larco', 'Miraflores', -77.0291016, -12.1224313, 8500, NULL, 'PEN', NULL),
	('sample-hm-009', '8 Sunset Cove', 'Avenida del Ejército', 'Magdalena del Mar', -77.0670982, -12.0988359, 5200, NULL, 'PEN', NULL)
) AS "sample" ("id", "previous", "address", "district", "longitude", "latitude", "price", "fees", "currency", "video")
WHERE "listing"."id" = "sample"."id" AND "listing"."address" = "sample"."previous";
--> statement-breakpoint
-- Peru assigns no number that starts with 0, so these reach nobody.
UPDATE "agent" SET
	"phone" = "sample"."phone",
	"whatsapp" = "sample"."whatsapp"
FROM (VALUES
	('sample-agent-1', '+1 (212) 555-0142', '+51 000 000 142', '51000000142'),
	('sample-agent-2', '+1 (212) 555-0157', '+51 000 000 157', '51000000157'),
	('sample-agent-3', '+1 (212) 555-0163', '+51 000 000 163', NULL)
) AS "sample" ("id", "previous", "phone", "whatsapp")
WHERE "agent"."id" = "sample"."id" AND "agent"."phone" = "sample"."previous";
