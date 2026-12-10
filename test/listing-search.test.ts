import { expect, test } from "bun:test";

import {
  EMPTY_SEARCH,
  filterListings,
  parseSearch,
  priceCurrency,
  searchFacts,
  searchQuery,
} from "@/lib/listing-search";
import { getListings } from "@/lib/listings";

import "./harness";

const samples = async () =>
  (await getListings()).map((listing) => ({
    reference: listing.reference,
    facts: searchFacts(listing, "USD"),
  }));

const found = async (query: string) => {
  const search = parseSearch(new URLSearchParams(query));
  return filterListings(await samples(), search);
};

test("filters narrow the sample listings together", async () => {
  const all = await samples();
  expect(await found("")).toHaveLength(all.length);

  const rentals = await found("operation=rent");
  expect(rentals.length).toBeGreaterThan(0);
  expect(rentals.every((item) => item.facts.operation === "rent")).toBe(true);

  const [target] = rentals;
  if (!target) throw new Error("no sample rental");
  const { district, price, beds } = target.facts;
  const narrow = await found(
    searchQuery({
      ...EMPTY_SEARCH,
      operation: "rent",
      district,
      beds,
      max: price,
    }),
  );
  expect(narrow.map((item) => item.reference)).toContain(target.reference);
  expect(
    narrow.every(
      (item) => item.facts.price <= price && item.facts.beds >= beds,
    ),
  ).toBe(true);
});

test("text matches every word, ignoring case and accents", async () => {
  const [listing] = await getListings();
  if (!listing) throw new Error("no sample listing");
  const item = {
    facts: searchFacts({ ...listing, district: "Jesús María" }, "USD"),
  };
  const matches = (q: string) =>
    filterListings([item], { ...EMPTY_SEARCH, q }).length === 1;

  expect(matches("jesus MARIA")).toBe(true);
  expect(matches(listing.reference.toLowerCase())).toBe(true);
  expect(matches("jesus nowhere")).toBe(false);
});

test("a price limit applies only to one operation in one currency", async () => {
  const [listing] = await getListings();
  if (!listing) throw new Error("no sample listing");
  const sale = (currency: string) => ({
    facts: searchFacts({ ...listing, operation: "sale", currency }, "USD"),
  });
  const mixed = [sale("USD"), sale("PEN")];
  const search = parseSearch(new URLSearchParams("operation=sale&max=1"));

  expect(priceCurrency([sale("PEN").facts], "sale")).toBe("PEN");
  expect(filterListings([sale("PEN")], search)).toHaveLength(0);
  expect(filterListings(mixed, search)).toHaveLength(2);
  expect(filterListings(mixed, { ...EMPTY_SEARCH, max: 1 })).toHaveLength(2);
});

test("values that are not filters are ignored", () => {
  const search = parseSearch(
    new URLSearchParams("operation=lease&category=boat&beds=-1&max=abc"),
  );
  expect(searchQuery(search)).toBe("");
});
