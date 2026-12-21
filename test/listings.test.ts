import { expect, test } from "bun:test";

import { homeListings, similarListings } from "@/lib/listing";
import { getListing, getListings } from "@/lib/listings";

import "./harness";

test("the migrations leave the sample listings, in reference order", async () => {
  const listings = await getListings();

  expect(listings.map((item) => item.reference)).toEqual(
    Array.from({ length: 9 }, (_, index) => `HM-00${index + 1}`),
  );
  expect((await getListing("elite-crest-villas"))?.operation).toBe("rent");
  expect(await getListing("no-such-listing")).toBeUndefined();
});

test("similar listings are open ones with the same operation", async () => {
  const listings = await getListings();
  const rental = listings.find((item) => item.operation === "rent");
  if (!rental) throw new Error("The samples have no rental.");
  const similar = similarListings(rental, listings);

  expect(similar.length).toBeGreaterThan(0);
  expect(similar.length).toBeLessThanOrEqual(3);
  expect(similar).not.toContainEqual(rental);
  for (const item of similar) {
    expect(item).toMatchObject({ operation: "rent", status: "available" });
  }
});

test("the home page shows featured listings first and copes with few", async () => {
  const listings = await getListings();
  const [first, second] = listings;
  const plain = listings.map((item) => ({ ...item, featured: false }));

  expect(homeListings(listings).hero?.reference).toBe("HM-003");
  expect(homeListings(listings).featured?.reference).toBe("HM-004");
  expect(homeListings(plain).hero?.slug).toBe(first?.slug);
  expect(homeListings(plain).featured?.slug).toBe(second?.slug);
  expect(homeListings(plain.slice(0, 1)).featured?.slug).toBe(first?.slug);
  expect(homeListings([])).toEqual({ hero: undefined, featured: undefined });
});
