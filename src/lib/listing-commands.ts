import "server-only";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { brokenConstraint } from "@/db/constraint";
import { listing, type ListingInput } from "@/db/schema";
import type { ErrorCode } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import type { CommandResult } from "@/lib/staff-commands";
import { parseListing, parseListingId } from "@/lib/validation";

// The writes of listings. getListings() in listings.ts is the read.

function failure(error: unknown): { ok: false; error: ErrorCode } {
  const constraint = brokenConstraint(error);
  if (constraint === "listing_reference_unique") {
    return { ok: false, error: "referenceTaken" };
  }
  if (constraint === "listing_agent_id_agent_id_fk") {
    return { ok: false, error: "agentGone" };
  }
  console.error("Listing command failed", error);
  return { ok: false, error: "failed" };
}

// The slug is the listing's public address, so it is set once.
async function insert(value: ListingInput) {
  const slug = slugify(value.name) || "listing";
  try {
    await db.insert(listing).values({ ...value, slug });
  } catch (error) {
    if (brokenConstraint(error) !== "listing_slug_unique") throw error;
    const suffix = slugify(value.reference) || crypto.randomUUID().slice(0, 8);
    await db.insert(listing).values({ ...value, slug: `${slug}-${suffix}` });
  }
}

export async function createListing(input: unknown): Promise<CommandResult> {
  const parsed = parseListing(input);
  if (!parsed.ok) return parsed;

  try {
    await insert(parsed.value);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function updateListing(input: unknown): Promise<CommandResult> {
  const id = parseListingId(input);
  if (!id.ok) return id;
  const parsed = parseListing(input);
  if (!parsed.ok) return parsed;

  try {
    const updated = await db
      .update(listing)
      .set(parsed.value)
      .where(eq(listing.id, id.value.id))
      .returning({ id: listing.id });
    return updated.length ? { ok: true } : { ok: false, error: "listingGone" };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteListing(input: unknown): Promise<CommandResult> {
  const id = parseListingId(input);
  if (!id.ok) return id;

  try {
    const deleted = await db
      .delete(listing)
      .where(eq(listing.id, id.value.id))
      .returning({ id: listing.id });
    return deleted.length ? { ok: true } : { ok: false, error: "listingGone" };
  } catch (error) {
    return failure(error);
  }
}
