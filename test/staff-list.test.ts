import { describe, expect, test } from "bun:test";

import { asc, eq, inArray } from "drizzle-orm";

import { pageHref, parsePage } from "@/app/[lang]/dashboard/staff/paging";
import * as schema from "@/db/schema";
import { ROLES } from "@/lib/roles";
import { listStaffPage } from "@/lib/staff-list";

import { createUserDirectly, database } from "./harness";

describe("staff page parameters", () => {
  test("a malformed page is page 1", () => {
    for (const value of [undefined, "0", "-2", "abc", "1.5", ""])
      expect(parsePage(value)).toBe(1);
    expect(parsePage(["3", "4"])).toBe(3);
  });

  test("paging links keep the other search parameters", () => {
    const params = { page: "2", q: "ann", tag: ["a", "b"] };
    expect(pageHref(params, 1)).toBe("/dashboard/staff?q=ann&tag=a&tag=b");
    expect(pageHref(params, 3)).toBe(
      "/dashboard/staff?q=ann&tag=a&tag=b&page=3",
    );
  });
});

const setCreatedAt = (id: string, createdAt: Date) =>
  database.update(schema.user).set({ createdAt }).where(eq(schema.user.id, id));

test("members created at the same instant are neither skipped nor repeated across pages", async () => {
  for (let i = 0; i < 5; i += 1) await createUserDirectly("agent", "tied");

  // The database is shared with the other test files, so the original
  // timestamps are put back. Rows are updated in reverse id order so that heap
  // order differs from id order.
  const everyone = await database
    .select()
    .from(schema.user)
    .where(inArray(schema.user.role, [...ROLES]))
    .orderBy(asc(schema.user.id));
  const same = new Date();

  try {
    for (const member of everyone.toReversed())
      await setCreatedAt(member.id, same);

    const listed: string[] = [];
    for (let offset = 0; offset < everyone.length; offset += 2) {
      const { users, total } = await listStaffPage(2, offset);
      expect(total).toBe(everyone.length);
      listed.push(...users.map((user) => user.id));
    }
    expect(listed).toEqual(everyone.map((member) => member.id));
  } finally {
    for (const member of everyone)
      await setCreatedAt(member.id, member.createdAt);
  }
});
