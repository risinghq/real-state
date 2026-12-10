// Sample listings. Replace them with your own.
import type { Locale } from "@/i18n/config";

export type Category = "residential" | "luxury" | "apartment" | "office";

export type Feature =
  | "pool"
  | "parking"
  | "garden"
  | "terrace"
  | "security"
  | "elevator"
  | "furnished"
  | "airConditioning";

export type Property = {
  slug: string;
  // The code a client quotes when asking about the listing. Unique.
  reference: string;
  name: string;
  operation: "sale" | "rent";
  // "closed" means sold or rented, according to the operation.
  status: "available" | "reserved" | "closed";
  address: string;
  district: string;
  city: string;
  // Per month for a rent.
  price: number;
  // ISO 4217 code. Without one, site.currency.
  currency?: string;
  beds: number;
  baths: number;
  // Square metres.
  area: number;
  // Four photos under public/. The first one is the cover.
  images: [string, string, string, string];
  categories: Category[];
  // The page lists only these, so name only what the property has.
  features?: Feature[];
  // Without one, the page describes the property from its facts.
  description?: Partial<Record<Locale, string>>;
};

const gallery = (folder: number): Property["images"] => {
  const base = `/images/properties/property${folder}`;
  return [
    `${base}/property${folder}.jpg`,
    `${base}/image-2.jpg`,
    `${base}/image-3.jpg`,
    `${base}/image-4.jpg`,
  ];
};

const cover = (folder: number) =>
  `/images/properties/property${folder}/property${folder}.jpg`;

export const properties: Property[] = [
  {
    slug: "serenity-height-villas",
    reference: "HM-001",
    name: "Serenity height villas",
    operation: "sale",
    status: "available",
    address: "15 S Aurora Ave",
    district: "Brickell",
    city: "Miami",
    price: 570000,
    beds: 4,
    baths: 3,
    area: 120,
    images: gallery(1),
    categories: ["residential", "office"],
  },
  {
    slug: "mountain-retreat-villa",
    reference: "HM-002",
    name: "Mountain retreat villa",
    operation: "sale",
    status: "available",
    address: "18 S Aurora Ave",
    district: "Brickell",
    city: "Miami",
    price: 575000,
    beds: 5,
    baths: 2,
    area: 150,
    images: gallery(2),
    categories: ["residential", "office"],
  },
  {
    slug: "modern-luxe-villa",
    reference: "HM-003",
    name: "Modern luxe villa",
    operation: "sale",
    status: "available",
    address: "20 S Aurora Ave",
    district: "Brickell",
    city: "Miami",
    price: 580000,
    beds: 3,
    baths: 4,
    area: 180,
    images: gallery(3),
    categories: ["residential", "office"],
    features: ["pool", "parking", "garden", "security"],
  },
  {
    slug: "royal-orchid-villas",
    reference: "HM-004",
    name: "Royal orchid villas",
    operation: "sale",
    status: "available",
    address: "12 Emerald Heights",
    district: "Bel Air",
    city: "Los Angeles",
    price: 590000,
    beds: 6,
    baths: 3,
    area: 200,
    images: gallery(4),
    categories: ["luxury"],
    features: ["pool", "terrace", "airConditioning"],
  },
  {
    slug: "grand-vista-villas",
    reference: "HM-005",
    name: "Grand vista villas",
    operation: "sale",
    status: "reserved",
    address: "25 Skyline Boulevard",
    district: "La Jolla",
    city: "San Diego",
    price: 710000,
    beds: 2,
    baths: 1,
    area: 90,
    images: gallery(5),
    categories: ["luxury"],
  },
  {
    slug: "imperial-pearl-villas",
    reference: "HM-006",
    name: "Imperial pearl villas",
    operation: "sale",
    status: "closed",
    address: "18 Sapphire Bay Road",
    district: "Port Royal",
    city: "Naples",
    price: 630000,
    beds: 4,
    baths: 2,
    area: 130,
    images: gallery(6),
    categories: ["luxury"],
  },
  {
    slug: "opulent-haven-villas",
    reference: "HM-007",
    name: "Opulent haven villas",
    operation: "rent",
    status: "available",
    address: "22 Ocean Breeze Drive",
    district: "Point Dume",
    city: "Malibu",
    price: 6200,
    beds: 6,
    baths: 3,
    area: 180,
    images: ["/images/properties/property7.jpg", cover(2), cover(5), cover(1)],
    categories: ["apartment"],
  },
  {
    slug: "elite-crest-villas",
    reference: "HM-008",
    name: "Elite crest villas",
    operation: "rent",
    status: "available",
    address: "10 Palm View Lane",
    district: "Trousdale Estates",
    city: "Beverly Hills",
    price: 7500,
    beds: 4,
    baths: 3,
    area: 150,
    images: ["/images/properties/property8.jpg", cover(2), cover(4), cover(6)],
    categories: ["apartment"],
  },
  {
    slug: "majestic-bay-villas",
    reference: "HM-009",
    name: "Majestic bay villas",
    operation: "rent",
    status: "closed",
    address: "8 Sunset Cove",
    district: "South Beach",
    city: "Miami Beach",
    price: 4800,
    beds: 4,
    baths: 2,
    area: 120,
    images: ["/images/properties/property9.jpg", cover(3), cover(5), cover(4)],
    categories: ["apartment"],
  },
];

export function findProperty(slug: string): Property | undefined {
  return properties.find((property) => property.slug === slug);
}

// For slugs named in site.config.ts: a wrong one fails the build.
export function requireProperty(slug: string): Property {
  const property = findProperty(slug);
  if (!property) throw new Error(`No property has the slug "${slug}"`);
  return property;
}
