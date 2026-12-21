CREATE TABLE "agent" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"photo" text,
	"phone" text NOT NULL,
	"whatsapp" text,
	"description" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "agent_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "listing" ADD COLUMN "agent_id" text;--> statement-breakpoint
ALTER TABLE "listing" ADD CONSTRAINT "listing_agent_id_agent_id_fk" FOREIGN KEY ("agent_id") REFERENCES "public"."agent"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
INSERT INTO "agent" ("id", "slug", "name", "photo", "phone", "whatsapp", "description") VALUES
	('sample-agent-1', 'sam-marsh', 'Sam Marsh', '/images/users/arlene.jpg', '+1 (212) 555-0142', '12125550142', '{"en":"I help families find a house with room to stay in. I know the schools, the commutes and what each street is like at night.","es":"Ayudo a familias a encontrar una casa donde quedarse muchos años. Conozco los colegios, los trayectos y cómo es cada calle de noche."}'::jsonb),
	('sample-agent-2', 'alex-hale', 'Alex Hale', '/images/users/george.jpg', '+1 (212) 555-0157', '12125550157', '{"en":"I sell apartments and prepare each one before its first visit: papers, photos and a price the market accepts.","es":"Vendo departamentos y preparo cada uno antes de la primera visita: papeles, fotos y un precio que el mercado acepta."}'::jsonb),
	('sample-agent-3', 'robin-price', 'Robin Price', '/images/users/jack.jpg', '+1 (212) 555-0163', NULL, '{"en":"I handle rentals from the first visit to the day you get the keys.","es":"Me encargo de los alquileres, desde la primera visita hasta la entrega de llaves."}'::jsonb)
ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "listing" SET "agent_id" = CASE
	WHEN "operation" = 'rent' THEN 'sample-agent-3'
	WHEN right("id", 1) IN ('1', '3', '5', '7', '9') THEN 'sample-agent-1'
	ELSE 'sample-agent-2'
END
WHERE "id" LIKE 'sample-%';
