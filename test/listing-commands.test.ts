import { afterEach, describe, expect, test } from "bun:test";

import { like, not } from "drizzle-orm";

import * as schema from "@/db/schema";
import type { ErrorCode } from "@/lib/errors";
import {
  createListing,
  deleteListing,
  updateListing,
} from "@/lib/listing-commands";

import { database } from "./harness";

const fields = {
  name: "Casa Ñandú, Miraflores",
  reference: "T-001",
  operation: "sale",
  status: "available",
  featured: false,
  address: "Calle Uno 1",
  district: "Miraflores",
  city: "Lima",
  position: " -12.1211, -77.0297 ",
  price: 100_000,
  fees: null,
  currency: " pen ",
  beds: 3,
  baths: 2,
  area: 120,
  categories: ["residential"],
  features: ["pool"],
  energyConsumption: "C",
  energyEmissions: "",
  images: ["/images/properties/property1/property1.jpg"],
  floorPlan: " ",
  video: "",
  description: { es: " Una casa. ", en: "  " },
  agentId: "",
};

const samples = like(schema.listing.id, "sample-%");
const created = () =>
  database.select().from(schema.listing).where(not(samples));

// The database is shared with the other test files.
afterEach(async () => {
  await database.delete(schema.listing).where(not(samples));
});

describe("listing commands", () => {
  test("creates a listing with a readable address and tidy fields", async () => {
    expect(await createListing(fields)).toEqual({ ok: true });

    const [row] = await created();
    expect(row).toMatchObject({
      slug: "casa-nandu-miraflores",
      position: { x: -77.0297, y: -12.1211 },
      currency: "PEN",
      energyConsumption: "C",
      energyEmissions: null,
      floorPlan: null,
      video: null,
      description: { es: "Una casa." },
    });
  });

  test("gives two listings of one name different addresses", async () => {
    await createListing(fields);
    await createListing({ ...fields, reference: "T-002" });

    const slugs = (await created()).map((row) => row.slug).toSorted();
    expect(slugs).toEqual([
      "casa-nandu-miraflores",
      "casa-nandu-miraflores-t-002",
    ]);
  });

  test("takes the address of an uploaded photo", async () => {
    const images = [
      "https://abc123.public.blob.vercel-storage.com/listings/photo-x1.jpg",
    ];
    expect(await createListing({ ...fields, images })).toEqual({ ok: true });
    expect(await created()).toMatchObject([{ images }]);
  });

  test("refuses a reference another listing has", async () => {
    await createListing(fields);
    expect(await createListing(fields)).toEqual({
      ok: false,
      error: "referenceTaken",
    });
  });

  test.each<[object, ErrorCode]>([
    [{ name: " " }, "invalidName"],
    [{ price: 0 }, "invalidNumber"],
    [{ beds: 1.5 }, "invalidNumber"],
    [{ fees: 0 }, "invalidFees"],
    [{ position: "-77.0297" }, "invalidPosition"],
    [{ position: "-12.1211, -190" }, "invalidPosition"],
    [{ currency: "soles" }, "invalidCurrency"],
    [{ features: ["helipad"] }, "invalidInput"],
    [{ energyEmissions: "H" }, "invalidInput"],
    [{ images: [] }, "invalidImages"],
    [{ images: ["//other.example/a.jpg"] }, "invalidImages"],
    [{ images: ["https://other.example/a.jpg"] }, "invalidImages"],
    [{ floorPlan: "https://other.example/a.jpg" }, "invalidPhoto"],
    [{ video: "javascript:alert(1)" }, "invalidVideo"],
    [{ video: "http://video.example/1" }, "invalidVideo"],
    [{ description: { fr: "Une maison." } }, "invalidDescription"],
    [{ agentId: "no-such-agent" }, "agentGone"],
  ])("refuses %j", async (change, error) => {
    expect(await createListing({ ...fields, ...change })).toEqual({
      ok: false,
      error,
    });
    expect(await created()).toEqual([]);
  });

  test("keeps the address when the name changes", async () => {
    await createListing(fields);
    const [row] = await created();

    const change = { ...fields, id: row.id, name: "Otra", status: "closed" };
    expect(await updateListing(change)).toEqual({ ok: true });
    expect(await created()).toMatchObject([
      { name: "Otra", status: "closed", slug: "casa-nandu-miraflores" },
    ]);
  });

  test("deletes a listing once", async () => {
    await createListing(fields);
    const [row] = await created();

    expect(await deleteListing({ id: row.id })).toEqual({ ok: true });
    expect(await created()).toEqual([]);
    const gone = { ok: false as const, error: "listingGone" as const };
    expect(await deleteListing({ id: row.id })).toEqual(gone);
    expect(await updateListing({ ...fields, id: row.id })).toEqual(gone);
  });
});
