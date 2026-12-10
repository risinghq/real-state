// The listings a signed-in visitor saved. The browser keeps the same list as
// slugs, see components/Favorites/store.ts.
import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { favorite, listing } from "@/db/schema";

const slugs = z.array(z.string().max(200)).max(500);
const changesSchema = z.object({ add: slugs, remove: slugs });

const listingIds = (wanted: string[]) =>
  db
    .select({ id: listing.id })
    .from(listing)
    .where(inArray(listing.slug, wanted));

// Applies the changes and returns the whole list. Slugs of no listing are
// ignored.
export async function updateFavorites(
  userId: string,
  input: unknown,
): Promise<string[]> {
  const { add, remove } = changesSchema.parse(input);

  if (add.length > 0) {
    const found = await listingIds(add);
    if (found.length > 0) {
      await db
        .insert(favorite)
        .values(found.map(({ id }) => ({ userId, listingId: id })))
        .onConflictDoNothing();
    }
  }
  if (remove.length > 0) {
    await db
      .delete(favorite)
      .where(
        and(
          eq(favorite.userId, userId),
          inArray(favorite.listingId, listingIds(remove)),
        ),
      );
  }

  const rows = await db
    .select({ slug: listing.slug })
    .from(favorite)
    .innerJoin(listing, eq(listing.id, favorite.listingId))
    .where(eq(favorite.userId, userId))
    .orderBy(favorite.createdAt, listing.slug);
  return rows.map((row) => row.slug);
}
