import { expect, test } from "bun:test";

import { clip } from "@/lib/metadata";

test("a long description ends at a whole word", () => {
  expect(clip("Casa amplia, cerca del parque", 15)).toBe("Casa amplia…");
  expect(clip("Casa amplia,\n cerca", 40)).toBe("Casa amplia, cerca");
});
