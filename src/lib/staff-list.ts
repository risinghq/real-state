import "server-only";
import { asc, count, inArray } from "drizzle-orm";

import { db } from "@/db";
import { user } from "@/db/schema";
import { ROLES } from "@/lib/roles";

// Callers must have passed requireAdmin(): this reads every staff account without a session check.
// Ordered by creation time, then id. createdAt alone is not unique, and rows that tie could
// otherwise come back in a different order for each page, skipping or repeating members.
export async function listStaffPage(limit: number, offset: number) {
  const isStaff = inArray(user.role, [...ROLES]);
  const users = await db
    .select()
    .from(user)
    .where(isStaff)
    .orderBy(asc(user.createdAt), asc(user.id))
    .limit(limit)
    .offset(offset);
  const [{ total }] = await db
    .select({ total: count() })
    .from(user)
    .where(isStaff);
  return { users, total: total ?? 0 };
}
