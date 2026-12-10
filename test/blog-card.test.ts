import { describe, expect, test } from "bun:test";

import { getBlogHref } from "@/components/shared/Blog/blogCard";
import { getPostSlugs } from "@/components/utils/markdown";
import { locales } from "@/i18n/config";

describe("getBlogHref", () => {
  test("encodes an already-escaped entity as slug data", () => {
    expect(getBlogHref("en", "&lt;script&gt;alert(1)&lt;/script&gt;")).toBe(
      "/en/blogs/%26lt%3Bscript%26gt%3Balert(1)%26lt%3B%2Fscript%26gt%3B",
    );
  });
});

// The language switcher keeps the path, so a post must exist in every language.
test("every language has the same posts", () => {
  const [first = [], ...others] = locales.map((locale) =>
    getPostSlugs(locale).toSorted(),
  );
  for (const slugs of others) expect(slugs).toEqual(first);
});
