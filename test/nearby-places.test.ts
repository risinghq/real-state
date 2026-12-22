import { afterEach, expect, spyOn, test } from "bun:test";

import { PbfWriter } from "pbf";

import { nearbyPlaces } from "@/lib/nearby-places";

const listing = { x: -77.0297, y: -12.1211 };
// The tile that holds the listing, and where the listing is inside it.
const tile = { column: 4686, row: 8747 };
const center = { x: 1199, y: 3302 };
const extent = 4096;
const metersPerUnit = 0.584;

type Place = { class: string; subclass: string; name?: string; east: number };

const fetchSpy = spyOn(globalThis, "fetch");
const errorSpy = spyOn(console, "error");

afterEach(() => {
  fetchSpy.mockReset();
  errorSpy.mockReset();
});

/** Encodes places as the map service does, `east` meters from the listing. */
function encodeTile(places: Place[]) {
  const keys: string[] = [];
  const values: string[] = [];
  const layer = new PbfWriter();
  layer.writeVarintField(15, 2);
  layer.writeStringField(1, "poi");
  for (const { east, ...properties } of places) {
    const tags = Object.entries(properties).flatMap(([key, value]) => [
      keys.push(key) - 1,
      values.push(value) - 1,
    ]);
    const x = center.x + Math.round(east / metersPerUnit);
    const feature = new PbfWriter();
    feature.writePackedVarint(2, tags);
    feature.writeVarintField(3, 1);
    // One "move to" command, then the zigzag position.
    feature.writePackedVarint(4, [9, x * 2, center.y * 2]);
    layer.writeBytesField(2, feature.finish());
  }
  for (const key of keys) layer.writeStringField(3, key);
  for (const text of values) {
    const value = new PbfWriter();
    value.writeStringField(1, text);
    layer.writeBytesField(4, value.finish());
  }
  layer.writeVarintField(5, extent);
  const data = new PbfWriter();
  data.writeBytesField(3, layer.finish());
  return new Uint8Array(data.finish());
}

function serve(places: Place[]) {
  const answer = async (input: unknown) => {
    const url = String(input);
    if (url.endsWith("/planet")) {
      return Response.json({ tiles: ["https://tiles.test/{z}/{x}/{y}.pbf"] });
    }
    const holdsListing = url.endsWith(`/14/${tile.column}/${tile.row}.pbf`);
    return new Response(holdsListing ? encodeTile(places) : new Uint8Array());
  };
  fetchSpy.mockImplementation(Object.assign(answer, { preconnect() {} }));
}

test("a listing names the two closest places of each kind, once each", async () => {
  const school = { class: "school", subclass: "school" };
  serve([
    { ...school, name: "Third", east: 600 },
    { ...school, name: "Second", east: 500 },
    { ...school, name: "First", east: 200 },
    { ...school, name: "First", east: 230 },
    { ...school, east: 50 },
    { class: "school", subclass: "driving_school", name: "Cars", east: 60 },
    { class: "bus", subclass: "bus_stop", name: "Larco", east: 90 },
    { class: "hospital", subclass: "dentist", name: "Teeth", east: 40 },
    { class: "park", subclass: "park", name: "Too far", east: 1100 },
  ]);

  const places = await nearbyPlaces(listing);

  expect(places.map(({ kind, name }) => [kind, name])).toEqual([
    ["school", "First"],
    ["school", "Second"],
    ["transport", "Larco"],
  ]);
  const [first] = places;
  expect(first?.meters).toBeWithin(195, 205);
  expect(first?.y).toBeCloseTo(listing.y, 4);
  expect(first?.x).toBeGreaterThan(listing.x);
});

test("a listing has no nearby places when the map service fails", async () => {
  errorSpy.mockImplementation(() => {});
  fetchSpy.mockResolvedValue(new Response(null, { status: 503 }));
  expect(await nearbyPlaces(listing)).toEqual([]);
});
