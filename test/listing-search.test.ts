import { expect, test } from "bun:test";

import {
  EMPTY_SEARCH,
  filterListings,
  filterQuery,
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

test("the lowest price, bathrooms and area narrow the list", async () => {
  const all = await samples();
  const sales = all.filter((item) => item.facts.operation === "sale");
  const middle = sales
    .map((item) => item.facts.price)
    .toSorted((a, b) => a - b)[Math.floor(sales.length / 2)];

  const dear = await found(`operation=sale&min=${middle}`);
  expect(dear).toHaveLength(
    sales.filter((item) => item.facts.price >= middle).length,
  );
  const large = await found("baths=3&area=150");
  expect(large).toHaveLength(
    all.filter((item) => item.facts.baths >= 3 && item.facts.area >= 150)
      .length,
  );
});

test("the list sorts by area, and by price only among like prices", async () => {
  const areas = (await found("sort=area-desc")).map((item) => item.facts.area);
  expect(areas).toEqual(areas.toSorted((a, b) => b - a));

  const prices = (await found("operation=sale&sort=price")).map(
    (item) => item.facts.price,
  );
  expect(prices).toEqual(prices.toSorted((a, b) => a - b));

  // Sales and rents together keep the order they came in.
  expect(await found("sort=price")).toEqual(await samples());
});

test("values that are not filters are ignored", () => {
  const search = parseSearch(
    new URLSearchParams(
      "operation=lease&category=boat&beds=-1&max=abc&sort=name",
    ),
  );
  expect(searchQuery(search)).toBe("");
});

test("the map stays in the address but not in a saved search", () => {
  const search = parseSearch(new URLSearchParams("operation=rent&view=map"));
  expect(searchQuery(search)).toBe("operation=rent&view=map");
  expect(filterQuery(search)).toBe("operation=rent");
});
