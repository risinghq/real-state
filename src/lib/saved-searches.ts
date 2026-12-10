import "server-only";
import { and, count, desc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { savedSearch } from "@/db/schema";
import { isLocale } from "@/i18n/config";
import { parseSearch, searchQuery } from "@/lib/listing-search";
import type { CommandResult } from "@/lib/staff-commands";
import { isRecord } from "@/lib/validation";

export const SEARCHES_PER_USER = 10;

// The stored form of a search: only known filters, in one order. It is also a
// path Better Auth accepts in a sign-in link, which rejects a bare "*".
export const savedQuery = (query: string) =>
  searchQuery(parseSearch(new URLSearchParams(query))).replaceAll("*", "%2A");

export async function saveSearch(
  userId: string,
  input: unknown,
): Promise<CommandResult> {
  if (!isRecord(input)) return { ok: false, error: "invalidInput" };
  const { query, locale } = input;
  if (
    typeof query !== "string" ||
    query.length > 500 ||
    typeof locale !== "string" ||
    !isLocale(locale)
  ) {
    return { ok: false, error: "invalidInput" };
  }
  const stored = savedQuery(query);
  // Without a filter, it would match every listing.
  if (!stored) return { ok: false, error: "invalidInput" };

  try {
    return await db.transaction(async (tx) => {
      // Parallel saves of one user wait here, so the limit holds.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`);
      const [saved] = await tx
        .select({ total: count() })
        .from(savedSearch)
        .where(eq(savedSearch.userId, userId));
      if ((saved?.total ?? 0) >= SEARCHES_PER_USER) {
        return { ok: false, error: "tooManySearches" } as const;
      }
      await tx
        .insert(savedSearch)
        .values({ userId, query: stored, locale })
        .onConflictDoNothing();
      return { ok: true } as const;
    });
  } catch (error) {
    console.error("Saved search command failed", error);
    return { ok: false, error: "failed" };
  }
}

export const listSavedSearches = (userId: string) =>
  db
    .select()
    .from(savedSearch)
    .where(eq(savedSearch.userId, userId))
    .orderBy(desc(savedSearch.createdAt), savedSearch.id);

// Only the owner's row matches.
export async function deleteSavedSearch(
  userId: string,
  id: string,
): Promise<void> {
  await db
    .delete(savedSearch)
    .where(and(eq(savedSearch.id, id), eq(savedSearch.userId, userId)));
}
