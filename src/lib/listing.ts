// How a listing reads. Client-safe: the dictionary comes from the caller.
import type { Property } from "@/content/properties";
import { fill, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatPrice } from "@/i18n/format";

export function listingLocation({ address, district, city }: Property): string {
  return `${address}, ${district}, ${city}`;
}

export function listingPrice(
  locale: Locale,
  t: Dictionary,
  { price, currency, operation }: Property,
): string {
  const amount = formatPrice(locale, price, currency);
  return operation === "rent"
    ? fill(t.property.monthly, { price: amount })
    : amount;
}

// What a visitor must know first: that it is gone or held, else sale or rent.
export function listingBadge(
  t: Dictionary,
  { operation, status }: Property,
): string {
  if (status === "reserved") return t.property.reserved;
  if (status === "closed") return t.property.closed[operation];
  return t.property.operation[operation];
}
