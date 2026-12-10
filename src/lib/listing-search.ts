// The filters of the properties page. Client-safe and pure.
import type { Listing } from "@/db/schema";

import {
  CATEGORIES,
  OPERATIONS,
  type Category,
  type Operation,
} from "./listing";

export type SearchFacts = {
  operation: Operation;
  categories: Category[];
  district: string;
  beds: number;
  price: number;
  currency: string;
  // Folded name, address, district, city and reference.
  text: string;
};

export type ListingSearch = {
  q: string;
  operation?: Operation;
  category?: Category;
  district: string;
  beds?: number;
  max?: number;
};

export const EMPTY_SEARCH: ListingSearch = { q: "", district: "" };

// Lower case without accents, so "Jesús" matches "jesus".
function fold(value: string): string {
  return value.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase();
}

export function searchFacts(
  listing: Listing,
  defaultCurrency: string,
): SearchFacts {
  const { operation, categories, district, beds, price } = listing;
  const { name, address, city, reference } = listing;
  return {
    operation,
    categories,
    district,
    beds,
    price,
    currency: listing.currency ?? defaultCurrency,
    text: fold([name, address, district, city, reference].join(" ")),
  };
}

function positive(value: string | null): number | undefined {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : undefined;
}

export function parseSearch(params: URLSearchParams): ListingSearch {
  return {
    q: params.get("q") ?? "",
    operation: OPERATIONS.find((item) => item === params.get("operation")),
    category: CATEGORIES.find((item) => item === params.get("category")),
    district: params.get("district") ?? "",
    beds: positive(params.get("beds")),
    max: positive(params.get("max")),
  };
}

export function searchQuery(search: ListingSearch): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value) params.set(key, String(value));
  }
  return params.toString();
}

// A highest price means something only among prices of one kind: one operation
// in one currency.
export function priceCurrency(
  facts: SearchFacts[],
  operation: Operation | undefined,
): string | undefined {
  const currencies = new Set(
    facts
      .filter((item) => item.operation === operation)
      .map((item) => item.currency),
  );
  return currencies.size === 1 ? [...currencies][0] : undefined;
}

export function filterListings<T extends { facts: SearchFacts }>(
  items: T[],
  { q, operation, category, district, beds, max }: ListingSearch,
): T[] {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const limit = priceCurrency(
    items.map((item) => item.facts),
    operation,
  )
    ? max
    : undefined;

  return items.filter(
    ({ facts }) =>
      words.every((word) => facts.text.includes(word)) &&
      (!operation || facts.operation === operation) &&
      (!category || facts.categories.includes(category)) &&
      (!district || facts.district === district) &&
      (!beds || facts.beds >= beds) &&
      (!limit || facts.price <= limit),
  );
}
