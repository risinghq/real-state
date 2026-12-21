"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin, requireStaff } from "@/lib/dal";
import {
  createListing,
  deleteListing,
  updateListing,
} from "@/lib/listing-commands";
import type { CommandResult } from "@/lib/staff-commands";

// Server Functions can be POSTed to directly, so each action checks the session
// before it reads its input. Agents save listings; only an admin deletes one.

// Listings appear across the public pages, which are prerendered.
function done(result: CommandResult) {
  if (result.ok) {
    revalidatePath("/[lang]", "layout");
    revalidatePath("/share", "layout");
    revalidatePath("/sitemap.xml");
  }
  return result;
}

export async function createListingAction(
  input: unknown,
): Promise<CommandResult> {
  await requireStaff();
  return done(await createListing(input));
}

export async function updateListingAction(
  input: unknown,
): Promise<CommandResult> {
  await requireStaff();
  return done(await updateListing(input));
}

export async function deleteListingAction(
  input: unknown,
): Promise<CommandResult> {
  await requireAdmin();
  return done(await deleteListing(input));
}
