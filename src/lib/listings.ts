import "server-only";
import { asc, desc } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { listing, type Listing } from "@/db/schema";
import { servesWithoutDatabase } from "@/lib/env";

// The one read of listings. Newest first, then by reference.
export const getListings = cache(async (): Promise<Listing[]> => {
  if (servesWithoutDatabase(process.env)) return [];
  return db
    .select()
    .from(listing)
    .orderBy(desc(listing.createdAt), asc(listing.reference));
});

export async function getListing(slug: string): Promise<Listing | undefined> {
  return (await getListings()).find((item) => item.slug === slug);
}
