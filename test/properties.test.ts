import { expect, test } from "bun:test";

import { properties } from "@/content/properties";

// A slug is a URL and a reference is what a client quotes.
test("no two listings share a slug or a reference", () => {
  for (const key of ["slug", "reference"] as const) {
    const values = properties.map((property) => property[key]);
    expect(new Set(values).size).toBe(values.length);
  }
});
