"use server";

import { requireAdmin, requireStaff } from "@/lib/dal";
import {
  createListing,
  deleteListing,
  updateListing,
} from "@/lib/listing-commands";
import { revalidatePublicPages } from "@/lib/revalidate";
import type { CommandResult } from "@/lib/staff-commands";

// Server Functions can be POSTed to directly, so each action checks the session
// before it reads its input. Agents save listings; only an admin deletes one.

function done(result: CommandResult) {
  if (result.ok) revalidatePublicPages();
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
