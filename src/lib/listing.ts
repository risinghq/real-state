// How a listing reads. Client-safe: the dictionary comes from the caller.
import type { Listing } from "@/db/schema";
import { fill, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatPrice } from "@/i18n/format";

export const OPERATIONS = ["sale", "rent"] as const;
// "closed" means sold or rented, according to the operation.
export const STATUSES = ["available", "reserved", "closed"] as const;
export const CATEGORIES = [
  "residential",
  "luxury",
  "apartment",
  "office",
] as const;
export const FEATURES = [
  "pool",
  "parking",
  "garden",
  "terrace",
  "security",
  "elevator",
  "furnished",
  "airConditioning",
] as const;
// The letters of an energy performance certificate.
export const ENERGY_RATINGS = ["A", "B", "C", "D", "E", "F", "G"] as const;
export type EnergyRating = (typeof ENERGY_RATINGS)[number];
export type Operation = (typeof OPERATIONS)[number];
export type ListingStatus = (typeof STATUSES)[number];
export type Category = (typeof CATEGORIES)[number];
export type Feature = (typeof FEATURES)[number];

export const MAX_IMAGES = 20;
export const MAX_DESCRIPTION_LENGTH = 5000;

// The two listings the home page highlights: featured ones first, else the
// first in the list. One listing fills both places.
export function homeListings(listings: Listing[]): {
  hero?: Listing;
  featured?: Listing;
} {
  const [first, second] = [
    ...listings.filter((listing) => listing.featured),
    ...listings.filter((listing) => !listing.featured),
  ];
  return { hero: first, featured: second ?? first };
}

export function listingLocation({ address, district, city }: Listing): string {
  return `${address}, ${district}, ${city}`;
}

export function listingPrice(
  locale: Locale,
  t: Dictionary,
  { price, currency, operation }: Listing,
): string {
  const amount = formatPrice(locale, price, currency ?? undefined);
  return operation === "rent"
    ? fill(t.property.monthly, { price: amount })
    : amount;
}

// The price of one square metre. Only a sale is compared this way.
export function pricePerArea(
  locale: Locale,
  t: Dictionary,
  { operation, price, area, currency }: Listing,
): string | null {
  if (operation !== "sale") return null;
  return fill(t.property.perArea, {
    price: formatPrice(locale, Math.round(price / area), currency ?? undefined),
  });
}

// Up to three homes a visitor could take instead. The same operation is a must;
// the district and the type weigh more than how close the price is.
export function similarListings(
  listing: Listing,
  listings: Listing[],
): Listing[] {
  const score = (other: Listing) =>
    (other.district === listing.district ? 2 : 0) +
    (other.categories.some((item) => listing.categories.includes(item))
      ? 1
      : 0) +
    (other.currency === listing.currency
      ? Math.min(other.price, listing.price) /
        Math.max(other.price, listing.price)
      : 0);
  return listings
    .filter(
      ({ slug, operation, status }) =>
        slug !== listing.slug &&
        operation === listing.operation &&
        status === "available",
    )
    .toSorted((a, b) => score(b) - score(a))
    .slice(0, 3);
}

// What a visitor must know first: that it is gone or held, else sale or rent.
export function listingBadge(
  t: Dictionary,
  { operation, status }: Listing,
): string {
  if (status === "reserved") return t.property.reserved;
  if (status === "closed") return t.property.closed[operation];
  return t.property.operation[operation];
}
