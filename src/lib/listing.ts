// How a listing reads. Client-safe: the dictionary comes from the caller.
import type { Listing } from "@/db/schema";
import { fill, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatPrice } from "@/i18n/format";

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

// What a visitor must know first: that it is gone or held, else sale or rent.
export function listingBadge(
  t: Dictionary,
  { operation, status }: Listing,
): string {
  if (status === "reserved") return t.property.reserved;
  if (status === "closed") return t.property.closed[operation];
  return t.property.operation[operation];
}
