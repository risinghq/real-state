// The filters of the properties page. Client-safe and pure.
import type { Listing } from "@/db/schema";

import {
  CATEGORIES,
  OPERATIONS,
  type Category,
  type Operation,
} from "./listing";

// Without one, the newest listing comes first.
export const SORTS = ["price", "price-desc", "area-desc"] as const;
export type Sort = (typeof SORTS)[number];

export type SearchFacts = {
  operation: Operation;
  categories: Category[];
  district: string;
  beds: number;
  baths: number;
  area: number;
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
  baths?: number;
  // The least, in square metres.
  area?: number;
  min?: number;
  max?: number;
  sort?: Sort;
  // Without one, the results are a list.
  view?: "map";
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
  const { operation, categories, district, beds, baths, area, price } = listing;
  const { name, address, city, reference } = listing;
  return {
    operation,
    categories,
    district,
    beds,
    baths,
    area,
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
    baths: positive(params.get("baths")),
    area: positive(params.get("area")),
    min: positive(params.get("min")),
    max: positive(params.get("max")),
    sort: SORTS.find((item) => item === params.get("sort")),
    view: params.get("view") === "map" ? "map" : undefined,
  };
}

export function searchQuery(search: ListingSearch): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value) params.set(key, String(value));
  }
  return params.toString();
}

// The filters alone: neither the order nor the map changes which listings match.
export const filterQuery = (search: ListingSearch): string =>
  searchQuery({ ...search, sort: undefined, view: undefined });

// Prices compare only among prices of one kind: one operation in one currency.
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

function compare(a: SearchFacts, b: SearchFacts, sort: Sort): number {
  if (sort === "price") return a.price - b.price;
  if (sort === "price-desc") return b.price - a.price;
  return b.area - a.area;
}

export function filterListings<T extends { facts: SearchFacts }>(
  items: T[],
  search: ListingSearch,
): T[] {
  const { q, operation, category, district, beds, baths, area } = search;
  const { min, max, sort } = search;
  const words = fold(q).split(/\s+/).filter(Boolean);
  const priced = Boolean(
    priceCurrency(
      items.map((item) => item.facts),
      operation,
    ),
  );

  const found = items.filter(
    ({ facts }) =>
      words.every((word) => facts.text.includes(word)) &&
      (!operation || facts.operation === operation) &&
      (!category || facts.categories.includes(category)) &&
      (!district || facts.district === district) &&
      (!beds || facts.beds >= beds) &&
      (!baths || facts.baths >= baths) &&
      (!area || facts.area >= area) &&
      (!priced || !min || facts.price >= min) &&
      (!priced || !max || facts.price <= max),
  );
  return sort && (priced || sort === "area-desc")
    ? found.toSorted((a, b) => compare(a.facts, b.facts, sort))
    : found;
}
