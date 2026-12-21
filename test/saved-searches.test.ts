import { describe, expect, test } from "bun:test";

import {
  deleteSavedSearch,
  listSavedSearches,
  saveSearch,
  SEARCHES_PER_USER,
} from "@/lib/saved-searches";

import { createUserDirectly } from "./harness";

const save = (userId: string, query: string) =>
  saveSearch(userId, { query, locale: "es" });

describe("saved searches", () => {
  test("one search is stored once, with only the filters it knows", async () => {
    const { id } = await createUserDirectly("agent");

    await save(id, "district=Miraflores&beds=2&utm=x");
    await save(id, "beds=2&district=Miraflores&sort=price");

    const saved = await listSavedSearches(id);
    expect(saved.map((item) => item.query)).toEqual([
      "district=Miraflores&beds=2",
    ]);
  });

  test("a search without a filter is refused", async () => {
    const { id } = await createUserDirectly("agent");

    expect(await save(id, "utm=x")).toEqual({
      ok: false,
      error: "invalidInput",
    });
  });

  test("parallel saves stop at the limit", async () => {
    const { id } = await createUserDirectly("agent");

    await Promise.all(
      Array.from({ length: SEARCHES_PER_USER + 3 }, (_, i) =>
        save(id, `max=${i + 1}`),
      ),
    );

    expect(await listSavedSearches(id)).toHaveLength(SEARCHES_PER_USER);
    expect(await save(id, "max=999")).toEqual({
      ok: false,
      error: "tooManySearches",
    });
  });

  test("only the owner deletes a search", async () => {
    const owner = await createUserDirectly("agent");
    const other = await createUserDirectly("agent");
    await save(owner.id, "beds=3");
    const [saved] = await listSavedSearches(owner.id);

    await deleteSavedSearch(other.id, saved.id);
    expect(await listSavedSearches(owner.id)).toHaveLength(1);
    await deleteSavedSearch(owner.id, saved.id);
    expect(await listSavedSearches(owner.id)).toHaveLength(0);
  });
});
