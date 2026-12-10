import { afterAll, describe, expect, test } from "bun:test";

import { like } from "drizzle-orm";

import * as schema from "@/db/schema";
import { updateFavorites } from "@/lib/favorites";

import { createUserDirectly, database } from "./harness";

async function addListing(slug: string) {
  await database.insert(schema.listing).values({
    slug,
    reference: slug,
    name: slug,
    operation: "sale",
    address: "Calle 1",
    district: "Lince",
    city: "Lima",
    price: 1,
    beds: 1,
    baths: 1,
    area: 1,
    images: ["/cover.jpg"],
    categories: ["residential"],
  });
}

afterAll(async () => {
  await database
    .delete(schema.listing)
    .where(like(schema.listing.slug, "fav-%"));
});

describe("account favorites", () => {
  test("keeps one list per visitor across changes", async () => {
    await addListing("fav-uno");
    await addListing("fav-dos");
    const ana = await createUserDirectly("agent");
    const other = await createUserDirectly("agent");

    await updateFavorites(ana.id, {
      add: ["fav-uno", "fav-dos", "no-such"],
      remove: [],
    });
    await updateFavorites(other.id, { add: ["fav-uno"], remove: [] });
    const list = await updateFavorites(ana.id, {
      add: ["fav-dos"],
      remove: ["fav-uno"],
    });

    expect(list).toEqual(["fav-dos"]);
    expect(await updateFavorites(other.id, { add: [], remove: [] })).toEqual([
      "fav-uno",
    ]);
  });
});
